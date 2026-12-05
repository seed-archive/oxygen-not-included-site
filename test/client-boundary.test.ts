import { readdirSync, readFileSync } from "node:fs";
import { join } from "node:path";

import { describe, expect, it } from "vitest";
import { MESSAGE_KEYS } from "@seed-archive/ui/localization";

import {
  clientMessages,
  CRAFTING_MESSAGES,
  MAP_MESSAGES,
  serverIntl,
  SHARED_MESSAGES,
} from "@/lib/i18n/server";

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

  // The book of the recipe endpoints (`lib/oni/book.ts`, server-only): a
  // client file may name its types, never import a value of it.
  it("keeps the recipe endpoints' book out of client files", () => {
    const value = /^import (?!type )[^;]*from "@\/lib\/oni\/book"/m;
    const client = CLIENT.filter(({ text }) => value.test(text)).map(
      ({ path }) => path,
    );
    const server = ALL.filter(({ text }) => value.test(text)).map(
      ({ path }) => path,
    );
    expect(server).toContain("app/[lang]/tools/[kind]/page.tsx");
    expect(client).toEqual([]);
  });
});

// The message catalogue (`lib/i18n`, which imports every message) and the
// message ids a client file writes: a literal id, or a template's fixed start.
const CATALOGUE = /from "@\/lib\/i18n"/;
const idsOf = (text: string) =>
  [...text.matchAll(/id[=:] ?\{?["`]([a-zA-Z.]+)/g)].map((m) => m[1]);

// What each area's client components may read, by the namespaces its route
// gives them (`clientMessages`): the shared provider's everywhere, the map's
// and the crafting tables' on their own pages (`MessagesProvider`).
const AREAS: [string, string[]][] = [
  ["components/oni/crafting/", [...SHARED_MESSAGES, ...CRAFTING_MESSAGES]],
  ["components/oni/", [...SHARED_MESSAGES, ...MAP_MESSAGES]],
  ["", SHARED_MESSAGES],
];
const within = (id: string, namespaces: string[]) =>
  namespaces.some(
    (n) => id === n || id.startsWith(`${n}.`) || n.startsWith(id),
  );

describe("the client's messages", () => {
  it("never imports the catalogue into a client file", () => {
    const client = CLIENT.filter(({ text }) => CATALOGUE.test(text)).map(
      ({ path }) => path,
    );
    expect(client).toEqual([]);
  });

  it("reads in each client file only what its route gives it", () => {
    const outside = CLIENT.flatMap(({ path, text }) => {
      const [, namespaces] = AREAS.find(([area]) => path.startsWith(area))!;
      return idsOf(text)
        .filter((id) => !within(id, namespaces))
        .map((id) => `${path}: ${id}`);
    });
    expect(idsOf('<FormattedMessage id="pages.map.title" />')).toEqual([
      "pages.map.title",
    ]);
    expect(outside).toEqual([]);
  });

  it("gives every page the shared package's messages and nothing of a route", () => {
    // The package's keys the catalogue holds (a site without the package's
    // charts holds no `archive.chart.*`).
    const intl = serverIntl("en");
    const held = MESSAGE_KEYS.filter((key) => key in intl.messages);
    const shared = Object.keys(clientMessages("en", SHARED_MESSAGES));
    const missing = held.filter((key) => !shared.includes(key));
    expect(held).toContain("archive.header.menu");
    const routes = shared.filter((id) => !within(id, SHARED_MESSAGES));
    expect(missing).toEqual([]);
    expect(routes).toEqual([]);
    expect(shared).not.toContain("pages.map.title");
  });

  // A route's provider adds its own namespace below the root's, so it holds
  // that namespace alone.
  it("gives a route its own namespace and nothing else", () => {
    const map = clientMessages("en", MAP_MESSAGES);
    expect(map["pages.map.title"]).toEqual(
      serverIntl("en").formatMessage({ id: "pages.map.title" }),
    );
    expect(map["archive.header.menu"]).toEqual(undefined);
    expect(map["pages.database.crafting.radbolt"]).toEqual(undefined);
  });
});
