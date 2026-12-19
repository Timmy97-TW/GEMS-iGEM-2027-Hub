#!/usr/bin/env node
// Checks data/weekly.js before a push:  node tools/check-weekly.js
// Errors stop the push (exit 1). Warnings are worth a look but do not fail.
"use strict";
const fs = require("fs"), path = require("path"), vm = require("vm");
const DATA = path.join(__dirname, "..", "data");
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
const isSat = v => new Date(v + "T00:00:00Z").getUTCDay() === 6;
const TAGS = ["team", "schedule", "homework", "system", "igem"];
const MEETING = /meet\.google\.|zoom\.us|zoom\.com|teams\.microsoft\.|teams\.live\.|webex\.|whereby\.com|discord\.gg|discord\.com\/invite|line\.me/i;
const POST_KEYS = ["week", "until", "theme", "note", "did", "decided", "next", "notice", "slides", "by"];
const KEYS = { decided: ["t", "why"], next: ["t", "owner", "due", "task", "link", "done"], notice: ["tag", "t", "body", "to", "d", "pin"] };

let WEEKLY;
try { WEEKLY = load("weekly.js", "WEEKLY"); } catch (e) { console.error(`data/weekly.js does not parse: ${e.message}`); process.exit(1); }
if (!WEEKLY || !Array.isArray(WEEKLY.posts)) { console.error("data/weekly.js must define  const WEEKLY = { posts: [ … ] }"); process.exit(1); }
const safe = (file, name) => { try { return load(file, name); } catch (e) { warn(`data/${file}`, `could not be read (${e.message}); checks that need it were skipped`); return undefined; } };
const ROSTER = safe("roster.js", "ROSTER"), LINKS = safe("links.js", "LINKS"), TASKS = safe("tasks.js", "TASKS"), SEASON = safe("season.js", "SEASON");
const names = Array.isArray(ROSTER) ? ROSTER.map(r => r && r.n).filter(Boolean) : null;
const linkIds = Array.isArray(LINKS) ? new Set(LINKS.map(l => l && l.id)) : null;
const taskIds = TASKS && Array.isArray(TASKS.tasks) ? new Set(TASKS.tasks.map(t => t && t.id)) : null;
const seats = new Set(SEASON && Array.isArray(SEASON.roles) ? SEASON.roles.map(r => r && r.code) : []);
if (!taskIds) warn("data/tasks.js", "not found, so task ids were not checked");

// Text is { zh, en } with both filled in, or one plain string that reads the same in both languages.
const texts = [];
const text = (where, v, required) => {
  if (v === undefined || v === null) { if (required) err(where, "is missing"); return; }
  if (typeof v === "string") { if (!v.trim()) err(where, "is empty"); else texts.push([where, v]); return; }
  if (typeof v !== "object") { err(where, "must be { zh, en } or a string"); return; }
  for (const k of ["zh", "en"]) {
    if (typeof v[k] !== "string" || !v[k].trim()) err(where, `has no ${k} text`); else texts.push([`${where}.${k}`, v[k]]);
  }
  if (typeof v.zh === "string" && /[\u4e00-\u9fff][,;:?!]|[,;?!][\u4e00-\u9fff]/.test(v.zh)) warn(`${where}.zh`, "uses half-width punctuation; Chinese text takes ，；：？！");
};
const keys = (where, o, allowed) => { for (const k of Object.keys(o)) if (!allowed.includes(k)) err(where, `unknown field "${k}" (allowed: ${allowed.join(", ")})`); };
const list = (where, v) => { if (v === undefined) return []; if (!Array.isArray(v)) { err(where, "must be a list [ … ]"); return []; } return v; };
const url = (where, v) => {
  if (!/^https:\/\/\S+$/.test(v)) err(where, "must be a full https:// address");
  else if (MEETING.test(v)) err(where, "looks like a meeting or chat invite link; those never go in this public file");
};

