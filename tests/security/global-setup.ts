import { type ChildProcess, execSync, spawn } from "node:child_process";
import { rmSync } from "node:fs";
import path from "node:path";

// Self-sufficient live-server harness for the security suite. Mirrors how
// playwright.config.ts manages its webServer (`npm start`), but against a
// dedicated migrated + seeded SQLite file so the suite passes from a clean
// checkout with no server running.
const ROOT = path.resolve(__dirname, "../..");
const DB_FILE = path.join(ROOT, "prisma/security-test.db");
const DB_URL = "file:./prisma/security-test.db";
const BASE = "http://localhost:3000"; // matches the suite's default SECURITY_BASE_URL
const READY_PROBE = `${BASE}/w/adaeze-and-emeka`; // seeded public site → 200 when live+seeded

let server: ChildProcess | undefined;

async function waitForReady(url: string, timeoutMs: number) {
  const deadline = Date.now() + timeoutMs;
  let lastErr = "no response";
  while (Date.now() < deadline) {
    if (server?.exitCode != null) {
      throw new Error(`server exited early with code ${server.exitCode}`);
    }
    try {
      const res = await fetch(url);
      if (res.status === 200) return;
      lastErr = `status ${res.status}`;
    } catch (e) {
      lastErr = e instanceof Error ? e.message : String(e);
    }
    await new Promise((r) => setTimeout(r, 500));
  }
  throw new Error(`server not ready at ${url} after ${timeoutMs}ms (${lastErr})`);
}

export default async function setup() {
  const env = { ...process.env, DATABASE_URL: DB_URL };

  // Fresh dedicated DB via real migrations (also exercises `migrate deploy`),
  // then seed the demo data the security assertions depend on.
  rmSync(DB_FILE, { force: true });
  execSync("npx prisma migrate deploy", { cwd: ROOT, env, stdio: "inherit" });
  execSync("npx tsx prisma/seed.ts", { cwd: ROOT, env, stdio: "inherit" });

  // Build + start exactly like playwright's webServer. Detached so we can kill
  // the whole process group (npm -> next) on teardown, not just the npm wrapper.
  execSync("npm run build", { cwd: ROOT, env, stdio: "inherit" });
  server = spawn("npm", ["start"], { cwd: ROOT, env, stdio: "inherit", detached: true });

  await waitForReady(READY_PROBE, 120000);

  return () => {
    if (server?.pid) {
      try {
        process.kill(-server.pid, "SIGTERM");
      } catch {
        server.kill("SIGTERM");
      }
    }
  };
}
