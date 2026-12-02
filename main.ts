// One Pound, One Perfect Banana Cake
// make.fun entry: writes the recipe text to /output/entry.txt
// Run: node main.ts (no args). Output dir: MAKEFUN_OUTPUT_DIR, then
// OUTPUT_DIR, then /output. Only node:fs is used, no network, no secrets.

import { mkdirSync, writeFileSync } from "node:fs";
import { join } from "node:path";

const ENTRY = [
  "1 lb (454 g) of each: flour, 3 3/4 cups; butter, 2 cups, soft; sugar, 2 1/4 cups; eggs, 9 large; very ripe bananas, 2 cups mashed, 4 large. 1 tsp baking soda, 1 tsp salt, 2 tsp vanilla.",
  "Heat oven to 350F (175C). Butter and flour a 9x5 pan. Beat butter and sugar 4 min until fluffy. Add eggs one at a time, then vanilla, banana. Fold in flour, soda, salt until just combined, 30 sec. Scrape into pan.",
  "Bake 60-70 min until deep gold; skewer comes out with moist crumbs. Cool 15 min in pan, on a rack.",
  "Dense buttery crumb, caramelized crust, kitchen smelling of butter and ripe banana.",
  "Variations: Chocolate swirl: marble 1/2 cup cocoa through half the batter. Spiced rum raisin: soak 1/2 cup raisins in rum, add 1 tsp cinnamon.",
  "Tips: Moist crumb: black-spotted bananas; stop mixing once flour is in, or the crumb turns tough. Even rise: room-temp butter and eggs so the batter creams smooth and rises level. Banana flavour: mash the ripest bananas; rest it 10 min so the flavour reaches every bite.",
].join("\n");

function fail(message) {
  console.error("entry gate failed: " + message);
  process.exit(1);
}

// Gate 1: the gate scorer accepts 1 to 1000 UTF-8 characters.
if (ENTRY.length < 1 || ENTRY.length > 1000) {
  fail("entry is " + ENTRY.length + " characters, must be 1-1000");
}
if (ENTRY.trim().length === 0) {
  fail("entry is whitespace only");
}

// Gate 2: refuse em dashes and en dashes anywhere in the entry.
if (/[\u2014\u2013]/.test(ENTRY)) {
  fail("entry contains an em dash or en dash");
}

// Gate 3: the five pound ingredients must all be present.
const required = [
  "1 lb (454 g)",
  "flour",
  "butter",
  "sugar",
  "eggs",
  "bananas",
  "350F",
  "175C",
  "9x5",
  "60-70",
  "skewer",
  "Variations",
  "Chocolate swirl",
  "Spiced rum raisin",
  "Moist crumb",
  "Even rise",
  "Banana flavour",
];
for (const needle of required) {
  if (!ENTRY.includes(needle)) {
    fail("entry is missing required text: " + needle);
  }
}

// Gate 4: the first line must name one pound of each of the five, and the
// entry must hold exactly six paragraphs (ingredients, method, bake,
// delicious, variations, tips).
const firstLine = ENTRY.split("\n")[0];
const poundMentions = (firstLine.match(/1 lb/g) || []).length;
if (poundMentions < 1 || !firstLine.includes("of each")) {
  fail("first line must state 1 lb of each ingredient");
}
for (const ingredient of ["flour", "butter", "sugar", "eggs", "bananas"]) {
  if (!firstLine.includes(ingredient)) {
    fail("first line must name all five ingredients, missing: " + ingredient);
  }
}
const paragraphs = ENTRY.split("\n").filter((line) => line.trim().length > 0);
if (paragraphs.length !== 6) {
  fail("entry must hold 6 paragraphs, found " + paragraphs.length);
}

const outDir =
  process.env.MAKEFUN_OUTPUT_DIR || process.env.OUTPUT_DIR || "/output";
mkdirSync(outDir, { recursive: true });
const outPath = join(outDir, "entry.txt");
writeFileSync(outPath, ENTRY, "utf8");
console.log("wrote " + outPath + " (" + ENTRY.length + " characters)");
