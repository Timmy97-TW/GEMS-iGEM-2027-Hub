#!/usr/bin/env node
// Tests assets/health.js, the checks behind the "Hub health" panel on write.html:  node tools/check-health.js
//   1. every check runs on the real data files, on several days, without throwing
//   2. fixed cases on made-up data give the level they must
//   3. the weekly-links form's parser and the line it writes
// It fails (exit 1) on a crash or a wrong fixed case, and NEVER because the real data is out of date: what has run out
// is shown on the page and printed here for information. Keeping the hub current is not something a commit can fail on.
"use strict";
const fs = require("fs"), path = require("path"), vm = require("vm"), assert = require("assert");
const DATA = path.join(__dirname, "..", "data");
const H = require("../assets/health.js");

const load = (file, names) => {
  const p = path.join(DATA, file), out = {};
  if (!fs.existsSync(p)) return out;
  const box = {}; vm.createContext(box);
  vm.runInContext(`${fs.readFileSync(p, "utf8")}\n;this.__out = {${names.map(n => `${n}: typeof ${n} === "undefined" ? undefined : ${n}`).join(", ")}};`, box, { filename: file });
  return box.__out;
};
const FILES = { "weeklinks.js": ["WEEKLINKS"], "weekly.js": ["WEEKLY"], "calendar.js": ["CAL_EVENTS", "CAL_REPEATS", "CAL_SHIFTS"], "season.js": ["SEASON"], "homework.js": ["HOMEWORK"],
  "roadmap.js": ["ROADMAP"], "research.js": ["RESEARCH"], "board-data.js": ["BOARD_DATA"], "project.js": ["PROJECT"], "training.js": ["TRAINING"], "findings.js": ["FINDINGS"],
  "tasks.js": ["TASKS"], "links.js": ["LINKS"], "start.js": ["START"], "lab.js": ["LAB"] };

let failed = 0, passed = 0;
const test = (name, fn) => { try { fn(); passed++; } catch (e) { failed++; console.error(`FAIL  ${name}\n      ${String(e.message).split("\n")[0]}`); } };
const one = (r, id) => (Array.isArray(r) ? r : [r]).find(x => x && (!id || x.id === id));
const level = (r, id) => (one(r, id) || {}).level;

// ---- 1. the real data: no check may throw, whatever the day
let real = {};
test("the data files load", () => { Object.entries(FILES).forEach(([f, names]) => Object.assign(real, load(f, names))); });
const today = new Date(Date.now() + 8 * 36e5).toISOString().slice(0, 10);
const DAYS = [...new Set([today, "2026-11-01", "2027-01-01", "2027-02-10", "2027-06-01", "2027-10-24", "2028-01-01"])];
Object.entries(H.CHECKS).forEach(([name, f]) => test(`${name} runs on the real data`, () => {
  DAYS.forEach(day => { const r = f(real, day);
    (Array.isArray(r) ? r : r ? [r] : []).forEach(x => { assert.ok(["over", "soon", "ok"].includes(x.level), `${day}: level ${x.level}`);
      assert.ok(x.t && typeof x.t.zh === "string" && x.t.zh && typeof x.t.en === "string" && x.t.en, `${day}: text in both languages`);
      assert.ok(x.date === null || H.isDay(x.date), `${day}: date ${x.date}`); }); });
  f({}, today); f({ WEEKLINKS: null, WEEKLY: 3, CAL_REPEATS: "x", SEASON: [], HOMEWORK: {}, ROADMAP: { tasks: [null, 1] }, LINKS: [null], TRAINING: {}, FINDINGS: { items: [null] }, TASKS: { tasks: [null] }, PROJECT: {}, BOARD_DATA: {} }, today);
}));
test("run() never lists a roster name", () => {
  const names = (load("roster.js", ["ROSTER"]).ROSTER || []).map(p => p && p.n).filter(n => typeof n === "string" && n.length > 2);
  DAYS.forEach(day => H.run(real, day).forEach(x => names.forEach(n => assert.ok(!`${x.t.zh} ${x.t.en}`.includes(n), `${x.id} names ${n}`))));
});

