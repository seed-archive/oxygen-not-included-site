// The game's values the pages compute with, each read from the game's own
// buildings and tuning by the Oxygen Not Included generator's notes.

// Seconds in a cycle.
export const CYCLE_SECONDS = 600;
// A duplicant breathes this much oxygen, kg/s, and eats this many kcal a cycle.
export const DUPLICANT_OXYGEN = 0.1;
export const DUPLICANT_KCAL = 1000;
// An electrolyzer takes 1 kg/s of water and gives 0.888 kg/s of oxygen, at 120 W.
export const ELECTROLYZER_WATER = 1;
export const ELECTROLYZER_OXYGEN = 0.888;
export const ELECTROLYZER_WATTS = 120;
// An oxygen diffuser turns 0.55 kg/s of algae into 0.5 kg/s of oxygen.
export const DIFFUSER_ALGAE = 0.55;
export const DIFFUSER_OXYGEN = 0.5;
// Mealwood: 600 kcal a harvest, every 3 cycles, eating 10 kg of dirt a cycle.
export const MEALWOOD_KCAL = 600;
export const MEALWOOD_CYCLES = 3;
export const MEALWOOD_DIRT = 10;
// Generators burning a geyser's gas: kg/s for 800 W.
export const GAS_GENERATOR = { burn: 0.09, watts: 800 };
export const HYDROGEN_GENERATOR = { burn: 0.1, watts: 800 };
// A steam turbine (SteamTurbineConfig2, SteamTurbine): takes 2 kg/s of steam,
// runs from 125 °C (minActiveTemperature), gives its 850 W in full from 200 °C
// (idealSourceElementTemperature) and in proportion above 95 °C, the water it
// leaves (outputElementTemperature).
export const STEAM_TURBINE = {
  steam: 2,
  watts: 850,
  minCelsius: 125,
  idealCelsius: 200,
  outputCelsius: 95,
};
// A water sieve (WaterPurifierConfig): 5 kg/s of polluted water into 5 kg/s of
// water, with 1 kg/s of sand.
export const WATER_SIEVE = { input: 5, water: 5 };
// A desalinator (DesalinatorConfig): 5 kg/s of salt water into 4.65 kg/s of
// water and 0.35 of salt; 5 kg/s of brine into 3.5 of water and 1.5 of salt.
export const DESALINATOR = {
  saltWater: { input: 5, water: 4.65, salt: 0.35 },
  brine: { input: 5, water: 3.5, salt: 1.5 },
};
// Demolior, the Prehistoric Planet Pack's impactor: cycles until impact by the
// Demolior difficulty setting (default 200, from 500 to 100), 10 on the
// shattered Prehistoric asteroid; its health, and what an Intracosmic
// Blastshot takes off it.
export const DEMOLIOR_CYCLES = { easiest: 500, default: 200, hardest: 100 };
export const DEMOLIOR_SHATTERED_CYCLES = 10;
export const DEMOLIOR_HEALTH = 1000;
export const BLASTSHOT_DAMAGE = 10;
// A bionic Duplicant (the Bionic Booster Pack): watts it draws by the bionic
// power use setting (default 200, from 50 to 400), the power banks it carries,
// a power bank's joules, and the cycles a full oil tank and oxygen tank last.
export const BIONIC_WATTS = { easiest: 50, default: 200, hardest: 400 };
export const BIONIC_POWER_BANKS = 6;
export const POWER_BANK_JOULES = 120000;
export const BIONIC_OIL_CYCLES = 10;
export const BIONIC_OXYGEN_CYCLES = 4;
// Radiation (Spaced Out!): the rads a Duplicant has absorbed at which its
// sickness turns minor, major, extreme and deadly (RadiationMonitor,
// DUPLICANTSTATS.RADIATION_EXPOSURE_LEVELS), each times the Radiation setting's
// factor (RADIATION_DIFFICULTY_MODIFIERS: 0.33 at Hardest, 2 at Easier).
export const RADIATION_LEVELS = {
  minor: 100,
  major: 300,
  extreme: 600,
  deadly: 900,
};
export const RADIATION_FACTOR = { hardest: 0.33, easier: 2 };
// How rads leave a Duplicant: nothing by itself (RadiationRecovery is 0), up
// to 100 at each toilet visit (ToiletWorkableUse, PeeChore), a Triage Cot
// drops a deadly Duplicant to 600 (Clinic.InstantExtremeRadiationRecovery),
// all times the setting's factor; the Radiation Eater trait sheds 0.25 a
// second (TRAITS.RADIATION_EATER_RECOVERY), 150 a cycle.
export const RADIATION_FLUSH = 100;
export const RADIATION_TRIAGE = 600;
export const RADIATION_EATER_PER_CYCLE = 150;
// The Frosty Planet Pack's heat-control liquids (elements/liquid.yaml):
// thermal conductivity (W/m/K) and the °C a liquid freezes and boils at
// (lowTemp and highTemp − 273.15); water for comparison.
export const MERCURY = { conductivity: 8.3, freezes: -38.85, boils: 356.75 };
export const ETHANOL = { conductivity: 0.171, freezes: -114.05 };
export const WATER = { conductivity: 0.609, freezes: -0.65 };
// Swimming (SwimMonitor, the skills Swimming and Swimming2): a Duplicant in
// liquid loses 1/15 stamina a second (40 a cycle); Divemaster's perks give it
// back while swimming and add 3 Athletics; Basic Swimming adds 100 breath
// (DUPLICANTSTATS Breath.SWIMMING_SKILL_LUNG_CAPACITY_BONUS).
export const SWIMMING = {
  staminaLossPerCycle: 40,
  divemasterAthletics: 3,
  lungBonus: 100,
};

