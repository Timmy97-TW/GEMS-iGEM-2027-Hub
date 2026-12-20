#!/usr/bin/env node
// Checks data/project.js before it is published. Run from the repo root:  node tools/check-project.js [path]
// Exit code 1 when there is an error. Warnings do not fail the check.
"use strict";
const fs = require("fs"), path = require("path");
const file = process.argv[2] || path.join(__dirname, "..", "data", "project.js");
const errors = [], warns = [];
const err = (where, msg) => errors.push(`${where}: ${msg}`), warn = (where, msg) => warns.push(`${where}: ${msg}`);

let P;
try { P = new Function(fs.readFileSync(file, "utf8") + "\n;return typeof PROJECT === 'undefined' ? undefined : PROJECT;")(); }
catch (e) { console.error(`✗ ${file} does not load: ${e.message}`); process.exit(1); }
if (!P || typeof P !== "object" || Array.isArray(P)) { console.error(`✗ ${file} must define  const PROJECT = { … }`); process.exit(1); }

const isDay = v => typeof v === "string" && /^\d{4}-\d\d-\d\d$/.test(v) && !isNaN(new Date(v + "T00:00:00Z")) && new Date(v + "T00:00:00Z").toISOString().slice(0, 10) === v;
const s = v => (typeof v === "string" ? v.trim() : "");
const filled = o => !!o && (typeof o === "string" ? !!s(o) : !!(s(o.zh) || s(o.en)));
// A bilingual text: when filled, both languages are needed. need = true makes the field itself required.
function text(where, o, need) {
  if (o == null || o === "" || (typeof o === "object" && !Array.isArray(o) && !filled(o))) { if (need) err(where, "is empty; write { zh: \"…\", en: \"…\" } or one plain string"); return false; }
  // one plain string is shown in both languages
  if (typeof o === "string") { if (!s(o)) { if (need) err(where, "is empty"); return false; } if (/["“”]/.test(o)) warn(where, "uses \"…\" or “…”; Chinese text on the hub uses 「」"); return true; }
  if (typeof o !== "object" || Array.isArray(o)) { err(where, "must be { zh: \"…\", en: \"…\" } or a plain string, not " + (Array.isArray(o) ? "a list" : typeof o)); return false; }
  ["zh", "en"].forEach(k => { if (!s(o[k])) err(`${where}.${k}`, `is missing (the ${k === "zh" ? "Chinese" : "English"} text)`); });
  if (/["“”]/.test(s(o.zh))) warn(`${where}.zh`, "uses \"…\" or “…”; Chinese text on the hub uses 「」");
  return true;
}
const list = (key, v) => { if (v == null) return []; if (!Array.isArray(v)) { err(key, "must be a list [ … ]"); return []; } return v; };
const ids = new Map();
function id(where, v, letter) {
  if (typeof v !== "string" || !/^[A-Za-z][\w-]*$/.test(v)) { err(where, `id ${JSON.stringify(v)} is not valid; use a letter then digits, e.g. "${letter}1"`); return; }
  if (ids.has(v)) err(where, `id "${v}" is already used by ${ids.get(v)}; every id on the page must be unique`); else ids.set(v, where);
  if (v[0] !== letter) warn(where, `id "${v}" would normally start with "${letter}"`);
}
const oneOf = (where, v, allowed) => { if (!allowed.includes(v)) err(where, `${JSON.stringify(v)} is not allowed; use one of: ${allowed.join(" | ")}`); };
const obj = (where, x) => { if (!x || typeof x !== "object" || Array.isArray(x)) { err(where, "must be an object { … }"); return false; } return true; };

// top level
oneOf("status", P.status, ["choosing", "set"]);
if (!isDay(P.decide)) err("decide", `${JSON.stringify(P.decide)} is not a date; use "YYYY-MM-DD"`);
// asof is optional: the page shows the newest day in the log (or the decision day) unless asof is later
if (P.asof == null || P.asof === "") {}
else if (!isDay(P.asof)) err("asof", `${JSON.stringify(P.asof)} is not a date; use "YYYY-MM-DD", or leave asof out`);
else if (P.asof > new Date(Date.now() + 8 * 36e5).toISOString().slice(0, 10)) warn("asof", `${P.asof} is in the future`);
const set = P.status === "set";
["name", "line"].forEach(k => text(k, P[k], set));
["problem", "approach"].forEach(k => { if (!text(k, P[k], false) && set) warn(k, "is empty; its box is left off the page"); });

list("parts", P.parts).forEach((x, i) => { const w = `parts[${i}]`; if (!obj(w, x)) return; id(`${w}.id`, x.id, "A"); oneOf(`${w}.type`, x.type, ["all", "wet", "dry", "hp", "wiki"]); text(`${w}.t`, x.t, true); text(`${w}.d`, x.d, false); });
list("unknowns", P.unknowns).forEach((x, i) => { const w = `unknowns[${i}]`; if (!obj(w, x)) return; id(`${w}.id`, x.id, "U"); oneOf(`${w}.st`, x.st, ["open", "testing", "answered"]); text(`${w}.t`, x.t, true); text(`${w}.how`, x.how, false); });

// rq must be an ID on research.html, when that file can be read
let rqs = null;
try { const R = new Function(fs.readFileSync(path.join(path.dirname(file), "research.js"), "utf8") + "\n;return typeof RESEARCH === 'undefined' ? undefined : RESEARCH;")(); if (R && Array.isArray(R.rqs)) rqs = new Set(R.rqs.map(q => q && q.id)); } catch (e) {}
list("claims", P.claims).forEach((x, i) => { const w = `claims[${i}]`; if (!obj(w, x)) return; id(`${w}.id`, x.id, "H"); text(`${w}.t`, x.t, true); text(`${w}.evidence`, x.evidence, false);
  if (x.rq != null && x.rq !== "") { if (typeof x.rq !== "string" || !/^[A-Za-z][\w-]*$/.test(x.rq)) err(`${w}.rq`, `${JSON.stringify(x.rq)} is not a question id like "RQ01"`); else if (rqs && !rqs.has(x.rq)) warn(`${w}.rq`, `"${x.rq}" is not in data/research.js; the link will open the board unfiltered`); } });

if (P.scope != null) { if (obj("scope", P.scope)) ["yes", "no"].forEach(k => list(`scope.${k}`, P.scope[k]).forEach((x, i) => text(`scope.${k}[${i}]`, x, true))); }
const cands = list("candidates", P.candidates);
cands.forEach((x, i) => { const w = `candidates[${i}]`; if (!obj(w, x)) return; id(`${w}.id`, x.id, "C"); oneOf(`${w}.st`, x.st, ["in", "out", "picked"]); text(`${w}.t`, x.t, true); });
if (set && cands.length) warn("candidates", "are not shown once status is \"set\"");
let prev = "";
list("log", P.log).forEach((x, i) => { const w = `log[${i}]`; if (!obj(w, x)) return; if (!isDay(x.d)) err(`${w}.d`, `${JSON.stringify(x.d)} is not a date; use "YYYY-MM-DD"`); else { if (prev && x.d > prev) warn(`${w}.d`, `${x.d} is newer than the entry above it; the log is newest first (the page sorts it anyway)`); prev = x.d; } text(`${w}.t`, x.t, true); });

if (set && !list("parts", P.parts).length) warn("parts", "is empty; the page will have no picture of the system");
if (set && isDay(P.decide) && isDay(P.asof) && P.asof < P.decide) warn("asof", `${P.asof} is before the decision day ${P.decide}`);

// the page is public and the students are minors
const flat = JSON.stringify(P);
if (/https?:\/\/|www\./i.test(flat)) warn("privacy", "there is a link in the text; no meeting links or contacts belong on this page");
if (/[\w.+-]+@[\w-]+\.[\w.]+/.test(flat)) err("privacy", "there is an e-mail address in the text; remove it");
if (/09\d{2}[- ]?\d{3}[- ]?\d{3}/.test(flat)) err("privacy", "there is a phone number in the text; remove it");

const known = ["status", "decide", "asof", "name", "line", "problem", "approach", "parts", "unknowns", "claims", "scope", "candidates", "log"];
Object.keys(P).filter(k => !known.includes(k)).forEach(k => warn(k, "is not a field the page reads (typo?)"));

warns.forEach(m => console.log("  ! " + m));
errors.forEach(m => console.error("  ✗ " + m));
const n = k => (Array.isArray(P[k]) ? P[k].length : 0);
if (errors.length) { console.error(`\n✗ ${path.basename(file)}: ${errors.length} error${errors.length === 1 ? "" : "s"}${warns.length ? `, ${warns.length} warning${warns.length === 1 ? "" : "s"}` : ""}. Fix the lines marked ✗ and run again.`); process.exit(1); }
console.log(`✓ ${path.basename(file)}: status ${P.status}, decide ${P.decide}, ${n("parts")} parts, ${n("unknowns")} unknowns, ${n("claims")} claims, ${n("candidates")} candidates, ${n("log")} log entries${warns.length ? `; ${warns.length} warning${warns.length === 1 ? "" : "s"}` : ""}.`);