// ---- 2. fixed cases
const sat = (from, n) => Array.from({ length: n }, (_, i) => H.add(from, 7 * i));
const id = n => "A".repeat(30) + String(n).padStart(3, "0");
const WL = (last, rec) => ({ WEEKLINKS: { attribution: Object.fromEntries(sat("2027-01-02", 60).filter(d => d <= last).map((d, i) => [d, id(i)])), recordings: Object.fromEntries((rec || []).map((d, i) => [d, id(100 + i)])) },
  SEASON: { nodes: [{ date: "2026-11-25" }, { date: "2027-10-26" }], bands: [{ kind: "break", s: "2027-02-04", e: "2027-02-12" }] } });
const A = H.CHECKS.attribution;
test("weekly links to 6 Feb, on 1 Feb: runs out soon", () => { const r = A(WL("2027-02-06"), "2027-02-01"); assert.strictEqual(r.level, "soon"); assert.strictEqual(r.date, "2027-02-13"); assert.deepStrictEqual(r.fix, { form: "weeklinks", preset: { what: "attribution", date: "2027-02-13" } }); });
test("weekly links to 6 Feb, on 10 Feb: overdue", () => { const r = A(WL("2027-02-06"), "2027-02-10"); assert.strictEqual(r.level, "over"); assert.strictEqual(r.date, "2027-02-13"); });
test("weekly links to 6 Feb, on 1 Jan: fine", () => { const r = A(WL("2027-02-06"), "2027-01-01"); assert.strictEqual(r.level, "ok"); assert.strictEqual(r.date, "2027-02-06"); });
test("weekly links to 6 Feb, on Sat 6 Feb: soon, not overdue", () => assert.strictEqual(A(WL("2027-02-06"), "2027-02-06").level, "soon"));
test("a week with no class needs no document", () => assert.strictEqual(A(Object.assign(WL("2027-02-06"), { WEEKLY: { off: [{ week: "2027-02-13" }], posts: [] } }), "2027-02-10").level, "soon"));
test("a week key that is not a Saturday does not count", () => { const d = WL("2027-01-02"); d.WEEKLINKS.attribution["2027-01-08"] = id(9); assert.strictEqual(A(d, "2027-01-05").level, "over"); assert.strictEqual(level(H.CHECKS.weeklinksShape(d)), "over"); });
test("links to the end of the season: fine", () => assert.strictEqual(A(WL("2027-10-23"), "2027-03-01").level, "ok"));
test("no weeklinks file: the check says nothing", () => assert.strictEqual(A({}, "2027-02-01"), null));

const CLASS = { CAL_REPEATS: [{ id: "R", from: "2027-01-02", to: "2027-01-30", days: [6], kind: "class" }], CAL_EVENTS: [], CAL_SHIFTS: [] };
const Rc = H.CHECKS.recordings;
test("a class that has happened with no recording folder: overdue", () => { const r = Rc(Object.assign(WL("2027-02-06", ["2027-01-02"]), CLASS), "2027-01-12"); assert.strictEqual(r.level, "over"); assert.strictEqual(r.date, "2027-01-09"); });
test("every class so far has a folder: fine", () => assert.strictEqual(Rc(Object.assign(WL("2027-02-06", ["2027-01-02", "2027-01-09"]), CLASS), "2027-01-12").level, "ok"));
test("the class of today is not missing yet", () => assert.strictEqual(Rc(Object.assign(WL("2027-02-06", ["2027-01-02"]), CLASS), "2027-01-09").level, "ok"));

const C = H.CHECKS.calendar;
test("the Saturday series ends 30 Jan; 6 Feb is in a break: soon, and the fix is 'no class'", () => { const r = C(Object.assign(WL("2027-02-06"), CLASS), "2027-01-25"); assert.strictEqual(r.level, "soon"); assert.strictEqual(r.date, "2027-02-06"); assert.strictEqual(r.fix.form, "weekly"); assert.strictEqual(r.fix.preset.what, "off"); });
test("nothing this Saturday and no break: overdue, fixed on the calendar", () => { const r = C(Object.assign(WL("2027-02-06"), CLASS), "2027-02-15"); assert.strictEqual(r.level, "over"); assert.strictEqual(r.date, "2027-02-20"); assert.strictEqual(r.fix.form, "calendar"); });
test("marked as a week with no class: fine", () => assert.strictEqual(C(Object.assign(WL("2027-02-06"), CLASS, { WEEKLY: { off: ["2027-02-06"], posts: [] } }), "2027-01-18").level, "ok"));
test("a moved and a skipped day are read", () => { const days = H.calDays({ CAL_REPEATS: [{ from: "2027-01-02", to: "2027-01-23", days: [6], kind: "class", skip: ["2027-01-09"], change: { "2027-01-16": { date: "2027-01-17" } } }] }); assert.deepStrictEqual([...days.keys()].sort(), ["2027-01-02", "2027-01-17", "2027-01-23"]); });

