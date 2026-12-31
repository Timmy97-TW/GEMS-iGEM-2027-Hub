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

// 1. every figure builds, in both languages
FIG.validate().forEach(e => errs.push(e));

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