const seen = new Map();
let prev = null;
WEEKLY.posts.forEach((p, i) => {
  const at = `posts[${i}]${p && isDay(p.week) ? ` (${p.week})` : ""}`;
  if (!p || typeof p !== "object" || Array.isArray(p)) { err(at, "must be an object { week: …, … }"); return; }
  keys(at, p, POST_KEYS);
  if (!isDay(p.week)) { err(at, `week must be a real date "YYYY-MM-DD", got ${JSON.stringify(p.week)}`); return; }
  if (!isSat(p.week)) err(at, "week must be a Saturday (the Saturday that ends the week)");
  if (seen.has(p.week)) err(at, `week ${p.week} is already used by posts[${seen.get(p.week)}]`);
  seen.set(p.week, i);
  if (prev && p.week > prev) err(at, `is newer than the post above it (${prev}); newest goes first`);
  prev = p.week;
  if (p.until !== undefined) {
    if (!isDay(p.until) || !isSat(p.until)) err(`${at}.until`, "must be a Saturday \"YYYY-MM-DD\"");
    else if (p.until <= p.week) err(`${at}.until`, "must be later than week");
  }
  text(`${at}.theme`, p.theme, false);
  text(`${at}.note`, p.note, false);
  if (p.theme === undefined) warn(at, "has no theme; the page will title it by its date");

  const did = list(`${at}.did`, p.did), decided = list(`${at}.decided`, p.decided), next = list(`${at}.next`, p.next), notice = list(`${at}.notice`, p.notice);
  if (!did.length && !decided.length && !next.length && !notice.length) err(at, "is empty: it needs at least one of did, decided, next, notice");
  did.forEach((d, j) => text(`${at}.did[${j}]`, d, true));
  decided.forEach((d, j) => { const w = `${at}.decided[${j}]`;
    if (!d || typeof d !== "object") { err(w, "must be { t: { zh, en }, why: { zh, en } }"); return; }
    keys(w, d, KEYS.decided); text(`${w}.t`, d.t, true); text(`${w}.why`, d.why, false); });
  next.forEach((n, j) => { const w = `${at}.next[${j}]`;
    if (!n || typeof n !== "object") { err(w, "must be { t: { zh, en }, … }"); return; }
    keys(w, n, KEYS.next); text(`${w}.t`, n.t, true);
    if (n.owner !== undefined) {
      if (typeof n.owner === "object" && n.owner) text(`${w}.owner`, n.owner, true);
      else if (typeof n.owner !== "string" || !(["all", "staff", "adv"].includes(n.owner) || seats.has(n.owner))) err(`${w}.owner`, `must be "all", "staff", "adv", a seat code or { zh, en }; got ${JSON.stringify(n.owner)}`);
    }
    if (n.due !== undefined && !isDay(n.due)) err(`${w}.due`, `must be a real date "YYYY-MM-DD", got ${JSON.stringify(n.due)}`);
    if (n.task !== undefined) {
      if (typeof n.task !== "string" || !n.task) err(`${w}.task`, "must be a task id such as \"K001\"");
      else if (taskIds && !taskIds.has(n.task)) err(`${w}.task`, `"${n.task}" is not an id in data/tasks.js`);
    }
    if (n.link !== undefined) {
      if (typeof n.link !== "string" || !n.link) err(`${w}.link`, "must be an id from data/links.js");
      else if (linkIds && !linkIds.has(n.link)) err(`${w}.link`, `"${n.link}" is not an id in data/links.js`);
    }
    if (n.done !== undefined && typeof n.done !== "boolean") err(`${w}.done`, "must be true or false"); });
  notice.forEach((n, j) => { const w = `${at}.notice[${j}]`;
    if (!n || typeof n !== "object") { err(w, "must be { tag, t: { zh, en }, … }"); return; }
    keys(w, n, KEYS.notice); text(`${w}.t`, n.t, true); text(`${w}.body`, n.body, false);
    if (!TAGS.includes(n.tag)) err(`${w}.tag`, `must be one of ${TAGS.join(", ")}; got ${JSON.stringify(n.tag)}`);
    if (n.to !== undefined) {
      if (typeof n.to !== "string") err(`${w}.to`, "must be a page in this hub or a full https:// address");
      else if (/^https?:/i.test(n.to)) url(`${w}.to`, n.to);
      else if (!/^[\w-]+\.html([?#][\w\-=&.%@:]*)?$/.test(n.to)) err(`${w}.to`, `"${n.to}" is not a page in this hub`);
      else if (!fs.existsSync(path.join(DATA, "..", n.to.split(/[?#]/)[0]))) err(`${w}.to`, `${n.to.split(/[?#]/)[0]} does not exist`);
    }
    if (n.d !== undefined && !isDay(n.d)) err(`${w}.d`, `must be a real date "YYYY-MM-DD", got ${JSON.stringify(n.d)}`);
    if (n.pin !== undefined && typeof n.pin !== "boolean") err(`${w}.pin`, "must be true or false"); });
  if (p.slides !== undefined) { if (typeof p.slides !== "string") err(`${at}.slides`, "must be a full https:// address"); else url(`${at}.slides`, p.slides); }
  if (p.by !== undefined) {
    if (typeof p.by !== "string" || !p.by.trim()) err(`${at}.by`, "must be a display name");
    else if (p.by !== "staff" && names && !names.includes(p.by)) err(`${at}.by`, `"${p.by}" is not "staff" or a name in data/roster.js (spelling and capitals must match)`);
  }
});

// Weeks with no class.
if (WEEKLY.off !== undefined && !Array.isArray(WEEKLY.off)) err("off", "must be a list [ … ]");
const offSeen = new Set();
(Array.isArray(WEEKLY.off) ? WEEKLY.off : []).forEach((o, i) => { const w = `off[${i}]`;
  if (!o || typeof o !== "object") { err(w, "must be { week: \"YYYY-MM-DD\", t: { zh, en } }"); return; }
  keys(w, o, ["week", "t"]);
  if (!isDay(o.week)) { err(w, `week must be a real date "YYYY-MM-DD", got ${JSON.stringify(o.week)}`); return; }
  if (!isSat(o.week)) err(w, "week must be a Saturday");
  if (offSeen.has(o.week)) err(w, `week ${o.week} is listed twice`);
  offSeen.add(o.week);
  if (WEEKLY.posts.some(p => p && (p.week === o.week || (isDay(p.until) && p.week < o.week && o.week <= p.until)))) warn(w, `${o.week} also has a post; the post wins and the week is not shown as off`);
  text(`${w}.t`, o.t, false); });

// A post is about the team. A student's name inside the text is almost always a line about one person.
if (names) {
  const res = names.map(n => [n, new RegExp(`(^|[^A-Za-z])${n.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")}([^A-Za-z]|$)`, "i")]);
  for (const [where, s] of texts) for (const [n, re] of res) if (re.test(s)) err(where, `names a student ("${n}"). Posts are about the team; a name appears only in "by"`);
}
for (const [where, s] of texts) {
  if (MEETING.test(s)) err(where, "contains a meeting or chat invite link");
  if (/https?:\/\//i.test(s)) warn(where, "has a web address inside the text; use link, to or slides instead");
}

for (const w of warns) console.log(`warning  ${w}`);
for (const e of errors) console.log(`ERROR    ${e}`);
const n = WEEKLY.posts.length;
if (errors.length) { console.log(`\ndata/weekly.js: ${errors.length} error${errors.length === 1 ? "" : "s"} in ${n} post${n === 1 ? "" : "s"}. Fix before pushing.`); process.exit(1); }
console.log(`data/weekly.js: ${n} post${n === 1 ? "" : "s"} OK${n ? `, newest ${WEEKLY.posts[0].week}` : ""}${warns.length ? `, ${warns.length} warning${warns.length === 1 ? "" : "s"}` : ""}.`);
