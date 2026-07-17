# Phase 2 Spec — AsoEbi Manager

Extend this repo (Next.js 16 App Router, TypeScript, Tailwind 4, Prisma 7 on
local SQLite, Better Auth 1.6, Vitest for unit/security tests, Playwright for
e2e) to a full African wedding platform with guest-facing features, WITHOUT
breaking what exists.

## Rules of engagement

- All current unit, security, and e2e tests must still pass at the end.
- Follow the existing layered pattern for every new entity:
  `src/lib/schemas.ts` (Zod) → `src/lib/services.ts` → `src/lib/crud-route.ts`
  → route handlers. Do not invent new patterns.
- All Prisma changes are additive migrations that keep the current seed
  loadable. Seed must be idempotent (safe to run twice).
- Commit after each completed feature with a descriptive message.
- Before coding with any library, fetch its current docs via the Context7 MCP
  tools: Next.js 16, Prisma 7, Better Auth, Tailwind 4, Zod, Playwright,
  Vitest, axe-core, Lighthouse. Docs win over memory.
- After generating screenshots, open and inspect them yourself; fix visual
  defects (overflow, misalignment, poor contrast, broken spacing) before
  proceeding.
- Update FEATURES.md and SECURITY.md in the same style as existing entries.
- Every test command must be runnable from a clean checkout with no pre-existing server; suites requiring HTTP must manage their  own server lifecycle. Runtime skips are forbidden — a test that cannot set up must fail."

## New features (each couple-scoped like existing entities)

1. **Wedding checklist** — `ChecklistTask` model seeded with default Nigerian
   wedding tasks, due dates, completion toggle. Dashboard gains a progress
   summary: checklist %, RSVP counts, budget vs paid totals.
2. **Public wedding website** at `/w/[slug]` — add slug, couple story, and
   hero image fields to the wedding profile. Page shows names, countdown,
   story, event schedule, photo gallery, and wedding party. Includes an RSVP
   form tied to invited guests that unauthenticated visitors can submit,
   updating `rsvpStatus` in the dashboard. Unknown slugs return 404.
3. **Digital invitations** — per-event invite card page with a shareable link
   and a WhatsApp share URL (`wa.me` with prefilled text). Per-guest RSVP
   tracking surfaced on the guests page.
4. **Wishlist** — items with name, Naira price, image, claimed-by-guest
   status; claimable from the public site.
5. **Photobook** — albums with locally stored uploads. Filenames sanitized,
   non-image MIME types rejected, files served only from a controlled local
   directory. Shown in dashboard and public gallery.
6. **Wedding party** — roles (bridesmaid, groomsman, little bride, etc.) with
   names and photos, shown in dashboard and on the public site.

## Design

Elevate toward an editorial premium aesthetic: serif display font for
headings via `next/font`; photo-forward public site; designed empty states
and loading states on every list view; Naira formatted as ₦1,250,000
everywhere; responsive at 390px, 768px, and 1440px with no horizontal
scrolling.

## Security (match the existing OWASP posture)

- The ONLY unauthenticated routes are: the public wedding site, its RSVP
  submission, and wishlist claiming — all Zod-validated and rate-limited
  using the same approach as auth.
- Everything else stays session-gated and user-scoped (no IDOR).
- Extend `tests/security` to prove all of the above, including: 401/403 on
  each new protected route unauthenticated, cross-user access returns
  403/404, unknown slug returns 404, path-traversal filename and non-image
  uploads rejected, repeated public RSVP submissions return 429.