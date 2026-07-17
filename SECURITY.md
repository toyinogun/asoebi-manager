# AsoEbi Manager — Security (OWASP Top 10, 2021)

How each OWASP Top 10 category is mitigated, with the implementing files.
Verified by `tests/security/security.test.ts` and
`tests/security/phase2-security.test.ts` (run with `npm run test:security`
against a live server) plus `tests/unit/crud.test.ts` and
`tests/unit/phase2-crud.test.ts`.

## A01: Broken Access Control

- Every API handler validates the session first and returns 401 without one:
  `requireUser()` in `src/lib/api-helpers.ts`, enforced for all resources in
  `src/lib/crud-route.ts`, the aso-ebi member routes, and the Phase 2 routes
  (`src/app/api/checklist`, `/invitations`, `/wishlist`, `/albums`, `/party`,
  `/photos`, `/profile`).
- All data is scoped per user — no IDOR: every query in `src/lib/services.ts`
  filters by `{ id, userId }`, so another user's id behaves like a missing id
  (404). Cross-tenant references are also checked: a guest cannot be assigned
  to another user's table (`ownsTable`), a cash gift cannot link to another
  user's event, and a Phase 2 invitation/wishlist/party record cannot
  reference another user's event or photo (ownership re-checked in
  `createInvitation`/`createWishlistItem`/`createPartyMember`/`upsertWeddingProfile`
  in `src/lib/services.ts`).
- The **only** unauthenticated routes are the public wedding site
  (`/w/[slug]` and `/w/[slug]/invite/[id]`), its RSVP submission
  (`/api/public/rsvp`), wishlist claiming (`/api/public/wishlist-claim`) and
  read-only public photo serving (`/api/public/photos/[id]`). Each is
  Zod-validated and (for the POST endpoints) rate-limited. Everything else
  stays session-gated and user-scoped.
- Pages redirect unauthenticated visitors: `src/proxy.ts` (optimistic cookie
  check, matcher extended to all Phase 2 pages) plus real server-side session
  checks in `src/app/(app)/layout.tsx`, `dashboard/page.tsx` and
  `export/page.tsx`.

## A02: Cryptographic Failures

- Passwords are hashed by Better Auth's default scrypt implementation — never
  stored or logged in plaintext: `src/lib/auth.ts`.
- Sessions are random tokens in `HttpOnly`, `SameSite=Lax` cookies (Better
  Auth defaults; `Secure` is applied automatically when served over HTTPS).
- Secrets live in `.env` (gitignored); `.env.example` is committed with
  placeholders only. No secrets in source code.

## A03: Injection

- Database access is exclusively Prisma Client parameterized queries — no
  `$queryRawUnsafe`/string-built SQL anywhere: `src/lib/services.ts`,
  `src/lib/prisma.ts`.
- All input is validated with Zod before touching the database:
  `src/lib/schemas.ts`, wired in `parseBody()` (`src/lib/api-helpers.ts`).
  Public payloads (`publicRsvpSchema`, `publicWishlistClaimSchema`) and the
  slug (`^[a-z0-9]+(?:-[a-z0-9]+)*$`) are validated the same way.
- File uploads (`src/app/api/photos/route.ts`, `src/lib/uploads.ts`) are
  hardened: filenames are generated server-side (`randomUUID`), the client
  name is rejected if it contains path separators / `..` / NUL
  (`isSafeOriginalName`), only an image MIME allowlist is accepted, the bytes
  are magic-byte sniffed (`looksLikeImage`) so a renamed non-image is rejected,
  size is capped at 5 MB, and every path is resolved and confined to the
  `uploads/` directory (`resolveUploadPath`) — no path traversal on read or
  write.
- XSS: React auto-escaping (no `dangerouslySetInnerHTML` in the codebase) plus
  a restrictive Content-Security-Policy in `next.config.ts`.

## A04: Insecure Design

- Deny-by-default handlers: authenticate → validate → user-scoped query, built
  once in `src/lib/crud-route.ts` so no endpoint can forget a step.
- Tenancy is modeled in the schema: every app table carries `userId` with
  `onDelete: Cascade` to the owning user: `prisma/schema.prisma`.
- Bounded inputs by design (name/note lengths, ₦ amounts capped, party size
  1–50): `src/lib/schemas.ts`.

## A05: Security Misconfiguration

- Security headers on every response — `Content-Security-Policy`,
  `X-Content-Type-Options: nosniff`, `X-Frame-Options: DENY`,
  `Referrer-Policy: strict-origin-when-cross-origin`: `next.config.ts`.
- Generic error envelopes with no stack traces or internals:
  `src/lib/api-helpers.ts` (`badRequest`/`notFound`/`serverError`).
- TypeScript strict mode: `tsconfig.json`.

## A06: Vulnerable and Outdated Components

- Current major versions (Next.js 16, Prisma 7, Better Auth 1.6, Zod 4) and a
  committed lockfile: `package.json`, `package-lock.json`.
- Gate: `npm audit` must report 0 high and 0 critical vulnerabilities.

## A07: Identification and Authentication Failures

- Email/password auth handled by Better Auth with a minimum password length of
  8: `src/lib/auth.ts`; auth routes exposed only via
  `src/app/api/auth/[...all]/route.ts`.
- Rate limiting on auth endpoints (5 requests / 10 s on `/sign-in/email` and
  `/sign-up/email`, 100 / 10 s globally) returning 429: `rateLimit` in
  `src/lib/auth.ts`.
- The public (unauthenticated) POST endpoints — `/api/public/rsvp` and
  `/api/public/wishlist-claim` — use the same fixed-window approach
  (`src/lib/rate-limit.ts`, keyed by client IP + route, 5 / 60 s) and return
  429 when exceeded, so anonymous RSVP/claim spam is bounded.
- Sessions are validated server-side on every request (`auth.api.getSession`),
  and sign-out revokes the session server-side.

## A08: Software and Data Integrity Failures

- CSRF protection per Better Auth docs: origin checking is enabled (default,
  not disabled in `src/lib/auth.ts`) and session cookies are `SameSite=Lax`;
  the browser client sends same-origin requests only.
- No third-party CDN scripts — `script-src 'self'` in the CSP
  (`next.config.ts`); dependencies are pinned via `package-lock.json`.
- Schema changes are versioned migrations: `prisma/migrations/`.

## A09: Security Logging and Monitoring Failures

- API failures are logged server-side with full context while clients receive
  only generic messages: `console.error` in the catch paths of
  `src/lib/crud-route.ts` and `src/app/api/aso-ebi/[id]/members/route.ts`.
- Better Auth logs authentication errors server-side; sessions record
  `ipAddress` and `userAgent` (`Session` model in `prisma/schema.prisma`).

## A10: Server-Side Request Forgery (SSRF)

- The server never fetches user-supplied URLs — there are no outbound HTTP
  requests driven by request data anywhere in `src/`.
- Photo uploads are stored and served from the local filesystem only: the
  server writes to and reads from the confined `uploads/` directory
  (`src/lib/uploads.ts`), never from a client-supplied path or URL, and images
  are served by database id through `/api/public/photos/[id]` (the filename
  comes from the DB, is server-generated, and is still re-confined to the
  upload dir before any read). `img-src` is restricted to `'self' blob: data:`
  in the CSP (`next.config.ts`), so the public site's `<img src>` values all
  resolve same-origin.
