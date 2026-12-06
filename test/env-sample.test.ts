import { readdirSync, readFileSync } from "node:fs";
import { join } from "node:path";

import { expect, it } from "vitest";

// `.env.sample` names every environment variable the section's code reads
// (the kit's site-code rule → Local environment), so `cp .env.sample
// .env.local` gives a working local setup. Sentry's variables are left out by
// the architecture rule (Sentry: production only), and the platform sets its
// own.
const NOT_IN_SAMPLE = new Set([
  "NEXT_RUNTIME",
  "NEXT_PUBLIC_VERCEL_ENV",
  "NEXT_PUBLIC_SENTRY_DSN",
  "SENTRY_AUTH_TOKEN",
  "SENTRY_ORG",
  "SENTRY_PROJECT",
]);

// Every TypeScript file of the code: the app, its components and libraries,
// and the root's configs.
const sources = (root: string): string[] =>
  readdirSync(root, { recursive: true, encoding: "utf8" })
    .filter((path) => /\.tsx?$/.test(path))
    .map((path) => readFileSync(join(root, path), "utf8"));
const ROOT_FILES = readdirSync(".").filter((path) => /\.ts$/.test(path));

it("names in .env.sample every variable the code reads", () => {
  const code = [
    ...sources("app"),
    ...sources("components"),
    ...sources("lib"),
    ...ROOT_FILES.map((path) => readFileSync(path, "utf8")),
  ].join("\n");
  const read = new Set(
    [...code.matchAll(/process\.env\.([A-Z_]+)/g)].map((m) => m[1]),
  );
  const sample = new Set(
    [...readFileSync(".env.sample", "utf8").matchAll(/^([A-Z_]+)=/gm)].map(
      (m) => m[1],
    ),
  );
  const missing = [...read].filter(
    (name) => !NOT_IN_SAMPLE.has(name) && !sample.has(name),
  );
  const sentry = [...sample].filter((name) => name.includes("SENTRY"));
  expect(read).toContain("NEXT_PUBLIC_SUPABASE_URL");
  expect(missing).toEqual([]);
  expect(sentry).toEqual([]);
});
