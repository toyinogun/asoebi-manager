# Context7 evidence — Phase 2 (fetched 2026-07-17)

Docs fetched via Context7 MCP before coding, per SPEC.md rules of engagement.

## Next.js 16 (`/vercel/next.js`)

- Route handlers read multipart uploads with `await request.formData()`;
  `formData.get("file")` returns a `File` (web API). No body-parser config needed.
- Serving files from disk: `open()` from `node:fs/promises` +
  `new Response(file.readableWebStream(), { headers: { "Content-Type": ... } })`.
- `next/font/google`: import font, pass `{ subsets, variable, display: "swap" }`,
  put `font.variable` on `<html className>`; use the CSS variable from Tailwind.
- Also cross-checked local `node_modules/next/dist/docs/01-app` (Next 16 fork).

## Prisma 7 (`/prisma/web`)

- `prisma.config.ts` with `defineConfig({ schema, migrations: { path, seed }, datasource: { url: env("DATABASE_URL") } })`
  is the v7 pattern (already used in this repo).
- The `adapter` property was REMOVED in v7 — driver adapters for migrations work
  automatically; `prisma migrate dev` works directly against the SQLite URL.
- No Prisma enums on SQLite — string fields validated by Zod (existing repo pattern).
- Case-insensitive string filters (`mode: "insensitive"`) are not supported on
  SQLite → public RSVP guest-name matching compares lowercased names in JS.

## axe-core (`/dequelabs/axe-core`)

- Results object: `results.violations[]`, each with `id`, `impact`
  (`minor|moderate|serious|critical`), `nodes[]`. Filter
  `violations.filter(v => v.impact === "critical")` for the critical count.
- `@axe-core/playwright`: `new AxeBuilder({ page }).analyze()` returns that shape.

## Better Auth 1.6

- Rate limiting: `rateLimit: { enabled, window (seconds), max, storage: "memory", customRules }`
  (already configured in `src/lib/auth.ts`). Public endpoints mirror this
  approach with an in-memory fixed-window limiter keyed by IP+route.

## Zod 4 / Vitest 4 / Playwright 1.61 / Tailwind 4

- Existing repo patterns reused verbatim (`z.object`, `safeParse`,
  `z.iso.datetime()`; vitest `defineConfig` with `include`/`globalSetup`;
  Playwright projects with storageState; Tailwind 4 CSS-first `@theme` in
  `globals.css`). Tailwind 4: fonts wired by declaring
  `--font-display: var(--font-playfair)` inside `@theme inline`.

## Lighthouse

- CLI: `npx lighthouse <url> --only-categories=accessibility,best-practices
  --output=json --chrome-flags="--headless=new"`; scores are
  `categories.<id>.score` (0–1, ×100 for the reported number). `CHROME_PATH`
  can point at Playwright's Chromium binary.
