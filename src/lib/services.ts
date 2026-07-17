import type { PrismaClient } from "@/generated/prisma/client";

// Every function takes the acting userId and only ever touches rows owned by
// that user — reads use { id, userId } filters and writes verify ownership
// first, so a foreign id behaves exactly like a missing id (no IDOR).

type Db = PrismaClient;

// ---------- Guests ----------
export const listGuests = (db: Db, userId: string) =>
  db.guest.findMany({ where: { userId }, orderBy: { createdAt: "asc" } });

export const getGuest = (db: Db, userId: string, id: string) =>
  db.guest.findFirst({ where: { id, userId } });

async function ownsTable(db: Db, userId: string, tableId: string) {
  const table = await db.seatingTable.findFirst({ where: { id: tableId, userId } });
  return table !== null;
}

export async function createGuest(
  db: Db,
  userId: string,
  data: { name: string; phone?: string; category: string; rsvpStatus?: string; partySize?: number; tableId?: string | null },
) {
  if (data.tableId && !(await ownsTable(db, userId, data.tableId))) return null;
  return db.guest.create({ data: { ...data, userId } });
}

export async function updateGuest(
  db: Db,
  userId: string,
  id: string,
  data: Partial<{ name: string; phone?: string; category: string; rsvpStatus: string; partySize: number; tableId: string | null }>,
) {
  const existing = await db.guest.findFirst({ where: { id, userId } });
  if (!existing) return null;
  if (data.tableId && !(await ownsTable(db, userId, data.tableId))) return null;
  return db.guest.update({ where: { id }, data });
}

export async function deleteGuest(db: Db, userId: string, id: string) {
  const { count } = await db.guest.deleteMany({ where: { id, userId } });
  return count > 0;
}

// ---------- Aso-ebi groups & members ----------
export const listAsoEbiGroups = (db: Db, userId: string) =>
  db.asoEbiGroup.findMany({
    where: { userId },
    include: { members: { orderBy: { createdAt: "asc" } } },
    orderBy: { createdAt: "asc" },
  });

export const getAsoEbiGroup = (db: Db, userId: string, id: string) =>
  db.asoEbiGroup.findFirst({ where: { id, userId }, include: { members: true } });

export const createAsoEbiGroup = (
  db: Db,
  userId: string,
  data: { name: string; fabric: string; priceNaira: number },
) => db.asoEbiGroup.create({ data: { ...data, userId } });

export async function updateAsoEbiGroup(
  db: Db,
  userId: string,
  id: string,
  data: Partial<{ name: string; fabric: string; priceNaira: number }>,
) {
  const existing = await db.asoEbiGroup.findFirst({ where: { id, userId } });
  if (!existing) return null;
  return db.asoEbiGroup.update({ where: { id }, data });
}

export async function deleteAsoEbiGroup(db: Db, userId: string, id: string) {
  const { count } = await db.asoEbiGroup.deleteMany({ where: { id, userId } });
  return count > 0;
}

export async function addAsoEbiMember(
  db: Db,
  userId: string,
  groupId: string,
  data: { name: string; paymentStatus?: string; amountPaidNaira?: number },
) {
  const group = await db.asoEbiGroup.findFirst({ where: { id: groupId, userId } });
  if (!group) return null;
  return db.asoEbiMember.create({ data: { ...data, groupId, userId } });
}

export async function updateAsoEbiMember(
  db: Db,
  userId: string,
  id: string,
  data: Partial<{ name: string; paymentStatus: string; amountPaidNaira: number }>,
) {
  const existing = await db.asoEbiMember.findFirst({ where: { id, userId } });
  if (!existing) return null;
  return db.asoEbiMember.update({ where: { id }, data });
}

export async function deleteAsoEbiMember(db: Db, userId: string, id: string) {
  const { count } = await db.asoEbiMember.deleteMany({ where: { id, userId } });
  return count > 0;
}

// ---------- Events ----------
export const listEvents = (db: Db, userId: string) =>
  db.event.findMany({ where: { userId }, orderBy: { date: "asc" } });

export const getEvent = (db: Db, userId: string, id: string) =>
  db.event.findFirst({ where: { id, userId } });

export const createEvent = (
  db: Db,
  userId: string,
  data: { name: string; type: string; date: string; venue: string; notes?: string },
) => db.event.create({ data: { ...data, date: new Date(data.date), userId } });

export async function updateEvent(
  db: Db,
  userId: string,
  id: string,
  data: Partial<{ name: string; type: string; date: string; venue: string; notes?: string }>,
) {
  const existing = await db.event.findFirst({ where: { id, userId } });
  if (!existing) return null;
  const { date, ...rest } = data;
  return db.event.update({
    where: { id },
    data: { ...rest, ...(date ? { date: new Date(date) } : {}) },
  });
}

