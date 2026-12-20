// Usage: node tools/check-tasks.js [path/to/tasks.js] [--roster path/to/roster.js] [--roadmap path/to/roadmap.js] [--project path/to/project.js]
// Defaults are the files in data/ (data/project.js is optional: without it `part` is not checked). Run it before every push of data/tasks.js.
// It uses the same checks as the page (validate() in assets/tasks.js), so what passes here is what tasks.html shows.
// Fails (exit 1) on: a bad or repeated id, an unknown type or status, a bad date, a name that is not in the roster,
// more people than seats, a lead who is not in who, a parent that is not a roadmap task, a needs that points nowhere,
// a link or claim url that is not https://. Warns (no failure) on a part that data/project.js does not list. Rows marked "not shown" are left off the page; the rest lose only the bad part.
"use strict";
const fs = require("fs");
const path = require("path");
const vm = require("vm");

const ROOT = path.join(__dirname, "..");
const args = process.argv.slice(2), opt = {};
const rest = [];
for (let i = 0; i < args.length; i++) {
  if (args[i] === "--roster" || args[i] === "--roadmap" || args[i] === "--project") opt[args[i].slice(2)] = args[++i];
  else if (args[i].startsWith("--")) { console.error(`Unknown option ${args[i]}`); process.exit(1); }
  else rest.push(args[i]);
}
const FILE = path.resolve(rest[0] || path.join(ROOT, "data", "tasks.js"));
const ROSTER_FILE = path.resolve(opt.roster || path.join(ROOT, "data", "roster.js"));
const ROADMAP_FILE = path.resolve(opt.roadmap || path.join(ROOT, "data", "roadmap.js"));

// Run a classic script in an empty sandbox and read back one top-level const.
function readConst(file, name, optional) {
  let src;
  try { src = fs.readFileSync(file, "utf8"); } catch (e) { if (optional) return undefined; console.error(`Cannot read ${file}`); process.exit(1); }
  const ctx = vm.createContext({});
  try { vm.runInContext(src + `\n;this.__out = typeof ${name} !== "undefined" ? ${name} : undefined;`, ctx, { filename: file, timeout: 2000 }); }
  catch (e) { console.error(`${file} does not run: ${e.message}`); process.exit(1); }
  if (ctx.__out === undefined) { console.error(`${file} does not define const ${name}.`); process.exit(1); }
  return ctx.__out;
}

const T = readConst(FILE, "TASKS"), R = readConst(ROSTER_FILE, "ROSTER"), M = readConst(ROADMAP_FILE, "ROADMAP");
const P = readConst(path.resolve(opt.project || path.join(ROOT, "data", "project.js")), "PROJECT", !opt.project);
const { validate } = require(path.join(ROOT, "assets", "tasks.js"));
const out = validate(T, R, M, P);

const rel = f => path.relative(process.cwd(), f) || f;
const errors = out.problems.filter(p => !p.warn), warnings = out.problems.filter(p => p.warn);
warnings.forEach(p => console.error(`  warning  ${p.where}: ${p.msg}`));
if (errors.length) {
  console.error(`${rel(FILE)}: ${errors.length} problem${errors.length === 1 ? "" : "s"}`);
  errors.forEach(p => console.error(`  ${p.where}: ${p.msg}${p.skip ? "  [not shown]" : ""}`));
  process.exit(1);
}
const open = out.tasks.reduce((n, t) => n + t.open, 0), held = new Set(out.tasks.filter(t => t.st !== "done").flatMap(t => t.who));
console.log(`${rel(FILE)}: OK. ${out.tasks.length} task${out.tasks.length === 1 ? "" : "s"}, ${open} open seat${open === 1 ? "" : "s"}, ${out.people.length - held.size} of ${out.people.length} people hold nothing${out.asof ? `, as of ${out.asof}` : ""}.`);
