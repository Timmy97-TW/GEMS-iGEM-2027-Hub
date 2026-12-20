#!/usr/bin/env node
// Checks data/deliverables.js before it is published. Run from the repo root:  node tools/check-deliverables.js [path]
// Exit code 1 when there is an error. Warnings do not fail the check.
// It checks the shape of the list. It cannot check that the criteria match this year's official iGEM pages: a person does that.
"use strict";
const fs = require("fs"), path = require("path");
const file = process.argv[2] || path.join(__dirname, "..", "data", "deliverables.js");
const dir = path.join(__dirname, "..", "data");
const errors = [], warns = [];
const err = (where, msg) => errors.push(`${where}: ${msg}`), warn = (where, msg) => warns.push(`${where}: ${msg}`);
const load = (f, name) => new Function(fs.readFileSync(f, "utf8") + `\n;return typeof ${name} === 'undefined' ? undefined : ${name};`)();
const optional = (f, name) => { try { return load(path.join(dir, f), name); } catch (e) { return undefined; } };

let P;
try { P = load(file, "DELIVERABLES"); } catch (e) { console.error(`✗ ${file} does not load: ${e.message}`); process.exit(1); }
if (!P || typeof P !== "object" || Array.isArray(P)) { console.error(`✗ ${file} must define  const DELIVERABLES = { … }`); process.exit(1); }