export async function deleteEvent(db: Db, userId: string, id: string) {
  const { count } = await db.event.deleteMany({ where: { id, userId } });
  return count > 0;
}

// ---------- Vendors ----------
export const listVendors = (db: Db, userId: string) =>
  db.vendor.findMany({ where: { userId }, orderBy: { createdAt: "asc" } });

export const getVendor = (db: Db, userId: string, id: string) =>
  db.vendor.findFirst({ where: { id, userId } });

export const createVendor = (
  db: Db,
  userId: string,
  data: { name: string; category: string; budgetNaira: number; paidNaira?: number; phone?: string; notes?: string },
) => db.vendor.create({ data: { ...data, userId } });

export async function updateVendor(
  db: Db,
  userId: string,
  id: string,
  data: Partial<{ name: string; category: string; budgetNaira: number; paidNaira: number; phone?: string; notes?: string }>,
) {
  const existing = await db.vendor.findFirst({ where: { id, userId } });
  if (!existing) return null;
  return db.vendor.update({ where: { id }, data });
}

export async function deleteVendor(db: Db, userId: string, id: string) {
  const { count } = await db.vendor.deleteMany({ where: { id, userId } });
  return count > 0;
}

// ---------- Cash gifts ----------
export const listCashGifts = (db: Db, userId: string) =>
  db.cashGift.findMany({
    where: { userId },
    include: { event: { select: { name: true } } },
    orderBy: { createdAt: "desc" },
  });

export const getCashGift = (db: Db, userId: string, id: string) =>
  db.cashGift.findFirst({ where: { id, userId } });

export async function createCashGift(
  db: Db,
  userId: string,
  data: { giverName: string; amountNaira: number; method: string; note?: string; eventId?: string | null },
) {
  if (data.eventId) {
    const event = await db.event.findFirst({ where: { id: data.eventId, userId } });
    if (!event) return null;
  }
  return db.cashGift.create({ data: { ...data, userId } });
}

export async function updateCashGift(
  db: Db,
  userId: string,
  id: string,
  data: Partial<{ giverName: string; amountNaira: number; method: string; note?: string; eventId: string | null }>,
) {
  const existing = await db.cashGift.findFirst({ where: { id, userId } });
  if (!existing) return null;
  if (data.eventId) {
    const event = await db.event.findFirst({ where: { id: data.eventId, userId } });
    if (!event) return null;
  }
  return db.cashGift.update({ where: { id }, data });
}

export async function deleteCashGift(db: Db, userId: string, id: string) {
  const { count } = await db.cashGift.deleteMany({ where: { id, userId } });
  return count > 0;
}

// ---------- Seating tables ----------
export const listTables = (db: Db, userId: string) =>
  db.seatingTable.findMany({
    where: { userId },
    include: { guests: { orderBy: { name: "asc" } } },
    orderBy: { createdAt: "asc" },
  });

export const createTable = (
  db: Db,
  userId: string,
  data: { name: string; capacity: number },
) => db.seatingTable.create({ data: { ...data, userId } });

export async function updateTable(
  db: Db,
  userId: string,
  id: string,
  data: Partial<{ name: string; capacity: number }>,
) {
  const existing = await db.seatingTable.findFirst({ where: { id, userId } });
  if (!existing) return null;
  return db.seatingTable.update({ where: { id }, data });
}

export async function deleteTable(db: Db, userId: string, id: string) {
  const { count } = await db.seatingTable.deleteMany({ where: { id, userId } });
  return count > 0;
}

// ---------- Checklist ----------
export const listChecklistTasks = (db: Db, userId: string) =>
  db.checklistTask.findMany({
    where: { userId },
    orderBy: [{ completed: "asc" }, { dueDate: "asc" }, { createdAt: "asc" }],
  });

export const getChecklistTask = (db: Db, userId: string, id: string) =>
  db.checklistTask.findFirst({ where: { id, userId } });

export const createChecklistTask = (
  db: Db,
  userId: string,
  data: { title: string; dueDate?: string | null; completed?: boolean },
) =>
  db.checklistTask.create({
    data: {
      title: data.title,
      completed: data.completed ?? false,
      dueDate: data.dueDate ? new Date(data.dueDate) : null,
      userId,
    },
  });

export async function updateChecklistTask(
  db: Db,
  userId: string,
  id: string,
  data: Partial<{ title: string; dueDate: string | null; completed: boolean }>,
) {
  const existing = await db.checklistTask.findFirst({ where: { id, userId } });
  if (!existing) return null;
  const { dueDate, ...rest } = data;
  return db.checklistTask.update({
    where: { id },
    data: {
      ...rest,
      ...(dueDate !== undefined ? { dueDate: dueDate ? new Date(dueDate) : null } : {}),
    },
  });
}

