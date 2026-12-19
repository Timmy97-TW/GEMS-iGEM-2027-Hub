// Rebuilds calendar.ics (Chinese) and calendar.en.ics (English), the calendar files phones subscribe to.
//   node tools/build-ics.js
// It reads data/season.js, data/homework.js, data/calendar.js and the task titles in data/roadmap.js (T ids) and data/tasks.js (K ids)
// through assets/cal.js, the same merge the pages use,
// so the feed and the Calendar page cannot disagree. Breaks and exams are left out, and so are member names.
// The Action in .github/workflows/calendar-ics.yml runs it whenever one of those files changes on main.
"use strict";
const fs = require("fs"), path = require("path");
const root = path.join(__dirname, "..");
const cal = require(path.join(root, "assets", "cal.js"));
const SITE = "https://timmy97-tw.github.io/GEMS-iGEM-2027-Hub/calendar.html";
const load = (file, names, optional) => {
  try { return new Function(`${fs.readFileSync(path.join(root, "data", file), "utf8")}\n;return { ${names.join(", ")} };`)(); }
  catch (e) { if (optional) return {}; console.error(`build-ics: data/${file} could not be read (${e.message})`); process.exit(1); }
};
const { SEASON } = load("season.js", ["SEASON"]), { HOMEWORK } = load("homework.js", ["HOMEWORK"]);
const c = load("calendar.js", ["CAL_EVENTS", "CAL_REPEATS", "CAL_SHIFTS"]);
// Task titles come from the roadmap. Without it, or while it holds demo data, an entry keeps its task ID alone.
const { ROADMAP } = load("roadmap.js", ["ROADMAP"], true);
const tasks = ROADMAP && !ROADMAP.mock ? ROADMAP.tasks : [];
// Titles for K ids come from the Tasks board. Without the file an entry keeps its K id alone.
const { TASKS } = load("tasks.js", ["TASKS"], true);
const subtasks = TASKS && Array.isArray(TASKS.tasks) ? TASKS.tasks : [];
const built = cal.build({ tasks, subtasks, nodes: SEASON.nodes, bands: SEASON.bands, homework: HOMEWORK, events: c.CAL_EVENTS, repeats: c.CAL_REPEATS, shifts: c.CAL_SHIFTS });
const events = built.events.filter(e => e.kind !== "break");
if (built.skipped) console.error(`build-ics: ${built.skipped} malformed or duplicate ${built.skipped === 1 ? "entry" : "entries"} skipped; check data/calendar.js against the shapes at its top`);
if (!events.length) { console.error("build-ics: nothing to write; the calendar files are left as they were"); process.exit(1); }
[["calendar.ics", "zh", "GEMS iGEM 2027 行事曆"], ["calendar.en.ics", "en", "GEMS iGEM 2027"]].forEach(([file, lang, name]) => {
  fs.writeFileSync(path.join(root, file), cal.ics(events, { lang, name, base: SITE }));
});
console.log(`build-ics: ${events.length} entries written to calendar.ics and calendar.en.ics`);
