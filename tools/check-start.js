#!/usr/bin/env node
// Checks data/start.js before a push:  node tools/check-start.js
// Errors stop the push (exit 1). Warnings are worth a look but do not fail.
"use strict";
const fs = require("fs"), path = require("path"), vm = require("vm");
const ROOT = path.join(__dirname, ".."), DATA = path.join(ROOT, "data");
const load = (file, name) => {
  const p = path.join(DATA, file);
  if (!fs.existsSync(p)) return undefined;
  const box = {};
  vm.createContext(box);
  vm.runInContext(`${fs.readFileSync(p, "utf8")}\n;this.__out = typeof ${name} === "undefined" ? undefined : ${name};`, box, { filename: file });
  return box.__out;
};

const errors = [], warns = [];
const err = (where, msg) => errors.push(`${where}: ${msg}`), warn = (where, msg) => warns.push(`${where}: ${msg}`);
const isDay = v => typeof v === "string" && /^\d{4}-\d\d-\d\d$/.test(v) && !isNaN(Date.parse(v + "T00:00:00Z")) && new Date(v + "T00:00:00Z").toISOString().slice(0, 10) === v;
const PRIVATE = /meet\.google\.|zoom\.us|zoom\.com|teams\.microsoft\.|teams\.live\.|webex\.|whereby\.com|discord\.gg|discord\.com\/invite|line\.me/i;
const CONTACT = /[\w.+-]+@[\w-]+\.[\w.-]+|(?:\+886|\b0)9\d{2}[-\s]?\d{3}[-\s]?\d{3}\b/;
const PAGE = /^[\w-]+\.html([?#][\w\-=&.%@:]*)?$/;

let START;
try { START = load("start.js", "START"); } catch (e) { console.error(`data/start.js does not parse: ${e.message}`); process.exit(1); }
if (!START || typeof START !== "object") { console.error("data/start.js must define  const START = { asof, steps, rhythm, where, ask }"); process.exit(1); }
const safe = (file, name) => { try { return load(file, name); } catch (e) { warn(`data/${file}`, `could not be read (${e.message}); checks that need it were skipped`); return undefined; } };
const LINKS = safe("links.js", "LINKS"), ROSTER = safe("roster.js", "ROSTER");
const links = Array.isArray(LINKS) ? new Map(LINKS.filter(l => l && l.id).map(l => [l.id, l])) : null;
const names = Array.isArray(ROSTER) ? ROSTER.map(r => r && r.n).filter(Boolean) : null;

const texts = [];
const text = (where, v, required) => {
  if (v === undefined || v === null) { if (required) err(where, "is missing"); return; }
  if (typeof v === "string") { if (!v.trim()) err(where, "is empty"); else texts.push([where, v]); return; }
  if (typeof v !== "object") { err(where, "must be { zh, en } or a string"); return; }
  for (const k of ["zh", "en"]) { if (typeof v[k] !== "string" || !v[k].trim()) err(where, `has no ${k} text`); else texts.push([`${where}.${k}`, v[k]]); }
  if (typeof v.zh === "string" && /[\u4e00-\u9fff][,;:?!]|[,;?!][\u4e00-\u9fff]/.test(v.zh)) warn(`${where}.zh`, "uses half-width punctuation; Chinese text takes ，；：？！");
};
const keys = (where, o, allowed) => { for (const k of Object.keys(o)) if (!allowed.includes(k)) err(where, `unknown field "${k}" (allowed: ${allowed.join(", ")})`); };
const list = (name, required) => {
  const v = START[name];
  if (v === undefined) { if (required) err(name, "is missing"); return []; }
  if (!Array.isArray(v)) { err(name, "must be a list [ … ]"); return []; }
  return v.map((x, i) => [x, `${name}[${i}]`]).filter(([x, w]) => { if (!x || typeof x !== "object" || Array.isArray(x)) { err(w, "must be an object { … }"); return false; } return true; });
};
const pageExists = (where, to) => {
  if (typeof to !== "string" || !PAGE.test(to)) { err(where, `must be a page in this hub such as "tasks.html", got ${JSON.stringify(to)}`); return; }
  const file = to.split(/[?#]/)[0];
  if (!fs.existsSync(path.join(ROOT, file))) err(where, `${file} does not exist in this repo`);
};

keys("START", START, ["asof", "steps", "plan", "rhythm", "where", "ask"]);
if (!isDay(START.asof)) err("asof", `must be a real date "YYYY-MM-DD", got ${JSON.stringify(START.asof)}`);

const ids = new Set();
list("steps", true).forEach(([s, w]) => {
  keys(w, s, ["id", "t", "d", "link"]);
  if (typeof s.id !== "string" || !/^[A-Za-z0-9_-]{1,20}$/.test(s.id)) err(`${w}.id`, `must be a short id such as "S1", got ${JSON.stringify(s.id)}`);
  else if (ids.has(s.id)) err(`${w}.id`, `"${s.id}" is used twice`);
  else ids.add(s.id);
  text(`${w}.t`, s.t, true); text(`${w}.d`, s.d, false);
  if (s.link !== undefined) {
    if (typeof s.link !== "string" || !s.link.trim()) err(`${w}.link`, "must be an id in data/links.js, a page in this hub or a full https:// address");
    else if (/^https?:/i.test(s.link)) { if (!/^https:\/\/\S+$/.test(s.link)) err(`${w}.link`, "must be a full https:// address"); else if (PRIVATE.test(s.link)) err(`${w}.link`, "looks like a meeting or chat invite link; those never go in this public file"); }
    else if (/\.html/.test(s.link)) pageExists(`${w}.link`, s.link);
    else if (links && !links.has(s.link)) err(`${w}.link`, `"${s.link}" is not an id in data/links.js`);
    else if (links && !links.get(s.link).url) warn(`${w}.link`, `"${s.link}" has no url yet in data/links.js; the step shows as "not open yet"`);
  }
});
if (Array.isArray(START.steps) && !START.steps.length) warn("steps", "is empty; the page shows no checklist");

let prev = "";
list("plan", false).forEach(([p, w]) => {
  keys(w, p, ["d", "when", "t"]);
  text(`${w}.t`, p.t, true); text(`${w}.when`, p.when, false);
  if (p.d !== undefined && !isDay(p.d)) err(`${w}.d`, `must be a real date "YYYY-MM-DD", got ${JSON.stringify(p.d)}`);
  if (p.d === undefined && p.when === undefined) err(w, "needs d (a date) or when (words such as \"after Lunar New Year\")");
  if (isDay(p.d)) { if (prev && p.d < prev) err(`${w}.d`, `is earlier than the item above it (${prev}); keep the plan in order`); prev = p.d; }
});

const rhythm = list("rhythm", true);
rhythm.forEach(([r, w]) => { keys(w, r, ["t", "d", "to"]); text(`${w}.t`, r.t, true); text(`${w}.d`, r.d, false); if (r.to !== undefined) pageExists(`${w}.to`, r.to); });
if (rhythm.length > 4) warn("rhythm", `has ${rhythm.length} items; the page is laid out for three or four`);

list("where", true).forEach(([x, w]) => { keys(w, x, ["q", "to"]); text(`${w}.q`, x.q, true); pageExists(`${w}.to`, x.to); });
list("ask", true).forEach(([x, w]) => { keys(w, x, ["q", "a"]); text(`${w}.q`, x.q, true); text(`${w}.a`, x.a, true); });

// Seats and roles only: no person's name, no contact details, no private links.
const res = (names || []).map(n => [n, new RegExp(`(^|[^A-Za-z])${n.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")}([^A-Za-z]|$)`, "i")]);
for (const [where, s] of texts) {
  for (const [n, re] of res) if (re.test(s)) err(where, `names a person ("${n}"). This page points to seats and roles, never a person`);
  if (PRIVATE.test(s)) err(where, "contains a meeting or chat invite link");
  if (CONTACT.test(s)) err(where, "contains an email address or a phone number");
  if (/https?:\/\//i.test(s)) warn(where, "has a web address inside the text; use link or to instead");
}

for (const w of warns) console.log(`warning  ${w}`);
for (const e of errors) console.log(`ERROR    ${e}`);
if (errors.length) { console.log(`\ndata/start.js: ${errors.length} error${errors.length === 1 ? "" : "s"}. Fix before pushing.`); process.exit(1); }
const n = k => (Array.isArray(START[k]) ? START[k].length : 0);
console.log(`data/start.js OK: ${n("steps")} steps, ${n("plan")} plan points, ${n("rhythm")} weekly items, ${n("where")} routes, ${n("ask")} questions${warns.length ? `; ${warns.length} warning${warns.length === 1 ? "" : "s"}` : ""}.`);