export async function deleteChecklistTask(db: Db, userId: string, id: string) {
  const { count } = await db.checklistTask.deleteMany({ where: { id, userId } });
  return count > 0;
}

// ---------- Wedding profile (singleton per user) ----------
export const getWeddingProfile = (db: Db, userId: string) =>
  db.weddingProfile.findUnique({ where: { userId }, include: { heroPhoto: true } });

export async function upsertWeddingProfile(
  db: Db,
  userId: string,
  data: {
    slug: string;
    coupleNames: string;
    story?: string | null;
    weddingDate?: string | null;
    heroPhotoId?: string | null;
  },
) {
  // Slug must be globally unique; reject one already owned by another user.
  const clash = await db.weddingProfile.findUnique({ where: { slug: data.slug } });
  if (clash && clash.userId !== userId) return null;
  if (data.heroPhotoId) {
    const photo = await db.photo.findFirst({ where: { id: data.heroPhotoId, userId } });
    if (!photo) return null;
  }
  const values = {
    slug: data.slug,
    coupleNames: data.coupleNames,
    story: data.story ?? null,
    weddingDate: data.weddingDate ? new Date(data.weddingDate) : null,
    heroPhotoId: data.heroPhotoId ?? null,
  };
  return db.weddingProfile.upsert({
    where: { userId },
    update: values,
    create: { ...values, userId },
  });
}

// Everything the public site needs, fetched by slug. Null → 404.
export const getPublicWeddingSite = (db: Db, slug: string) =>
  db.weddingProfile.findUnique({
    where: { slug },
    include: {
      heroPhoto: true,
      user: {
        select: {
          name: true,
          events: { orderBy: { date: "asc" } },
          partyMembers: { include: { photo: true }, orderBy: { createdAt: "asc" } },
          wishlistItems: { include: { photo: true }, orderBy: { createdAt: "asc" } },
          albums: {
            include: { photos: { orderBy: { createdAt: "asc" } } },
            orderBy: { createdAt: "asc" },
          },
        },
      },
    },
  });

export async function submitPublicRsvp(
  db: Db,
  data: { slug: string; guestName: string; rsvpStatus: string; partySize?: number },
) {
  const profile = await db.weddingProfile.findUnique({ where: { slug: data.slug } });
  if (!profile) return null;
  const guests = await db.guest.findMany({ where: { userId: profile.userId } });
  const wanted = data.guestName.trim().toLowerCase();
  // SQLite Prisma has no case-insensitive filter — match in JS (guest lists are small).
  const guest = guests.find((g) => g.name.trim().toLowerCase() === wanted);
  if (!guest) return null;
  return db.guest.update({
    where: { id: guest.id },
    data: {
      rsvpStatus: data.rsvpStatus,
      ...(data.partySize ? { partySize: data.partySize } : {}),
    },
  });
}

export async function claimPublicWishlistItem(
  db: Db,
  data: { slug: string; itemId: string; guestName: string },
) {
  const profile = await db.weddingProfile.findUnique({ where: { slug: data.slug } });
  if (!profile) return null;
  const item = await db.wishlistItem.findFirst({
    where: { id: data.itemId, userId: profile.userId },
  });
  if (!item) return null;
  if (item.claimedByName) return "taken";
  return db.wishlistItem.update({
    where: { id: item.id },
    data: { claimedByName: data.guestName.trim(), claimedAt: new Date() },
  });
}

// ---------- Invitations ----------
export const listInvitations = (db: Db, userId: string) =>
  db.invitation.findMany({
    where: { userId },
    include: { event: true },
    orderBy: { createdAt: "asc" },
  });

export const getInvitation = (db: Db, userId: string, id: string) =>
  db.invitation.findFirst({ where: { id, userId }, include: { event: true } });

export async function createInvitation(
  db: Db,
  userId: string,
  data: { eventId: string; headline: string; message?: string | null },
) {
  const event = await db.event.findFirst({ where: { id: data.eventId, userId } });
  if (!event) return null;
  return db.invitation.create({ data: { ...data, userId }, include: { event: true } });
}

export async function updateInvitation(
  db: Db,
  userId: string,
  id: string,
  data: Partial<{ eventId: string; headline: string; message: string | null }>,
) {
  const existing = await db.invitation.findFirst({ where: { id, userId } });
  if (!existing) return null;
  if (data.eventId) {
    const event = await db.event.findFirst({ where: { id: data.eventId, userId } });
    if (!event) return null;
  }
  return db.invitation.update({ where: { id }, data, include: { event: true } });
}

export async function deleteInvitation(db: Db, userId: string, id: string) {
  const { count } = await db.invitation.deleteMany({ where: { id, userId } });
  return count > 0;
}

