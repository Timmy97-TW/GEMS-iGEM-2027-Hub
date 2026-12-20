// Experiments (runs.html): where the wet lab stands. Constructs by stage, an index of experiment runs, and the
// design-build-test-learn cycles they belong to. Read by assets/runs.js. Edited by hand.
// After every edit run:  node tools/check-runs.js
//
// This is an index, one line per thing. Details, gel photos and raw data stay in the notebook in Drive.
// A failed run is a record too: write what was learned and what happens next. In October the Engineering page of the
// wiki is written from this file.
//
// PUBLIC, and the students are minors: this is a team record, so no person's name anywhere (who did what is on the
// Growth board). No contacts, no meeting links. Before the topic is published, keep names here as neutral as the
// instructor asks.
// Text is { zh: "…", en: "…" }, or one plain string when it reads the same in both languages.
//
// asof        optional, YYYY-MM-DD. The page shows "data as of" the newest day among the runs (d) and the
//             constructs (since); write asof only to show a later day than that.
//
// constructs  one per construct, plasmid or strain the team is making.
//             { id: "C00", t: {zh,en}, what: {zh,en}, part: "A1", stage: "design", since: "YYYY-MM-DD",
//               order: "O01", tasks: ["K001"], note: {zh,en} }
//             id     C + two digits, never reused: other pages link to runs.html#C00
//             what   what it is for, one line
//             part   optional: the part of the system it belongs to, an id in data/project.js (parts)
//             stage  design | ordered | arrived | built | verified | tested
//                    design = on paper · ordered = synthesis or primers ordered · arrived = DNA in hand
//                    built = assembled and transformed · verified = sequence confirmed · tested = measured at least once
//             since  the day it entered this stage. Change it every time the stage changes.
//             order  optional: an order id in data/lab.js
//             tasks  optional: task ids from data/tasks.js
//             note   optional: one line, what is holding it up
//
// runs        one per experiment run, any order (the page sorts newest first).
//             { id: "R000", d: "YYYY-MM-DD", t: {zh,en}, aim: {zh,en}, protocol: "P01", constructs: <ids>,
//               task: "K001", out: "worked", result: {zh,en}, next: {zh,en}, notebook: "https://…", cycle: "E1" }
//             id         R + three digits, never reused: runs.html#R000
//             d          the day it was run (the first day, if it took several)
//             aim        the question this run answers, one line
//             protocol   optional: a protocol id in data/lab.js
//             constructs optional: a list of construct ids from the list above, written ["C00", "C02"]
//             task       optional: a task id from data/tasks.js
//             out        worked | partly | failed | pending      pending = no result yet
//             result     one sentence: what we learned. Needed for worked, partly and failed.
//             next       optional, but write it for partly and failed: what happens because of this result
//             notebook   optional: the notebook page, a full https:// URL (Drive checks who may open it)
//             cycle      optional: a cycle id from the list below
//
// cycles      a design-build-test-learn round. Runs point at it with `cycle`.
//             { id: "E1", t: {zh,en}, design: {zh,en}, learn: {zh,en} }
//             design  what was designed and why, one or two sentences
//             learn   what the round taught, and what changed in the next design. Leave empty while it is running.
//
// To see a filled-in page with made-up content, open runs.html?demo (the sample lives in assets/runs.js, not here).
const RUNS = {
  asof: "2026-12-19",
  constructs: [
  ],
  runs: [
  ],
  cycles: [
  ]
};
