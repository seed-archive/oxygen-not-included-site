import { describe, expect, it } from "vitest";

import { readPage } from "@/lib/content";
import {
  buildingsOfPack,
  buildingsWithoutSpacedOut,
  PACK_IDS,
} from "@/lib/crafting";
import { MENU } from "@/lib/menu";
import {
  BIONIC_WATTS,
  BLASTSHOT_DAMAGE,
  CYCLE_SECONDS,
  DEMOLIOR_HEALTH,
  POWER_BANK_JOULES,
} from "@/lib/oni/constants";
import { packById, PACKS } from "@/lib/oni/packs";

const [SPACED_OUT, , BIONIC, , AQUATIC] = PACK_IDS;

// The guides on Spaced Out! and the packs: what each adds, from the game's
// data the Oxygen Not Included generator writes.
describe("the packs' guides", () => {
  it("gives a building to the pack it needs", () => {
    const aquatic = buildingsOfPack(AQUATIC);
    expect(aquatic).toContain("SushiBar");
    expect(buildingsOfPack(SPACED_OUT)).not.toContain("SushiBar");
  });

  it("gives a record needing Spaced Out! and a pack to the pack", () => {
    // The Robo-Pilot Module needs both Spaced Out! and the Bionic Booster Pack.
    expect(buildingsOfPack(BIONIC)).toContain("RoboPilotModule");
    expect(buildingsOfPack(SPACED_OUT)).not.toContain("RoboPilotModule");
  });

  it("lists the base game's buildings Spaced Out! takes away", () => {
    const removed = buildingsWithoutSpacedOut();
    // The base game's rocketry, which Spaced Out! replaces with its own.
    expect(removed).toContain("CommandModule");
    expect(removed).toContain("Telescope");
    // A building of both games is not among them.
    expect(removed).not.toContain("Kiln");
  });

  it("names each pack's own clusters, and the Bionic Booster Pack has none", () => {
    const aquatic = packById(AQUATIC).clusters.map((c) => c.prefix);
    expect(aquatic).toContain("AQU-A");
    expect(packById(BIONIC).clusters).toEqual([]);
    // No developers' test cluster is offered.
    const all = PACKS.flatMap((p) => p.clusters.map((c) => c.name));
    expect(all.some((name) => name.includes("FOR DEVS"))).toBe(false);
  });

  it.each(
    MENU[1].pages.filter((page) =>
      [
        "spaced-out",
        "frosty-planet-pack",
        "bionic-booster-pack",
        "prehistoric-planet-pack",
        "aquatic-planet-pack",
      ].some((slug) => page.href.endsWith(slug)),
    ),
  )("opens $href with its question", async ({ href }) => {
    const page = await readPage("guides", href.split("/").pop()!, "en");
    expect(page.html.startsWith("<p><strong>")).toBe(true);
    expect(page.fact.length > 0).toBe(true);
    // Every number of the text is filled from the game's values.
    expect(page.html).not.toContain("{{");
  });

  it("lists a pack's new critters, not a base-game one its encyclopedia page needs it for", () => {
    // Pokeshell's encyclopedia entry needs the Bionic Booster Pack, but the
    // critter is the base game's.
    expect(packById(BIONIC).critters).not.toContain("Pokeshell");
    expect(packById(PACK_IDS[1]).critters).toContain("Bammoth");
  });

  it("lists the elements each pack's biomes bring, none for a pack without biomes", () => {
    // The Frosty Planet Pack's biomes hold Mercury; Bionic Booster has no biome.
    expect(packById(PACK_IDS[1]).elements).toContain("Mercury");
    expect(packById(BIONIC).elements).toEqual([]);
  });

  it("counts a power bank's cycles from its joules and a bionic's draw", async () => {
    const page = await readPage("guides", "bionic-booster-pack", "en");
    const cycles = POWER_BANK_JOULES / BIONIC_WATTS.default / CYCLE_SECONDS;
    expect(page.html).toContain(`lasts ${cycles} cycle`);
  });

  it("counts the Blastshot hits Demolior takes from its health", async () => {
    const page = await readPage("guides", "prehistoric-planet-pack", "en");
    const hits = DEMOLIOR_HEALTH / BLASTSHOT_DAMAGE;
    expect(page.html).toContain(`${hits} hits`);
  });
});
