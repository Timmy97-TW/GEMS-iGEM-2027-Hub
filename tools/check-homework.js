#!/usr/bin/env node
// Checks data/homework.js before it is published. Run from the repo root:  node tools/check-homework.js [path]
// Exit code 1 when there is an error. Warnings do not fail the check.
// It follows what assets/hub.js does with the file: an entry is shown only when it has an id, a title (t) and a
// due date; the page then reads body, assigned, group, optional, submit { how, link } and review. A row the page
// would leave out is an error here.
"use strict";
const fs = require("fs"), path = require("path");
const file = process.argv[2] || path.join(__dirname, "..", "data", "homework.js");
const dir = path.join(__dirname, "..", "data");
const errors = [], warns = [];
const err = (where, msg) => errors.push(`${where}: ${msg}`), warn = (where, msg) => warns.push(`${where}: ${msg}`);
const load = (f, name) => new Function(fs.readFileSync(f, "utf8") + `\n;return typeof ${name} === 'undefined' ? undefined : ${name};`)();
const optional = (f, name) => { try { return load(path.join(dir, f), name); } catch (e) { return undefined; } };

let H;
try { H = load(file, "HOMEWORK"); } catch (e) { console.error(`✗ ${file} does not load: ${e.message}`); process.exit(1); }
if (!Array.isArray(H)) { console.error(`✗ ${file} must define  const HOMEWORK = [ … ]`); process.exit(1); }

