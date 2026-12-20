#!/usr/bin/env node
// Checks data/lab.js before it is published. Run from the repo root:  node tools/check-lab.js [path]
// Exit code 1 when there is an error. Warnings do not fail the check.
"use strict";
const fs = require("fs"), path = require("path");
const file = process.argv[2] || path.join(__dirname, "..", "data", "lab.js");
const dir = path.join(__dirname, "..", "data");
const errors = [], warns = [];
const err = (where, msg) => errors.push(`${where}: ${msg}`), warn = (where, msg) => warns.push(`${where}: ${msg}`);
const load = (f, name, pre) => new Function((pre || "") + fs.readFileSync(f, "utf8") + `\n;return typeof ${name} === 'undefined' ? undefined : ${name};`)();
const optional = (f, name) => { try { return load(path.join(dir, f), name); } catch (e) { return undefined; } };

let P;
try { P = load(file, "LAB"); } catch (e) { console.error(`✗ ${file} does not load: ${e.message}`); process.exit(1); }
if (!P || typeof P !== "object" || Array.isArray(P)) { console.error(`✗ ${file} must define  const LAB = { … }`); process.exit(1); }

const isDay = v => typeof v === "string" && /^\d{4}-\d\d-\d\d$/.test(v) && !isNaN(new Date(v + "T00:00:00Z")) && new Date(v + "T00:00:00Z").toISOString().slice(0, 10) === v;
const TODAY = new Date(Date.now() + 8 * 36e5).toISOString().slice(0, 10);
const s = v => (typeof v === "string" ? v.trim() : "");
const filled = o => !!o && (typeof o === "string" ? !!s(o) : !!(s(o.zh) || s(o.en)));
const isId = v => typeof v === "string" && /^[A-Za-z][\w-]*$/.test(v);
const isUrl = v => typeof v === "string" && /^https:\/\/[^\s<>"']+$/i.test(v.trim());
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
const obj = (where, x) => { if (!x || typeof x !== "object" || Array.isArray(x)) { err(where, "must be an object { … }"); return false; } return true; };
const ids = new Map();
function id(where, v, letter) {
  if (!isId(v)) { err(where, `id ${JSON.stringify(v)} is not valid; use a letter then digits, e.g. "${letter}01"`); return; }
  if (ids.has(v)) err(where, `id "${v}" is already used by ${ids.get(v)}; every id on the page must be unique`); else ids.set(v, where);
  if (v[0] !== letter) warn(where, `id "${v}" would normally start with "${letter}"`);
}
const oneOf = (where, v, allowed) => { if (!allowed.includes(v)) err(where, `${JSON.stringify(v)} is not allowed; use one of: ${allowed.join(" | ")}`); };
const day = (where, v, need) => { if (v == null || v === "") { if (need) err(where, "is missing; use \"YYYY-MM-DD\""); return false; } if (!isDay(v)) { err(where, `${JSON.stringify(v)} is not a date; use "YYYY-MM-DD"`); return false; } return true; };

// neighbours, when their files can be read
const LINKS = optional("links.js", "LINKS"), linkIds = Array.isArray(LINKS) ? new Set(LINKS.map(l => l && l.id)) : null;
const TR = optional("training.js", "TRAINING"), trList = TR && (Array.isArray(TR) ? TR : TR.modules || TR.items), trIds = Array.isArray(trList) ? new Set(trList.map(m => m && m.id)) : null;
const TK = optional("tasks.js", "TASKS"), taskIds = TK && Array.isArray(TK.tasks) && TK.tasks.length ? new Set(TK.tasks.map(t => t && t.id)) : null;
const train = (where, v) => { if (v == null || v === "") return; if (!isId(v)) err(where, `${JSON.stringify(v)} is not a module id (letters and digits, e.g. "safety")`); else if (trIds && !trIds.has(v)) warn(where, `"${v}" is not a module in data/training.js`); };
const task = (where, v) => { if (!isId(v)) err(where, `${JSON.stringify(v)} is not a task id like "K001"`); else if (taskIds && !taskIds.has(v)) warn(where, `"${v}" is not a task in data/tasks.js`); };

// asof is optional: the page shows the newest protocol `updated`, or no date at all
if (day("asof", P.asof, false) && P.asof > TODAY) warn("asof", `${P.asof} is in the future`);

const rules = list("rules", P.rules);
rules.forEach((x, i) => { const w = `rules[${i}]`; if (!obj(w, x)) return; text(`${w}.t`, x.t, true); text(`${w}.why`, x.why, false); });
if (rules.length > 7) warn("rules", `${rules.length} rules; the page is for the few that matter, and nobody reads past seven`);

list("before", P.before).forEach((x, i) => { const w = `before[${i}]`; if (!obj(w, x)) return; text(`${w}.t`, x.t, true); train(`${w}.train`, x.train);
  if (x.link != null && x.link !== "") { if (typeof x.link === "string" && /^https?:/i.test(x.link)) { if (!isUrl(x.link)) err(`${w}.link`, `${JSON.stringify(x.link)} must be a full https:// URL`); }
    else if (!isId(x.link)) err(`${w}.link`, `${JSON.stringify(x.link)} must be an id in data/links.js or a full https:// URL`);
    else if (linkIds && !linkIds.has(x.link)) err(`${w}.link`, `"${x.link}" is not an id in data/links.js`); } });

list("protocols", P.protocols).forEach((x, i) => { const w = `protocols[${i}]`; if (!obj(w, x)) return;
  id(`${w}.id`, x.id, "P"); oneOf(`${w}.type`, x.type, ["all", "wet", "dry", "hp", "wiki"]); text(`${w}.t`, x.t, true); text(`${w}.use`, x.use, false); text(`${w}.time`, x.time, false);
  if (!filled(x.use)) warn(`${w}.use`, "is empty; one line on when you need this protocol helps people find it");
  if (x.v != null && typeof x.v !== "string" && typeof x.v !== "number") err(`${w}.v`, "must be text like \"1.2\""); else if (typeof x.v === "number") warn(`${w}.v`, `write the version as text ("${x.v}"), or 1.10 becomes 1.1`); else if (!s(x.v)) warn(`${w}.v`, "has no version");
  if (day(`${w}.updated`, x.updated, false) && x.updated > TODAY) warn(`${w}.updated`, `${x.updated} is in the future`);
  if (x.checked != null && typeof x.checked !== "boolean") err(`${w}.checked`, "must be true or false (or left out)");
  if (x.link != null && x.link !== "" && !isUrl(x.link)) err(`${w}.link`, `${JSON.stringify(x.link)} must be a full https:// URL`);
  if (x.checked === true && !x.link) warn(`${w}.link`, "is marked checked but has no document link");
  train(`${w}.train`, x.train);
  if (x.tasks != null) { if (!Array.isArray(x.tasks)) err(`${w}.tasks`, "must be a list like [\"K001\"]"); else x.tasks.forEach((t, j) => task(`${w}.tasks[${j}]`, t)); } });

list("gear", P.gear).forEach((x, i) => { const w = `gear[${i}]`; if (!obj(w, x)) return; id(`${w}.id`, x.id, "G"); text(`${w}.t`, x.t, true); text(`${w}.where`, x.where, false); text(`${w}.book`, x.book, false); text(`${w}.note`, x.note, false);
  if (!filled(x.where)) warn(`${w}.where`, "is empty; say where it is with a short label"); });

list("orders", P.orders).forEach((x, i) => { const w = `orders[${i}]`; if (!obj(w, x)) return; id(`${w}.id`, x.id, "O"); oneOf(`${w}.st`, x.st, ["asked", "ordered", "shipped", "arrived"]); text(`${w}.t`, x.t, true);
  const n = day(`${w}.need`, x.need, false), e = day(`${w}.eta`, x.eta, false);
  if (!n && (x.need == null || x.need === "")) warn(`${w}.need`, "is empty; without it a late order cannot be flagged");
  if (n && x.st !== "arrived" && x.need < TODAY) warn(`${w}`, `"${x.id}" was needed on ${x.need} and has not arrived; the page flags it as late`);
  if (n && e && x.st !== "arrived" && x.eta > x.need) warn(`${w}.eta`, `${x.eta} is after the day it is needed (${x.need})`);
  if (x.for != null && x.for !== "") task(`${w}.for`, x.for); });

// the page is public and the students are minors
const flat = JSON.stringify(P);
const texts = []; (function walk(v) { if (typeof v === "string") texts.push(v); else if (v && typeof v === "object") Object.values(v).forEach(walk); })(P);
const all = texts.join("\n");
if (/zoom\.us|meet\.google|teams\.microsoft|discord\.gg|discord\.com\/invite|webex\.com/i.test(flat)) err("privacy", "there is a meeting or invite link; remove it (say 「連結在 Discord」 in a note instead)");
if (/[\w.+-]+@[\w-]+\.[\w.]+/.test(flat)) err("privacy", "there is an e-mail address in the text; remove it");
if (/09\d{2}[- ]?\d{3}[- ]?\d{3}|\(0\d\)\s?\d{4}[- ]?\d{4}/.test(flat)) err("privacy", "there is a phone number in the text; remove it");
if (/(NT\$|\$|＄|USD|TWD)\s?\d|\d[\d,]*\s?(元|塊錢)/.test(all)) err("privacy", "there is a price in the text; no money on this page");
if (/[\u4e00-\u9fff]{1,6}(路|街|大道)[\u4e00-\u9fff\d]{0,6}\d+\s?號|\d+\s?(樓|F)\b.*(路|街)|\b\d{1,4}\s+\w+\s+(Road|Rd\.?|Street|St\.?|Avenue|Ave\.?)\b/i.test(all)) err("privacy", "there is something that reads like a street address; a place is a short label such as \"GEMS Lab\"");
const ROSTER = optional("roster.js", "ROSTER");
(Array.isArray(ROSTER) ? ROSTER : []).map(r => r && s(r.n)).filter(n => n && n.length > 2).forEach(n => {
  const re = /^[\x20-\x7e]+$/.test(n) ? new RegExp(`(^|[^A-Za-z])${n.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")}([^A-Za-z]|$)`, "i") : null;
  if (re ? re.test(all) : all.includes(n)) err("privacy", `the text contains "${n}", a name on the roster; no person is named on this page`); });

const known = ["asof", "rules", "before", "protocols", "gear", "orders"];
Object.keys(P).filter(k => !known.includes(k)).forEach(k => warn(k, "is not a field the page reads (typo?)"));

warns.forEach(m => console.log("  ! " + m));
errors.forEach(m => console.error("  ✗ " + m));
const n = k => (Array.isArray(P[k]) ? P[k].length : 0);
if (errors.length) { console.error(`\n✗ ${path.basename(file)}: ${errors.length} error${errors.length === 1 ? "" : "s"}${warns.length ? `, ${warns.length} warning${warns.length === 1 ? "" : "s"}` : ""}. Fix the lines marked ✗ and run again.`); process.exit(1); }
console.log(`✓ ${path.basename(file)}: ${n("rules")} rules, ${n("before")} checklist items, ${n("protocols")} protocols, ${n("gear")} equipment, ${n("orders")} orders${warns.length ? `; ${warns.length} warning${warns.length === 1 ? "" : "s"}` : ""}.`);
