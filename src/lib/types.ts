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
