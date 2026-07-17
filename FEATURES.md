# AsoEbi Manager — Features

A wedding management web app for the Nigerian/African market. Next.js 16 (App
Router, TypeScript, Tailwind CSS 4), SQLite via Prisma 7, Better Auth 1.6
(email/password). Everything runs locally — no cloud services.

## Authentication (email/password, secure session cookies)

- Server config (Better Auth + Prisma adapter, rate limiting): `src/lib/auth.ts`
- Auth API catch-all route: `src/app/api/auth/[...all]/route.ts`
- React client: `src/lib/auth-client.ts`
- Sign-in page: `src/app/(auth)/sign-in/page.tsx`
- Sign-up page: `src/app/(auth)/sign-up/page.tsx`
- Sign-out button: `src/components/sign-out-button.tsx`
- Page guard (redirect to `/sign-in`): `src/proxy.ts`
- Authenticated app shell with sidebar: `src/app/(app)/layout.tsx`

## Guest list with RSVP tracking and categories

Categories: family, friends, colleagues, village/hometown delegation.
RSVP: pending / attending / declined, with party size per invitation.

- Page: `src/app/(app)/guests/page.tsx`
- API: `src/app/api/guests/route.ts`, `src/app/api/guests/[id]/route.ts`
- Services: `listGuests`/`createGuest`/`updateGuest`/`deleteGuest` in `src/lib/services.ts`
- Validation: `guestCreateSchema`/`guestUpdateSchema` in `src/lib/schemas.ts`
- Model: `Guest` in `prisma/schema.prisma`

## Aso-ebi coordination (fabric groups, Naira prices, member payment status)

Fabric groups with price in Naira; members tracked as unpaid / partial / paid
with amount paid.

- Page: `src/app/(app)/aso-ebi/page.tsx`
- API: `src/app/api/aso-ebi/route.ts`, `src/app/api/aso-ebi/[id]/route.ts`,
  `src/app/api/aso-ebi/[id]/members/route.ts`, `src/app/api/aso-ebi/members/[id]/route.ts`
- Services: `listAsoEbiGroups`/`createAsoEbiGroup`/`updateAsoEbiGroup`/`deleteAsoEbiGroup`,
  `addAsoEbiMember`/`updateAsoEbiMember`/`deleteAsoEbiMember` in `src/lib/services.ts`
- Models: `AsoEbiGroup`, `AsoEbiMember` in `prisma/schema.prisma`

## Multi-event scheduling

Event types: introduction, traditional engagement, white wedding, reception,
thanksgiving — each with date/time, venue and notes.

- Page: `src/app/(app)/events/page.tsx`
- API: `src/app/api/events/route.ts`, `src/app/api/events/[id]/route.ts`
- Services: `listEvents`/`createEvent`/`updateEvent`/`deleteEvent` in `src/lib/services.ts`
- Model: `Event` in `prisma/schema.prisma`

## Vendor management with Naira budget tracking

Vendor categories: caterer, MC, DJ, live band, decorator, photographer,
makeup, other — with budget, amount paid and outstanding balance totals.

- Page (incl. budget totals): `src/app/(app)/vendors/page.tsx`
- API: `src/app/api/vendors/route.ts`, `src/app/api/vendors/[id]/route.ts`
- Services: `listVendors`/`createVendor`/`updateVendor`/`deleteVendor` in `src/lib/services.ts`
- Model: `Vendor` in `prisma/schema.prisma`

## Spraying / cash-gift log

Methods: spray, transfer, envelope — with giver, amount in Naira, optional
linked event and note; totals for money received and sprayed.

- Page: `src/app/(app)/gifts/page.tsx`
- API: `src/app/api/gifts/route.ts`, `src/app/api/gifts/[id]/route.ts`
- Services: `listCashGifts`/`createCashGift`/`updateCashGift`/`deleteCashGift` in `src/lib/services.ts`
- Model: `CashGift` in `prisma/schema.prisma`

## Seating chart

Tables with capacity, seat assignment/unassignment per guest, seats-filled
count and unassigned-guest list.

- Page: `src/app/(app)/seating/page.tsx`
- API: `src/app/api/tables/route.ts`, `src/app/api/tables/[id]/route.ts`
  (guest assignment via `PATCH /api/guests/[id]` with `tableId`)
- Services: `listTables`/`createTable`/`updateTable`/`deleteTable` in `src/lib/services.ts`
- Model: `SeatingTable` in `prisma/schema.prisma`

## Printable invitation-list export

Guest list grouped by category with party sizes, print button and print CSS.

- Page: `src/app/(app)/export/page.tsx`
- Print button: `src/components/print-button.tsx`
- Print styles: `src/app/globals.css`

## Dashboard

Live stats: guests/heads/attending, vendor budget vs paid, cash-gift total,
aso-ebi payment progress, upcoming events.

- Page: `src/app/(app)/dashboard/page.tsx`

## Demo seed data (two users, realistic Nigerian sample data)

- Seed script: `prisma/seed.ts` (runs via `npx prisma db seed`)
- Demo accounts: `adaeze@demo.ng` / `AsoEbi2026!` and `funmi@demo.ng` / `AsoEbi2026!`

## Tests

- Unit tests (CRUD for guests, vendors, aso-ebi, events, cash gifts + scoping):
  `tests/unit/crud.test.ts` (config `vitest.config.ts`, setup `tests/unit/global-setup.ts`)
- Security suite (401s, IDOR, 400 validation, 429 rate limit, no stack leaks):
  `tests/security/security.test.ts` (config `vitest.security.config.ts`)
- Playwright e2e (13 specs incl. auth flows and full-page screenshots to
  `screenshots/`): `e2e/*.spec.ts`, `e2e/auth.setup.ts`, config `playwright.config.ts`
