// Tasks: the small pieces of work under each roadmap task, who holds them and what still needs people.
// Read by assets/tasks.js on tasks.html. Check it before every push: node tools/check-tasks.js
// This file is public and the students are minors: display names only, spelled exactly as in data/roster.js.
//
// ONE TASK PER LINE. A task is written on a single line, however long, so updating a task means replacing
// one line: find its id, replace the whole line. New tasks go at the top of the `tasks` list. The forms on
// write.html write the line for you.
//
// TASKS.asof   optional       "YYYY-MM-DD". The page shows "data as of" the newest `upd` among the tasks; write asof
//                             only to show a later day than that (the list was reviewed and nothing changed).
// TASKS.claim  optional       { url: "https://...", label: { zh: "認領", en: "Claim" } }
//                             the form (or sheet) where a student asks for a seat. When set, every task
//                             with an open seat shows this link. Leave it out and no link is shown.
// TASKS.tasks  one object per task:
//   id      "K000"            K + 3 digits, never reused
//   parent  "T0101"           optional: the roadmap task it belongs to (ROADMAP.tasks[].id in data/roadmap.js)
//   part    "A1"              optional: the part of the system it builds (PROJECT.parts[].id in data/project.js)
//   type    "wet"             type of work: all | wet | dry | hp | wiki   (a tag on the task, not a team)
//   t       { zh, en }        title, a few words. Any text may also be one plain string, shown in both languages
//   done    { zh, en }        optional: what finished looks like, one sentence
//   seats   3                 how many people it needs (left out: as many as are named in who, at least 1)
//   who     ["Lucas Hsieh"]   who holds it; [] when nobody yet
//   lead    "Lucas Hsieh"     optional: the one person who answers for it; must also be in who
//   s       "YYYY-MM-DD"      optional: first day
//   due     "YYYY-MM-DD"      optional: last day; a task past this day and not done shows as overdue
//   st      "todo"            todo | doing | stuck | done
//   needs   ["K000"]          optional: tasks that must finish first
//   train   ["safety"]        optional: training modules to pass before joining (ids from data/training.js;
//                             the card shows the module's title and links to training.html once it is listed there)
//   link    "https://..."     optional: the working doc
//   upd     "YYYY-MM-DD"      optional: the day this line was last changed (write.html fills it in)
//
// A row that breaks these rules is left off the page; a name that is not in the roster is not shown.
const TASKS = {
  asof: "2026-12-19",
  tasks: [
  ]
};
