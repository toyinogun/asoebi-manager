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

## Wedding checklist with dashboard progress (Phase 2)

Default Nigerian wedding to-do list (bride price list, aso-ebi order,
souvenirs…) with optional due dates and a completion toggle. The dashboard
gains a progress summary card: checklist %, RSVP counts (attending / pending /
declined), budget-vs-paid and wishlist gifts claimed.

- Page (progress bar, starter-task empty state, loading skeleton): `src/app/(app)/checklist/page.tsx`
- Dashboard summary card: `src/app/(app)/dashboard/page.tsx`
- API: `src/app/api/checklist/route.ts`, `src/app/api/checklist/[id]/route.ts`
- Services: `listChecklistTasks`/`createChecklistTask`/`updateChecklistTask`/`deleteChecklistTask` in `src/lib/services.ts`
- Validation: `checklistTaskCreateSchema`/`checklistTaskUpdateSchema` in `src/lib/schemas.ts`
- Model: `ChecklistTask` in `prisma/schema.prisma`

## Public wedding website at `/w/[slug]` (Phase 2)

Editorial, photo-forward public site: hero image + live countdown, couple
story, event timeline, wedding party, photo gallery, gift wishlist and an RSVP
form. Unauthenticated visitors submit an RSVP by matching their invited name,
which updates `rsvpStatus` in the dashboard. Unknown slugs return 404. Managed
from a settings page (address/slug, couple names, story, date, hero upload).

- Public page: `src/app/w/[slug]/page.tsx`
- Client widgets (countdown, RSVP form, wishlist claim, share): `src/components/public-widgets.tsx`
- Settings page: `src/app/(app)/website/page.tsx`
- Profile API (upsert, unique slug): `src/app/api/profile/route.ts`
- Public RSVP API (unauthenticated, rate-limited): `src/app/api/public/rsvp/route.ts`
- Services: `getWeddingProfile`/`upsertWeddingProfile`/`getPublicWeddingSite`/`submitPublicRsvp` in `src/lib/services.ts`
- Validation: `weddingProfileUpsertSchema`/`publicRsvpSchema` in `src/lib/schemas.ts`
- Model: `WeddingProfile` in `prisma/schema.prisma`

## Digital invitations (Phase 2)

Per-event invite card with a shareable link and a WhatsApp share URL (`wa.me`
with prefilled text), plus copy-link. Per-guest RSVP tracking counts are
surfaced on the guests page.

- Public invite card: `src/app/w/[slug]/invite/[id]/page.tsx`
- Manager page: `src/app/(app)/invitations/page.tsx`
- API: `src/app/api/invitations/route.ts`, `src/app/api/invitations/[id]/route.ts`
- Services: `listInvitations`/`createInvitation`/`updateInvitation`/`deleteInvitation` in `src/lib/services.ts`
- Validation: `invitationCreateSchema`/`invitationUpdateSchema` in `src/lib/schemas.ts`
- Model: `Invitation` in `prisma/schema.prisma`

## Gift wishlist, claimable from the public site (Phase 2)

Items with name, Naira price, optional photo and claimed-by-guest status.
Guests claim items on the public site (double-claim returns 409); the couple
sees who claimed what and can unclaim.

- Manager page: `src/app/(app)/wishlist/page.tsx`
- Public claiming: `WishlistSection` in `src/components/public-widgets.tsx`
- API: `src/app/api/wishlist/route.ts`, `src/app/api/wishlist/[id]/route.ts`
- Public claim API (unauthenticated, rate-limited): `src/app/api/public/wishlist-claim/route.ts`
- Services: `listWishlistItems`/`createWishlistItem`/`updateWishlistItem`/`deleteWishlistItem`/`claimPublicWishlistItem` in `src/lib/services.ts`
- Validation: `wishlistItemCreateSchema`/`wishlistItemUpdateSchema`/`publicWishlistClaimSchema` in `src/lib/schemas.ts`
- Model: `WishlistItem` in `prisma/schema.prisma`

## Photobook with local uploads (Phase 2)

Albums with locally stored image uploads. Filenames are generated server-side,
non-image MIME types and fake images (magic-byte sniffed) are rejected, and
files are served only from a controlled local directory. Shown in the
dashboard and the public gallery.

- Manager page: `src/app/(app)/photos/page.tsx`
- Upload API (multipart, validated): `src/app/api/photos/route.ts`, delete `src/app/api/photos/[id]/route.ts`
- Public serving (by id, from the controlled dir): `src/app/api/public/photos/[id]/route.ts`
- Upload safety helpers: `src/lib/uploads.ts` (dir `uploads/`, gitignored)
- Services: `listAlbums`/`createAlbum`/…, `createPhoto`/`deletePhoto` in `src/lib/services.ts`
- Validation: `albumCreateSchema`/`albumUpdateSchema` in `src/lib/schemas.ts`
- Models: `Album`, `Photo` in `prisma/schema.prisma`

## Wedding party (Phase 2)

Roles (chief bridesmaid, best man, bridesmaid, groomsman, little bride, page
boy, flower girl) with names and optional photos, shown in the dashboard and
on the public site.

- Manager page: `src/app/(app)/party/page.tsx`
- API: `src/app/api/party/route.ts`, `src/app/api/party/[id]/route.ts`
- Services: `listPartyMembers`/`createPartyMember`/`updatePartyMember`/`deletePartyMember` in `src/lib/services.ts`
- Validation: `partyMemberCreateSchema`/`partyMemberUpdateSchema` in `src/lib/schemas.ts`
- Model: `WeddingPartyMember` in `prisma/schema.prisma`

## Design (Phase 2)

Editorial premium direction: serif display headings (Fraunces via
`next/font`), a photo-forward public site, designed empty and loading states on
every list view (`EmptyState`/`LoadingRows` in `src/components/ui.tsx`), Naira
formatted as `₦1,250,000` everywhere (`naira()` in `src/lib/client-api.ts`),
and a responsive app shell (sidebar → mobile top bar) with no horizontal
scrolling at 390 / 768 / 1440px.

## Demo seed data (two users, realistic Nigerian sample data)

- Seed script: `prisma/seed.ts` (runs via `npx prisma db seed`; idempotent —
  safe to run twice). Includes a demo couple (Adaeze & Emeka) with a fully
  populated public wedding site at `/w/adaeze-and-emeka`: checklist, wishlist,
  photobook, wedding party and invitations. Local seed images are generated by
  `prisma/seed-assets.ts` (dependency-free PNG encoder).
- Demo accounts: `adaeze@demo.ng` / `AsoEbi2026!` and `funmi@demo.ng` / `AsoEbi2026!`

## Tests

- Unit tests (CRUD + scoping for all entities incl. Phase 2, and upload-safety
  helpers): `tests/unit/crud.test.ts`, `tests/unit/phase2-crud.test.ts`
  (config `vitest.config.ts`, setup `tests/unit/global-setup.ts`) — 27 tests
- Security suite (401/403, IDOR, 400 validation, 429 rate limit, upload
  hardening, unknown-slug 404, no stack leaks): `tests/security/security.test.ts`,
  `tests/security/phase2-security.test.ts` (config `vitest.security.config.ts`) — 85 tests
- Playwright e2e (auth, per-feature flows, public RSVP/claim/upload, invite
  card, axe-core scans, responsive screenshots to `screenshots/`):
  `e2e/*.spec.ts`, `e2e/auth.setup.ts`, config `playwright.config.ts`
- Context7 docs evidence: `docs/context7/phase2-docs-evidence.md`
