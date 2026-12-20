// The calendar: everything with a date that is not a milestone or a homework deadline.
// Milestones, breaks and exams come from season.js and homework from homework.js; do not repeat them here.
// To add something, copy a shape below into the right list and push. Order does not matter.
//
// This file is public and the members are minors.
//   - A venue is a short label: "GEMS Lab", "線上", "合作大學實驗室". Never a street address or a room at a school.
//   - Never a meeting link (Zoom, Meet, Discord). Say "連結在 Discord" in the note instead.
//   - A member appears by display name only, spelled as in roster.js. No school, grade or contact details.
//   - Outside people (experts, teachers, stakeholders) are not named here.
//
// kind:  "class" | "meeting" | "lab" | "hp" | "outreach" | "training" | "visit" | "judging" | "media" | "deadline"
//        class = in-person class · meeting = online meeting · lab = wet-lab session or hardware build
//        hp = expert or stakeholder meeting · outreach = outreach and education events · visit = a visit to another lab
//        judging = mock judging and the real thing · media = filming and photos
//        deadline = a date the team sets itself; the page labels it 「截止」/ "Deadline". The official iGEM deadlines
//        are milestones in data/season.js (lane "deadline", labelled 「iGEM 截止」): do not repeat them here.
// task:  "T0101", an ID from data/roadmap.js, or "K004", an ID from data/tasks.js. Optional, and the usual way to
//        say what an entry is for: the page shows the task's name, and readers can filter by task. Leave it out
//        for something the whole team does.
// group: "wet" | "dry" | "hw" | "hp" | "wiki" | "media", or a list: ["wet", "hw"]. Optional. It is the type of work,
//        not a team a person belongs to: the team is not split into groups until May or June 2027.
//        Left out (or "all") means the whole team.
// Times are Taipei, 24-hour, "HH:MM".
//
// ---- 1. CAL_EVENTS: something that happens once
//   { id: "E-0720-visit",          short and permanent, letters, digits, - and _ only: shared links point at it
//     date: "2027-07-20",
//     to: "2027-07-22",            optional: the last day, when it runs over several days
//     start: "13:00", end: "17:00",   optional: leave both out for an all-day entry
//     kind: "visit",
//     t: { zh: "…", en: "…" },     the title
//     where: { zh: "合作大學實驗室", en: "Partner university lab" },   optional: a short label, or "GEMS Lab"
//     task: "T0105",               optional: or "K004"
//     group: "wet",                optional
//     note: { zh: "…", en: "…" },  optional: what to bring, what to prepare
//     link: "<id in links.js>",    optional
//     tentative: true }            optional: shows as 暫定 until it is confirmed
const CAL_EVENTS = [
];

// ---- 2. CAL_REPEATS: something that happens every week
//   { id: "R-online",              as above; one occurrence is shared as R-online@2027-03-07
//     from: "2027-03-07", to: "2027-06-27",
//     days: [0],                   0 = Sunday … 6 = Saturday
//     start: "20:00", end: "21:00",   optional
//     kind: "meeting",
//     t: { zh: "每週線上會", en: "Weekly online meeting" },
//     where: { zh: "線上", en: "Online" }, task: "…", group: "…", note: { zh, en }, link: "…", tentative: true,   all optional
//     skip: ["2027-04-04"],        optional: dates it does not happen
//     change: { "2027-05-16": { start: "19:00", end: "20:00" },        optional: one date that differs. Any of
//               "2027-06-06": { date: "2027-06-05", note: { zh, en } } } }      date, start, end, t, where, note
// The entries below are the fixed sessions the season plan gives. They are provisional until the PI confirms.
const CAL_REPEATS = [
  { id: "R-sat-1", from: "2027-01-02", to: "2027-01-30", days: [6], start: "09:00", end: "15:00", kind: "class", tentative: true, t: { zh: "週六課", en: "Saturday class" } },
  { id: "R-training", from: "2027-02-13", to: "2027-03-07", days: [6, 0], kind: "training", tentative: true, t: { zh: "訓練週末", en: "Training weekend" } },
  { id: "R-sat-2", from: "2027-03-13", to: "2027-06-26", days: [6], start: "09:00", end: "15:00", kind: "class", tentative: true, t: { zh: "週六課", en: "Saturday class" } },
  { id: "R-summer", from: "2027-07-01", to: "2027-08-10", days: [2, 4, 6], kind: "class", tentative: true, t: { zh: "暑假時段（二、四、六）", en: "Summer session (Tue, Thu, Sat)" } },
  { id: "R-sat-3", from: "2027-08-14", to: "2027-10-23", days: [6], start: "09:00", end: "15:00", kind: "class", tentative: true, t: { zh: "週六課", en: "Saturday class" } }
];

// ---- 3. CAL_SHIFTS: who is in the lab when. One entry per time slot, and per task or bench when the lab is shared.
// A shift with neither task nor group is an all-team slot. It is named after its task, else its type of work.
//   { id: "S-0720-0900",           optional: a label for finding this line again (the form on write.html writes one).
//                                  The calendar does not read it: a shift is told apart by its date, start and task or group.
//     date: "2027-07-20", start: "09:00", end: "12:00",
//     task: "K004",                optional: or "T0105"
//     group: "wet",                optional
//     seat: { zh: "Bench A", en: "Bench A" },   optional: a bench, a machine or a role
//     who: ["Rita", "Jett"],       optional: display names as in roster.js. Leave out to show the task only
//     where: "GEMS Lab",           optional
//     note: { zh, en },            optional
//     tentative: true }            optional
const CAL_SHIFTS = [
];
