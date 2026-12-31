# GEMS 2027 Project Hub

The website the GEMS Taiwan 2027 iGEM team opens every week, mostly on a phone: what to do this week, what is due, who holds which task, when the lab is open, where every link is. The readers are the students (high-school age), their instructors and advisors, and sometimes a parent. Everything is in Chinese and English.

**Live:** https://timmy97-tw.github.io/GEMS-iGEM-2027-Hub/

It is one half of a pair. The [GEMS iGEM System](https://timmy97-tw.github.io/GEMS-iGEM-SYSTEM/) site explains why the team works this way; this hub says what to do now. The language choice (中 / EN) carries from one site to the other.

It is a static site on GitHub Pages with no build step and no login. This repository is public: read [What never goes on the site](#what-never-goes-on-the-site) before you add anything.

## Pages

Seven are in the nav; the rest are in the footer and linked from Today. The nav is a phase decision, not a permanent one — a page that leads somewhere blank teaches a student that the site is not where things happen, so an empty page waits in the footer until it has something. `NAV` at the top of `assets/hub.js` says what to move up and when. Press `/` (or `⌘K` / `Ctrl K`) on any page to search all of them.

**What do I do now?**

| Page | Shows |
|---|---|
| `index.html` Today | Where the season stands, this week's to-dos from the weekly post, everything dated in the next six weeks, the next milestone, a card into each board, quick links |
| `me.html` Mine | Pick your name once (kept on your device) and see only your tasks, dates, lab shifts, homework and training. A filter, not privacy: everything on it is public elsewhere on the site |
| `weekly.html` Weekly | One post per week, written after Saturday class: what to do before next Saturday, what was decided, what happened, notices. All decisions of the season are at `weekly.html#decisions` |
| `homework.html` Homework | Each homework, where to hand it in and who reads it. The "handed in" tick stays on the reader's device |
| `start.html` Start here | For a new member or anyone who lost track: a first-day checklist, the year in one strip, what repeats every week, which page answers which question, who to ask |

**Who does what, and when?**

| Page | Shows |
|---|---|
| `tasks.html` Tasks | Small tasks grouped under the roadmap: who holds each, open seats, one person's tasks, a by-person view |
| `calendar.html` Calendar | Everything with a date: classes, meetings, lab shifts, events, milestones, homework. A list, a month grid and a week of time slots; filters the browser remembers; a calendar file to download or subscribe to |
| `roadmap.html` Roadmap | Each pipeline's core tasks with dates and status, and every milestone with its pass condition. No names and no blocker text |
| `deliverables.html` Deliverables | Everything that must exist by the Wiki freeze: medal criteria, prizes, wiki pages, forms, each with an owner seat, a due date and a status |
| `team.html` Team | Every member by display name, the seats, and who to ask about what |

**What are we building, and how is the lab going?**

| Page | Shows |
|---|---|
| `project.html` Project | Before the topic is fixed: the countdown and the candidate topics. After: the problem, approach, parts, open questions, assumptions and scope |
| `research.html` Research | The findings wall: every finding a member put up — what they figured out and what the team can do about it — under their name, with the three directions above it. Research questions from the Core build appear here too when there are any |
| `d-denovo.html` `d-opto.html` `d-ideas.html` Directions | One page per direction: the key points with their sources, how it works, what has already been built, what it would take for this team, how to read the assigned review, and the findings posted on it. Reached from Research, not from the nav |
| `training.html` Training | The training modules in order: what to read first, when each is assessed, how many have passed. No individual is shown unless `showNames` is turned on |
| `lab.html` Lab | The few rules, the checklist before a first shift, the protocol index, equipment, and where each order stands |
| `runs.html` Experiments | Constructs by stage, every run with a one-line result (failed ones included), and design-build-test-learn cycles. An index: notebooks and raw data stay in Drive |

**Who contributed, and where is everything?**

| Page | Shows |
|---|---|
| `attributions.html` Growth | The contribution board: every member's entries, levels, attendance and hours; a person's page adds a growth curve, research cards and Drive photos. Also help from outside the team |
| `links.html` Links | Drive folders, workbooks, templates, the System site, the wiki, official iGEM pages, tools |
| `guide.html` Reference | IDs, file names, Hub Sheet tabs, gates and rules, copied from the System site |

**For whoever updates the hub**

| Page | Shows |
|---|---|
| `write.html` Update | The weekly routine with the state of each step, and forms for a weekly post or a week with no class, a task, a calendar entry, homework, the project, a run or a construct, and a training module or passes. Each form previews the real page, checks the entry with that page's own rules, and gives the text to paste. It runs in the browser and sends nothing |

`week.html` and `announcements.html` forward to `weekly.html`; `milestones.html` forwards to `roadmap.html#milestones`. `attribution-board.html` is a self-contained demo of the board with invented names, marked `noindex`; no page links to it.

## Updating it

1. Open [`write.html`](https://timmy97-tw.github.io/GEMS-iGEM-2027-Hub/write.html), fill in the form, and wait for "check passed".
2. Copy the text, press "Open data/… on GitHub", paste where the form says, and commit to `main`. The site updates in about a minute.
3. From a checkout, run `node tools/check-all.js` before pushing. The same command runs on GitHub after every push and puts a red mark on the commit if it fails; the site is still published.

`check-all.js` needs only Node. It runs every `tools/check-*.js`, the syntax of every script, that the calendar files are current, that every page loads files that exist and one `?v=` number per file, and the privacy rules: no meeting or invite link, nothing that looks like an e-mail address, phone number or street address in `data/`, and no roster name in a file that does not allow names.

Everything a person edits is one entry in a file under `data/`. Each file starts with a comment that shows the shape of an entry. Three conventions hold in every hand-edited file:

- A list opens and closes on its own line, so a new entry goes on the line after `name: [`.
- Text is `{ zh: "…", en: "…" }`, or one plain string when it reads the same in both languages.
- An id is permanent. Other pages and shared links point at it, so never reuse or renumber one.

| To do this | Edit | Form |
|---|---|---|
| Post the week | `data/weekly.js`: one entry at the top of `posts`; `week` is that Saturday | Weekly |
| Mark a Saturday with no class | `data/weekly.js`: one line in `off`, so the week is not counted as a missing post | Weekly |
| Post news | A `notice` in that week's post; `pin: true` keeps it in the pinned list | Weekly |
| Add a task | `data/tasks.js`: one line after `tasks: [`, with a new `K###` id. Names in `who` are spelled as in `data/roster.js` | Task |
| Update a task (status, who holds it, due date) | `data/tasks.js`: find the line with its id and replace the whole line | Task |
| Show a "claim" link on tasks with open seats | `TASKS.claim.url` in `data/tasks.js` | |
| Add an event (a visit, an expert meeting, a filming day) | `CAL_EVENTS` in `data/calendar.js`: an `id`, a `date`, a `kind`, a title | Calendar |
| Add something weekly | `CAL_REPEATS` in `data/calendar.js`: `from`, `to`, `days`. A week it does not happen goes in `skip`; a week that differs goes in `change` | Calendar |
| Post lab shifts | `CAL_SHIFTS` in `data/calendar.js`: one entry per time slot | Calendar |
| Confirm something provisional | Remove `tentative: true` from its entry in `data/calendar.js` | |
| Set homework | `data/homework.js`: a new `id`, a title `t`, a `due` date | Homework |
| List candidate topics, fix the topic, record how the definition changed | `data/project.js`. The form writes the whole object; replace everything from `const PROJECT = {` | Project |
| Put a finding on the wall | `data/findings.js`: one entry at the top of `items`, with a new `F###` id | Finding |
| Change a direction page (key points, examples, the review) | `data/dir-denovo.js`, `data/dir-opto.js`, `data/dir-ideas.js`. Every claim carries a source; a section with no data is not drawn | |
| Log a run | `data/runs.js`: one entry at the top of `runs`. Failed runs are logged too | Experiment |
| Add a construct, or move one to its next stage | `constructs` in `data/runs.js`: a new line, or the construct's line replaced | Experiment |
| Add a design-build-test-learn cycle | `cycles` in `data/runs.js` | |
| Record training passes | `data/training.js`: one dated entry at the top of `log`. Counts (`{ safety: 24 }`) while `showNames` is `false` | Training |
| Add a training module | `data/training.js`: one entry at the end of `modules` (the page follows the order of the file) | Training |
| Add a rule, a checklist step, a protocol, equipment or an order | `rules`, `before`, `protocols`, `gear`, `orders` in `data/lab.js` | |
| Add or update a deliverable | `groups` and `items` in `data/deliverables.js`. Copy criteria from this year's official iGEM page named in `source`, never from memory or an earlier year | |
| Change the Start here page | `data/start.js`, and set `asof`. Keep each step's `id`: readers' ticks are stored under it | |
| Add a link, or open one that says "not open yet" | `data/links.js`: add a line, or fill in its `url` | |
| Change who to ask | `ASK` in `data/team.js` | |
| Name the person in a seat | `HOLDERS` in `data/team.js` (read the note there first) | |
| Add or remove a member | `data/roster.js`, and the Roster tab of the Core Sheet | |
| Record outside help | `OUTSIDE` in `data/attributions.js` | |
| Change the board, the roadmap or the research page | Not here: see [Generated data](#generated-data) | |
| Change a milestone, seat, rule, ID or folder | Not here: `assets/data.js` in GEMS-iGEM-SYSTEM | |

Each data file with a page of its own has a check script named after it (`node tools/check-tasks.js`, `check-weekly`, `check-project`, `check-training`, `check-lab`, `check-deliverables`, `check-runs`, `check-start`, `check-homework`, `check-board-data`). `check-all.js` runs all of them.

"Data as of" on Tasks, Project, Training and Experiments is the newest date found in the entries (`upd` on a task, `d` in a log or run), so there is no second line to edit; `asof` in those files is optional and only moves the date later. It is optional in Lab and Deliverables too: Lab falls back to the newest protocol `updated`, and without either the page shows no date. Start here has nothing else dated, so its `asof` is required.

Each form says where the text goes and on which line of the file ("`posts: [` is on line 31"). The words it names occur once in the file.

A date is entered once, in the file that owns it. Today, Mine and Calendar read one merged list that `assets/cal.js` builds from the milestones and breaks in `data/season.js`, the homework in `data/homework.js`, and `data/calendar.js`.

If a file does not load, every page says which one at the top and shows the rest. If one entry is malformed, the page leaves out that entry or that field. With `?staff` on (below), each page lists what it left out and why; the forms on `write.html` show the same reasons before you paste.

## The weekly routine

After Saturday class, from `write.html`, which shows the state of each step at the top:

1. Post the week: what to do before next Saturday, what was decided, what happened, notices.
2. Update the tasks that moved: status, who holds them, due dates. The page lists tasks nobody has touched for 14 days.
3. Fix the calendar for the next two weeks: confirm what is still provisional, add shifts and events.
4. Run `node tools/check-all.js`, or look for the green mark on the commit.
5. On Sunday the Core build refreshes the board, the roadmap and the research page (see below). Nothing to do here.

## What never goes on the site

This repository is public and the members are minors. Team-level information only. The one exception is the contribution board, at the end of this list.

- Never: contact details, individual progress, who has or has not handed in, grades, reviews, attendance, fees, discipline, research strategy, unpublished project content, a Discord invite, or any link into the instructor-only Ops Drive. A weekly post is about the team, never about one person.
- A member appears by display name only, spelled as in `data/roster.js` (PI decision, 19 Dec 2026). No school, no grade, no family notes, no contact details, and nobody whose place is not confirmed.
- Names appear only where a file's header allows them: `data/roster.js`, `who` and `lead` on a task, `who` on a lab shift, `by` on a weekly post (a credit for who wrote the notes), `HOLDERS` in `data/team.js`, `data/findings.js`, the research page and the board. The direction files (`data/dir-*.js`) hold no names at all. Every other file names seats and roles, never people. `check-all.js` enforces this.
- Seats are shown, not people. Before a name goes in `HOLDERS` or `data/attributions.js`, the PI decides what a public page may show and the person agrees. Outside people are not named without their consent on record.
- A person's own rows live in the Hub Sheet. The hub shows team goals and links to the sheet; it does not copy the rows.
- A venue is a short label ("GEMS Lab", "線上", "合作大學實驗室"), never a street address or a room at a school.
- Never a meeting link (Zoom, Meet, Teams, Discord, LINE): say where the link is posted instead.
- A lab shift may list display names and nothing else about a person; leave `who` out to show the task only. Names on a shift show on the Calendar page only; they are never written into `calendar.ics` or a downloaded file.
- Training records are positive only: who or how many have passed. Never a fail, a score, an attempt or the day someone passed. While `showNames` is `false` the file holds counts, not names; with names, it holds one entry, replaced each time, because two dated lists would show the day someone passed.
- The Lab page has no person's name, price, vendor account or order number. A deliverable's owner is a seat code.
- Drive links are fine because Drive checks the account. Never set a linked folder or file to "anyone with the link".
- Photos are never in this repository. `data/board-data.js` holds Drive file IDs only, and Drive decides who can see each photo. Never share a photo folder by link.
- The Research page shows each finding under the name of the member who found it (PI decision, 27 Nov 2026). Only people who have posted are listed; nobody appears there for not having posted. The Roadmap page shows no names and no blocker text; those are only on the instructors' private meeting dashboard.
- The contribution board on `attributions.html` shows every member by name, with their entries, levels (including ○), attendance and hours. There is no login: anyone who opens the page sees all of it. Its data is in this repository, in `data/board-data.js`, and stays in the git history after it changes. The PI decided this on 22 Nov 2026.
- To change or take down anything on the board, fix the row in the Drive Attribution folder; the next weekly update carries it here. Older versions stay in git history.

Kept in the reader's own browser and sent nowhere: the language, the name picked on Mine, "handed in" ticks, Start here ticks, starred links, calendar filters, drafts on the Update page, and the `?staff` switch. There is no service worker, so a page never shows stale data from an old install.

## Generated data

Four data files and three others are written by programs. Do not edit them by hand: the next run overwrites the change.

| File | Written by | When | To change it |
|---|---|---|---|
| `data/season.js` (milestones, phases, breaks, seats, rules, IDs, Hub Sheet tabs, Drive folders) | `tools/sync.sh`, from `assets/data.js` of the System site | A GitHub Action every night at 03:17 Taipei; also by hand from the Actions tab | Edit `assets/data.js` in GEMS-iGEM-SYSTEM |
| `data/board-data.js`, `data/roadmap.js`, `data/research.js` | `attribution-tools/core/build-core.js`, outside this repository, from the Core Sheet | The weekly update, every Sunday (steps in `attribution-tools/core/WEEKLY-UPDATE.md`) | The Core Sheet: its Roadmap tab for a roadmap task; the Drive Attribution folder for a board row |
| `assets/board-spec.js` (levels, value types, roles, areas, seats; no names) | `attribution-tools/make_web.py` | When the spec changes | In attribution-tools |
| `calendar.ics`, `calendar.en.ics` (what a phone subscribes to) | `node tools/build-ics.js` | An Action, when `data/calendar.js`, `homework.js`, `season.js`, `tasks.js` or `roadmap.js` changes on `main`; the nightly sync rebuilds them too | Edit the data; the files follow |

- If the System data cannot be read or does not look right, the nightly run fails and the last good `season.js` stays in place. To run it yourself: `tools/sync.sh` (from the live System site) or `tools/sync.sh path/to/data.js` (from a local copy). It works with Node, or on macOS without it.
- The pages do not assume how many milestones or seats there are, or what their codes are.
- `"mock": true` in a weekly file marks demo data with invented names. The board and the Roadmap and Research pages then say so, and Today does not show it as fact.
- If `board-data.js` is missing or broken, the board shows one line saying it could not read the data. `node tools/check-board-data.js` checks the file against the data contract and the spec.
- Because the Actions commit to `main`, pull before your next push.

## Files

- `*.html`: one shell per page. It loads the data files, the shared script and the page's own script.
- `data/`: the content, Chinese and English side by side.
- **English is the default.** A reader who has picked 中 keeps it (it is stored and shared across the team's sites); everyone else, and every crawler and link preview, gets English. That is why the served `<html lang>`, `<title>` and `og:title` are English: the page scripts then set the title in the reader's own language. `?lang=zh` or `?lang=en` on any URL overrides both.
- `assets/hub.js`, `assets/hub.css`: the nav, footer, search and shared styles, and the Today, Calendar, Homework, Team, Links, Reference and Growth pages.
- `assets/<page>.js` and `.css`: one pair each for `tasks`, `me`, `weekly`, `project`, `training`, `lab`, `runs`, `deliverables`, `start`, `write`, `research` (the findings wall) and `direction` (the three direction pages, one script over three shells). Each exposes a helper (`HubTasks`, `HubWeekly`, …) that Today, the check scripts and the forms reuse, so a rule is written once.
- `assets/fig.js`: every figure on the site, drawn to the conventions a journal figure follows, because they are what make a figure readable rather than decorative. **No title inside a figure**: the title and the caption are HTML beside it (`Fig. 1 | Title. a, … b, …`), so they are selectable, searchable, translatable and read properly by a screen reader, and the picture carries only marks. Related panels are composed into one figure and lettered **a, b, c** in bold lowercase instead of being separate pictures. A quantity that spans decades gets a **log axis with real ticks**, never a bar whose length would flatter it. Text is live `<text>`, never paths, and **every string is measured against the box it sits in** — the checks fail on any label that would not fit, in either language. One accent per meaning, at most a few per figure, on the site's own palette (blue de novo, green optogenetics, violet your own problem), which clears the colour-blind separation check as a set. Figures are drawn in the reader's language, so a diagram is never English on a Chinese page, and the ones that carry numbers read them from the same data file as the section beneath them, so a figure cannot say something its page does not. Which figure sits in which section is declared in the data: `figures: { how, year, rubric }` in `data/dir-*.js`, and `figure:` on a direction in `data/proposal.js`. A name the library does not have simply draws nothing, so the prose always stands alone. `tools/check-figs.js` builds every figure in both languages **on its own sample data and again on the real data the pages hand it** — a label that fits the sample can still overflow once the actual rows are longer — and fails on a name nothing asks for, a figure that draws its own title, or a page that loads the library too late.
- `assets/core.js`, `assets/core.css`: the Roadmap page. `assets/board.js`, `assets/board.css`, `assets/board-spec.js`: the contribution board.
- `assets/cal.js`: the one list of dated things and the `.ics` writer, shared by the pages and `tools/build-ics.js`.
- `assets/present.js`, `assets/present.css`: projector mode.
- `tools/`: `check-all.js` and the `check-*.js` it runs, `build-ics.js`, `sync-season.js` and `sync.sh`.
- `.github/workflows/`: `check.yml` (runs `check-all.js`), `calendar-ics.yml` (rebuilds the calendar files), `sync-season.yml` (the nightly sync).
- `manifest.webmanifest` and the icons in `assets/`: "Add to Home Screen".

The only external requests are Drive photo thumbnails on a person's page of the board, and only when the data is real (not mock). No figure is an external image: every one is drawn by `assets/fig.js` from the repository's own data, so nothing on this site depends on a file somebody else is hosting, and nothing we did not make is republished here.

A figure is 1120 units wide and sits on the page, not in a card: marks, then a hairline, then the caption. Below 760px it scrolls sideways at a legible size with a swipe hint rather than shrinking its labels past reading size, because most students read this on a phone. The smallest type in a figure is 11 units, which is about 8.8px on the narrowest screen the site supports.

When a script, style or data file changes, raise its `?v=` number in every HTML file that loads it, so phones do not mix old and new files. `check-all.js` fails when two pages disagree.

## Preview

Open `index.html`, or serve the folder. The previews on `write.html` need the server.

```bash
python3 -m http.server 8765
```

Add these to any page's address. `lang`, `now` and `present` carry over to the next page through links.

| Switch | Does |
|---|---|
| `?lang=en` / `?lang=zh` | Opens the page in that language. Without it, the page uses the language last chosen with the 中 / EN switch |
| `?now=2027-03-24` | Shows the page as it will look on that day |
| `?demo` | Fills Tasks, Weekly, Project, Training, Lab, Deliverables or Experiments with an invented sample, and says so on the page. `project.html?demo=choosing` shows sample candidates. On Today it previews the weekly boards while they still hold mock data |
| `?present` | Projector mode, for a page shown to a room: bigger type, a slim bar in place of the nav. Also the screen button in the nav or the `P` key; `Esc` leaves it |
| `?staff` | For instructors, remembered on the device: Today lists what has gone stale, and each page lists the entries it left out and why. `?staff=0` turns it off. It shows nothing a student could not open |
