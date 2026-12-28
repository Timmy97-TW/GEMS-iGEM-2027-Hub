// Usage: node tools/check-findings.js [path/to/findings.js] [--roster path/to/roster.js]
// Defaults are the files in data/. Run it after every edit of data/findings.js.
// It uses the same checks as the page (validate() in assets/research.js), so what passes here is what research.html shows.
// Fails (exit 1) on: a bad or repeated id, a wk that is not a real day, an empty head, an unknown deck, kind or
// rubric part, a name that is not in data/roster.js, a link that is not https://.
// Warns (no failure) on a finding with no "by" or no "so". Entries marked [not shown] are left off the wall;
// the rest lose only the bad field.
"use strict";
const fs = require("fs");
const path = require("path");
const vm = require("vm");

const ROOT = path.join(__dirname, "..");
const args = process.argv.slice(2), opt = {}, rest = [];
for (let i = 0; i < args.length; i++) {
  if (args[i] === "--roster") opt.roster = args[++i];
  else if (args[i].startsWith("--")) { console.error(`Unknown option ${args[i]}`); process.exit(1); }
  else rest.push(args[i]);
}
const FILE = path.resolve(rest[0] || path.join(ROOT, "data", "findings.js"));
const ROSTER_FILE = path.resolve(opt.roster || path.join(ROOT, "data", "roster.js"));

function readConst(file, name, optional) {
  let src;
  try { src = fs.readFileSync(file, "utf8"); } catch (e) { if (optional) return undefined; console.error(`Cannot read ${file}`); process.exit(1); }
  const ctx = vm.createContext({});
  try { vm.runInContext(src + `\n;this.__out = typeof ${name} !== "undefined" ? ${name} : undefined;`, ctx, { filename: file, timeout: 2000 }); }
  catch (e) { console.error(`${file} does not run: ${e.message}`); process.exit(1); }
  if (ctx.__out === undefined) { console.error(`${file} does not define const ${name}.`); process.exit(1); }
  return ctx.__out;
}

const F = readConst(FILE, "FINDINGS"), R = readConst(ROSTER_FILE, "ROSTER");
const { validate } = require(path.join(ROOT, "assets", "research.js"));
const out = validate(F, R);

const rel = f => path.relative(process.cwd(), f) || f;
const errors = out.problems.filter(p => !p.warn), warnings = out.problems.filter(p => p.warn);
warnings.forEach(p => console.error(`  warning  ${p.where}: ${p.msg}`));
if (errors.length) {
  console.error(`${rel(FILE)}: ${errors.length} problem${errors.length === 1 ? "" : "s"}`);
  errors.forEach(p => console.error(`  ${p.where}: ${p.msg}${p.skip ? "  [not shown]" : ""}`));
  process.exit(1);
}
const real = out.items.filter(x => !x.example), eg = out.items.length - real.length;
const people = new Set(real.map(x => x.by).filter(Boolean));
console.log(`${rel(FILE)}: OK. ${real.length} finding${real.length === 1 ? "" : "s"} by ${people.size} of ${out.people.length} people, ${eg} worked example${eg === 1 ? "" : "s"}, ${out.decks.length} decks${out.asof ? `, as of ${out.asof}` : ""}.`);
