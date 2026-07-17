import { beforeAll, describe, expect, it } from "vitest";

// Phase 2 live-server security suite. Requires the app on BASE with the demo
// seed loaded. Runs sequentially — rate-limit tests are last.
const BASE = process.env.SECURITY_BASE_URL ?? "http://localhost:3000";

const USER_A = { email: "adaeze@demo.ng", password: "AsoEbi2026!" }; // owns the demo site
const USER_B = { email: "funmi@demo.ng", password: "AsoEbi2026!" };

const FAKE_ID = "nonexistent-id-123";
const NEW_COLLECTIONS = [
  "/api/checklist",
  "/api/invitations",
  "/api/wishlist",
  "/api/albums",
  "/api/party",
];
const NEW_PROTECTED: Array<[string, string]> = [
  ...NEW_COLLECTIONS.flatMap((p): Array<[string, string]> => [
    ["GET", p],
    ["POST", p],
    ["PATCH", `${p}/${FAKE_ID}`],
    ["DELETE", `${p}/${FAKE_ID}`],
  ]),
  ["GET", "/api/profile"],
  ["PUT", "/api/profile"],
  ["GET", "/api/photos"],
  ["POST", "/api/photos"],
  ["DELETE", `/api/photos/${FAKE_ID}`],
];

async function signIn(user: { email: string; password: string }) {
  const res = await fetch(`${BASE}/api/auth/sign-in/email`, {
    method: "POST",
    headers: { "Content-Type": "application/json", Origin: BASE },
    body: JSON.stringify(user),
  });
  expect(res.status, `sign-in for ${user.email}`).toBe(200);
  return res.headers
    .getSetCookie()
    .map((c) => c.split(";")[0])
    .join("; ");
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

function pngFile(name: string, type = "image/png") {
  // Valid PNG magic bytes followed by junk — enough for the sniffer.
  const bytes = new Uint8Array([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a, 1, 2, 3]);
  return new File([bytes], name, { type });
}

async function upload(cookie: string, file: File) {
  const form = new FormData();
  form.append("file", file);
  return fetch(`${BASE}/api/photos`, {
    method: "POST",
    headers: { Origin: BASE, Cookie: cookie },
    body: form,
  });
}

let cookieA = "";
let cookieB = "";

describe("authentication required on every new protected route", () => {
  it.each(NEW_PROTECTED)(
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

describe("public wedding site exposure is exactly the three allowed routes", () => {
  it("serves the seeded public site to unauthenticated visitors", async () => {
    const res = await fetch(`${BASE}/w/adaeze-and-emeka`);
    expect(res.status).toBe(200);
    const html = await res.text();
    expect(html).toContain("Adaeze");
  });

  it("returns 404 for an unknown slug", async () => {
    const res = await fetch(`${BASE}/w/definitely-not-a-wedding`);
    expect(res.status).toBe(404);
  });

  it("returns 404 for a public RSVP against an unknown slug", async () => {
    const res = await fetch(`${BASE}/api/public/rsvp`, {
      method: "POST",
      headers: { "Content-Type": "application/json", Origin: BASE },
      body: JSON.stringify({
        slug: "definitely-not-a-wedding",
        guestName: "Anyone",
        rsvpStatus: "ATTENDING",
      }),
    });
    expect(res.status).toBe(404);
  });

  it("rejects an invalid public RSVP payload with 400", async () => {
    const res = await fetch(`${BASE}/api/public/rsvp`, {
      method: "POST",
      headers: { "Content-Type": "application/json", Origin: BASE },
      body: JSON.stringify({ slug: "adaeze-and-emeka", rsvpStatus: "MAYBE" }),
    });
    expect(res.status).toBe(400);
  });

  it("rejects an invalid wishlist claim payload with 400", async () => {
    const res = await fetch(`${BASE}/api/public/wishlist-claim`, {
      method: "POST",
      headers: { "Content-Type": "application/json", Origin: BASE },
      body: JSON.stringify({ slug: "adaeze-and-emeka" }),
    });
    expect(res.status).toBe(400);
  });

  it("returns 409 when claiming an already-claimed wishlist item", async () => {
    const site = await fetch(`${BASE}/w/adaeze-and-emeka`);
    expect(site.status).toBe(200);
    cookieA = cookieA || (await signIn(USER_A));
    const list = await authed(cookieA, "GET", "/api/wishlist");
    const { data } = (await list.json()) as {
      data: { id: string; claimedByName: string | null }[];
    };
    const claimed = data.find((i) => i.claimedByName);
    expect(claimed, "seed contains a claimed item").toBeTruthy();
    const res = await fetch(`${BASE}/api/public/wishlist-claim`, {
      method: "POST",
      headers: { "Content-Type": "application/json", Origin: BASE },
      body: JSON.stringify({
        slug: "adaeze-and-emeka",
        itemId: claimed!.id,
        guestName: "Second Claimer",
      }),
    });
    expect(res.status).toBe(409);
  });
});

describe("per-user isolation on new resources (no IDOR)", () => {
  beforeAll(async () => {
    cookieA = cookieA || (await signIn(USER_A));
    cookieB = await signIn(USER_B);
  });

  async function firstIdOf(path: string) {
    const res = await authed(cookieA, "GET", path);
    const { data } = (await res.json()) as { data: { id: string }[] };
    expect(data.length, `seeded data at ${path}`).toBeGreaterThan(0);
    return data[0].id;
  }

  it("user B cannot read, modify or delete user A's checklist task", async () => {
    const id = await firstIdOf("/api/checklist");
    for (const [method, body] of [
      ["GET", undefined],
      ["PATCH", { completed: true }],
      ["DELETE", undefined],
    ] as const) {
      const res = await authed(cookieB, method, `/api/checklist/${id}`, body);
      expect([403, 404]).toContain(res.status);
    }
  });

  it("user B cannot access user A's invitation", async () => {
    const id = await firstIdOf("/api/invitations");
    for (const [method, body] of [
      ["GET", undefined],
      ["PATCH", { headline: "Hacked" }],
      ["DELETE", undefined],
    ] as const) {
      const res = await authed(cookieB, method, `/api/invitations/${id}`, body);
      expect([403, 404]).toContain(res.status);
    }
  });

  it("user B cannot access user A's wishlist item", async () => {
    const id = await firstIdOf("/api/wishlist");
    for (const [method, body] of [
      ["GET", undefined],
      ["PATCH", { name: "Hacked" }],
      ["DELETE", undefined],
    ] as const) {
      const res = await authed(cookieB, method, `/api/wishlist/${id}`, body);
      expect([403, 404]).toContain(res.status);
    }
  });

  it("user B cannot access user A's album or wedding party member", async () => {
    const albumId = await firstIdOf("/api/albums");
    const memberId = await firstIdOf("/api/party");
    expect([403, 404]).toContain(
      (await authed(cookieB, "DELETE", `/api/albums/${albumId}`)).status,
    );
    expect([403, 404]).toContain(
      (await authed(cookieB, "PATCH", `/api/party/${memberId}`, { name: "X" })).status,
    );
  });

  it("user B cannot delete user A's photo", async () => {
    const res = await authed(cookieA, "GET", "/api/photos");
    const { data } = (await res.json()) as { data: { id: string }[] };
    expect(data.length).toBeGreaterThan(0);
    const del = await authed(cookieB, "DELETE", `/api/photos/${data[0].id}`);
    expect([403, 404]).toContain(del.status);
  });

  it("user B cannot take user A's website slug", async () => {
    const res = await authed(cookieB, "PUT", "/api/profile", {
      slug: "adaeze-and-emeka",
      coupleNames: "Slug Thief",
    });
    expect(res.status).toBe(400);
  });

  it("invitations cannot reference another user's event", async () => {
    const eventsB = await authed(cookieB, "GET", "/api/events");
    const { data } = (await eventsB.json()) as { data: { id: string }[] };
    const res = await authed(cookieA, "POST", "/api/invitations", {
      eventId: data[0].id,
      headline: "Cross-tenant invite",
    });
    expect([403, 404]).toContain(res.status);
  });
});

describe("upload hardening", () => {
  beforeAll(async () => {
    cookieA = cookieA || (await signIn(USER_A));
  });

  it("rejects a path-traversal filename with 400", async () => {
    const res = await upload(cookieA, pngFile("../../etc/passwd.png"));
    expect(res.status).toBe(400);
  });

  it("rejects a non-image MIME type with 400", async () => {
    const file = new File([new Uint8Array([1, 2, 3])], "notes.txt", {
      type: "text/plain",
    });
    const res = await upload(cookieA, file);
    expect(res.status).toBe(400);
  });

  it("rejects a fake image (image MIME, non-image bytes) with 400", async () => {
    const file = new File([new Uint8Array([0x4d, 0x5a, 0x90, 0x00])], "evil.png", {
      type: "image/png",
    });
    const res = await upload(cookieA, file);
    expect(res.status).toBe(400);
  });

  it("rejects an unauthenticated upload with 401", async () => {
    const form = new FormData();
    form.append("file", pngFile("ok.png"));
    const res = await fetch(`${BASE}/api/photos`, { method: "POST", body: form });
    expect([401, 403]).toContain(res.status);
  });
});

describe("public endpoint rate limiting", () => {
  it("returns 429 after repeated public RSVP submissions", async () => {
    const statuses: number[] = [];
    for (let i = 0; i < 8; i++) {
      const res = await fetch(`${BASE}/api/public/rsvp`, {
        method: "POST",
        headers: { "Content-Type": "application/json", Origin: BASE },
        body: JSON.stringify({
          slug: "adaeze-and-emeka",
          guestName: `Nobody ${i}`,
          rsvpStatus: "ATTENDING",
        }),
      });
      statuses.push(res.status);
    }
    expect(statuses).toContain(429);
  });

  it("returns 429 after repeated wishlist claim attempts", async () => {
    const statuses: number[] = [];
    for (let i = 0; i < 8; i++) {
      const res = await fetch(`${BASE}/api/public/wishlist-claim`, {
        method: "POST",
        headers: { "Content-Type": "application/json", Origin: BASE },
        body: JSON.stringify({
          slug: "adaeze-and-emeka",
          itemId: FAKE_ID,
          guestName: `Nobody ${i}`,
        }),
      });
      statuses.push(res.status);
    }
    expect(statuses).toContain(429);
  });
});
