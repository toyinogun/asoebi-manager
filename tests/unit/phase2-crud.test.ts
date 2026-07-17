import { afterAll, beforeAll, describe, expect, it } from "vitest";
import { PrismaClient } from "@/generated/prisma/client";
import { PrismaBetterSqlite3 } from "@prisma/adapter-better-sqlite3";
import {
  claimPublicWishlistItem,
  createAlbum,
  createChecklistTask,
  createEvent,
  createInvitation,
  createPartyMember,
  createPhoto,
  createWishlistItem,
  deleteChecklistTask,
  deleteInvitation,
  deletePartyMember,
  deletePhoto,
  deleteWishlistItem,
  getChecklistTask,
  getInvitation,
  getPartyMember,
  getPublicWeddingSite,
  getWishlistItem,
  listChecklistTasks,
  listInvitations,
  listPartyMembers,
  listPhotos,
  listWishlistItems,
  submitPublicRsvp,
  updateChecklistTask,
  updateInvitation,
  updatePartyMember,
  updateWishlistItem,
  upsertWeddingProfile,
  createGuest,
} from "@/lib/services";
import { isSafeOriginalName, looksLikeImage, resolveUploadPath } from "@/lib/uploads";

const db = new PrismaClient({
  adapter: new PrismaBetterSqlite3({ url: "file:./prisma/test.db" }),
});

const A = "p2-user-a";
const B = "p2-user-b";

beforeAll(async () => {
  for (const [id, name, email] of [
    [A, "Phase2 A", "p2a@test.local"],
    [B, "Phase2 B", "p2b@test.local"],
  ]) {
    await db.user.upsert({
      where: { email },
      update: {},
      create: { id, name, email },
    });
  }
});

afterAll(async () => {
  await db.$disconnect();
});

describe("checklist CRUD", () => {
  it("creates, lists, toggles and deletes a task", async () => {
    const task = await createChecklistTask(db, A, {
      title: "Book the traditional engagement venue",
      dueDate: "2026-09-01T00:00:00.000Z",
    });
    expect(task.completed).toBe(false);
    expect((await listChecklistTasks(db, A)).map((t) => t.id)).toContain(task.id);

    const done = await updateChecklistTask(db, A, task.id, { completed: true });
    expect(done?.completed).toBe(true);

    expect(await deleteChecklistTask(db, A, task.id)).toBe(true);
    expect(await getChecklistTask(db, A, task.id)).toBeNull();
  });

  it("blocks cross-user checklist access", async () => {
    const task = await createChecklistTask(db, A, { title: "Private task" });
    expect(await getChecklistTask(db, B, task.id)).toBeNull();
    expect(await updateChecklistTask(db, B, task.id, { completed: true })).toBeNull();
    expect(await deleteChecklistTask(db, B, task.id)).toBe(false);
  });
});

describe("invitation CRUD", () => {
  it("creates, reads, updates and deletes an invitation tied to an owned event", async () => {
    const event = await createEvent(db, A, {
      name: "Reception",
      type: "RECEPTION",
      date: "2026-11-21T13:00:00.000Z",
      venue: "Golden Royale",
    });
    const invite = await createInvitation(db, A, {
      eventId: event.id,
      headline: "You are warmly invited",
    });
    expect(invite).not.toBeNull();
    expect((await listInvitations(db, A)).map((i) => i.id)).toContain(invite!.id);

    const updated = await updateInvitation(db, A, invite!.id, {
      message: "Come and celebrate with us",
    });
    expect(updated?.message).toBe("Come and celebrate with us");

    expect(await deleteInvitation(db, A, invite!.id)).toBe(true);
    expect(await getInvitation(db, A, invite!.id)).toBeNull();
  });

  it("rejects an invitation for another user's event and blocks cross-user access", async () => {
    const eventB = await createEvent(db, B, {
      name: "B Reception",
      type: "RECEPTION",
      date: "2026-12-19T10:00:00.000Z",
      venue: "Lagos",
    });
    expect(
      await createInvitation(db, A, { eventId: eventB.id, headline: "Sneaky" }),
    ).toBeNull();

    const eventA = await createEvent(db, A, {
      name: "A Event",
      type: "TRADITIONAL",
      date: "2026-11-14T11:00:00.000Z",
      venue: "Ogidi",
    });
    const invite = await createInvitation(db, A, {
      eventId: eventA.id,
      headline: "Private invite",
    });
    expect(await getInvitation(db, B, invite!.id)).toBeNull();
    expect(await updateInvitation(db, B, invite!.id, { headline: "Hacked" })).toBeNull();
    expect(await deleteInvitation(db, B, invite!.id)).toBe(false);
  });
});

