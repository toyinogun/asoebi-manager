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
