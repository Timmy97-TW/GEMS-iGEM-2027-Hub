// Lab page (lab.html): what a student needs before walking into the lab, and the one index of protocols.
// Read by assets/lab.js. Edited by hand. After every edit run:  node tools/check-lab.js
//
// PUBLIC, and the students are minors. On this page there is never:
//   a person's name (student, instructor or outside), a street address or a room at a school, a meeting link,
//   a price, a vendor account or an order number. A place is a short label: "GEMS Lab", "4°C 冰箱 B".
// Lab shifts are not here: they are CAL_SHIFTS in data/calendar.js, and this page shows the next few.
// Text is { zh: "…", en: "…" }, or one plain string when it reads the same in both languages. A list left empty hides its section.
//
// asof       optional, YYYY-MM-DD: the day the lists were last looked at. The page shows "data as of" this day,
//            or the newest protocol `updated` when that is later; with neither, it shows no date.
//
// rules      the few rules that matter. Keep it short: five is plenty.
//            { t: {zh,en}, why: {zh,en} }                      why = one sentence, optional
//
// before     the checklist before your first shift, in order.
//            { t: {zh,en}, link: "handbook", train: "safety" }
//            link   optional: an id in data/links.js, or a full https:// URL
//            train  optional: a module id in data/training.js
//
// protocols  one line per protocol. The document itself stays in Drive; this is the index.
//            { id: "P01", t: {zh,en}, type: "wet", use: {zh,en}, v: "1.2", updated: "YYYY-MM-DD", checked: true,
//              time: {zh,en}, link: "https://…", train: "safety", tasks: ["K001"] }
//            id       P + digits, never reused: other pages link to lab.html#P01
//            type     the kind of work: all | wet | dry | hp | wiki
//            use      when you need it, one line
//            v        version, as text: "1.2"
//            updated  the day this version was written
//            checked  true once the team has run it successfully at least once. Leave out until then.
//            time     how long it takes, optional: { zh: "約 3 小時", en: "About 3 h" }
//            link     the document, a full https:// URL. Leave out while it is not written.
//            train    optional: the training module to pass first
//            tasks    optional: task ids from data/tasks.js that use it
//
// gear       equipment.
//            { id: "G01", t: {zh,en}, where: {zh,en}, book: {zh,en}, note: {zh,en} }
//            where  a short label, never an address
//            book   how to book it; null (or left out) when no booking is needed
//            note   optional: the one thing people get wrong
//
// orders     what has been asked for and where it is.
//            { id: "O01", t: {zh,en}, st: "asked", need: "YYYY-MM-DD", eta: "YYYY-MM-DD", for: "K001" }
//            st    asked | ordered | shipped | arrived
//            need  the day the lab needs it; an order not arrived after this day is flagged
//            eta   optional: the day it is expected
//            for   optional: a task id from data/tasks.js
//            Remove an order a few weeks after it arrives.
//
// To see a filled-in page with made-up content, open lab.html?demo (the sample lives in assets/lab.js, not here).
const LAB = {
  asof: "2026-12-19",
  rules: [
  ],
  before: [
  ],
  protocols: [
  ],
  gear: [
  ],
  orders: [
  ]
};
