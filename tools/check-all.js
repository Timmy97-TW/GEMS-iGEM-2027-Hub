// Run this before every push:   node tools/check-all.js
// One line per check, a summary, exit code 1 if anything failed. It changes no file in the repo and needs nothing installed.
//   1. every tools/check-*.js (the data files against their own rules)
//   2. node --check on every .js under assets/, data/ and tools/
//   3. calendar.ics and calendar.en.ics are what tools/build-ics.js would write now (built in a temporary folder and compared),
//      and the calendar leaves no entry of data/calendar.js out
//   4. every *.html references only files that exist
//   5. an asset has the same ?v= number in every page, and every page with the nav loads projector mode (assets/present.*)
//   6. no meeting or invite link (Meet, Zoom, Teams, Discord, LINE) in data/ or in a page
//   7. nothing in data/ that looks like an email address, a phone number or a street address
//   8. every "YYYY-MM-DD" in data/ is a day that exists
//   9. no roster name in a data file whose header forbids names
// --ci  on GitHub: out-of-date calendar files are a note, not a failure, because the "Rebuild the calendar files" Action rebuilds them.
"use strict";
const fs = require("fs"), os = require("os"), path = require("path"), { spawnSync } = require("child_process");
const root = path.join(__dirname, ".."), CI = process.argv.includes("--ci");
const rel = (...p) => path.join(root, ...p), read = f => fs.readFileSync(rel(f), "utf8");
const ls = (dir, re) => fs.readdirSync(rel(dir)).filter(f => re.test(f)).sort().map(f => (dir === "." ? f : `${dir}/${f}`));
const node = (args, cwd) => spawnSync(process.execPath, args, { cwd: cwd || root, encoding: "utf8" });
const lineOf = (text, i) => text.slice(0, i).split("\n").length;

let failed = 0, notes = 0, total = 0;
const report = (name, problems, detail, note) => {
  total++;
  const bad = problems.length > 0;
  if (bad && !note) failed++; else if (bad) notes++;
  console.log(`${bad ? (note ? "note" : "FAIL") : "ok  "}  ${name}${bad ? "" : detail ? `: ${detail}` : ""}`);
  problems.slice(0, 20).forEach(p => console.log(`        ${p}`));
  if (problems.length > 20) console.log(`        … and ${problems.length - 20} more`);
};
const guard = (name, fn) => { try { fn(); } catch (e) { report(name, [`the check itself stopped: ${e.message}`]); } };

const pages = ls(".", /\.html$/), dataFiles = ls("data", /\.js$/);

// 1. The data checks, each in its own process.
ls("tools", /^check-.*\.js$/).filter(f => f !== "tools/check-all.js").forEach(f => {
  const r = node([f]), out = `${r.stdout || ""}${r.stderr || ""}`.trim().split("\n");
  report(f, r.status === 0 ? [] : out.slice(-12).concat(`exit code ${r.status}`), out[out.length - 1].trim());
});

// 2. Syntax.
guard("syntax of every .js file", () => {
  const files = ["assets", "data", "tools"].flatMap(d => ls(d, /\.js$/));
  const bad = files.flatMap(f => { const r = node(["--check", f]); return r.status === 0 ? [] : [`${f}: ${(r.stderr || "").trim().split("\n").filter(Boolean).slice(0, 5).join(" | ")}`]; });
  report("syntax of every .js file", bad, `${files.length} files`);
});

// 3. The calendar files. build-ics.js writes beside itself, so it runs on a copy in a temporary folder.
guard("calendar.ics and calendar.en.ics are up to date", () => {
  const tmp = fs.mkdtempSync(path.join(os.tmpdir(), "gems-ics-")), bad = [];
  try {
    ["assets", "data", "tools"].forEach(d => fs.mkdirSync(path.join(tmp, d)));
    ["tools/build-ics.js", "assets/cal.js", ...dataFiles].forEach(f => fs.copyFileSync(rel(f), path.join(tmp, f)));
    const r = node([path.join(tmp, "tools", "build-ics.js")], tmp);
    if (r.status !== 0) bad.push(`tools/build-ics.js failed: ${(r.stderr || r.stdout || "").trim().split("\n").slice(-3).join(" | ")}`);
    // An entry the calendar leaves out is a mistake in data/calendar.js, not a stale file: it fails on CI too.
    else if (/skipped/.test(`${r.stdout || ""}${r.stderr || ""}`)) bad.push(...`${r.stdout || ""}${r.stderr || ""}`.split("\n").filter(l => /skipped/.test(l)).map(l => l.trim()));
    else ["calendar.ics", "calendar.en.ics"].forEach(f => {
      if (!fs.existsSync(rel(f))) bad.push(`${f} is missing: run  node tools/build-ics.js`);
      else if (!fs.readFileSync(rel(f)).equals(fs.readFileSync(path.join(tmp, f)))) bad.push(`${f} is older than the data: run  node tools/build-ics.js${CI ? "  (the Action does this after a push to main)" : ""}`);
    });
  } finally { fs.rmSync(tmp, { recursive: true, force: true }); }
  report("calendar.ics and calendar.en.ics are up to date", bad, "", CI && bad.every(b => /older than/.test(b)));
});

