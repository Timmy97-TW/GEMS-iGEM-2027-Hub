// Usage: node tools/check-training.js [path/to/training.js] [--roster path/to/roster.js] [--links path/to/links.js] [--tasks path/to/tasks.js]
// Defaults are the files in data/. Run it before every push of data/training.js.
// It uses the same checks as the page (validate() in assets/training.js), so what passes here is what training.html shows.
// Fails (exit 1) on: a bad or repeated module id, an unknown type, a bad date, a needs that points nowhere, a prep link that is
// neither an id in data/links.js nor an https:// address, a pass for a module that does not exist, a name that is not in the
// roster, a count above the roster size, and a task in data/tasks.js that requires a module this file does not list
// (only once this file lists modules).
// Warns (no failure) on: names written in `passed` while showNames is false (the file is public: write the count),
// a count where showNames is true, a module that needs a later one, an assessment before its class.
// This runs on your own machine, so its messages quote the name that is wrong; the page never does.
"use strict";
const fs = require("fs");
const path = require("path");
const vm = require("vm");

const ROOT = path.join(__dirname, "..");
const args = process.argv.slice(2), opt = {}, rest = [];
for (let i = 0; i < args.length; i++) {
  if (["--roster", "--links", "--tasks"].includes(args[i])) opt[args[i].slice(2)] = args[++i];
  else if (args[i].startsWith("--")) { console.error(`Unknown option ${args[i]}`); process.exit(1); }
  else rest.push(args[i]);
}
const FILE = path.resolve(rest[0] || path.join(ROOT, "data", "training.js"));
const file = k => path.resolve(opt[k] || path.join(ROOT, "data", k + ".js"));

// Run a classic script in an empty sandbox and read back one top-level const.
function readConst(f, name, optional) {
  let src;
  try { src = fs.readFileSync(f, "utf8"); } catch (e) { if (optional) return undefined; console.error(`Cannot read ${f}`); process.exit(1); }
  const ctx = vm.createContext({});
  try { vm.runInContext(src + `\n;this.__out = typeof ${name} !== "undefined" ? ${name} : undefined;`, ctx, { filename: f, timeout: 2000 }); }
  catch (e) { console.error(`${f} does not run: ${e.message}`); process.exit(1); }
  if (ctx.__out === undefined) { console.error(`${f} does not define const ${name}.`); process.exit(1); }
  return ctx.__out;
}

const T = readConst(FILE, "TRAINING"), R = readConst(file("roster"), "ROSTER"), K = readConst(file("links"), "LINKS", !opt.links);
const { validate } = require(path.join(ROOT, "assets", "training.js"));
const out = validate(T, R, K, { reveal: true });
const problems = out.problems.slice();

// Tasks that require a module: once modules are listed, every required id must be one of them.
const TK = readConst(file("tasks"), "TASKS", !opt.tasks);
if (out.modules.length && TK && Array.isArray(TK.tasks)) {
  const ids = new Set(out.modules.map(m => m.id));
  TK.tasks.forEach(t => (t && Array.isArray(t.train) ? t.train : []).forEach(id => { if (!ids.has(id)) problems.push({ where: `data/tasks.js ${t.id}`, msg: `requires training ${JSON.stringify(id)}, which is not a module here` }); }));
}

const rel = f => path.relative(process.cwd(), f) || f;
const errors = problems.filter(p => !p.warn), warnings = problems.filter(p => p.warn);
warnings.forEach(p => console.error(`  warning  ${p.where}: ${p.msg}`));
if (errors.length) {
  console.error(`${rel(FILE)}: ${errors.length} problem${errors.length === 1 ? "" : "s"}`);
  errors.forEach(p => console.error(`  ${p.where}: ${p.msg}${p.skip ? "  [not shown]" : ""}`));
  process.exit(1);
}
console.log(`${rel(FILE)}: OK. ${out.modules.length} module${out.modules.length === 1 ? "" : "s"}, ${out.modules.reduce((n, m) => n + m.n, 0)} passes recorded for ${out.people} people, names ${out.showNames ? "SHOWN" : "hidden"}${out.asof ? `, as of ${out.asof}` : ""}.`);