// ---------- Wishlist ----------
export const listWishlistItems = (db: Db, userId: string) =>
  db.wishlistItem.findMany({
    where: { userId },
    include: { photo: true },
    orderBy: { createdAt: "asc" },
  });

export const getWishlistItem = (db: Db, userId: string, id: string) =>
  db.wishlistItem.findFirst({ where: { id, userId }, include: { photo: true } });

export async function createWishlistItem(
  db: Db,
  userId: string,
  data: { name: string; priceNaira: number; photoId?: string | null },
) {
  if (data.photoId) {
    const photo = await db.photo.findFirst({ where: { id: data.photoId, userId } });
    if (!photo) return null;
  }
  return db.wishlistItem.create({ data: { ...data, userId } });
}

export async function updateWishlistItem(
  db: Db,
  userId: string,
  id: string,
  data: Partial<{ name: string; priceNaira: number; photoId: string | null; claimedByName: string | null }>,
) {
  const existing = await db.wishlistItem.findFirst({ where: { id, userId } });
  if (!existing) return null;
  if (data.photoId) {
    const photo = await db.photo.findFirst({ where: { id: data.photoId, userId } });
    if (!photo) return null;
  }
  const { claimedByName, ...rest } = data;
  return db.wishlistItem.update({
    where: { id },
    data: {
      ...rest,
      ...(claimedByName !== undefined
        ? { claimedByName, claimedAt: claimedByName ? new Date() : null }
        : {}),
    },
  });
}

export async function deleteWishlistItem(db: Db, userId: string, id: string) {
  const { count } = await db.wishlistItem.deleteMany({ where: { id, userId } });
  return count > 0;
}

// ---------- Photobook (albums & photos) ----------
export const listAlbums = (db: Db, userId: string) =>
  db.album.findMany({
    where: { userId },
    include: { photos: { orderBy: { createdAt: "asc" } } },
    orderBy: { createdAt: "asc" },
  });

export const getAlbum = (db: Db, userId: string, id: string) =>
  db.album.findFirst({ where: { id, userId }, include: { photos: true } });

export const createAlbum = (db: Db, userId: string, data: { name: string }) =>
  db.album.create({ data: { ...data, userId } });

export async function updateAlbum(
  db: Db,
  userId: string,
  id: string,
  data: Partial<{ name: string }>,
) {
  const existing = await db.album.findFirst({ where: { id, userId } });
  if (!existing) return null;
  return db.album.update({ where: { id }, data });
}

export async function deleteAlbum(db: Db, userId: string, id: string) {
  const { count } = await db.album.deleteMany({ where: { id, userId } });
  return count > 0;
}

export const listPhotos = (db: Db, userId: string) =>
  db.photo.findMany({ where: { userId }, orderBy: { createdAt: "asc" } });

export async function createPhoto(
  db: Db,
  userId: string,
  data: {
    albumId?: string | null;
    filename: string;
    originalName: string;
    mimeType: string;
    caption?: string | null;
  },
) {
  if (data.albumId) {
    const album = await db.album.findFirst({ where: { id: data.albumId, userId } });
    if (!album) return null;
  }
  return db.photo.create({ data: { ...data, userId } });
}

export async function deletePhoto(db: Db, userId: string, id: string) {
  const photo = await db.photo.findFirst({ where: { id, userId } });
  if (!photo) return null;
  await db.photo.delete({ where: { id } });
  return photo; // caller removes the file from disk
}

// ---------- Wedding party ----------
export const listPartyMembers = (db: Db, userId: string) =>
  db.weddingPartyMember.findMany({
    where: { userId },
    include: { photo: true },
    orderBy: { createdAt: "asc" },
  });

export const getPartyMember = (db: Db, userId: string, id: string) =>
  db.weddingPartyMember.findFirst({ where: { id, userId }, include: { photo: true } });

export async function createPartyMember(
  db: Db,
  userId: string,
  data: { name: string; role: string; photoId?: string | null },
) {
  if (data.photoId) {
    const photo = await db.photo.findFirst({ where: { id: data.photoId, userId } });
    if (!photo) return null;
  }
  return db.weddingPartyMember.create({ data: { ...data, userId } });
}

export async function updatePartyMember(
  db: Db,
  userId: string,
  id: string,
  data: Partial<{ name: string; role: string; photoId: string | null }>,
) {
  const existing = await db.weddingPartyMember.findFirst({ where: { id, userId } });
  if (!existing) return null;
  if (data.photoId) {
    const photo = await db.photo.findFirst({ where: { id: data.photoId, userId } });
    if (!photo) return null;
  }
  return db.weddingPartyMember.update({ where: { id }, data });
}

export async function deletePartyMember(db: Db, userId: string, id: string) {
  const { count } = await db.weddingPartyMember.deleteMany({ where: { id, userId } });
  return count > 0;
}