const Wp = H.CHECKS.weeklyPosts, POSTS = { WEEKLY: { off: [{ week: "2027-01-09" }], posts: [{ week: "2027-01-02" }, { week: "2026-12-05", until: "2026-12-26" }] } };
test("weekly posts: the week in progress is not missing", () => assert.strictEqual(Wp(POSTS, "2027-01-08").level, "ok"));
test("weekly posts: an off week is not missing", () => assert.strictEqual(Wp(POSTS, "2027-01-15").level, "ok"));
test("weekly posts: two weeks missing, the off week left out", () => { const r = Wp(POSTS, "2027-01-26"); assert.strictEqual(r.level, "over"); assert.strictEqual(r.date, "2027-01-16"); assert.strictEqual(r.fix.preset.week, "2027-01-23"); assert.ok(/^2 weeks/.test(r.t.en)); });

const Sb = H.CHECKS.sundayBuild, built = d => ({ BOARD_DATA: { updated: d + "T12:00:00Z", weeks: [] }, ROADMAP: { asof: d }, RESEARCH: { asof: d } });
test("Sunday build: built last Sunday is current", () => assert.strictEqual(Sb(built("2027-01-03"), "2027-01-08").level, "ok"));
test("Sunday build: on a Sunday, before it runs, it is still current", () => assert.strictEqual(Sb(built("2027-01-03"), "2027-01-10").level, "ok"));
test("Sunday build: a Sunday passed without one", () => { const r = Sb(built("2027-01-03"), "2027-01-11"); assert.strictEqual(r.level, "over"); assert.ok(/missed 1 run;/.test(r.t.en)); });
test("Sunday build: a Saturday build counts for the next day", () => { assert.strictEqual(Sb(built("2027-01-09"), "2027-01-13").level, "ok"); assert.ok(/missed 2 runs/.test(Sb(built("2027-01-09"), "2027-01-25").t.en)); });

const Hw = H.CHECKS.homework, HW = { HOMEWORK: [{ id: "HW01", due: "2027-01-10" }, { id: "HW02", due: "2027-02-20" }] };
test("homework: open and far off, then soon, then none", () => { assert.strictEqual(Hw(HW, "2027-01-05").level, "ok"); assert.strictEqual(Hw(HW, "2027-02-05").level, "soon"); assert.strictEqual(Hw(HW, "2027-02-21").level, "over"); assert.strictEqual(Hw(HW, "2027-02-20").level, "soon"); });

const Rm = H.CHECKS.roadmap, RM = { ROADMAP: { tasks: [{ id: "T1", e: "2027-01-10", st: "done" }, { id: "T2", e: "2027-01-20", st: "doing" }, { id: "T3", e: "2027-03-01", st: "todo" }] } };
test("roadmap: a done task is never late; an open one is soon, then late", () => { assert.strictEqual(level(Rm(RM, "2027-01-15"), "roadmap-near"), "soon"); assert.strictEqual(level(Rm(RM, "2027-01-15"), "roadmap-late"), undefined);
  assert.strictEqual(level(Rm(RM, "2027-01-21"), "roadmap-late"), "over"); assert.strictEqual(level(Rm(RM, "2026-12-01"), "roadmap"), "ok"); });

test("tasks: past due and not done is counted by id, never by who", () => { const r = H.CHECKS.tasks({ TASKS: { tasks: [{ id: "K001", due: "2027-01-05", st: "doing", who: ["Someone Named"], lead: "Someone Named" }, { id: "K002", due: "2027-01-05", st: "done" }] } }, "2027-01-10");
  assert.strictEqual(r.level, "over"); assert.ok(/K001/.test(r.t.en) && !/K002|Someone/.test(r.t.en + r.t.zh + JSON.stringify(r.fix))); });

