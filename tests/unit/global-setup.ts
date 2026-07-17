import { execSync } from "node:child_process";
import { rmSync } from "node:fs";
import path from "node:path";

const TEST_DB = path.resolve(__dirname, "../../prisma/test.db");

// Fresh schema in a dedicated SQLite file so unit tests never touch dev data.
export default function setup() {
  rmSync(TEST_DB, { force: true });
  execSync('npx prisma db push --url "file:./prisma/test.db"', {
    cwd: path.resolve(__dirname, "../.."),
    stdio: "inherit",
  });
}
