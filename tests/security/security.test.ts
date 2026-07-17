import { beforeAll, describe, expect, it } from "vitest";

// Live-server security suite. Requires the app on BASE with the demo seed
// loaded (npx prisma db seed). Runs sequentially — the rate-limit test is last.
const BASE = process.env.SECURITY_BASE_URL ?? "http://localhost:3000";

const USER_A = { email: "adaeze@demo.ng", password: "AsoEbi2026!" };
const USER_B = { email: "funmi@demo.ng", password: "AsoEbi2026!" };

const PROTECTED_COLLECTIONS = [
  "/api/guests",
  "/api/aso-ebi",
  "/api/events",
  "/api/vendors",
  "/api/gifts",
  "/api/tables",
];

const FAKE_ID = "nonexistent-id-123";
const PROTECTED_REQUESTS: Array<[string, string]> = [
  ...PROTECTED_COLLECTIONS.flatMap((p): Array<[string, string]> => [
    ["GET", p],
    ["POST", p],
    ["PATCH", `${p}/${FAKE_ID}`],
    ["DELETE", `${p}/${FAKE_ID}`],
  ]),
  ["GET", `/api/guests/${FAKE_ID}`],
  ["GET", `/api/vendors/${FAKE_ID}`],
  ["GET", `/api/events/${FAKE_ID}`],
  ["POST", `/api/aso-ebi/${FAKE_ID}/members`],
  ["PATCH", `/api/aso-ebi/members/${FAKE_ID}`],
  ["DELETE", `/api/aso-ebi/members/${FAKE_ID}`],
];

async function signIn(user: { email: string; password: string }) {
  const res = await fetch(`${BASE}/api/auth/sign-in/email`, {
    method: "POST",
    headers: { "Content-Type": "application/json", Origin: BASE },
    body: JSON.stringify(user),
  });
  expect(res.status, `sign-in for ${user.email}`).toBe(200);
  const cookie = res.headers
    .getSetCookie()
    .map((c) => c.split(";")[0])
    .join("; ");
  expect(cookie).toContain("session_token");
  return cookie;
}

function authed(cookie: string, method: string, path: string, body?: unknown) {
  return fetch(`${BASE}${path}`, {
    method,
    headers: {
      "Content-Type": "application/json",
      Origin: BASE,
      Cookie: cookie,
    },
    body: body === undefined ? undefined : JSON.stringify(body),
  });
}

let cookieA = "";
let cookieB = "";

describe("authentication required on every protected API route", () => {
  it.each(PROTECTED_REQUESTS)(
    "%s %s returns 401/403 without a session",
    async (method, path) => {
      const res = await fetch(`${BASE}${path}`, {
        method,
        headers: { "Content-Type": "application/json" },
        body: method === "GET" ? undefined : JSON.stringify({}),
      });
      expect([401, 403]).toContain(res.status);
    },
  );
});

describe("per-user data isolation (no IDOR)", () => {
  beforeAll(async () => {
    cookieA = await signIn(USER_A);
    cookieB = await signIn(USER_B);
  });

  it("user A cannot read, modify or delete user B's guest by id", async () => {
    const listRes = await authed(cookieB, "GET", "/api/guests");
    const { data: guests } = (await listRes.json()) as { data: { id: string }[] };
    expect(guests.length).toBeGreaterThan(0);
    const guestId = guests[0].id;

    const read = await authed(cookieA, "GET", `/api/guests/${guestId}`);
    expect([403, 404]).toContain(read.status);
    const patch = await authed(cookieA, "PATCH", `/api/guests/${guestId}`, {
      name: "Hacked",
    });
    expect([403, 404]).toContain(patch.status);
    const del = await authed(cookieA, "DELETE", `/api/guests/${guestId}`);
    expect([403, 404]).toContain(del.status);

    // B's guest is untouched.
    const still = await authed(cookieB, "GET", `/api/guests/${guestId}`);
    expect(still.status).toBe(200);
  });

  it("user A cannot access user B's vendor by id", async () => {
    const listRes = await authed(cookieB, "GET", "/api/vendors");
    const { data: vendors } = (await listRes.json()) as { data: { id: string }[] };
    const vendorId = vendors[0].id;

    for (const [method, body] of [
      ["GET", undefined],
      ["PATCH", { paidNaira: 1 }],
      ["DELETE", undefined],
    ] as const) {
      const res = await authed(cookieA, method, `/api/vendors/${vendorId}`, body);
      expect([403, 404]).toContain(res.status);
    }
  });

  it("user A cannot access user B's event by id", async () => {
    const listRes = await authed(cookieB, "GET", "/api/events");
    const { data: events } = (await listRes.json()) as { data: { id: string }[] };
    const eventId = events[0].id;

    for (const [method, body] of [
      ["GET", undefined],
      ["PATCH", { venue: "Hacked" }],
      ["DELETE", undefined],
    ] as const) {
      const res = await authed(cookieA, method, `/api/events/${eventId}`, body);
      expect([403, 404]).toContain(res.status);
    }
  });

  it("user A's lists never contain user B's records", async () => {
    const [aGuests, bGuests] = await Promise.all([
      authed(cookieA, "GET", "/api/guests").then((r) => r.json()),
      authed(cookieB, "GET", "/api/guests").then((r) => r.json()),
    ]);
    const aIds = new Set((aGuests.data as { id: string }[]).map((g) => g.id));
    for (const guest of bGuests.data as { id: string }[]) {
      expect(aIds.has(guest.id)).toBe(false);
    }
  });
});

describe("input validation", () => {
  it("rejects an empty guest payload with 400", async () => {
    const res = await authed(cookieA, "POST", "/api/guests", {});
    expect(res.status).toBe(400);
  });

  it("rejects a negative vendor budget with 400", async () => {
    const res = await authed(cookieA, "POST", "/api/vendors", {
      name: "Bad Vendor",
      category: "CATERER",
      budgetNaira: -5,
    });
    expect(res.status).toBe(400);
  });

  it("rejects an invalid event date with 400", async () => {
    const res = await authed(cookieA, "POST", "/api/events", {
      name: "Bad Event",
      type: "RECEPTION",
      date: "not-a-date",
      venue: "Nowhere",
    });
    expect(res.status).toBe(400);
  });

  it("rejects an unknown gift method with 400", async () => {
    const res = await authed(cookieA, "POST", "/api/gifts", {
      giverName: "Someone",
      amountNaira: 100,
      method: "BITCOIN",
    });
    expect(res.status).toBe(400);
  });

  it("rejects malformed JSON with 400", async () => {
    const res = await fetch(`${BASE}/api/guests`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Origin: BASE,
        Cookie: cookieA,
      },
      body: "{not json",
    });
    expect(res.status).toBe(400);
  });

  it("returns a generic error body with no stack traces", async () => {
    const res = await authed(cookieA, "POST", "/api/guests", {});
    const text = await res.text();
    expect(text).not.toMatch(/at\s+\w+.*\.ts/);
    expect(text).not.toContain("prisma");
    expect(text).not.toContain("Error:");
  });
});

describe("auth rate limiting", () => {
  it("returns 429 after repeated failed sign-in attempts", async () => {
    const statuses: number[] = [];
    for (let i = 0; i < 10; i++) {
      const res = await fetch(`${BASE}/api/auth/sign-in/email`, {
        method: "POST",
        headers: { "Content-Type": "application/json", Origin: BASE },
        body: JSON.stringify({
          email: "adaeze@demo.ng",
          password: `wrong-password-${i}`,
        }),
      });
      statuses.push(res.status);
    }
    expect(statuses).toContain(429);
    expect(statuses).not.toContain(200);
  });
});
