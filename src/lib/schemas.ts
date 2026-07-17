import { z } from "zod";

export const GUEST_CATEGORIES = [
  "FAMILY",
  "FRIENDS",
  "COLLEAGUES",
  "VILLAGE",
] as const;
export const RSVP_STATUSES = ["PENDING", "ATTENDING", "DECLINED"] as const;
export const EVENT_TYPES = [
  "INTRODUCTION",
  "TRADITIONAL",
  "WHITE_WEDDING",
  "RECEPTION",
  "THANKSGIVING",
] as const;
export const VENDOR_CATEGORIES = [
  "CATERER",
  "MC",
  "DJ",
  "LIVE_BAND",
  "DECORATOR",
  "PHOTOGRAPHER",
  "MAKEUP",
  "OTHER",
] as const;
export const PAYMENT_STATUSES = ["UNPAID", "PARTIAL", "PAID"] as const;
export const GIFT_METHODS = ["SPRAY", "TRANSFER", "ENVELOPE"] as const;

const name = z.string().trim().min(1).max(200);
const naira = z.number().int().nonnegative().max(1_000_000_000);
const phone = z.string().trim().max(30).optional();
const note = z.string().trim().max(2000).optional();

export const guestCreateSchema = z.object({
  name,
  phone,
  category: z.enum(GUEST_CATEGORIES),
  rsvpStatus: z.enum(RSVP_STATUSES).optional(),
  partySize: z.number().int().min(1).max(50).optional(),
  tableId: z.string().max(64).nullable().optional(),
});
export const guestUpdateSchema = guestCreateSchema.partial();

export const asoEbiGroupCreateSchema = z.object({
  name,
  fabric: z.string().trim().min(1).max(200),
  priceNaira: naira,
});
export const asoEbiGroupUpdateSchema = asoEbiGroupCreateSchema.partial();

export const asoEbiMemberCreateSchema = z.object({
  name,
  paymentStatus: z.enum(PAYMENT_STATUSES).optional(),
  amountPaidNaira: naira.optional(),
});
export const asoEbiMemberUpdateSchema = asoEbiMemberCreateSchema.partial();

export const eventCreateSchema = z.object({
  name,
  type: z.enum(EVENT_TYPES),
  date: z.iso.datetime(),
  venue: z.string().trim().min(1).max(300),
  notes: note,
});
export const eventUpdateSchema = eventCreateSchema.partial();

export const vendorCreateSchema = z.object({
  name,
  category: z.enum(VENDOR_CATEGORIES),
  budgetNaira: naira,
  paidNaira: naira.optional(),
  phone,
  notes: note,
});
export const vendorUpdateSchema = vendorCreateSchema.partial();

export const cashGiftCreateSchema = z.object({
  giverName: name,
  amountNaira: naira,
  method: z.enum(GIFT_METHODS),
  note,
  eventId: z.string().max(64).nullable().optional(),
});
export const cashGiftUpdateSchema = cashGiftCreateSchema.partial();

export const tableCreateSchema = z.object({
  name,
  capacity: z.number().int().min(1).max(100),
});
export const tableUpdateSchema = tableCreateSchema.partial();