describe("wishlist CRUD & public claiming", () => {
  it("creates, updates, claims and deletes a wishlist item", async () => {
    const item = await createWishlistItem(db, A, {
      name: "KitchenAid Mixer",
      priceNaira: 850000,
    });
    expect(item).not.toBeNull();
    expect((await listWishlistItems(db, A)).map((i) => i.id)).toContain(item!.id);

    const priced = await updateWishlistItem(db, A, item!.id, { priceNaira: 900000 });
    expect(priced?.priceNaira).toBe(900000);

    expect(await deleteWishlistItem(db, A, item!.id)).toBe(true);
    expect(await getWishlistItem(db, A, item!.id)).toBeNull();
  });

  it("public claim marks an item claimed once and rejects a second claim", async () => {
    await upsertWeddingProfile(db, A, {
      slug: "ada-and-emeka-test",
      coupleNames: "Ada & Emeka",
    });
    const item = await createWishlistItem(db, A, {
      name: "Generator",
      priceNaira: 450000,
    });
    const claimed = await claimPublicWishlistItem(db, {
      slug: "ada-and-emeka-test",
      itemId: item!.id,
      guestName: "Chinwe Eze",
    });
    expect(claimed).not.toBeNull();
    expect(claimed).not.toBe("taken");
    expect((claimed as { claimedByName: string }).claimedByName).toBe("Chinwe Eze");

    const again = await claimPublicWishlistItem(db, {
      slug: "ada-and-emeka-test",
      itemId: item!.id,
      guestName: "Someone Else",
    });
    expect(again).toBe("taken");

    const missing = await claimPublicWishlistItem(db, {
      slug: "no-such-slug",
      itemId: item!.id,
      guestName: "Ghost",
    });
    expect(missing).toBeNull();
  });

  it("blocks cross-user wishlist access", async () => {
    const item = await createWishlistItem(db, A, { name: "TV", priceNaira: 300000 });
    expect(await getWishlistItem(db, B, item!.id)).toBeNull();
    expect(await updateWishlistItem(db, B, item!.id, { name: "Hacked" })).toBeNull();
    expect(await deleteWishlistItem(db, B, item!.id)).toBe(false);
  });
});

