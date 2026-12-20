// Deliverables (deliverables.html): everything that must exist by the Wiki freeze, and how far each one is.
// Read by assets/deliverables.js. Edited by hand. After every edit run:  node tools/check-deliverables.js
//
// ACCURACY. Medal criteria, the prize list and the judging form change every year. Copy them from this year's official
// iGEM pages only, set `source` to the page you copied from, and never fill this file from memory or from an earlier season.
// Dates are not written here twice: an iGEM deadline is a milestone in data/season.js, so write its id ("N31") in `due`.
//
// PUBLIC, and the students are minors: an owner is a seat code, never a person's name. No contacts, no meeting links.
// Text is { zh: "…", en: "…" }, or one plain string when it reads the same in both languages.
//
// asof     optional, YYYY-MM-DD: the day this file was last looked at. Left out, the page shows no "data as of" line.
// source   where the official criteria are.   { t: {zh,en}, url: "https://…" }   Leave url "" until the pages are out.
//
// groups   what the items are grouped under, in the order shown.
//          { id: "medal-bronze", kind: "medal", t: {zh,en}, goal: true }
//          id    short and permanent, lower-case letters, digits and -
//          kind  medal | prize | wiki | form | media
//          goal  false = the team decided not to go for it; its items stay listed but are not counted. Left out = true.
//
// items    one line per thing that must exist.
//          { id: "D001", group: "medal-bronze", t: {zh,en}, need: {zh,en}, type: "wiki", owner: "WKL", due: "N31",
//            st: "todo", evidence: "https://…", tasks: ["K001"], page: "description" }
//          id        D + 3 digits, never reused: other pages link to deliverables.html#D001
//          group     an id from `groups`
//          need      what the judges want to see, one sentence, in the official wording where there is one
//          type      the kind of work: all | wet | dry | hp | wiki
//          owner     a seat code from the Team page ("WKL", "HPL"), or "" while nobody holds it. Never a name.
//          due       "YYYY-MM-DD", or a milestone id from data/season.js ("N31"). Optional.
//          st        todo | doing | stuck | done
//          evidence  optional: where to see it. A full https:// URL, or a page of this hub ("research.html#RQ01").
//          tasks     optional: task ids from data/tasks.js
//          page      optional: the wiki page it lives on, as its slug ("description")
//
// To see a filled-in page with made-up content, open deliverables.html?demo (the sample lives in assets/deliverables.js, not here).
const DELIVERABLES = {
  asof: "2026-12-19",
  source: { t: { zh: "", en: "" }, url: "" },
  groups: [
  ],
  items: [
  ]
};
