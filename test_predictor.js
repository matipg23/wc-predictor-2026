// Node sanity tests for the predictor data layer (no DOM).
const fs = require("fs");
const path = require("path");
const vm = require("vm");
global.window = global; // mirror browser: window === global object
function loadJS(f) { vm.runInThisContext(fs.readFileSync(path.join(__dirname, f), "utf8")); }
loadJS("third_place_table.js");
loadJS("data.js");
const WC = global.WC;

let fails = 0;
const ok = (c, m) => { if (!c) { console.error("FAIL:", m); fails++; } };

// 1. Table integrity
const keys = Object.keys(WC.THIRD_PLACE_TABLE);
ok(keys.length === 495, `table has 495 combos (got ${keys.length})`);
const slots = ["1A","1B","1D","1E","1G","1I","1K","1L"];
for (const k of keys) {
  ok(k.length === 8, `key ${k} has 8 groups`);
  const v = WC.THIRD_PLACE_TABLE[k];
  ok(Object.keys(v).length === 8, `combo ${k} fills 8 slots`);
  const assigned = Object.values(v).sort().join("");
  ok(assigned === k.split("").sort().join(""), `combo ${k} assigns exactly its own groups (got ${assigned})`);
  for (const s of slots) ok(s in v, `combo ${k} has slot ${s}`);
}

// 2. Known scenario from earlier analysis: qualifying thirds C,D,F,G,H,I,J,L
const key = "CDFGHIJL";
const m = WC.THIRD_PLACE_TABLE[key];
const expect = { "1A":"C","1B":"G","1D":"J","1E":"D","1G":"H","1I":"F","1K":"L","1L":"I" };
for (const s in expect) ok(m[s] === expect[s], `slot ${s} -> ${expect[s]} (got ${m && m[s]})`);

// 3. Resolve full R32 with real standings and compare to hand-computed fixtures
const W = { A:"Korea Republic", B:"Switzerland", C:"Brazil", D:"Türkiye", E:"Germany", F:"Netherlands", G:"Belgium", H:"Spain", I:"France", J:"Argentina", K:"Portugal", L:"England" };
const R = { A:"Mexico", B:"Canada", C:"Morocco", D:"USA", E:"Côte d'Ivoire", F:"Sweden", G:"Egypt", H:"Uruguay", I:"Norway", J:"Austria", K:"Colombia", L:"Ghana" };
const T3 = { C:"Scotland", D:"Paraguay", F:"Japan", G:"Iran", H:"Saudi Arabia", I:"Senegal", J:"Algeria", L:"Croatia" };
const slotMap = WC.THIRD_PLACE_TABLE[key];
const resolveSpec = (sp) => sp.type === "winner" ? W[sp.group] : sp.type === "runner" ? R[sp.group] : T3[slotMap[sp.slot]];
const got = {};
WC.R32.forEach((mm) => { got[mm.id] = resolveSpec(mm.a) + " vs " + resolveSpec(mm.b); });
const expectR32 = {
  m73: "Mexico vs Canada", m74: "Germany vs Paraguay", m75: "Netherlands vs Morocco",
  m76: "Brazil vs Sweden", m77: "France vs Japan", m78: "Côte d'Ivoire vs Norway",
  m79: "Korea Republic vs Scotland", m80: "England vs Senegal", m81: "Türkiye vs Algeria",
  m82: "Belgium vs Saudi Arabia", m83: "Colombia vs Ghana", m84: "Spain vs Austria",
  m85: "Switzerland vs Iran", m86: "Argentina vs Uruguay", m87: "Portugal vs Croatia",
  m88: "USA vs Egypt",
};
for (const id in expectR32) ok(got[id] === expectR32[id], `${id}: "${expectR32[id]}" (got "${got[id]}")`);

// 4. Bracket wiring: every KO match references existing matches; final reaches m104
const ids = new Set([...WC.R32.map(x=>x.id), ...WC.KO.map(x=>x.id)]);
WC.KO.forEach((k) => { ok(ids.has(k.a) && ids.has(k.b), `${k.id} refs valid (${k.a},${k.b})`); });
ok(WC.KO.some(k=>k.id==="m104"), "final m104 exists");

// 5. Flags exist for every team
let flagMiss = 0;
WC.GROUP_LETTERS.forEach(g => WC.GROUPS[g].forEach(tm => {
  if (!fs.existsSync(path.join(__dirname, "flags", tm.code + ".svg"))) { console.error("missing flag:", tm.code, tm.en); flagMiss++; }
}));
ok(flagMiss === 0, `all 48 flags present (missing ${flagMiss})`);

console.log(fails === 0 ? "\n✅ ALL TESTS PASSED" : `\n❌ ${fails} FAILURE(S)`);
process.exit(fails === 0 ? 0 : 1);
