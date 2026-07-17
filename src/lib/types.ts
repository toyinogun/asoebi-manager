// Client-side shapes of API resources (dates arrive as ISO strings).

export interface Guest {
  id: string;
  name: string;
  phone: string | null;
  category: string;
  rsvpStatus: string;
  partySize: number;
  tableId: string | null;
}

export interface AsoEbiMember {
  id: string;
  groupId: string;
  name: string;
  paymentStatus: string;
  amountPaidNaira: number;
}

export interface AsoEbiGroup {
  id: string;
  name: string;
  fabric: string;
  priceNaira: number;
  members: AsoEbiMember[];
}

export interface WeddingEvent {
  id: string;
  name: string;
  type: string;
  date: string;
  venue: string;
  notes: string | null;
}

export interface Vendor {
  id: string;
  name: string;
  category: string;
  budgetNaira: number;
  paidNaira: number;
  phone: string | null;
  notes: string | null;
}

export interface CashGift {
  id: string;
  giverName: string;
  amountNaira: number;
  method: string;
  note: string | null;
  eventId: string | null;
  createdAt: string;
  event?: { name: string } | null;
}

export interface SeatingTable {
  id: string;
  name: string;
  capacity: number;
  guests: Guest[];
}

// ---------- Phase 2 ----------

export interface ChecklistTask {
  id: string;
  title: string;
  dueDate: string | null;
  completed: boolean;
}

export interface WeddingProfile {
  id: string;
  slug: string;
  coupleNames: string;
  story: string | null;
  weddingDate: string | null;
  heroPhotoId: string | null;
}

export interface Invitation {
  id: string;
  eventId: string;
  headline: string;
  message: string | null;
  event: WeddingEvent;
}

export interface Photo {
  id: string;
  albumId: string | null;
  filename: string;
  originalName: string;
  mimeType: string;
  caption: string | null;
}

export interface WishlistItem {
  id: string;
  name: string;
  priceNaira: number;
  photoId: string | null;
  photo: Photo | null;
  claimedByName: string | null;
  claimedAt: string | null;
}

export interface Album {
  id: string;
  name: string;
  photos: Photo[];
}

export interface PartyMember {
  id: string;
  name: string;
  role: string;
  photoId: string | null;
  photo: Photo | null;
}
