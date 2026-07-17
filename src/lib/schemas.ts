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

// ---------- Phase 2 ----------

export const PARTY_ROLES = [
  "CHIEF_BRIDESMAID",
  "BEST_MAN",
  "BRIDESMAID",
  "GROOMSMAN",
  "LITTLE_BRIDE",
  "PAGE_BOY",
  "FLOWER_GIRL",
] as const;

export const checklistTaskCreateSchema = z.object({
  title: z.string().trim().min(1).max(300),
  dueDate: z.iso.datetime().nullable().optional(),
  completed: z.boolean().optional(),
});
export const checklistTaskUpdateSchema = checklistTaskCreateSchema.partial();

const slug = z
  .string()
  .trim()
  .toLowerCase()
  .regex(/^[a-z0-9]+(?:-[a-z0-9]+)*$/, "Use lowercase letters, numbers and dashes")
  .min(3)
  .max(60);

export const weddingProfileUpsertSchema = z.object({
  slug,
  coupleNames: z.string().trim().min(1).max(200),
  story: z.string().trim().max(5000).nullable().optional(),
  weddingDate: z.iso.datetime().nullable().optional(),
  heroPhotoId: z.string().max(64).nullable().optional(),
});

export const invitationCreateSchema = z.object({
  eventId: z.string().min(1).max(64),
  headline: z.string().trim().min(1).max(200),
  message: z.string().trim().max(2000).nullable().optional(),
});
export const invitationUpdateSchema = invitationCreateSchema.partial();

export const wishlistItemCreateSchema = z.object({
  name: z.string().trim().min(1).max(200),
  priceNaira: z.number().int().nonnegative().max(1_000_000_000),
  photoId: z.string().max(64).nullable().optional(),
});
export const wishlistItemUpdateSchema = wishlistItemCreateSchema
  .extend({ claimedByName: z.string().trim().max(200).nullable() })
  .partial();

export const albumCreateSchema = z.object({
  name: z.string().trim().min(1).max(200),
});
export const albumUpdateSchema = albumCreateSchema.partial();

export const partyMemberCreateSchema = z.object({
  name: z.string().trim().min(1).max(200),
  role: z.enum(PARTY_ROLES),
  photoId: z.string().max(64).nullable().optional(),
});
export const partyMemberUpdateSchema = partyMemberCreateSchema.partial();

// Public, unauthenticated payloads — strict by design.
export const publicRsvpSchema = z.object({
  slug,
  guestName: z.string().trim().min(1).max(200),
  rsvpStatus: z.enum(["ATTENDING", "DECLINED"]),
  partySize: z.number().int().min(1).max(50).optional(),
});

export const publicWishlistClaimSchema = z.object({
  slug,
  itemId: z.string().min(1).max(64),
  guestName: z.string().trim().min(1).max(200),
});
