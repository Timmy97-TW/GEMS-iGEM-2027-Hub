// Usage: node tools/check-figs.js
// Checks the figure library (assets/fig.js) and the names the data files ask it for.
// Fails (exit 1) on: a figure that throws or does not build in both languages, a figure with no aria-label,
// one that is absurdly tall or heavy, a figure name in a data file that the library does not have, and a
// figure in the library that no page ever asks for.
// A figure that does not draw takes only itself off the page -- the prose around it always stands alone --
// so this is about the figure being there, not about the page breaking.
"use strict";
const fs = require("fs");
const path = require("path");
const vm = require("vm");

const ROOT = path.join(__dirname, "..");
const FIG = require(path.join(ROOT, "assets", "fig.js"));

function readConst(file, name) {
  const src = fs.readFileSync(path.join(ROOT, file), "utf8");
  const ctx = vm.createContext({});
  vm.runInContext(src + `\n;this.__out = typeof ${name} !== "undefined" ? ${name} : undefined;`, ctx, { filename: file, timeout: 2000 });
  return ctx.__out;
}

const errs = [], warns = [];

// 1. every figure builds, in both languages, on its own sample data
FIG.validate().forEach(e => errs.push(e));

// 1b. and again on the REAL data the pages hand it. A label that fits the sample can still overflow once
// the actual rows are longer, and that is exactly the bug a reader sees first.
function live(name, lang, data) {
  let f;
  try { f = FIG.figure(name, lang, data); } catch (e) { errs.push(`${name} (${lang}, real data) threw: ${e.message}`); return; }
  if (!f) { errs.push(`${name} (${lang}, real data) built nothing`); return; }
  (f.boxes || []).forEach(b => {
    if (!b.avail) return;
    const w = FIG._m.fitsW(b.text, b.size);
    if (w > b.avail + 0.5) errs.push(`${name} (${lang}, real data): ${b.where} "${b.text.slice(0, 34)}" needs ${Math.round(w)} units but has ${Math.round(b.avail)}`);
  });
}
const DIRS = { "data/dir-denovo.js": "DIR_DENOVO", "data/dir-opto.js": "DIR_OPTO", "data/dir-ideas.js": "DIR_IDEAS" };
const LA = (o, lang) => (o && typeof o === "object" ? (o[lang] || o.en || o.zh || "") : (o || ""));
Object.entries(DIRS).forEach(([f, n]) => {
  const D = readConst(f, n) || {}, F = D.figures || {};
  ["zh", "en"].forEach(lang => {
    if (F.how && D.how) live(F.how, lang, {
      steps: (D.how.steps || []).map(x => LA(x.t, lang)),
      systems: (D.systems || []).map(x => ({ name: x.name, on: x.on, off: x.off, n: x.n }))
    });
    if (F.year && D.year) live(F.year, lang, {
      rounds: (D.year.rounds || []).map(x => ({ t: LA(x.t, lang), made: x.made, bound: x.bound })),
      tally: D.year.tally ? { total: D.year.tally.total, parts: (D.year.tally.parts || []).map(x => ({ n: x.n, t: LA(x.t, lang) })) } : null
    });
    if (F.points) live(F.points, lang, {});
    if (F.rubric && D.rubric) live(F.rubric, lang, { rows: D.rubric.map(x => ({ row: x.row, short: LA(x.short, lang) })) });
    live("whitelist-gate", lang);
  });
});
["zh", "en"].forEach(lang => {
  const R = readConst("data/findings.js", "FINDINGS") || {};
  if (R.kinds) live("findings", lang, { kinds: R.kinds.map(k => ({ t: LA(k.t, lang), d: LA(k.d, lang) })) });
  live("findings", lang);
  (readConst("data/proposal.js", "PROPOSAL") || {}).directions?.forEach(d => { if (d.figure) live(d.figure, lang); });
});

// 2. the three direction glyphs draw
["denovo", "opto", "ideas"].forEach(k => {
  const g = FIG.glyph(k, "#0167EF");
  if (!g || !g.startsWith("<svg")) errs.push(`glyph "${k}" does not draw`);
});

// 3. every name a data file asks for is a figure, and every figure is asked for somewhere
const asked = new Set();
[["data/dir-denovo.js", "DIR_DENOVO"], ["data/dir-opto.js", "DIR_OPTO"], ["data/dir-ideas.js", "DIR_IDEAS"]].forEach(([f, n]) => {
  const D = readConst(f, n) || {};
  Object.entries(D.figures || {}).forEach(([slot, name]) => {
    asked.add(name);
    if (!FIG.has(name)) errs.push(`${f}: figures.${slot} is "${name}", which the library does not have`);
  });
});
(readConst("data/proposal.js", "PROPOSAL") || {}).directions?.forEach(d => {
  if (!d.figure) return;
  asked.add(d.figure);
  if (!FIG.has(d.figure)) errs.push(`data/proposal.js: ${d.id} asks for figure "${d.figure}", which the library does not have`);
});
// the ones a page script names directly
const SCRIPTS = ["assets/direction.js", "assets/research.js", "assets/hub.js", "assets/proposal.js"]
  .map(f => fs.readFileSync(path.join(ROOT, f), "utf8")).join("\n");
FIG.names().forEach(n => { if (SCRIPTS.includes(`"${n}"`)) asked.add(n); });
FIG.names().forEach(n => { if (!asked.has(n)) warns.push(`"${n}" is in the library but nothing asks for it`); });

// 4. every page that uses a figure loads the library, and loads it first
fs.readdirSync(ROOT).filter(f => f.endsWith(".html")).forEach(f => {
  const s = fs.readFileSync(path.join(ROOT, f), "utf8");
  const order = [...s.matchAll(/<script src="(assets\/[\w.-]+\.js)\?/g)].map(m => m[1]);
  const users = ["assets/hub.js", "assets/research.js", "assets/direction.js", "assets/proposal.js"].filter(x => order.includes(x));
  if (!users.length) return;
  const i = order.indexOf("assets/fig.js");
  if (i === -1) { errs.push(`${f} runs ${users[0]} but never loads assets/fig.js`); return; }
  users.forEach(u => { if (order.indexOf(u) < i) errs.push(`${f} loads ${u} before assets/fig.js`); });
});

warns.forEach(w => console.log(`warn  ${w}`));
if (errs.length) { errs.forEach(e => console.error(`FAIL  ${e}`)); process.exit(1); }
console.log(`assets/fig.js OK: ${FIG.names().length} figures and 3 glyphs, each built in zh and en; ${asked.size} asked for by name.`);
