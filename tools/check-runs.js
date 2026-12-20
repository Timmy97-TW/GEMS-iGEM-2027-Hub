#!/usr/bin/env node
// Checks data/runs.js before it is published. Run from the repo root:  node tools/check-runs.js [path]
// Exit code 1 when there is an error. Warnings do not fail the check.
"use strict";
const fs = require("fs"), path = require("path");
const file = process.argv[2] || path.join(__dirname, "..", "data", "runs.js");
const dir = path.join(__dirname, "..", "data");
const errors = [], warns = [];
const err = (where, msg) => errors.push(`${where}: ${msg}`), warn = (where, msg) => warns.push(`${where}: ${msg}`);
const load = (f, name) => new Function(fs.readFileSync(f, "utf8") + `\n;return typeof ${name} === 'undefined' ? undefined : ${name};`)();
const optional = (f, name) => { try { return load(path.join(dir, f), name); } catch (e) { return undefined; } };

let P;
try { P = load(file, "RUNS"); } catch (e) { console.error(`✗ ${file} does not load: ${e.message}`); process.exit(1); }
if (!P || typeof P !== "object" || Array.isArray(P)) { console.error(`✗ ${file} must define  const RUNS = { … }`); process.exit(1); }

const isDay = v => typeof v === "string" && /^\d{4}-\d\d-\d\d$/.test(v) && !isNaN(new Date(v + "T00:00:00Z")) && new Date(v + "T00:00:00Z").toISOString().slice(0, 10) === v;
const TODAY = new Date(Date.now() + 8 * 36e5).toISOString().slice(0, 10);
const s = v => (typeof v === "string" ? v.trim() : "");
const filled = o => !!o && (typeof o === "string" ? !!s(o) : !!(s(o.zh) || s(o.en)));
const isId = v => typeof v === "string" && /^[A-Za-z][\w-]*$/.test(v);
const isUrl = v => typeof v === "string" && /^https:\/\/[^\s<>"']+$/i.test(v.trim());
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
const ids = new Map();
function id(where, v, re, example) {
  if (!isId(v)) { err(where, `id ${JSON.stringify(v)} is not valid; use ${example}`); return false; }
  if (ids.has(v)) { err(where, `id "${v}" is already used by ${ids.get(v)}; every id on the page must be unique`); return false; }
  ids.set(v, where); if (!re.test(v)) warn(where, `id "${v}" would normally look like ${example}`); return true;
}

// neighbours, when their files can be read (an empty list there means "not filled in yet": nothing to check against)
const idSet = (v, key) => (v && Array.isArray(v[key]) && v[key].length ? new Set(v[key].map(x => x && x.id)) : null);
const PROJECT = optional("project.js", "PROJECT"), LAB = optional("lab.js", "LAB"), TASKS = optional("tasks.js", "TASKS");
const parts = idSet(PROJECT, "parts"), protocols = idSet(LAB, "protocols"), orders = idSet(LAB, "orders"), tasks = idSet(TASKS, "tasks");
// a reference: must be an id; when the other file lists ids, it must be one of them
function ref(where, v, set, what, example) {
  if (v == null || v === "") return;
  if (!isId(v)) err(where, `${JSON.stringify(v)} is not ${what} id like "${example}"`);
  else if (set && !set.has(v)) err(where, `"${v}" is not ${what} in its data file`);
}

// asof is optional: the page shows the newest day among the runs and constructs unless asof is later
if (P.asof == null || P.asof === "") {} else if (!isDay(P.asof)) err("asof", `${JSON.stringify(P.asof)} is not a date; use "YYYY-MM-DD", or leave asof out`); else if (P.asof > TODAY) warn("asof", `${P.asof} is in the future`);

const STAGES = ["design", "ordered", "arrived", "built", "verified", "tested"];
const cons = list("constructs", P.constructs), runs = list("runs", P.runs), cycles = list("cycles", P.cycles);
const conIds = new Set(), cycIds = new Set();

cons.forEach((x, i) => { const w = `constructs[${i}]`; if (!obj(w, x)) return;
  if (id(`${w}.id`, x.id, /^C\d{2,}$/, "\"C01\"")) conIds.add(x.id);
  text(`${w}.t`, x.t, true); text(`${w}.what`, x.what, false); text(`${w}.note`, x.note, false);
  oneOf(`${w}.stage`, x.stage, STAGES);
  if (x.since == null || x.since === "") warn(`${w}.since`, "is empty; the page cannot say how long it has been in this stage");
  else if (!isDay(x.since)) err(`${w}.since`, `${JSON.stringify(x.since)} is not a date; use "YYYY-MM-DD"`); else if (x.since > TODAY) warn(`${w}.since`, `${x.since} is in the future`);
  ref(`${w}.part`, x.part, parts, "a part", "A1"); ref(`${w}.order`, x.order, orders, "an order", "O01");
  if (x.tasks != null) { if (!Array.isArray(x.tasks)) err(`${w}.tasks`, "must be a list like [\"K001\"]"); else x.tasks.forEach((t, j) => ref(`${w}.tasks[${j}]`, t === "" ? null : t, tasks, "a task", "K001")); } });

cycles.forEach((x, i) => { const w = `cycles[${i}]`; if (!obj(w, x)) return;
  if (id(`${w}.id`, x.id, /^E\d+$/, "\"E1\"")) cycIds.add(x.id);
  text(`${w}.t`, x.t, true); text(`${w}.learn`, x.learn, false);
  if (!text(`${w}.design`, x.design, false)) warn(`${w}.design`, "is empty; a cycle starts with what was designed and why"); });

const usedCyc = new Set(), usedCon = new Set();
runs.forEach((x, i) => { const w = `runs[${i}]`; if (!obj(w, x)) return;
  id(`${w}.id`, x.id, /^R\d{3,}$/, "\"R001\"");
  if (!isDay(x.d)) err(`${w}.d`, `${JSON.stringify(x.d)} is not a date; use "YYYY-MM-DD". A run without a date is left off the page`); else if (x.d > TODAY) warn(`${w}.d`, `${x.d} is in the future`);
  text(`${w}.t`, x.t, true);
  if (!text(`${w}.aim`, x.aim, false)) warn(`${w}.aim`, "is empty; say the question this run answers");
  oneOf(`${w}.out`, x.out, ["worked", "partly", "failed", "pending"]);
  const hasResult = text(`${w}.result`, x.result, false), hasNext = text(`${w}.next`, x.next, false);
  if (["worked", "partly", "failed"].includes(x.out) && !hasResult) err(`${w}.result`, `is empty, but the run is marked "${x.out}"; write one sentence on what was learned`);
  if (["partly", "failed"].includes(x.out) && !hasNext) warn(`${w}.next`, `is empty; for a run that ${x.out === "failed" ? "failed" : "partly worked"}, what happens next is the point`);
  if (x.out === "pending" && isDay(x.d) && (Date.parse(TODAY) - Date.parse(x.d)) / 864e5 > 14) warn(`${w}.out`, `still "pending" more than two weeks after ${x.d}`);
  ref(`${w}.protocol`, x.protocol, protocols, "a protocol", "P01"); ref(`${w}.task`, x.task, tasks, "a task", "K001");
  if (x.constructs != null) { if (!Array.isArray(x.constructs)) err(`${w}.constructs`, "must be a list like [\"C01\"]");
    else x.constructs.forEach((c, j) => { if (!isId(c)) err(`${w}.constructs[${j}]`, `${JSON.stringify(c)} is not a construct id like "C01"`); else if (!conIds.has(c)) err(`${w}.constructs[${j}]`, `"${c}" is not in the constructs list above`); else usedCon.add(c); }); }
  if (x.cycle != null && x.cycle !== "") { if (!isId(x.cycle)) err(`${w}.cycle`, `${JSON.stringify(x.cycle)} is not a cycle id like "E1"`); else if (!cycIds.has(x.cycle)) err(`${w}.cycle`, `"${x.cycle}" is not in the cycles list`); else usedCyc.add(x.cycle); }
  if (x.notebook != null && x.notebook !== "" && !isUrl(x.notebook)) err(`${w}.notebook`, `${JSON.stringify(x.notebook)} must be a full https:// URL`); });

[...cycIds].filter(c => !usedCyc.has(c)).forEach(c => warn("cycles", `"${c}" has no runs pointing at it yet`));
cons.forEach((x, i) => { if (x && conIds.has(x.id) && x.stage === "tested" && !usedCon.has(x.id)) warn(`constructs[${i}].stage`, `"${x.id}" is marked tested but no run lists it`); });

// the page is public and the students are minors: a team record, so no names
const texts = []; (function walk(v) { if (typeof v === "string") texts.push(v); else if (v && typeof v === "object") Object.entries(v).forEach(([k, x]) => { if (k !== "notebook") walk(x); }); })(P);
const all = texts.join("\n");
if (/zoom\.us|meet\.google|teams\.microsoft|discord\.gg|discord\.com\/invite|webex\.com/i.test(JSON.stringify(P))) err("privacy", "there is a meeting or invite link; remove it");
if (/[\w.+-]+@[\w-]+\.[\w.]+/.test(all)) err("privacy", "there is an e-mail address in the text; remove it");
if (/09\d{2}[- ]?\d{3}[- ]?\d{3}/.test(all)) err("privacy", "there is a phone number in the text; remove it");
const ROSTER = optional("roster.js", "ROSTER");
(Array.isArray(ROSTER) ? ROSTER : []).map(r => r && s(r.n)).filter(n => n && n.length > 2).forEach(n => {
  const re = /^[\x20-\x7e]+$/.test(n) ? new RegExp(`(^|[^A-Za-z])${n.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")}([^A-Za-z]|$)`, "i") : null;
  if (re ? re.test(all) : all.includes(n)) err("privacy", `the text contains "${n}", a name on the roster; this is a team record and names nobody`); });

const known = ["asof", "constructs", "runs", "cycles"];
Object.keys(P).filter(k => !known.includes(k)).forEach(k => warn(k, "is not a field the page reads (typo?)"));

warns.forEach(m => console.log("  ! " + m));
errors.forEach(m => console.error("  ✗ " + m));
if (errors.length) { console.error(`\n✗ ${path.basename(file)}: ${errors.length} error${errors.length === 1 ? "" : "s"}${warns.length ? `, ${warns.length} warning${warns.length === 1 ? "" : "s"}` : ""}. Fix the lines marked ✗ and run again.`); process.exit(1); }
const skipped = [!parts && "parts", !protocols && "protocols", !orders && "orders", !tasks && "tasks"].filter(Boolean);
console.log(`✓ ${path.basename(file)}: ${cons.length} constructs, ${runs.length} runs, ${cycles.length} cycles${warns.length ? `; ${warns.length} warning${warns.length === 1 ? "" : "s"}` : ""}.${skipped.length && (cons.length || runs.length) ? ` Not checked against (their lists are empty or missing): ${skipped.join(", ")}.` : ""}`);