const n = (v: number) => v.toLocaleString("en", { maximumFractionDigits: 2 });

// The numbers a page's text may name, `{{name}}` in its Markdown.
export const TEXT_VALUES: Record<string, string> = {
  duplicantOxygen: n(DUPLICANT_OXYGEN),
  duplicantKcal: n(DUPLICANT_KCAL),
  electrolyzerWater: n(ELECTROLYZER_WATER),
  electrolyzerOxygen: n(ELECTROLYZER_OXYGEN),
  electrolyzerWatts: n(ELECTROLYZER_WATTS),
  electrolyzerDuplicants: n(ELECTROLYZER_OXYGEN / DUPLICANT_OXYGEN),
  diffuserAlgae: n(DIFFUSER_ALGAE),
  diffuserOxygen: n(DIFFUSER_OXYGEN),
  diffuserDuplicants: n(DIFFUSER_OXYGEN / DUPLICANT_OXYGEN),
  mealwoodKcal: n(MEALWOOD_KCAL),
  mealwoodCycles: n(MEALWOOD_CYCLES),
  mealwoodDirt: n(MEALWOOD_DIRT),
  mealwoodPerDuplicant: n(DUPLICANT_KCAL / (MEALWOOD_KCAL / MEALWOOD_CYCLES)),
  gasBurn: n(GAS_GENERATOR.burn),
  gasWatts: n(GAS_GENERATOR.watts),
  hydrogenBurn: n(HYDROGEN_GENERATOR.burn),
  hydrogenWatts: n(HYDROGEN_GENERATOR.watts),
  cycleSeconds: n(CYCLE_SECONDS),
  demoliorCycles: n(DEMOLIOR_CYCLES.default),
  demoliorCyclesEasiest: n(DEMOLIOR_CYCLES.easiest),
  demoliorCyclesHardest: n(DEMOLIOR_CYCLES.hardest),
  demoliorShatteredCycles: n(DEMOLIOR_SHATTERED_CYCLES),
  demoliorHealth: n(DEMOLIOR_HEALTH),
  blastshotDamage: n(BLASTSHOT_DAMAGE),
  demoliorBlastshots: n(DEMOLIOR_HEALTH / BLASTSHOT_DAMAGE),
  bionicWatts: n(BIONIC_WATTS.default),
  bionicWattsEasiest: n(BIONIC_WATTS.easiest),
  bionicWattsHardest: n(BIONIC_WATTS.hardest),
  bionicPowerBanks: n(BIONIC_POWER_BANKS),
  powerBankCycles: n(POWER_BANK_JOULES / BIONIC_WATTS.default / CYCLE_SECONDS),
  bionicOilCycles: n(BIONIC_OIL_CYCLES),
  bionicOxygenCycles: n(BIONIC_OXYGEN_CYCLES),
  radMinor: n(RADIATION_LEVELS.minor),
  radMajor: n(RADIATION_LEVELS.major),
  radExtreme: n(RADIATION_LEVELS.extreme),
  radDeadly: n(RADIATION_LEVELS.deadly),
  radDeadlyHardest: n(RADIATION_LEVELS.deadly * RADIATION_FACTOR.hardest),
  radDeadlyEasier: n(RADIATION_LEVELS.deadly * RADIATION_FACTOR.easier),
  radFlush: n(RADIATION_FLUSH),
  radTriage: n(RADIATION_TRIAGE),
  radEater: n(RADIATION_EATER_PER_CYCLE),
  mercuryFreezes: n(MERCURY.freezes),
  mercuryBoils: n(MERCURY.boils),
  mercuryVsWater: n(
    Math.round((MERCURY.conductivity / WATER.conductivity) * 10) / 10,
  ),
  ethanolFreezes: n(ETHANOL.freezes),
  waterFreezes: n(WATER.freezes),
  swimStaminaLoss: n(SWIMMING.staminaLossPerCycle),
  divemasterAthletics: n(SWIMMING.divemasterAthletics),
  swimLungBonus: n(SWIMMING.lungBonus),
};
