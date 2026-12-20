# GEMS 2027 Project Hub

The front door for the GEMS Taiwan 2027 iGEM team. Students open it every week, mostly on a phone, to see what to do this week, the next milestone, what homework is due, who to ask and where every link is.

GEMS Taiwan 2027 iGEM 隊的入口。學生每週打開，多半用手機：這週要做什麼、下一個里程碑、要交的作業、該問誰、連結在哪裡。

**Live:** https://timmy97-tw.github.io/GEMS-iGEM-2027-Hub/

It is one half of a pair. The [GEMS iGEM System](https://timmy97-tw.github.io/GEMS-iGEM-SYSTEM/) site explains why the team works this way; this hub says what to do now. The language choice (中 / EN) carries from one site to the other, and `?lang=en` opens any page in English.

## Pages

Six pages in the nav:

| Page | Answers |
|---|---|
| `index.html` Today | What do I do now: where the season stands, this week's goals, everything dated in the next six weeks, the next milestone, the latest news, one card per board (Roadmap, Research, Growth, Members), quick links |
| `me.html` Mine | Pick your name once (kept on your device only) and see just your tasks, your next dates and lab shifts, this week's to-dos, open homework and training. A filter, not privacy: everything on it is public elsewhere on the site. Shares the chosen name with the Tasks board. |
| `tasks.html` Tasks | Who is doing what and what still needs people: small tasks grouped under the roadmap, seats taken and open, one person's tasks, and a by-person view. Empty until tasks are published on 30 Jan. |
| `calendar.html` Calendar | Everything with a date in one place: classes, online meetings, lab shifts, HP and outreach events, visits, milestones, homework. A list by week, a month grid and a week of time slots; filters by task, type of work and kind that the browser remembers; a calendar file for the phone |
| `weekly.html` Weekly | One post per week, written after Saturday class: what to do before next Saturday, what was decided, what happened, notices. Every decision across the season is at `weekly.html#decisions`. Replaces the old This week and News pages, which now redirect here. |
| `roadmap.html` Roadmap | Each pipeline's core tasks, their dates and status (done, in progress, stuck, overdue), and every milestone with its pass condition. No names and no blocker text |
| `research.html` Research | Open research questions, every source a member read and what it means, who contributed, the AI weekly digest |
| `attributions.html` Growth | The contribution board: every task, entry, level, attendance and hours; each person's page adds a growth curve, their research cards and their Drive photos |
| `links.html` Links | Drive folders, workbooks, templates, the System site, the wiki, official iGEM pages, tools |
| `project.html` Project | What the team is building: before 23 Jan the countdown to the topic decision; after it the problem, approach, parts, open questions and scope. Reached from Today and the footer. |
| `start.html` Start here | For a new member or anyone who lost track: a first-day checklist, the year in one strip, what repeats every week, which page answers which question, who to ask. |
| `training.html` Training | The wet-lab training modules in order: what to read first, when each is assessed, how many of the team have passed. Shows no individual unless `showNames` is turned on. |
| `lab.html` Lab | Before your first shift, the protocol index, equipment and how to book it, and where each order stands. |
| `deliverables.html` Deliverables | Everything that must exist by the Wiki freeze: medal criteria, prizes, wiki pages, forms, each with an owner seat, a due date and a status. Empty until the instructor enters the official 2027 criteria. |
| `runs.html` Experiments | Where the wet lab stands: constructs by stage, every run with its one-line result (failed ones included), and design-build-test-learn cycles. An index; notebooks and raw data stay in Drive. |
| `write.html` Update | For whoever updates the hub: forms for a weekly post, a task, a calendar entry, homework, the project, a run and training counts. Each shows a live preview, checks the entry with the page's own rules, and gives the text to paste plus the link to edit that file on GitHub. Runs in the browser; sends nothing. |

`week.html`, `homework.html`, `announcements.html`, `team.html` and `guide.html` still work and are linked from Today and the footer. `milestones.html` forwards to `roadmap.html#milestones`.

Press `/` (or `⌘K`) on any page to search all of it at once.

## Updating it

The quickest way is `write.html`: fill the form, copy, paste into the file on GitHub. Before pushing from a checkout run `node tools/check-all.js` (every data check, syntax, missing files, version numbers, meeting links, contact details, names where they do not belong); the same command runs on GitHub after every push and marks the commit red if it fails.

Everything a person edits is one entry in `data/`. Each file starts with a comment that shows the shape of an entry: copy one, change it, push to `main`. The site updates in about a minute.

| To do this | Edit |
|---|---|
| Post the week (goals, decisions, notices) | After Saturday class add one entry at the top of `posts` in `data/weekly.js`; `week` is that Saturday's date. Fields are documented at the top of the file. Run `node tools/check-weekly.js` before pushing. A week runs Sunday to Saturday. |
| Add or change a task, or record who took it | `TASKS.tasks` in `data/tasks.js`: one object per task with a new `K###` id; put display names exactly as in `data/roster.js` into `who`. Set `TASKS.claim.url` to a form to show a claim link on tasks with open seats. Run `node tools/check-tasks.js` before pushing. |
| Fill in the project on 23 Jan | `data/project.js`: set `status: "set"` and fill `name`, `line`, `problem`, `approach`, then `parts`, `unknowns`, `claims`, `scope`. Until then list topics still in the running under `candidates`. Run `node tools/check-project.js`. |
| Add a training module or record passes | `data/training.js`. While `showNames` is `false` write `passed` as counts (`{ safety: 24 }`), never names: the file itself is public. Run `node tools/check-training.js`. |
| Add a protocol, a piece of equipment or an order | `data/lab.js`: `protocols`, `gear`, `orders`. No prices, addresses or names. Run `node tools/check-lab.js`. |
| Add or update a deliverable | `data/deliverables.js`: `groups` and `items`. Copy criteria from the official iGEM page named in `source`, never from memory or an earlier year. Owners are seat codes, not names. Run `node tools/check-deliverables.js`. |
| Log a run or move a construct | `data/runs.js`: `runs`, `constructs`, `cycles`. No names. Run `node tools/check-runs.js`. |
| Change the Start here page | `data/start.js`. Keep each step's `id`: readers' ticks are stored under it. Run `node tools/check-start.js`. |
| Set homework | Add an entry to `data/homework.js` with a new `id` |
| Add an event (a visit, an expert meeting, a filming day) | Add an entry to `CAL_EVENTS` in `data/calendar.js` with a new `id`, a `date`, a `kind` and a title. Times, venue label, `task` (an ID from the roadmap, such as `T0101`), note and link are optional. `group` is optional too and means the type of work (wet, dry, hp, wiki …), not a team someone belongs to |
| Add something weekly (the online meeting, Saturday class) | Add an entry to `CAL_REPEATS` in `data/calendar.js`: `from`, `to`, `days`. A week it does not happen goes in `skip`; a week that differs goes in `change` |
| Post lab shifts | Add one entry per time slot to `CAL_SHIFTS` in `data/calendar.js`: `date`, `start`, `end`, and optionally the `task` it is for, a `seat` and `who`. With no task it is an all-team slot |
| Post news | A `notice` on that week's post in `data/weekly.js`; add `pin: true` to keep it on Today. |
| Add a link, or open one that was "not open yet" | `data/links.js`: add a line, or fill in its `url` |
| Change who to ask | `ASK` in `data/team.js` |
| Add or remove a member | `data/roster.js`, and the Roster tab of the Core Sheet |
| Name the person in a seat | `HOLDERS` in `data/team.js` (read the note there first) |
| Record outside help | `OUTSIDE` in `data/attributions.js` |
| Update the board, roadmap and research | Not by hand. Every Sunday an agent rebuilds `data/board-data.js`, `data/roadmap.js` and `data/research.js` from the Core Sheet (steps in `attribution-tools/core/WEEKLY-UPDATE.md`, outside this repo) |
| Add or move a roadmap task | The Roadmap tab of the Core Sheet; it shows here after the next weekly update |
| Change a milestone, seat, rule or folder | **Not here.** Edit `assets/data.js` in GEMS-iGEM-SYSTEM |

Today's "Coming up" list, the dates on This week and the Calendar page all read one merged list, built by `assets/cal.js` from the milestones and breaks in `data/season.js`, the homework in `data/homework.js` and `data/calendar.js`. A date is entered once, in the file that owns it.

`calendar.ics` and `calendar.en.ics` are the files a phone subscribes to from the Calendar page. Do not edit them: an Action rebuilds them when `data/calendar.js`, `data/homework.js` or `data/season.js` changes on `main`, and the nightly sync rebuilds them too. To build them yourself, run `node tools/build-ics.js`. Because the Action commits to `main`, pull before your next push.

If an entry is malformed or a file has a typo that stops it loading, the page still works: it leaves that entry out and says which file at the top of every page.

## Season data

`data/season.js` is generated. Never edit it by hand. A GitHub Action copies the milestones, phases, seats, rules, IDs, Hub Sheet tabs and Drive folders from the System site every night at 03:17 Taipei, and can be started by hand from the Actions tab. If the System data cannot be read or does not look right, the run fails and the last good copy stays in place.

To run it yourself (node, or macOS without node):

```bash
tools/sync.sh                     # from the live System site
tools/sync.sh path/to/data.js    # from a local copy
```

The pages do not assume how many milestones or seats there are, or what their codes are.

## What stays off this site

This repo is public. Team-level information only. The one exception is the contribution board, below.

- Never: names, contact details, individual progress, who has or has not handed in, grades, reviews, attendance, fees, discipline, research strategy, unpublished project content, a Discord invite, or any link into the instructor-only Ops Drive.
- A person's own rows live in the Hub Sheet. The hub shows team goals and links to the sheet; it does not copy the rows.
- The Team page lists every member by display name only, from `data/roster.js` (PI decision, 19 Dec 2026). No school, no grade, no family notes, no contact details, and nobody whose place is not confirmed.
- Seats are shown, not people. Before a name goes in `data/team.js` or `data/attributions.js`, the PI decides what a public page may show and the person agrees.
- `data/calendar.js` follows the same rule. A venue is a short label ("GEMS Lab", "線上", "合作大學實驗室"), never a street address or a room at a school. Never a meeting link (Zoom, Meet, Discord): say where the link is posted instead. A lab shift may list display names as spelled in `data/roster.js` and nothing else about a person; leave `who` out to show the task only. Outside people are not named. Names on a shift show on the Calendar page only; they are never written into `calendar.ics` or a downloaded file.
- Drive links are fine here because Drive checks the account. Never set a linked folder or file to "anyone with the link".
- The Research page shows each source under the name of the member who read it (PI decision, 27 Nov 2026). The Roadmap page shows no names and no blocker text; those are only on the instructors' private meeting dashboard.
- Photos are never in this repo. `data/board-data.js` holds Drive file IDs only, and Drive decides who can see each photo. Never share a photo folder by link.
- The contribution board on `attributions.html` shows every member by name, with their entries, levels (including ○), attendance and hours. There is no login: anyone who opens the page sees all of it.
- The board's data is in this repo, in `data/board-data.js`. Every member's name, entries, levels, attendance and hours are in the public repo and stay in its git history after they change. The PI decided this on 22 Nov 2026.
- To change or take down anything on the board, fix the row in the Drive Attribution folder; the next weekly update carries it here. Older versions stay in git history.

"Handed in" ticks and starred links are stored in the reader's own browser and sent nowhere.

## Files

- `assets/hub.js`: the shell, the search and every page. `assets/hub.css`: all styles.
- `data/`: content, Chinese and English side by side.
- `assets/cal.js`: the one list of dated things and the `.ics` writer, shared by the pages and by `tools/build-ics.js`. `calendar.ics`, `calendar.en.ics`: generated. `.github/workflows/calendar-ics.yml`: rebuilds them.
- `tools/sync-season.js` and `tools/sync.sh`: the sync. `.github/workflows/sync-season.yml`: its nightly run.
- `assets/board.js` and `assets/board.css`: the contribution board on `attributions.html`. `assets/board-spec.js`: its levels, value types, roles, areas and seats, generated, no names.
- `assets/core.js` and `assets/core.css`: the Roadmap and Research pages.
- `data/roadmap.js` and `data/research.js`: their data, rewritten each week by `attribution-tools/core/build-core.js`. `"mock": true` marks demo data with invented names.
- `data/board-data.js`: the board's data, rewritten each week. `"mock": true` marks test data, and the board then says so next to its title. If the file is missing or broken, the board shows one line saying it could not read the data.
- `tools/check-board-data.js`: checks `data/board-data.js` against the data contract and the spec. Run it before every push of that file.

No build step. The only external requests are Drive photo thumbnails on a person’s page, and only when the data is real (not mock). Open `index.html`, or serve the folder:

```bash
python3 -m http.server 8765
```

Add `?now=2027-03-24` to any page to see it as it will look on that day.

When `hub.js`, `cal.js` or `hub.css` changes, raise the `?v=` number on the script and style tags in every HTML file so phones do not mix old and new files. The board's files are only on `attributions.html`; raise their `?v=` there.
