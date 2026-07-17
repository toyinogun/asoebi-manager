import { afterAll, beforeAll, describe, expect, it } from "vitest";
import { PrismaClient } from "@/generated/prisma/client";
import { PrismaBetterSqlite3 } from "@prisma/adapter-better-sqlite3";
import {
  addAsoEbiMember,
  createAsoEbiGroup,
  createCashGift,
  createEvent,
  createGuest,
  createTable,
  createVendor,
  deleteAsoEbiGroup,
  deleteCashGift,
  deleteEvent,
  deleteGuest,
  deleteVendor,
  getAsoEbiGroup,
  getCashGift,
  getEvent,
  getGuest,
  getVendor,
  listAsoEbiGroups,
  listCashGifts,
  listEvents,
  listGuests,
  listVendors,
  updateAsoEbiGroup,
  updateAsoEbiMember,
  updateCashGift,
  updateEvent,
  updateGuest,
  updateVendor,
} from "@/lib/services";

const db = new PrismaClient({
  adapter: new PrismaBetterSqlite3({ url: "file:./prisma/test.db" }),
});

const A = "user-a";
const B = "user-b";

beforeAll(async () => {
  for (const [id, name, email] of [
    [A, "User A", "a@test.local"],
    [B, "User B", "b@test.local"],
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

describe("guest CRUD", () => {
  it("creates, reads, updates and deletes a guest", async () => {
    const created = await createGuest(db, A, {
      name: "Chief Emeka Nwosu",
      category: "FAMILY",
      partySize: 2,
    });
    expect(created).not.toBeNull();
    const guest = created!;
    expect(guest.rsvpStatus).toBe("PENDING");

    const listed = await listGuests(db, A);
    expect(listed.map((g) => g.id)).toContain(guest.id);
    expect(await getGuest(db, A, guest.id)).toMatchObject({
      name: "Chief Emeka Nwosu",
    });

    const updated = await updateGuest(db, A, guest.id, {
      rsvpStatus: "ATTENDING",
    });
    expect(updated?.rsvpStatus).toBe("ATTENDING");

    expect(await deleteGuest(db, A, guest.id)).toBe(true);
    expect(await getGuest(db, A, guest.id)).toBeNull();
  });

  it("never exposes another user's guest (no IDOR)", async () => {
    const guest = await createGuest(db, A, {
      name: "Private Guest",
      category: "FRIENDS",
    });
    expect(await getGuest(db, B, guest!.id)).toBeNull();
    expect(await updateGuest(db, B, guest!.id, { name: "Hacked" })).toBeNull();
    expect(await deleteGuest(db, B, guest!.id)).toBe(false);
    expect((await getGuest(db, A, guest!.id))?.name).toBe("Private Guest");
  });

  it("rejects assigning a guest to another user's table", async () => {
    const tableB = await createTable(db, B, { name: "B Table", capacity: 8 });
    const guest = await createGuest(db, A, {
      name: "Table Hopper",
      category: "FRIENDS",
      tableId: tableB.id,
    });
    expect(guest).toBeNull();
  });
});

describe("aso-ebi group CRUD", () => {
  it("creates, reads, updates and deletes a group with members", async () => {
    const group = await createAsoEbiGroup(db, A, {
      name: "Bride's Friends",
      fabric: "Coral Lace",
      priceNaira: 45000,
    });
    const member = await addAsoEbiMember(db, A, group.id, { name: "Chinwe" });
    expect(member).not.toBeNull();

    const listed = await listAsoEbiGroups(db, A);
    expect(listed.find((g) => g.id === group.id)?.members).toHaveLength(1);

    const paid = await updateAsoEbiMember(db, A, member!.id, {
      paymentStatus: "PAID",
      amountPaidNaira: 45000,
    });
    expect(paid).toMatchObject({ paymentStatus: "PAID", amountPaidNaira: 45000 });

    const renamed = await updateAsoEbiGroup(db, A, group.id, {
      priceNaira: 50000,
    });
    expect(renamed?.priceNaira).toBe(50000);

    expect(await deleteAsoEbiGroup(db, A, group.id)).toBe(true);
    expect(await getAsoEbiGroup(db, A, group.id)).toBeNull();
  });

  it("blocks cross-user group access and member additions", async () => {
    const group = await createAsoEbiGroup(db, A, {
      name: "Umuada",
      fabric: "George",
      priceNaira: 30000,
    });
    expect(await getAsoEbiGroup(db, B, group.id)).toBeNull();
    expect(await addAsoEbiMember(db, B, group.id, { name: "Intruder" })).toBeNull();
    expect(await deleteAsoEbiGroup(db, B, group.id)).toBe(false);
  });
});

describe("event CRUD", () => {
  it("creates, reads, updates and deletes an event", async () => {
    const event = await createEvent(db, A, {
      name: "Traditional Engagement",
      type: "TRADITIONAL",
      date: "2026-11-14T11:00:00.000Z",
      venue: "Ogidi, Anambra",
    });
    expect(event.date.toISOString()).toBe("2026-11-14T11:00:00.000Z");

    expect((await listEvents(db, A)).map((e) => e.id)).toContain(event.id);

    const updated = await updateEvent(db, A, event.id, {
      venue: "Enugu",
      date: "2026-11-21T09:00:00.000Z",
    });
    expect(updated?.venue).toBe("Enugu");
    expect(updated?.date.toISOString()).toBe("2026-11-21T09:00:00.000Z");

    expect(await deleteEvent(db, A, event.id)).toBe(true);
    expect(await getEvent(db, A, event.id)).toBeNull();
  });

  it("blocks cross-user event access", async () => {
    const event = await createEvent(db, A, {
      name: "Reception",
      type: "RECEPTION",
      date: "2026-11-21T13:00:00.000Z",
      venue: "Golden Royale",
    });
    expect(await getEvent(db, B, event.id)).toBeNull();
    expect(await updateEvent(db, B, event.id, { venue: "X" })).toBeNull();
    expect(await deleteEvent(db, B, event.id)).toBe(false);
  });
});

describe("vendor CRUD", () => {
  it("creates, reads, updates and deletes a vendor", async () => {
    const vendor = await createVendor(db, A, {
      name: "Mama Put Catering",
      category: "CATERER",
      budgetNaira: 2500000,
    });
    expect(vendor.paidNaira).toBe(0);

    expect((await listVendors(db, A)).map((v) => v.id)).toContain(vendor.id);

    const updated = await updateVendor(db, A, vendor.id, { paidNaira: 1000000 });
    expect(updated?.paidNaira).toBe(1000000);

    expect(await deleteVendor(db, A, vendor.id)).toBe(true);
    expect(await getVendor(db, A, vendor.id)).toBeNull();
  });

  it("blocks cross-user vendor access", async () => {
    const vendor = await createVendor(db, A, {
      name: "MC Ogbuefi",
      category: "MC",
      budgetNaira: 350000,
    });
    expect(await getVendor(db, B, vendor.id)).toBeNull();
    expect(await updateVendor(db, B, vendor.id, { paidNaira: 1 })).toBeNull();
    expect(await deleteVendor(db, B, vendor.id)).toBe(false);
  });
});

describe("cash gift CRUD", () => {
  it("creates, reads, updates and deletes a cash gift", async () => {
    const gift = await createCashGift(db, A, {
      giverName: "Chief Nwosu",
      amountNaira: 500000,
      method: "SPRAY",
    });
    expect(gift).not.toBeNull();

    expect((await listCashGifts(db, A)).map((g) => g.id)).toContain(gift!.id);

    const updated = await updateCashGift(db, A, gift!.id, {
      amountNaira: 600000,
    });
    expect(updated?.amountNaira).toBe(600000);

    expect(await deleteCashGift(db, A, gift!.id)).toBe(true);
    expect(await getCashGift(db, A, gift!.id)).toBeNull();
  });

  it("rejects linking a gift to another user's event", async () => {
    const eventB = await createEvent(db, B, {
      name: "B's Reception",
      type: "RECEPTION",
      date: "2026-12-19T10:00:00.000Z",
      venue: "Lagos",
    });
    const gift = await createCashGift(db, A, {
      giverName: "Sneaky",
      amountNaira: 1000,
      method: "TRANSFER",
      eventId: eventB.id,
    });
    expect(gift).toBeNull();
  });

  it("blocks cross-user gift access", async () => {
    const gift = await createCashGift(db, A, {
      giverName: "Alhaji Kola",
      amountNaira: 1000000,
      method: "SPRAY",
    });
    expect(await getCashGift(db, B, gift!.id)).toBeNull();
    expect(await updateCashGift(db, B, gift!.id, { amountNaira: 1 })).toBeNull();
    expect(await deleteCashGift(db, B, gift!.id)).toBe(false);
  });
});
