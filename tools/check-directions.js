// Usage: node tools/check-directions.js
// Checks the three direction files — data/dir-denovo.js, data/dir-opto.js, data/dir-ideas.js — the ones behind
// d-denovo.html, d-opto.html and d-ideas.html. Run it after editing any of them.
//
// Fails (exit 1) on: a file that does not run or does not define its const, a missing id or title, a url that is
// not https://, a figure the repository does not have, a rubric row that data/proposal.js does not list, or a
// date that is not a real day. Warns (no failure) on a direction with no key points, an example or a key point
// with no source, and an iGEM entry with no link — a claim nobody can check is worth a second look, because
// students put what they read here into a proposal that judges later read.
//
// A missing file is a warning, not a failure: a direction can be written later, and assets/direction.js draws
// the page from whatever sections the file does have.
"use strict";
const fs = require("fs");
const path = require("path");
const vm = require("vm");

const ROOT = path.join(__dirname, "..");
const rel = f => path.relative(process.cwd(), f) || f;
const DIRS = [["denovo", "DIR_DENOVO"], ["opto", "DIR_OPTO"], ["ideas", "DIR_IDEAS"]];

function load(file, name) {
  let src;
  try { src = fs.readFileSync(file, "utf8"); } catch (e) { return { missing: true }; }
  const ctx = vm.createContext({});
  try { vm.runInContext(src + `\n;this.__out = typeof ${name} !== "undefined" ? ${name} : undefined;`, ctx, { filename: file, timeout: 2000 }); }
  catch (e) { return { err: `does not run: ${e.message}` }; }
  if (ctx.__out === undefined) return { err: `does not define const ${name}` };
  return { data: ctx.__out };
}

const isStr = v => typeof v === "string" && v.trim() !== "";
const isText = v => isStr(v) || (!!v && typeof v === "object" && (isStr(v.zh) || isStr(v.en)));
const arr = v => (Array.isArray(v) ? v : []);
const isDay = v => typeof v === "string" && /^\d{4}-\d\d-\d\d$/.test(v) && new Date(v + "T00:00:00Z").toISOString().slice(0, 10) === v;

// the rubric rows a direction may point at
let ROWS = null;
{
  const r = load(path.join(ROOT, "data", "proposal.js"), "PROPOSAL");
  if (r.data) ROWS = new Set(arr(r.data.rows).filter(x => x && isStr(x.id)).map(x => x.id));
}

let failed = 0, warned = 0, written = 0;
DIRS.forEach(([id, name]) => {
  const file = path.join(ROOT, "data", `dir-${id}.js`);
  const out = load(file, name), errs = [], warns = [];
  if (out.missing) { console.log(`note  data/dir-${id}.js is not written yet`); warned++; return; }
  if (out.err) { console.log(`FAIL  data/dir-${id}.js ${out.err}`); failed++; return; }
  const D = out.data;
  written++;

  if (D.id !== id) errs.push(`id is "${D.id}", it should be "${id}"`);
  if (!isText(D.t)) errs.push("t (the title) is empty");
  if (!isText(D.line)) warns.push("line (the one sentence) is empty: it is what a student repeats to a friend");

  // every url anywhere in the file
  const seen = new Set();
  const walk = (v, p) => {
    if (isStr(v)) { if (/^(https?:)?\/\//i.test(v) && !/^https:\/\//i.test(v)) errs.push(`${p}: "${v.slice(0, 60)}" is not https://`);
      if (/^\d{4}-\d\d-\d\d$/.test(v) && !isDay(v)) errs.push(`${p}: ${v} is not a day on the calendar`); return; }
    if (!v || typeof v !== "object" || seen.has(v)) return;
    seen.add(v);
    if (Array.isArray(v)) return v.forEach((x, i) => walk(x, `${p}[${i}]`));
    Object.keys(v).forEach(k => walk(v[k], `${p}.${k}`));
  };
  walk(D, name);

  // the figure, when the file names one
  const fig = D.how && isStr(D.how.fig) ? D.how.fig : "";
  if (fig && !fs.existsSync(path.join(ROOT, fig))) errs.push(`how.fig points at ${fig}, which this repository does not have`);
  if (fig && !isText(D.how.figAlt)) warns.push("how.fig has no figAlt: say what the figure shows, for someone who cannot see it");

  // rubric rows must exist in data/proposal.js
  if (ROWS) arr(D.rubric).forEach((r, i) => { if (!r || !isStr(r.row)) return;
    if (!ROWS.has(r.row)) errs.push(`rubric[${i}]: "${r.row}" is not a row in data/proposal.js`); });

  // substance
  const points = arr(D.points).length, worked = arr(D.worked).length;
  if (!points && !worked && !arr(D.test).length) warns.push("no key points and no worked examples: the page will be mostly empty");
  arr(D.points).forEach((p, i) => { if (!isStr(p && p.src) && !isStr(p && p.url)) warns.push(`points[${i}] has no source`); });
  arr(D.examples).forEach((x, i) => { if (!isStr(x && x.cite) && !isStr(x && x.url)) warns.push(`examples[${i}] has no source`); });
  arr(D.igem).forEach((t, i) => { if (!isStr(t && t.url)) warns.push(`igem[${i}] has no link: an unverifiable team is better left out`); });

  warns.forEach(w => console.error(`  warning  dir-${id}: ${w}`));
  if (errs.length) { failed++; console.log(`FAIL  data/dir-${id}.js: ${errs.length} problem${errs.length === 1 ? "" : "s"}`); errs.forEach(e => console.log(`        ${e}`)); }
  else console.log(`ok    data/dir-${id}.js: ${points} point${points === 1 ? "" : "s"}, ${arr(D.examples).length} example${arr(D.examples).length === 1 ? "" : "s"}, ${arr(D.igem).length} iGEM, ${worked} worked`);
  warned += warns.length ? 1 : 0;
});

console.log(failed ? `${failed} direction file${failed === 1 ? "" : "s"} failed.` : `${written} direction file${written === 1 ? "" : "s"} OK.`);
process.exit(failed ? 1 : 0);