const isDay = v => typeof v === "string" && /^\d{4}-\d\d-\d\d$/.test(v) && !isNaN(new Date(v + "T00:00:00Z")) && new Date(v + "T00:00:00Z").toISOString().slice(0, 10) === v;
const s = v => (typeof v === "string" ? v.trim() : "");
const filled = o => !!o && (typeof o === "string" ? !!s(o) : typeof o === "object" && !!(s(o.zh) || s(o.en)));
// text: { zh, en }, or one plain string shown in both languages
function text(where, o, need) {
  if (o == null || o === "" || (typeof o === "object" && !Array.isArray(o) && !filled(o))) { if (need) err(where, "is empty; without it the page leaves this homework out"); return false; }
  if (typeof o === "string") { if (/["“”]/.test(o)) warn(where, "uses \"…\" or “…”; Chinese text on the hub uses 「」"); return true; }
  if (typeof o !== "object" || Array.isArray(o)) { err(where, "must be { zh: \"…\", en: \"…\" } or a plain string, not " + (Array.isArray(o) ? "a list" : typeof o)); return false; }
  ["zh", "en"].forEach(k => { if (!s(o[k])) err(`${where}.${k}`, `is missing (the ${k === "zh" ? "Chinese" : "English"} text)`); });
  if (/["“”]/.test(s(o.zh))) warn(`${where}.zh`, "uses \"…\" or “…”; Chinese text on the hub uses 「」");
  return true;
}

const GROUPS = ["all", "wet", "dry", "hw", "hp", "wiki", "media"];
const LINKS = optional("links.js", "LINKS"), link = Array.isArray(LINKS) ? new Map(LINKS.filter(l => l && l.id).map(l => [l.id, l])) : null;
const SEASON = optional("season.js", "SEASON"), seats = SEASON && Array.isArray(SEASON.roles) ? new Set(SEASON.roles.map(r => r && r.code)) : null;
const KNOWN = ["id", "t", "body", "due", "assigned", "group", "submit", "review", "optional"];
const ids = new Map();

H.forEach((x, i) => {
  const w = `[${i}]` + (x && typeof x.id === "string" && x.id ? ` ${x.id}` : "");
  if (!x || typeof x !== "object" || Array.isArray(x)) return err(w, "must be an object { … }");
  // the three the page needs
  if (typeof x.id !== "string" || !s(x.id)) err(`${w}.id`, "is missing; without it the page leaves this homework out");
  else {
    if (!/^[A-Za-z][\w-]*$/.test(x.id)) err(`${w}.id`, `${JSON.stringify(x.id)} is not valid: it becomes the link homework.html#${x.id}, so letters, digits, - and _ only`);
    else if (!/^HW\d{2,}$/.test(x.id)) warn(`${w}.id`, `"${x.id}" would normally look like "HW05"`);
    if (ids.has(x.id)) err(`${w}.id`, `"${x.id}" is already used by ${ids.get(x.id)}; "handed in" ticks are saved under the id`); else ids.set(x.id, w);
  }
  text(`${w}.t`, x.t, true);
  if (!isDay(x.due)) err(`${w}.due`, `${JSON.stringify(x.due)} is not a date; use "YYYY-MM-DD". Without it the page leaves this homework out`);
  // the rest
  if (!text(`${w}.body`, x.body, false)) warn(`${w}.body`, "is empty; say what to do in two or three sentences");
  if (x.assigned != null && x.assigned !== "") {
    if (!isDay(x.assigned)) err(`${w}.assigned`, `${JSON.stringify(x.assigned)} is not a date; use "YYYY-MM-DD"`);
    else if (isDay(x.due) && x.assigned > x.due) warn(`${w}.assigned`, `is set (${x.assigned}) after it is due (${x.due})`);
  }
  if (x.group == null) warn(`${w}.group`, "is missing; write \"all\" when it is for everyone");
  else if (!GROUPS.includes(x.group)) err(`${w}.group`, `${JSON.stringify(x.group)} is not allowed; use one of: ${GROUPS.join(" | ")}`);
  if (x.optional != null && typeof x.optional !== "boolean") err(`${w}.optional`, "must be true or left out");
  if (x.submit != null) {
    if (typeof x.submit !== "object" || Array.isArray(x.submit)) err(`${w}.submit`, "must be { how: { zh, en }, link: \"<id in links.js>\" }");
    else {
      text(`${w}.submit.how`, x.submit.how, false);
      const l = x.submit.link;
      if (l != null && l !== "") {
        if (typeof l !== "string") err(`${w}.submit.link`, "must be an id in data/links.js");
        else if (/^https?:/i.test(l)) err(`${w}.submit.link`, "is an address; write the id of an entry in data/links.js, so the address lives in one place");
        else if (link && !link.has(l)) err(`${w}.submit.link`, `"${l}" is not an id in data/links.js`);
        else if (link && !s(link.get(l).url)) warn(`${w}.submit.link`, `"${l}" has no url yet in data/links.js; the page shows it as not open yet`);
      }
      if (!filled(x.submit.how) && !x.submit.link) warn(`${w}.submit`, "says neither how nor where to hand it in");
    }
  } else warn(`${w}.submit`, "is missing; say where the finished work goes");
  if (x.review == null || x.review === "") warn(`${w}.review`, "is missing; say who reads it (\"staff\" or a seat code)");
  else if (typeof x.review === "string") { if (x.review !== "staff" && x.review !== "all" && x.review !== "adv" && seats && !seats.has(x.review)) warn(`${w}.review`, `"${x.review}" is not "staff" or a seat code in data/season.js; it is shown as written`); }
  else text(`${w}.review`, x.review, true);
  Object.keys(x).forEach(k => { if (!KNOWN.includes(k)) warn(`${w}.${k}`, "is not a field the page reads (a typo?)"); });
});

// public file: nothing private, and nothing about one person's work
const flat = JSON.stringify(H);
if (/zoom\.us|meet\.google|teams\.microsoft|discord\.gg|discord\.com\/invite|webex\.com|line\.me/i.test(flat)) err("privacy", "there is a meeting or invite link; remove it (say it is sent privately)");
if (/[\w.+-]+@[\w-]+\.[\w.]+/.test(flat)) err("privacy", "there is an e-mail address in the text; remove it");
if (/09\d{2}[- ]?\d{3}[- ]?\d{3}/.test(flat)) err("privacy", "there is a phone number in the text; remove it");
const ROSTER = optional("roster.js", "ROSTER");
(Array.isArray(ROSTER) ? ROSTER.map(p => p && p.n).filter(n => typeof n === "string" && n.length > 2) : []).forEach(n => {
  const re = /^[\x20-\x7e]+$/.test(n) ? new RegExp(`(^|[^A-Za-z])${n.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")}([^A-Za-z]|$)`, "i") : null;
  const texts = H.map(x => x && [x.t, x.body, x.submit && x.submit.how, typeof x.review === "object" ? x.review : ""]).map(v => JSON.stringify(v)).join("\n");
  if (re ? re.test(texts) : texts.includes(n)) err("privacy", "the text contains a name on the roster; homework is set for the team or a type of work, never a person");
});

warns.forEach(m => console.log("  ! " + m));
if (errors.length) { errors.forEach(m => console.error("  ✗ " + m)); console.error(`✗ ${path.basename(file)}: ${errors.length} error${errors.length === 1 ? "" : "s"}. Fix before publishing.`); process.exit(1); }
const TODAY = new Date(Date.now() + 8 * 36e5).toISOString().slice(0, 10), live = H.filter(x => x && isDay(x.due) && x.due >= TODAY).length;
console.log(`✓ ${path.basename(file)}: ${H.length} homework, ${live} still open${warns.length ? `; ${warns.length} warning${warns.length === 1 ? "" : "s"}` : ""}.`);