describe("photo CRUD & upload safety", () => {
  it("creates a photo in an owned album and deletes it", async () => {
    const album = await createAlbum(db, A, { name: "Traditional Engagement" });
    const photo = await createPhoto(db, A, {
      albumId: album.id,
      filename: "generated-test.png",
      originalName: "trad-01.png",
      mimeType: "image/png",
    });
    expect(photo).not.toBeNull();
    expect((await listPhotos(db, A)).map((p) => p.id)).toContain(photo!.id);

    const removed = await deletePhoto(db, A, photo!.id);
    expect(removed?.filename).toBe("generated-test.png");
    expect((await listPhotos(db, A)).map((p) => p.id)).not.toContain(photo!.id);
  });

  it("rejects photos in another user's album and cross-user deletes", async () => {
    const albumB = await createAlbum(db, B, { name: "B Album" });
    expect(
      await createPhoto(db, A, {
        albumId: albumB.id,
        filename: "x.png",
        originalName: "x.png",
        mimeType: "image/png",
      }),
    ).toBeNull();

    const photo = await createPhoto(db, A, {
      filename: "keep.png",
      originalName: "keep.png",
      mimeType: "image/png",
    });
    expect(await deletePhoto(db, B, photo!.id)).toBeNull();
  });

  it("rejects path-traversal filenames and non-image bytes", () => {
    expect(isSafeOriginalName("../../etc/passwd.png")).toBe(false);
    expect(isSafeOriginalName("a/b.png")).toBe(false);
    expect(isSafeOriginalName("photo one.jpg")).toBe(true);

    expect(resolveUploadPath("../outside.png")).toBeNull();
    expect(resolveUploadPath("safe.png")).toContain("uploads");

    const png = new Uint8Array([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]);
    const exe = new Uint8Array([0x4d, 0x5a, 0x00, 0x00]);
    expect(looksLikeImage(png, "image/png")).toBe(true);
    expect(looksLikeImage(exe, "image/png")).toBe(false);
    expect(looksLikeImage(png, "application/octet-stream")).toBe(false);
  });
});

describe("wedding party CRUD", () => {
  it("creates, updates and deletes a party member", async () => {
    const member = await createPartyMember(db, A, {
      name: "Chinwe Eze",
      role: "CHIEF_BRIDESMAID",
    });
    expect(member).not.toBeNull();
    expect((await listPartyMembers(db, A)).map((m) => m.id)).toContain(member!.id);

    const updated = await updatePartyMember(db, A, member!.id, { role: "BRIDESMAID" });
    expect(updated?.role).toBe("BRIDESMAID");

    expect(await deletePartyMember(db, A, member!.id)).toBe(true);
    expect(await getPartyMember(db, A, member!.id)).toBeNull();
  });

  it("blocks cross-user party access", async () => {
    const member = await createPartyMember(db, A, { name: "Somto", role: "GROOMSMAN" });
    expect(await getPartyMember(db, B, member!.id)).toBeNull();
    expect(await updatePartyMember(db, B, member!.id, { name: "Hacked" })).toBeNull();
    expect(await deletePartyMember(db, B, member!.id)).toBe(false);
  });
});

describe("wedding profile & public site", () => {
  it("upserts a profile, serves the public site by slug, and 404s unknown slugs", async () => {
    const profile = await upsertWeddingProfile(db, A, {
      slug: "profile-test-slug",
      coupleNames: "Ada & Emeka",
      story: "We met in Enugu.",
    });
    expect(profile?.slug).toBe("profile-test-slug");

    const site = await getPublicWeddingSite(db, "profile-test-slug");
    expect(site?.coupleNames).toBe("Ada & Emeka");
    expect(await getPublicWeddingSite(db, "definitely-missing")).toBeNull();
  });

  it("rejects a slug already owned by another user", async () => {
    await upsertWeddingProfile(db, B, { slug: "taken-slug", coupleNames: "B & B" });
    expect(
      await upsertWeddingProfile(db, A, { slug: "taken-slug", coupleNames: "A & A" }),
    ).toBeNull();
  });

  it("public RSVP updates only a matching invited guest", async () => {
    await upsertWeddingProfile(db, A, {
      slug: "rsvp-test-slug",
      coupleNames: "Ada & Emeka",
    });
    await createGuest(db, A, { name: "Ngozi Nwosu", category: "FAMILY" });

    const updated = await submitPublicRsvp(db, {
      slug: "rsvp-test-slug",
      guestName: "  ngozi nwosu ",
      rsvpStatus: "ATTENDING",
      partySize: 2,
    });
    expect(updated?.rsvpStatus).toBe("ATTENDING");
    expect(updated?.partySize).toBe(2);

    expect(
      await submitPublicRsvp(db, {
        slug: "rsvp-test-slug",
        guestName: "Total Stranger",
        rsvpStatus: "ATTENDING",
      }),
    ).toBeNull();
  });
});
