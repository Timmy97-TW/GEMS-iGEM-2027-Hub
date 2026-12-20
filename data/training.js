// Training: the modules of the all-team training, what to read first, when each is assessed, and how far the team is.
// Read by assets/training.js on training.html (and by tasks.html, to name the modules a task requires).
// Check it before every push: node tools/check-training.js
//
// THIS FILE IS PUBLIC and the students are minors. Anyone can open it, whatever the page shows.
//   - Only positive records: who has passed. Never a fail, a score, an attempt or the date someone passed.
//   - While showNames is false, write a COUNT, not names:   { d: "2027-02-20", passed: { safety: 24 } }
//     (names written here could be read in this file even though the page hides them).
//   - Names, when used, are display names spelled exactly as in data/roster.js.
//
// TRAINING.asof       optional       "YYYY-MM-DD". The page shows "data as of" the newest day in `log`; write asof
//                                    only to show a later day than that.
// TRAINING.showNames  false          false: the page shows team counts only.
//                                    true:  the page also shows who has passed each module (PI decision).
// TRAINING.modules    one object per module:
//   id      "safety"            short and permanent, lower-case letters, digits and - ; tasks point at it (train: ["safety"])
//   order   1                   position in the path (left out: the order in this file)
//   type    "wet"               all | wet | dry | hp | wiki   (left out: all)
//   t       { zh, en }          title
//   goal    { zh, en }          optional: what you can do after it, one sentence
//   day     "YYYY-MM-DD"        optional: the day it is taught
//   assess  "YYYY-MM-DD"        optional: the day it is assessed
//   prep    [ { t: { zh, en }, link: "handbook" } ]   optional: what to read or watch first.
//                               link is optional: an id from data/links.js, or a full https:// address
//   pass    { zh, en }          optional: how it is assessed, one sentence
//   needs   ["safety"]          optional: modules to pass first
// TRAINING.log        how far the team is, one entry per day it was counted, newest first. The page reads the
//                     newest entry (by its day); older ones are history. To update, add an entry on the line
//                     at the top of the `log` list (write.html writes it) instead of changing an old one.
//   { d: "2027-02-20", passed: { safety: 24, pipette: 11 } }        counts per module id
//   With showNames true an entry may list names:  passed: { safety: ["Lucas Hsieh", "Rita"] }
//   Then keep ONE entry and replace it each time: two dated lists of names would show the day someone passed.
// TRAINING.passed     the old form, still read when log is empty:  passed: { safety: 24 }
//
// A module that breaks these rules is left off the page; a name that is not in the roster is not counted.
const TRAINING = {
  asof: "2026-12-19",
  showNames: false,
  modules: [
  ],
  log: [
  ]
};