const isDay = v => typeof v === "string" && /^\d{4}-\d\d-\d\d$/.test(v) && !isNaN(new Date(v + "T00:00:00Z")) && new Date(v + "T00:00:00Z").toISOString().slice(0, 10) === v;
const TODAY = new Date(Date.now() + 8 * 36e5).toISOString().slice(0, 10);
const s = v => (typeof v === "string" ? v.trim() : "");
const filled = o => !!o && (typeof o === "string" ? !!s(o) : !!(s(o.zh) || s(o.en)));
const isId = v => typeof v === "string" && /^[A-Za-z][\w-]*$/.test(v);
const isUrl = v => typeof v === "string" && /^https:\/\/[^\s<>"']+$/i.test(v.trim());
const isLocal = v => typeof v === "string" && /^[\w-]+\.html([?#][^\s<>"']*)?$/.test(v.trim());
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
const oneOf = (where, v, allowed) => { if (!allowed.includes(v)) err(where, `${JSON.stringify(v)} is not allowed; use one of: ${allowed.join(" | ")}`); };

// neighbours, when their files can be read
const SEASON = optional("season.js", "SEASON");
const nodes = SEASON && Array.isArray(SEASON.nodes) ? new Map(SEASON.nodes.filter(n => n && n.n).map(n => [n.n, n])) : null;
const seats = SEASON && Array.isArray(SEASON.roles) && SEASON.roles.length ? new Set(SEASON.roles.map(r => r && r.code)) : null;
const HOLDERS = optional("team.js", "HOLDERS");
const TK = optional("tasks.js", "TASKS"), taskIds = TK && Array.isArray(TK.tasks) && TK.tasks.length ? new Set(TK.tasks.map(t => t && t.id)) : null;
const ROSTER = optional("roster.js", "ROSTER"), names = (Array.isArray(ROSTER) ? ROSTER : []).map(r => r && s(r.n)).filter(Boolean);
const heldNames = HOLDERS && typeof HOLDERS === "object" ? Object.values(HOLDERS).flat().filter(n => typeof n === "string").map(s) : [];

// asof is optional: without it the page shows no "data as of" line
if (P.asof == null || P.asof === "") {} else if (!isDay(P.asof)) err("asof", `${JSON.stringify(P.asof)} is not a date; use "YYYY-MM-DD", or leave asof out`); else if (P.asof > TODAY) warn("asof", `${P.asof} is in the future`);

const groups = list("groups", P.groups), items = list("items", P.items);
if (P.source != null) { if (obj("source", P.source)) { text("source.t", P.source.t, false); if (P.source.url != null && P.source.url !== "" && !isUrl(P.source.url)) err("source.url", `${JSON.stringify(P.source.url)} must be a full https:// URL`); } }
if (items.length && !(P.source && isUrl(P.source.url))) warn("source.url", "is empty: say where the official criteria were copied from, so the list can be checked against them");

const gids = new Map();
groups.forEach((g, i) => { const w = `groups[${i}]`; if (!obj(w, g)) return;
  if (!isId(g.id)) err(`${w}.id`, `id ${JSON.stringify(g.id)} is not valid; use lower-case letters, digits and -, e.g. "medal-bronze"`);
  else if (gids.has(g.id)) err(`${w}.id`, `id "${g.id}" is already used by ${gids.get(g.id)}`); else gids.set(g.id, w);
  oneOf(`${w}.kind`, g.kind, ["medal", "prize", "wiki", "form", "media"]); text(`${w}.t`, g.t, true);
  if (g.goal != null && typeof g.goal !== "boolean") err(`${w}.goal`, "must be true or false (or left out, which means true)"); });

const ids = new Map(), used = new Set();
items.forEach((x, i) => { const w = `items[${i}]`; if (!obj(w, x)) return;
  if (!isId(x.id)) err(`${w}.id`, `id ${JSON.stringify(x.id)} is not valid; use D and three digits, e.g. "D001"`);
  else { if (ids.has(x.id) || gids.has(x.id)) err(`${w}.id`, `id "${x.id}" is already used by ${ids.get(x.id) || gids.get(x.id)}; every id on the page must be unique`); else ids.set(x.id, w);
    if (!/^D\d{3}$/.test(x.id)) warn(`${w}.id`, `id "${x.id}" would normally be D and three digits`); }
  if (!gids.has(x.group)) err(`${w}.group`, `${JSON.stringify(x.group)} is not a group id; groups are: ${[...gids.keys()].join(", ") || "(none yet)"}`); else used.add(x.group);
  text(`${w}.t`, x.t, true); text(`${w}.need`, x.need, false);
  oneOf(`${w}.type`, x.type, ["all", "wet", "dry", "hp", "wiki"]); oneOf(`${w}.st`, x.st, ["todo", "doing", "stuck", "done"]);
  if (x.owner != null && x.owner !== "") {
    if (typeof x.owner !== "string") err(`${w}.owner`, "must be a seat code such as \"WKL\", or \"\"");
    else if ([...names, ...heldNames].some(n => n.toLowerCase() === x.owner.trim().toLowerCase())) err(`${w}.owner`, `"${x.owner}" is a person's name; an owner is a seat code such as "WKL", never a name`);
    else if (!isId(x.owner)) err(`${w}.owner`, `${JSON.stringify(x.owner)} is not a seat code; use a code from the Team page such as "WKL"`);
    else if (seats && !seats.has(x.owner)) err(`${w}.owner`, `"${x.owner}" is not a seat code on the Team page (SEASON.roles in data/season.js)`);
  } else if (x.st !== "done" && x.st !== "todo") warn(`${w}.owner`, `"${x.id}" is ${x.st} but no seat owns it`);
  let due = "";
  if (x.due != null && x.due !== "") {
    if (isDay(x.due)) due = x.due;
    else if (typeof x.due === "string" && /^\d/.test(x.due)) err(`${w}.due`, `${JSON.stringify(x.due)} is not a date; use "YYYY-MM-DD" or a milestone id such as "N31"`);
    else if (!isId(x.due)) err(`${w}.due`, `${JSON.stringify(x.due)} must be "YYYY-MM-DD" or a milestone id such as "N31"`);
    else if (nodes && !nodes.has(x.due)) err(`${w}.due`, `"${x.due}" is not a milestone in data/season.js`);
    else if (nodes) due = nodes.get(x.due).date;
  } else if (x.st !== "done" && gids.has(x.group) && (groups.find(g => g && g.id === x.group) || {}).goal !== false) warn(`${w}.due`, `"${x.id}" has no due date, so it can never show as overdue`);
  if (due && due < TODAY && x.st !== "done") warn(`${w}`, `"${x.id}" was due ${due} and is not done; the page shows it as overdue`);
  if (x.evidence != null && x.evidence !== "" && !isUrl(x.evidence) && !isLocal(x.evidence)) err(`${w}.evidence`, `${JSON.stringify(x.evidence)} must be a full https:// URL or a hub page such as "research.html#RQ01"`);
  if (x.st === "done" && !x.evidence) warn(`${w}.evidence`, `"${x.id}" is done but has no evidence link: where can a judge (or a teammate) see it?`);
  if (x.tasks != null) { if (!Array.isArray(x.tasks)) err(`${w}.tasks`, "must be a list like [\"K001\"]"); else x.tasks.forEach((t, j) => { if (!isId(t)) err(`${w}.tasks[${j}]`, `${JSON.stringify(t)} is not a task id like "K001"`); else if (taskIds && !taskIds.has(t)) warn(`${w}.tasks[${j}]`, `"${t}" is not a task in data/tasks.js`); }); }
  if (x.page != null && x.page !== "" && (typeof x.page !== "string" || !/^[\w./-]{1,60}$/.test(x.page.trim()))) err(`${w}.page`, `${JSON.stringify(x.page)} must be a wiki page slug such as "description"`);
});
[...gids.keys()].filter(g => !used.has(g)).forEach(g => warn(`groups`, `"${g}" has no items; it shows as an empty ring`));

// the page is public and the students are minors
const texts = []; (function walk(v) { if (typeof v === "string") texts.push(v); else if (v && typeof v === "object") Object.values(v).forEach(walk); })({ g: groups, i: items.map(x => x && [x.t, x.need]) });
const all = texts.join("\n"), flat = JSON.stringify(P);
if (/zoom\.us|meet\.google|teams\.microsoft|discord\.gg|discord\.com\/invite|webex\.com/i.test(flat)) err("privacy", "there is a meeting or invite link; remove it");
if (/[\w.+-]+@[\w-]+\.[\w.]+/.test(flat)) err("privacy", "there is an e-mail address in the text; remove it");
if (/09\d{2}[- ]?\d{3}[- ]?\d{3}/.test(flat)) err("privacy", "there is a phone number in the text; remove it");
names.filter(n => n.length > 2).forEach(n => { const re = /^[\x20-\x7e]+$/.test(n) ? new RegExp(`(^|[^A-Za-z])${n.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")}([^A-Za-z]|$)`, "i") : null;
  if (re ? re.test(all) : all.includes(n)) err("privacy", `the text contains "${n}", a name on the roster; this page names seats, not people`); });

const known = ["asof", "source", "groups", "items"];
Object.keys(P).filter(k => !known.includes(k)).forEach(k => warn(k, "is not a field the page reads (typo?)"));

warns.forEach(m => console.log("  ! " + m));
errors.forEach(m => console.error("  ✗ " + m));
if (errors.length) { console.error(`\n✗ ${path.basename(file)}: ${errors.length} error${errors.length === 1 ? "" : "s"}${warns.length ? `, ${warns.length} warning${warns.length === 1 ? "" : "s"}` : ""}. Fix the lines marked ✗ and run again.`); process.exit(1); }
const done = items.filter(x => x && x.st === "done").length;
console.log(`✓ ${path.basename(file)}: ${groups.length} groups, ${items.length} items (${done} done)${warns.length ? `; ${warns.length} warning${warns.length === 1 ? "" : "s"}` : ""}.`);