// 4 and 5. What the pages load.
guard("pages reference files that exist", () => {
  const missing = [], versions = {};
  const local = u => u && !/^(?:[a-z][a-z0-9+.-]*:|\/\/|#)/i.test(u);
  const check = (from, url) => {
    if (!local(url)) return;
    const [file, query = ""] = url.split("#")[0].split("?");
    if (!file) return;
    let p = file; try { p = decodeURIComponent(file); } catch (e) {}
    if (!fs.existsSync(rel(p))) missing.push(`${from}: ${url}`);
    const v = /(?:^|&)v=([^&]*)/.exec(query);
    if (v) ((versions[p] = versions[p] || {})[v[1]] = versions[p][v[1]] || []).push(from);
  };
  pages.forEach(pg => {
    const html = read(pg).replace(/<!--[\s\S]*?-->/g, "");
    for (const m of html.matchAll(/<[a-z][^>]*?\s(?:src|href)\s*=\s*(?:"([^"]*)"|'([^']*)')/gi) ) check(pg, m[1] != null ? m[1] : m[2]);
    for (const m of html.matchAll(/http-equiv\s*=\s*["']refresh["'][^>]*?url=([^"'>\s]+)/gi)) check(pg, m[1]);
  });
  if (fs.existsSync(rel("manifest.webmanifest"))) {
    try {
      const mf = JSON.parse(read("manifest.webmanifest"));
      [mf.start_url, ...(mf.icons || []).map(i => i.src), ...(mf.shortcuts || []).flatMap(s => [s.url, ...(s.icons || []).map(i => i.src)])].forEach(u => check("manifest.webmanifest", u));
    } catch (e) { missing.push(`manifest.webmanifest is not valid JSON: ${e.message}`); }
  }
  report("pages reference files that exist", [...new Set(missing)], `${pages.length} pages`);
  const mixed = Object.entries(versions).filter(([, vs]) => Object.keys(vs).length > 1)
    .map(([f, vs]) => `${f}: ${Object.entries(vs).map(([v, from]) => `v=${v} in ${from.length > 3 ? `${from.length} pages` : from.join(", ")}`).join("; ")}`);
  report("one ?v= number per asset", mixed, `${Object.keys(versions).length} assets`);
  // Projector mode is one script and one stylesheet in every page that has the shared nav.
  const noPresent = pages.filter(pg => { const h = read(pg); return /assets\/hub\.js/.test(h) && !(/assets\/present\.js/.test(h) && /assets\/present\.css/.test(h)); });
  report("every page with the nav loads projector mode", noPresent.map(pg => `${pg}: add assets/present.css and assets/present.js to its <head>`), `${pages.filter(pg => /assets\/hub\.js/.test(read(pg))).length} pages`);
});

// 6. Meeting and invite links. A place to meet is a word in a note ("連結在 Discord"), never an address.
const MEET = /(?:meet\.google\.com|hangouts\.google\.com|(?:[\w-]+\.)?zoom\.(?:us|com)\/|zoommtg:|teams\.(?:microsoft|live)\.com|discord\.gg|discord(?:app)?\.com\/(?:invite|channels)|(?:^|[^\w.])(?:line\.me|lin\.ee)\/|line:\/\/)[^\s"'<>)]*/gi;
guard("no meeting or invite link", () => {
  const bad = [];
  [...dataFiles, ...pages].forEach(f => { const s = read(f); for (const m of s.matchAll(MEET)) bad.push(`${f}:${lineOf(s, m.index)}: ${m[0].trim().slice(0, 60)}`); });
  report("no meeting or invite link in data/ or a page", bad, `${dataFiles.length + pages.length} files`);
});

// 7. Contact details.
const CONTACT = [
  ["email address", /[A-Za-z0-9._%+-]+@[A-Za-z0-9-]+(?:\.[A-Za-z0-9-]+)*\.[A-Za-z]{2,}/g],
  ["phone number", /(?<![\w./=-])(?:\+886[\s-]?\d[\d\s-]{6,11}\d|09\d{2}[\s-]?\d{3}[\s-]?\d{3}|\(0\d{1,2}\)\s?\d{3,4}[\s-]?\d{3,4}|0\d{1,2}-\d{3,4}-?\d{3,4})(?![\w-])/g],
  ["street address", /[\u4e00-\u9fff]{1,8}(?:路|街|大道)(?:[一二三四五六七八九十\d]+段)?[^"'\n]{0,10}?\d+\s*(?:巷|弄|號)|\d+\s*(?:巷|弄)\s*\d+\s*(?:弄|號)|\bNo\.\s?\d+,\s|\b\d{1,4},?\s+(?:[A-Z][A-Za-z'.-]*\s+){1,3}(?:Road|Rd|Street|St|Avenue|Ave|Lane|Ln|Boulevard|Blvd)\b|\b(?:Sec(?:tion)?\.?)\s?\d+,\s/g]
];
guard("no contact details in data/", () => {
  const bad = [];
  dataFiles.forEach(f => { const s = read(f); CONTACT.forEach(([what, re]) => { for (const m of s.matchAll(re)) bad.push(`${f}:${lineOf(s, m.index)}: looks like ${what === "email address" ? "an" : "a"} ${what}: ${m[0].trim().slice(0, 50)}`); }); });
  report("no email address, phone number or street address in data/", bad, `${dataFiles.length} files`);
});

// 8. Dates. A day that does not exist ("2027-02-30") reads as a date to the eye and to some of the pages, which then
//    show it on another day. Comment lines are left out: the headers use "YYYY-MM-DD" and made-up examples.
guard("every date in data/ is a real day", () => {
  const bad = [];
  dataFiles.forEach(f => read(f).split("\n").forEach((line, i) => {
    if (/^\s*\/\//.test(line)) return;
    for (const m of line.replace(/\s\/\/.*$/, "").matchAll(/["'`](\d{4})-(\d\d)-(\d\d)(?=["'`T@])/g)) {
      const d = new Date(Date.UTC(+m[1], +m[2] - 1, +m[3]));
      if (d.getUTCFullYear() !== +m[1] || d.getUTCMonth() !== +m[2] - 1 || d.getUTCDate() !== +m[3]) bad.push(`${f}:${i + 1}: ${m[1]}-${m[2]}-${m[3]} is not a day on the calendar`);
    }
  }));
  report("every date in data/ is a real day", bad, `${dataFiles.length} files`);
});

// 9. Roster names. Where a name may be written is each data file's own rule (see its header):
//    whole file     roster.js, tasks.js, board-data.js, attributions.js (after consent), research.js and
//                   findings.js (PI decision, 27 Nov 2026: research is shown under the name of whoever did it)
//    one field      calendar.js  CAL_SHIFTS[].who      weekly.js  posts[].by      team.js  HOLDERS
//                   training.js  passed and log[].passed, only while showNames is true
//    nowhere        every other data file
guard("no roster name where names are not allowed", () => {
  const load = f => {
    const src = read(f), names = [...src.matchAll(/^(?:const|let|var)\s+([A-Za-z_$][\w$]*)\s*=/gm)].map(m => m[1]);
    return new Function(`${src}\n;return { ${names.join(", ")} };`)();
  };
  let roster = [];
  try { roster = (load("data/roster.js").ROSTER || []).map(r => r && r.n).filter(n => typeof n === "string" && n.trim().length > 1); } catch (e) {}
  if (!roster.length) return report("no roster name where names are not allowed", [], "data/roster.js has no names yet, nothing to look for");
  const esc = s => s.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
  const NAME = new RegExp(`(?<![A-Za-z0-9_])(?:${roster.slice().sort((a, b) => b.length - a.length).map(n => esc(n.trim()).replace(/\s+/g, "\\s+")).join("|")})(?![A-Za-z0-9_])`, "g");
  const WHOLE = new Set(["data/roster.js", "data/tasks.js", "data/board-data.js", "data/attributions.js", "data/research.js", "data/findings.js"]);
  const FIELD = {
    "data/calendar.js": () => p => /^CAL_SHIFTS\[\d+\]\.who(?:\[\d+\])?$/.test(p),
    "data/weekly.js": () => p => /\.posts\[\d+\]\.by$/.test(p),
    "data/team.js": () => p => /^HOLDERS(?:\.|\[|$)/.test(p),
    "data/training.js": d => p => !!(d.TRAINING && d.TRAINING.showNames === true) && /^TRAINING\.(?:log\[\d+\]\.)?passed\./.test(p)
  };
  const bad = [];
  dataFiles.filter(f => !WHOLE.has(f)).forEach(f => {
    let data = null; try { data = load(f); } catch (e) {}
    if (!data) {   // a file that cannot be read as data is searched as text
      const s = read(f); for (const m of s.matchAll(NAME)) bad.push(`${f}:${lineOf(s, m.index)}: "${m[0]}"`);
      return;
    }
    const allowed = FIELD[f] ? FIELD[f](data) : () => false, seen = new Set();
    const walk = (v, p) => {
      if (typeof v === "string") { if (!allowed(p)) for (const m of v.matchAll(NAME)) bad.push(`${f}: ${p}: "${m[0]}"`); return; }
      if (!v || typeof v !== "object" || seen.has(v)) return;
      seen.add(v);
      if (Array.isArray(v)) return v.forEach((x, i) => walk(x, `${p}[${i}]`));
      Object.keys(v).forEach(k => { if (!allowed(`${p}.${k}`)) for (const m of k.matchAll(NAME)) bad.push(`${f}: ${p}: key "${m[0]}"`); walk(v[k], `${p}.${k}`); });
    };
    Object.keys(data).forEach(k => walk(data[k], k));
  });
  report("no roster name where names are not allowed", bad, `${roster.length} names, ${dataFiles.length - WHOLE.size} files searched`);
});

console.log("");
console.log(failed ? `${failed} of ${total} checks failed. Fix them before pushing.` : `All ${total} checks passed${notes ? ` (${notes} ${notes === 1 ? "note" : "notes"} above)` : ""}.`);
process.exit(failed ? 1 : 0);
