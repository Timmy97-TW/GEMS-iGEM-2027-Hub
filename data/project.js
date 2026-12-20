// Project page (project.html): the one place that says what the team is building. Read by assets/project.js.
// Edited by hand. After every edit run:  node tools/check-project.js
// PUBLIC and the students are minors: no student names, schools, contacts or meeting links. Unpublished strategy stays out until the PI says so.
// Text is { zh: "…", en: "…" }, or one plain string when it reads the same in both languages. A field left empty ("" or []) hides its section on the page.
//
// status     "choosing" until the topic is fixed, then "set". While "choosing" the page shows the countdown, the funnel and `candidates` only.
// decide     the day the topic is fixed, YYYY-MM-DD.
// asof       optional, YYYY-MM-DD. The page shows "data as of" the newest day in `log` (or `decide`, once the topic is set);
//            write asof only to show a later day than that. The form on write.html writes it for you.
// name       project name.
// line       one sentence: what we are building, and for whom.
// problem    2–3 sentences: the problem.
// approach   2–3 sentences: how we go at it.
// parts      the pieces of the system.            { id: "A1", type: "wet", t: {zh,en}, d: {zh,en} }
//            type is the kind of work: all | wet | dry | hp | wiki.  t = title, d = one sentence (optional).
// unknowns   the biggest open questions.          { id: "U1", t: {zh,en}, how: {zh,en}, st: "open" }
//            how = how we will find out.  st: open | testing | answered.
// claims     what we currently assume.            { id: "H1", t: {zh,en}, evidence: {zh,en}, rq: "RQ01" }
//            evidence = what the assumption rests on.  rq is optional: a question ID on research.html.
// scope      this season.                         { yes: [ {zh,en} ], no: [ {zh,en} ] }   yes = we do, no = we do not.
// candidates only while choosing: topics still in the funnel.   { id: "C1", t: {zh,en}, st: "in" }   st: in | out | picked.
// log        how the definition changed, newest first.          { d: "YYYY-MM-DD", t: {zh,en} }
//
// IDs (A1, U1, H1, C1) must be unique and should never be reused: other pages link to project.html#A1.
// To see a filled-in page with a made-up topic, open project.html?demo (the sample lives in assets/project.js, not here).
const PROJECT = {
  status: "choosing",
  decide: "2027-01-23",
  asof: "2026-12-19",
  name: { zh: "", en: "" },
  line: { zh: "", en: "" },
  problem: { zh: "", en: "" },
  approach: { zh: "", en: "" },
  parts: [
  ],
  unknowns: [
  ],
  claims: [
  ],
  scope: {
    yes: [
    ],
    no: [
    ]
  },
  candidates: [
  ],
  log: [
  ]
};