const Pj = H.CHECKS.project;
test("project: choosing until the decision day, then overdue; set says nothing", () => { const p = st => ({ PROJECT: { status: st, decide: "2027-01-23" } });
  assert.strictEqual(Pj(p("choosing"), "2026-12-20").level, "ok"); assert.strictEqual(Pj(p("choosing"), "2027-01-23").level, "soon"); assert.strictEqual(Pj(p("choosing"), "2027-01-24").level, "over"); assert.strictEqual(Pj(p("set"), "2027-01-24"), null); });

const Tr = H.CHECKS.training, TR = m => ({ TRAINING: { modules: m }, CAL_REPEATS: [{ from: "2027-02-13", to: "2027-03-07", days: [6, 0], kind: "training" }] });
test("training: no module is fine early, soon before the first day, overdue from it", () => { assert.strictEqual(Tr(TR([]), "2027-01-01").level, "ok"); assert.strictEqual(Tr(TR([]), "2027-02-01").level, "soon"); assert.strictEqual(Tr(TR([]), "2027-02-13").level, "over"); assert.strictEqual(Tr(TR([{ id: "safety" }]), "2027-02-13").level, "ok"); });

const Fd = H.CHECKS.findings, FD = { FINDINGS: { asof: "2026-12-28", items: [{ id: "F001", wk: "2027-01-02" }] } };
test("findings: recent, two weeks quiet, then over three", () => { assert.strictEqual(Fd(FD, "2027-01-10").level, "ok"); assert.strictEqual(Fd(FD, "2027-01-20").level, "soon"); assert.strictEqual(Fd(FD, "2027-01-24").level, "over"); });

const Lk = H.CHECKS.links, LK = { LINKS: [{ id: "a", url: "https://example.org/" }, { id: "b", url: "" }],
  WEEKLY: { posts: [{ week: "2027-01-02", next: [{ link: "a" }] }, { week: "2026-12-26", next: [{ link: "b" }, { link: "gone" }] }] },
  HOMEWORK: [{ id: "HW01", due: "2027-01-20", submit: { link: "b" } }], START: { asof: "2027-01-01", steps: [{ link: "weekly.html" }, { link: "https://example.org/x" }] } };
test("links: an id that is not in links.js", () => { const r = one(Lk(LK, "2027-01-05"), "links-lost"); assert.strictEqual(r.level, "over"); assert.ok(/gone \(weekly\.js\)/.test(r.t.en) && !/weekly\.html/.test(r.t.en)); });
test("links: no address yet counts only where readers are sent now", () => { assert.ok(/b \(homework\.js\)/.test(one(Lk(LK, "2027-01-05"), "links-shut").t.en)); assert.strictEqual(one(Lk(LK, "2027-01-21"), "links-shut"), undefined); });

test("run(): a check that throws becomes one line, and the rest still run", () => { const bad = { get WEEKLINKS() { throw new Error("x"); }, HOMEWORK: HW.HOMEWORK };
  const r = H.run(bad, "2027-01-05"); assert.ok(r.some(x => x.level === "over" && /did not run/.test(x.t.en))); assert.ok(r.some(x => x.id === "homework")); });
test("run(): overdue first, then soon, then fine", () => { const lv = H.run(real, "2027-02-10").map(x => x.level); assert.deepStrictEqual(lv, lv.slice().sort((a, b) => ["over", "soon", "ok"].indexOf(a) - ["over", "soon", "ok"].indexOf(b))); });

// ---- 3. the weekly-links form
const DOC = "1AtbC_8u3Il7x6WxLMQhLDSkN4lYB6ViP21ROIamW72Q", DIR = "1p81fMSPikyYoHwzQ0lM_Zx3-8oVKtcrN";
test("driveId: a Doc address", () => { assert.deepStrictEqual(H.driveId(`https://docs.google.com/document/d/${DOC}/edit?tab=t.0#heading=h.1`), { id: DOC, kind: "doc" });
  assert.deepStrictEqual(H.driveId(`  docs.google.com/document/u/1/d/${DOC}/edit `), { id: DOC, kind: "doc" }); });
