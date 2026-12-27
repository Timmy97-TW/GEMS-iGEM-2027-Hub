#!/usr/bin/env node
// Checks data/proposal.js before it is published. Run from the repo root:  node tools/check-proposal.js [path]
// Exit code 1 when there is an error. Warnings do not fail the check.
// The two milestone IDs are looked up in data/season.js, which sits next to the file being checked.
"use strict";
const fs = require("fs"), path = require("path");
const file = process.argv[2] || path.join(__dirname, "..", "data", "proposal.js");
const errors = [], warns = [];
const err = (where, msg) => errors.push(`${where}: ${msg}`), warn = (where, msg) => warns.push(`${where}: ${msg}`);

const load = (f, name) => new Function(fs.readFileSync(f, "utf8") + `\n;return typeof ${name} === 'undefined' ? undefined : ${name};`)();
let P;
try { P = load(file, "PROPOSAL"); }
catch (e) { console.error(`✗ ${file} does not load: ${e.message}`); process.exit(1); }
if (!P || typeof P !== "object" || Array.isArray(P)) { console.error(`✗ ${file} must define  const PROPOSAL = { … }`); process.exit(1); }

const isDay = v => typeof v === "string" && /^\d{4}-\d\d-\d\d$/.test(v) && !isNaN(new Date(v + "T00:00:00Z")) && new Date(v + "T00:00:00Z").toISOString().slice(0, 10) === v;
const s = v => (typeof v === "string" ? v.trim() : "");
const filled = o => !!o && (typeof o === "string" ? !!s(o) : !!(s(o.zh) || s(o.en)));
// A bilingual text: when filled, both languages are needed. need = true makes the field itself required.
function text(where, o, need) {
  if (o == null || o === "" || (typeof o === "object" && !Array.isArray(o) && !filled(o))) { if (need) err(where, "is empty; write { zh: \"…\", en: \"…\" } or one plain string"); return false; }
  if (typeof o === "string") { if (!s(o)) { if (need) err(where, "is empty"); return false; } return true; }   // one plain string is shown in both languages
  if (typeof o !== "object" || Array.isArray(o)) { err(where, "must be { zh: \"…\", en: \"…\" } or a plain string, not " + (Array.isArray(o) ? "a list" : typeof o)); return false; }
  ["zh", "en"].forEach(k => { if (!s(o[k])) err(`${where}.${k}`, `is missing (the ${k === "zh" ? "Chinese" : "English"} text)`); });
  if (/["“”]/.test(s(o.zh))) warn(`${where}.zh`, "uses \"…\" or “…”; Chinese text on the hub uses 「」");
  return true;
}
const list = (key, v, need) => { if (v == null) { if (need) err(key, "is missing; the page has nothing to show for it"); return []; } if (!Array.isArray(v)) { err(key, "must be a list [ … ]"); return []; } if (need && !v.length) err(key, "is empty"); return v; };
const obj = (where, x) => { if (!x || typeof x !== "object" || Array.isArray(x)) { err(where, "must be an object { … }"); return false; } return true; };
const https = (where, v, need) => { if (v == null || v === "") { if (need) err(where, "is missing"); return; } if (typeof v !== "string" || !/^https:\/\/[^\s<>"']+$/i.test(v.trim())) err(where, `${JSON.stringify(v)} is not an https:// address`); };
// every id on the page is an anchor (proposal.html#R01), so one id may be used once across sections, rows and directions
const ids = new Map();
function id(where, v, letter) {
  if (typeof v !== "string" || !/^[A-Za-z][\w-]*$/.test(v)) { err(where, `id ${JSON.stringify(v)} is not valid; use a letter then digits, e.g. "${letter}1"`); return; }
  if (ids.has(v)) err(where, `id "${v}" is already used by ${ids.get(v)}; every id on the page must be unique`); else ids.set(v, where);
  if (v[0] !== letter) warn(where, `id "${v}" would normally start with "${letter}"`);
  if (/^ex-/i.test(v)) err(where, `id "${v}" starts with "ex-", which the page keeps for the example cells`);
}

// the two days: milestone IDs that must exist in data/season.js
let nodes = null;
try { const S = load(path.join(path.dirname(file), "season.js"), "SEASON"); if (S && Array.isArray(S.nodes)) nodes = S.nodes; } catch (e) {}
if (!nodes) err("season.js", `data/season.js could not be read next to ${path.basename(file)}, so due and announce cannot be checked`);
const day = {};
["due", "announce"].forEach(k => {
  const v = P[k];
  if (isDay(v)) return err(k, `${JSON.stringify(v)} is a date; write the milestone ID from data/season.js instead (the page reads the date from there)`);
  if (typeof v !== "string" || !s(v)) return err(k, `is missing; write a milestone ID from data/season.js such as "N04"`);
  if (!nodes) return;
  const n = nodes.find(x => x && x.n === v);
  if (!n) return err(k, `milestone "${v}" is not in data/season.js`);
  if (!isDay(n.date)) return err(k, `milestone "${v}" has no usable date in data/season.js (${JSON.stringify(n.date)})`);
  day[k] = n.date;
});
if (day.due && day.announce && day.announce < day.due) warn("announce", `${P.announce} (${day.announce}) is before the hand-in day ${P.due} (${day.due})`);

text("intro", P.intro, true);
text("dirNote", P.dirNote, false);
list("sections", P.sections, true).forEach((x, i) => { const w = `sections[${i}]`; if (!obj(w, x)) return; id(`${w}.id`, x.id, "S"); text(`${w}.t`, x.t, true); text(`${w}.d`, x.d, true); });

const rowIds = [];
list("rows", P.rows, true).forEach((x, i) => { const w = `rows[${i}]`; if (!obj(w, x)) return; id(`${w}.id`, x.id, "R"); if (typeof x.id === "string") rowIds.push(x.id);
  // t is the label printed on the rubric sheet: one English string, never translated
  if (typeof x.t !== "string" || !s(x.t)) err(`${w}.t`, "must be the English label as one plain string; it is not translated");
  else if (/[\u4e00-\u9fff]/.test(x.t)) warn(`${w}.t`, "has Chinese in it; t is the English label, the Chinese title goes in zh");
  if (typeof x.zh !== "string" || !s(x.zh)) err(`${w}.zh`, "is missing (the Chinese title, one plain string)");
  text(`${w}.ask`, x.ask, true); });

list("directions", P.directions, false).forEach((x, i) => { const w = `directions[${i}]`; if (!obj(w, x)) return; id(`${w}.id`, x.id, "D"); text(`${w}.t`, x.t, true); text(`${w}.note`, x.note, false); https(`${w}.ref`, x.ref, false);
  if (x.fig != null && x.fig !== "") {
    if (!/^assets\/[\w.-]+\.svg$/.test(x.fig)) warn(`${w}.fig`, "is not an .svg file in assets/");
    else if (!fs.existsSync(path.join(path.dirname(file), "..", x.fig))) warn(`${w}.fig`, `${x.fig} does not exist`);
    text(`${w}.figAlt`, x.figAlt, true);
  } else if (x.figAlt != null) warn(`${w}.figAlt`, "there is no fig to describe");
});

// the example: every cell answers a row that exists, no row is answered twice, and no row is left without a cell
let nCells = 0;
if (P.example != null && obj("example", P.example)) {
  const E = P.example, got = new Map();
  text("example.note", E.note, true);
  https("example.link", E.link, false);
  if (E.link) text("example.linkText", E.linkText, false);
  list("example.cells", E.cells, true).forEach((c, i) => { const w = `example.cells[${i}]`; if (!obj(w, c)) return; nCells++;
    if (!rowIds.includes(c.row)) err(`${w}.row`, `${JSON.stringify(c.row)} is not an id in rows`);
    else if (got.has(c.row)) err(`${w}.row`, `"${c.row}" already has a cell (${got.get(c.row)}); one cell per row`);
    else got.set(c.row, w);
    text(`${w}.v`, c.v, true); });
  rowIds.filter(r => !got.has(r)).forEach(r => err("example.cells", `row "${r}" has no cell; every row of the rubric needs one`));
  const order = [...got.keys()], want = rowIds.filter(r => got.has(r));
  if (order.join() !== want.join()) warn("example.cells", "are not in the order of rows (the page shows them in the rubric's order anyway)");
} else if (P.example == null) warn("example", "is missing; the page will show the rubric without a worked example");

// the page is public and the students are minors
const flat = JSON.stringify(P);
if (/[\w.+-]+@[\w-]+\.[\w.]+/.test(flat)) err("privacy", "there is an e-mail address in the text; remove it");
if (/09\d{2}[- ]?\d{3}[- ]?\d{3}/.test(flat)) err("privacy", "there is a phone number in the text; remove it");
if (/http:\/\//i.test(flat)) warn("links", "there is an http:// address; the page links only https:// addresses");

const known = ["due", "announce", "intro", "dirNote", "sections", "rows", "directions", "example"];
Object.keys(P).filter(k => !known.includes(k)).forEach(k => warn(k, "is not a field the page reads (typo?)"));

warns.forEach(m => console.log("  ! " + m));
errors.forEach(m => console.error("  ✗ " + m));
const n = k => (Array.isArray(P[k]) ? P[k].length : 0);
if (errors.length) { console.error(`\n✗ ${path.basename(file)}: ${errors.length} error${errors.length === 1 ? "" : "s"}${warns.length ? `, ${warns.length} warning${warns.length === 1 ? "" : "s"}` : ""}. Fix the lines marked ✗ and run again.`); process.exit(1); }
console.log(`✓ ${path.basename(file)}: due ${P.due} (${day.due}), announce ${P.announce} (${day.announce}), ${n("sections")} sections, ${n("rows")} rows, ${n("directions")} directions, ${nCells} example cells${warns.length ? `; ${warns.length} warning${warns.length === 1 ? "" : "s"}` : ""}.`);
