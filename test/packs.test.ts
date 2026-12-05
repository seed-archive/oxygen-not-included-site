import { describe, expect, it } from "vitest";

import { readPage } from "@/lib/content";
import { PACK_IDS } from "@/lib/crafting";
import { buildingsOfPack, buildingsWithoutSpacedOut } from "@/lib/oni/crafting";
import { MENU, pagesOf } from "@/lib/menu";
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
    pagesOf(MENU[1]).filter((page) =>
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

  // The engines' configs (DoPostConfigureComplete and
  // ExtendBuildingToRocketModuleCluster): the Petroleum Engine burns
  // FUEL_COST_PER_DISTANCE.VERY_HIGH (0.15 kg) a distance unit, 90 kg a hex of
  // 600 units; the Carbon Dioxide Engine GAS_LOW (1/36), its own 100 kg tank
  // six hexes; the Radbolt Engine PARTICLES (1/3), 200 radbolts a hex.
  it.each([
    ["Petroleum Engine", 90, false, null],
    ["Carbon Dioxide Engine", 16.6667, false, 6],
    ["Radbolt Engine", 200, true, null],
  ])("gives the %s's fuel a hex", (name, perHex, radbolts, tankHexes) => {
    const engine = packById(SPACED_OUT).engines.find((e) => e.name === name);
    expect(engine?.fuelPerHex).toEqual(perHex);
    expect(engine?.radbolts).toEqual(radbolts);
    expect(engine?.tankHexes).toEqual(tankHexes);
  });

  // RadiationMonitor: deadly at 900 rads, times 0.33 on Hardest (297).
  // elements/liquid.yaml: Mercury liquid from −38.85 to 356.75 °C, conducting
  // 8.3 W/m/K against water's 0.609 (13.6 times).
  it.each([
    [
      "spaced-out",
      [
        "900 the game calls it deadly",
        "Hardest the deadly mark comes at 297 rads",
        // ToiletWorkableUse and PeeChore: up to 100 rads a visit; Clinic: a
        // deadly Duplicant down to 600; RADIATION_EATER_RECOVERY 0.25 a second.
        "flushes up to 100 of them",
        "drops back to 600",
        "sheds 150 rads a cycle",
      ],
    ],
    [
      "frosty-planet-pack",
      ["from -38.85 to 356.75 °C", "13.6 times as well as water"],
    ],
    // SwimMonitor: 1/15 stamina a second in liquid (40 a cycle), Divemaster
    // +3 Athletics; Basic Swimming +100 breath.
    [
      "aquatic-planet-pack",
      ["costs 40% stamina", "adds 100 to their breath", "adds 3 Athletics"],
    ],
  ])("writes %s's game numbers into its text", async (slug, phrases) => {
    const page = await readPage("guides", slug, "en");
    for (const phrase of phrases) {
      expect(page.html).toContain(phrase);
    }
  });

  // Clustercraft.dlc1OxidizerEfficiencies: a kg of Oxylite burns 2 kg of fuel,
  // of Liquid Oxygen 4, of Fertilizer 1; the Petroleum Engine's 90 kg a hex
  // needs 45, 22.5 or 90 kg. The Steam Engine needs none.
  it("gives an engine's oxidizer a hex", () => {
    const engines = packById(SPACED_OUT).engines;
    const petroleum = engines.find((e) => e.name === "Petroleum Engine");
    const steam = engines.find((e) => e.name === "Steam Engine");
    expect(petroleum?.oxidizerPerHex).toEqual([
      { oxidizer: "Oxylite", kg: 45 },
      { oxidizer: "Liquid Oxygen", kg: 22.5 },
      { oxidizer: "Fertilizer", kg: 90 },
    ]);
    expect(steam?.oxidizerPerHex).toEqual([]);
  });

  it("lists engines for Spaced Out! alone", () => {
    expect(packById(SPACED_OUT).engines).toHaveLength(8);
    expect(packById(AQUATIC).engines).toEqual([]);
  });
});