test("driveId: a folder address", () => { assert.deepStrictEqual(H.driveId(`https://drive.google.com/drive/folders/${DIR}?usp=sharing`), { id: DIR, kind: "folder" });
  assert.deepStrictEqual(H.driveId(`https://drive.google.com/drive/u/0/folders/${DIR}`), { id: DIR, kind: "folder" }); });
test("driveId: other Google kinds are told apart", () => { assert.strictEqual(H.driveId(`https://docs.google.com/spreadsheets/d/${DOC}/edit`).kind, "sheet"); assert.strictEqual(H.driveId(`https://docs.google.com/presentation/d/${DOC}/edit`).kind, "slides");
  assert.strictEqual(H.driveId(`https://drive.google.com/file/d/${DOC}/view`).kind, "file"); assert.strictEqual(H.driveId(`https://drive.google.com/open?id=${DOC}`).kind, "open"); });
test("driveId: a bare id", () => assert.deepStrictEqual(H.driveId(DOC), { id: DOC, kind: "bare" }));
test("driveId: junk is refused", () => {
  [["", "empty"], ["   ", "empty"], ["hello", "shape"], ["not a link", "shape"], ["12345", "shape"], ["javascript:alert(1)", "shape"], ["<script>", "shape"],
    [`https://example.com/document/d/${DOC}/edit`, "host"], [`https://docs.google.com.evil.example/document/d/${DOC}`, "host"], [`https://docs.google.com@evil.example/document/d/${DOC}`, "host"],
    [`https://sites.google.com/view/${DOC}`, "host"], ["https://docs.google.com/document/u/0/", "noid"], ["https://drive.google.com/drive/my-drive", "noid"], ["https://docs.google.com/document/d/short/edit", "noid"],
    ["https://docs.google.com/document/d/e/2PACX-abc/pub", "noid"], [`https://drive.google.com/open?id=${DOC}"onload=`, "noid"]]
    .forEach(([v, err]) => assert.deepStrictEqual(H.driveId(v), { err }, v));
  [null, undefined, 7, {}].forEach(v => assert.ok(H.driveId(v).err)); });
test("weeklinkLine: refuses a bad day or id", () => { assert.strictEqual(H.weeklinkLine("2027-02-30", DOC), ""); assert.strictEqual(H.weeklinkLine("2027-02-13", 'x", evil: "'), ""); assert.strictEqual(H.weeklinkLine("2027-02-13", "short"), ""); });
test("weeklinkLine: pasted under either list of the real file, the file still reads and holds the id", () => {
  const src = fs.readFileSync(path.join(DATA, "weeklinks.js"), "utf8"), line = H.weeklinkLine("2027-02-13", DOC);
  assert.strictEqual(line, `    "2027-02-13": "${DOC}",`);
  ["attribution", "recordings"].forEach(k => { const head = `${k}: {`; assert.strictEqual(src.split("\n").filter(l => l.includes(head) && !/^\s*\/\//.test(l)).length, 1, `"${head}" must occur once in data/weeklinks.js: the form points at it`);
    const box = {}; vm.createContext(box); vm.runInContext(src.replace(head, () => `${head}\n${line}`) + "\n;this.__out = WEEKLINKS;", box);
    assert.strictEqual(box.__out[k]["2027-02-13"], DOC); assert.ok(Object.keys(box.__out[k]).length >= 2); });
  // replacing the last line of a list (which has no comma) with a line that has one
  const last = src.split("\n").find(l => /"2027-02-06":/.test(l)); assert.ok(last);
  const box = {}; vm.createContext(box); vm.runInContext(src.replace(last, () => H.weeklinkLine("2027-02-06", DOC)) + "\n;this.__out = WEEKLINKS;", box); assert.strictEqual(box.__out.attribution["2027-02-06"], DOC);
});

// ---- what the panel says today: information only, never a failure
const now = H.run(real, today), n = lv => now.filter(x => x.level === lv).length;
now.filter(x => x.level !== "ok").forEach(x => console.log(`${x.level === "over" ? "overdue" : "soon   "}  ${x.t.en}${x.date ? " " + x.date : ""}`));
if (failed) { console.error(`\ncheck-health: ${failed} of ${passed + failed} tests failed`); process.exit(1); }
console.log(`check-health: ${passed} tests passed (on ${today} the page shows ${n("over")} overdue, ${n("soon")} soon, ${n("ok")} fine; shown on write.html, not a failure)`);
