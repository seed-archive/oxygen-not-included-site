import { readdirSync, readFileSync } from "node:fs";
import { join } from "node:path";

import { describe, expect, it } from "vitest";

// The server and client boundary (the shared `react` rule → Server and client
// components): a `"use client"` file and everything it imports become browser
// JavaScript.

// Every TypeScript file under a folder, with its text.
const sources = (root: string) =>
  readdirSync(root, { recursive: true, encoding: "utf8" })
    .filter((path) => /\.tsx?$/.test(path))
    .map((path) => ({
      path: join(root, path),
      text: readFileSync(join(root, path), "utf8"),
    }));

const ALL = [...sources("app"), ...sources("components"), ...sources("lib")];
const CLIENT = ALL.filter(({ text }) => text.startsWith('"use client"'));

// The generator's crafting files, and their one reader.
const BOOK_FILES = /from "@\/lib\/oni\/(crafting|icons)\.json"/;
const BOOK = /from "@\/lib\/oni\/crafting"/;

describe("the server and client boundary", () => {
  it("keeps every page and layout a server component", () => {
    const pages = ALL.filter(({ path }) =>
      /(^|\/)(page|layout)\.tsx$/.test(path),
    );
    const client = CLIENT.filter((file) => pages.includes(file)).map(
      ({ path }) => path,
    );
    expect(pages.map(({ path }) => path)).toContain("app/[lang]/page.tsx");
    expect(client).toEqual([]);
  });

  // `lib/crafting.ts`, which the client components import, holds no data: the
  // book's files have one reader, and no client file imports it.
  it("reads the crafting book on the server alone", () => {
    const fileReaders = ALL.filter(({ text }) => BOOK_FILES.test(text)).map(
      ({ path }) => path,
    );
    const users = ALL.filter(({ text }) => BOOK.test(text)).map(
      ({ path }) => path,
    );
    const client = CLIENT.filter(({ text }) => BOOK.test(text)).map(
      ({ path }) => path,
    );
    expect(fileReaders).toEqual(["lib/oni/crafting.ts"]);
    expect(users).toContain("components/oni/PackContents/index.tsx");
    expect(client).toEqual([]);
  });
});
