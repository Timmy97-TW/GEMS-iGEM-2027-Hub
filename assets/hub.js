// GEMS 2027 Project Hub: the shell, the search and every page.
// Content lives in data/*.js. data/season.js is copied from the System site; the rest is edited by hand.
// A missing file or a malformed entry is skipped and named at the top of the page. It never blanks the page.
(() => {
  "use strict";
  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const esc = s => String(s == null ? "" : s).replace(/[&<>"]/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));
  const store = {
    get(k) { try { return localStorage.getItem(k); } catch (e) { return null; } },
    set(k, v) { try { localStorage.setItem(k, v); } catch (e) {} },
    json(k, d) { try { return JSON.parse(localStorage.getItem(k)) || d; } catch (e) { return d; } }
  };
  const PAGE = document.body.dataset.page;
  const SYS = "https://timmy97-tw.github.io/GEMS-iGEM-SYSTEM/";
  const QS = new URLSearchParams(location.search);

  // The System site sits on the same origin and uses the same key, so the choice carries across both.
  // ?lang=en (or zh) opens a page in that language without changing the saved choice.
  let lang = (/^(en|zh)$/.test(QS.get("lang") || "") ? QS.get("lang") : store.get("lang")) === "zh" ? "zh" : "en";
  const L = o => (o && typeof o === "object" ? o[lang] || o.zh || o.en : o) || "";
  const tx = (zh, en) => (lang === "zh" ? zh : en);
  const both = o => (o && typeof o === "object" ? `${o.zh || ""} ${o.en || ""}` : o || "");

  // ---------- dates (Taipei). ?now=YYYY-MM-DD previews another day. ----------
  const DAY = 864e5;
  // a real day: 2027-02-30 parses, and comes back as 3/2, so the date has to survive the round trip
  const isDate = v => typeof v === "string" && /^\d{4}-\d\d-\d\d$/.test(v) && !isNaN(Date.parse(v + "T00:00:00Z")) && new Date(v + "T00:00:00Z").toISOString().slice(0, 10) === v;
  const TODAY = isDate((QS.get("now") || "").slice(0, 10)) ? QS.get("now").slice(0, 10) : new Date(Date.now() + 8 * 36e5).toISOString().slice(0, 10);
  const utc = d => new Date(d + "T00:00:00Z");
  const iso = x => x.toISOString().slice(0, 10);
  const addDays = (d, n) => iso(new Date(utc(d).getTime() + n * DAY));
  const diff = (a, b) => Math.round((utc(b) - utc(a)) / DAY);
  const dow = d => utc(d).getUTCDay();
  // A week runs Sunday to Saturday, on every page, and is numbered by its Saturday.
  const weekOf = d => addDays(d, -dow(d));
  const fmt = (d, o) => utc(d).toLocaleDateString("en-GB", Object.assign({ timeZone: "UTC" }, o));
  const wd = d => (lang === "zh" ? "週" + "日一二三四五六"[dow(d)] : fmt(d, { weekday: "short" }));
  const md = d => (lang === "zh" ? `${utc(d).getUTCMonth() + 1}/${utc(d).getUTCDate()}` : fmt(d, { day: "numeric", month: "short" }));
  const mdw = d => (lang === "zh" ? `${md(d)}（${wd(d).slice(1)}）` : `${wd(d)} ${md(d)}`);
  const longDate = d => (lang === "zh" ? `${utc(d).getUTCFullYear()} 年 ${utc(d).getUTCMonth() + 1} 月 ${utc(d).getUTCDate()} 日 ${wd(d)}` : fmt(d, { weekday: "long", day: "numeric", month: "long", year: "numeric" }));
  const monthName = ym => (lang === "zh" ? `${+ym.slice(0, 4)} 年 ${+ym.slice(5, 7)} 月` : fmt(ym + "-01", { month: "long", year: "numeric" }));
  const monthShort = d => (lang === "zh" ? `${utc(d).getUTCMonth() + 1} 月` : fmt(d, { month: "short" }));
  const rel = d => {
    const n = diff(TODAY, d);
    if (n === 0) return tx("今天", "today");
    if (n === 1) return tx("明天", "tomorrow");
    if (n === -1) return tx("昨天", "yesterday");
    return n > 0 ? tx(`${n} 天後`, `in ${n} days`) : tx(`${-n} 天前`, `${-n} days ago`);
  };

  // ---------- data: every file is optional, every entry is checked ----------
  const PROBLEMS = [];
  const CHECK = { text: v => v != null && v !== "", date: isDate, list: Array.isArray };
  const obj = (get, d) => { try { const v = get(); return v && typeof v === "object" ? v : d; } catch (e) { return d; } };
  const read = (file, get, need) => {
    const v = obj(get, null);
    if (!Array.isArray(v)) { PROBLEMS.push({ file }); return []; }
    const ok = v.filter(x => x && typeof x === "object" && Object.entries(need).every(([k, t]) => CHECK[t](x[k])));
    if (ok.length < v.length) PROBLEMS.push({ file, n: v.length - ok.length });
    return ok;
  };
  const SEA = obj(() => SEASON, null) || (PROBLEMS.push({ file: "season.js" }), {});
  const sea = k => (Array.isArray(SEA[k]) ? SEA[k] : []).filter(x => x && typeof x === "object");
  const NODES = sea("nodes").filter(n => n.n && isDate(n.date)).sort((a, b) => a.date.localeCompare(b.date));
  const ROLES = sea("roles").filter(r => r.code && r.name), ROLE = Object.fromEntries(ROLES.map(r => [r.code, r]));
  const BANDS = sea("bands").filter(b => isDate(b.s) && isDate(b.e)).sort((a, b) => a.s.localeCompare(b.s));
  const PHASES = BANDS.filter(b => ["phase", "crunch", "trip"].includes(b.kind)), OFF = BANDS.filter(b => ["break", "exam"].includes(b.kind));
  const HW = read("homework.js", () => HOMEWORK, { id: "text", t: "text", due: "date" });
  const LNK = read("links.js", () => LINKS, { id: "text", t: "text" }), LINK = Object.fromEntries(LNK.map(l => [l.id, l]));
  const LGROUPS = obj(() => LINK_GROUPS, []).filter(g => g && g.id);
  const ASKS = read("team.js", () => ASK, { q: "text", a: "text" });
  const HOLD = obj(() => HOLDERS, {});
  const ROS = obj(() => ROSTER, []).filter(p => p && p.n);
  // The three weekly boards. Until the first real update they hold demo data, which Today never shows as fact (?demo previews it).
  const liveD = d => (d && (!d.mock || QS.has("demo")) ? d : null);
  const RM = liveD(obj(() => ROADMAP, null)), RS = liveD(obj(() => RESEARCH, null)), BD = liveD(obj(() => BOARD_DATA, null));
  const OUT = read("attributions.js", () => OUTSIDE, { t: "text" });
  const CRED = obj(() => CREDITS, []).filter(c => c && c.t);
  // Everything with a date, merged once by assets/cal.js: milestones, breaks and exams, homework and data/calendar.js.
  // Today, This week and the Calendar page all read EV, so a date is never listed under two sets of rules.
  const CALLIB = obj(() => GEMSCal, null) || (PROBLEMS.push({ path: "assets/cal.js" }), null);
  const calRaw = ["events", "repeats", "shifts"].map((k, i) => { const v = obj([() => CAL_EVENTS, () => CAL_REPEATS, () => CAL_SHIFTS][i], null); return Array.isArray(v) ? v : null; });
  if (calRaw.includes(null)) PROBLEMS.push({ file: "calendar.js" });
  const TASKS = RM && Array.isArray(RM.tasks) ? RM.tasks.filter(t => t && t.id) : [], TASK = Object.fromEntries(TASKS.map(t => [t.id, t]));
  const CAL = CALLIB ? CALLIB.build({ nodes: NODES, bands: OFF, homework: HW, events: calRaw[0], repeats: calRaw[1], shifts: calRaw[2], tasks: TASKS }) : { events: [], skipped: 0 };
  if (CAL.skipped) PROBLEMS.push({ file: "calendar.js", n: CAL.skipped });
  const EV = CAL.events, EVK = Object.fromEntries(EV.map(e => [e.key, e]));
  const CK = Object.fromEntries((CALLIB ? CALLIB.KINDS : []).map(k => [k.id, k]));
  const evIn = (a, b) => EV.filter(e => e.d <= b && e.e >= a);

  // The season runs from the first phase to the last milestone. Nothing here assumes how many there are.
  const KICK = PHASES.length ? PHASES[0].s : NODES.length ? NODES[0].date : TODAY;
  const LAST = NODES.length ? NODES[NODES.length - 1].date : PHASES.length ? PHASES[PHASES.length - 1].e : KICK;
  const W1 = dow(KICK) === 0 ? KICK : addDays(weekOf(KICK), 7);
  const HAS = PHASES.length + NODES.length > 0;
  const weekLabel = mon => !HAS ? "" : mon > LAST ? tx("賽季結束", "Season over") : mon >= W1 ? tx(`第 ${diff(W1, mon) / 7 + 1} 週`, `Week ${diff(W1, mon) / 7 + 1}`) : mon === weekOf(KICK) ? tx("開季週", "Kickoff week") : tx("開季前", "Pre-season");
  const phaseOn = d => { const hit = PHASES.find(x => d >= x.s && d <= x.e); return hit && d <= LAST ? L(hit.n) : ""; };
  const shadeOn = d => OFF.find(x => d >= x.s && d <= x.e);
  const nextNode = () => NODES.find(n => n.date >= TODAY);

  const LANES = {
    deadline: { c: "var(--red)", zh: "iGEM 截止", en: "iGEM deadline" },
    gate: { c: "var(--blue)", zh: "內部關卡", en: "Internal gate" },
    adv: { c: "var(--amber)", zh: "Advisor", en: "Advisor" }
  };
  const lane = n => LANES[n.lane] || { c: "var(--blue)", zh: "里程碑", en: "Milestone" };
  const GROUPS = [
    ["wet", "var(--teal)", "Wet lab", "Wet lab"], ["dry", "var(--blue)", "Dry lab", "Dry lab"], ["hw", "var(--amber)", "Hardware", "Hardware"],
    ["hp", "var(--green)", "Human Practices", "Human Practices"], ["wiki", "var(--violet)", "Wiki 與交付物", "Wiki & deliverables"], ["media", "var(--pink)", "Media", "Media"],
    ["ops", "var(--navy2)", "隊務", "Team ops"], ["adv", "var(--amber)", "Advisor", "Advisors"], ["staff", "var(--ink3)", "老師", "Instructors"]
  ].map(([id, c, zh, en]) => ({ id, c, zh, en }));
  const group = id => GROUPS.find(g => g.id === id) || { id, c: "var(--ink3)", zh: id || "其他", en: id || "Other" };
  const gName = id => (id === "all" || !id ? tx("全隊", "Team") : L(group(id)));
  // The kind of work as a short chip, the same words as on Tasks: 全隊, Wet, Dry, HP, Wiki.
  const TYPE = { all: ["全隊", "Team"], wet: ["Wet", "Wet"], dry: ["Dry", "Dry"], hp: ["HP", "HP"], wiki: ["Wiki", "Wiki"] };
  const typeChip = id => `<i class="chip">${esc(TYPE[id || "all"] ? tx(...TYPE[id || "all"]) : gName(id))}</i>`;
  const driveNote = name => { const f = sea("drive").find(x => x.name === name); return f ? L(f.holds) : ""; };
  const linkD = l => L(l.d) || driveNote(L(l.t));

  // ---------- small parts ----------
  const IC = {
    search: '<circle cx="11" cy="11" r="7"/><path d="m20 20-3.5-3.5"/>', right: '<path d="m9 6 6 6-6 6"/>', left: '<path d="m15 6-6 6 6 6"/>',
    check: '<path d="m5 12.5 4.5 4.5L19 7.5"/>', star: '<path d="m12 3.5 2.6 5.4 5.9.8-4.3 4.1 1 5.8-5.2-2.8-5.2 2.8 1-5.8-4.3-4.1 5.9-.8z"/>',
    folder: '<path d="M3 7a2 2 0 0 1 2-2h4l2 2h8a2 2 0 0 1 2 2v8a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z"/>',
    doc: '<path d="M6 3h8l4 4v14H6z"/><path d="M14 3v4h4M9 12h6M9 16h6"/>',
    sheet: '<rect x="4" y="4" width="16" height="16" rx="2"/><path d="M4 10h16M4 15h16M10 4v16"/>',
    site: '<circle cx="12" cy="12" r="9"/><path d="M3 12h18M12 3a14 14 0 0 1 0 18M12 3a14 14 0 0 0 0 18"/>',
    repo: '<path d="m8 8-4 4 4 4M16 8l4 4-4 4M13.5 5l-3 14"/>',
    tool: '<path d="M14.5 6.5a4 4 0 0 0-5 5L4 17l3 3 5.5-5.5a4 4 0 0 0 5-5l-2.5 2.5-2.5-.5-.5-2.5z"/>',
    igem: '<path d="M12 3 20 7.5v9L12 21l-8-4.5v-9z"/><circle cx="12" cy="12" r="2.5"/>',
    lock: '<rect x="5" y="11" width="14" height="9" rx="2"/><path d="M8 11V8a4 4 0 0 1 8 0v3"/>',
    pen: '<path d="M4 20h4L19 9l-4-4L4 16z"/><path d="m13.5 6.5 4 4"/>', play: '<rect x="3" y="5" width="18" height="14" rx="3"/><path d="m10 9 5 3-5 3z"/>',
    card: '<rect x="3" y="5" width="18" height="13" rx="2"/><path d="M7 10h6M7 14h10"/>'
  };
  const ic = k => `<svg class="i" viewBox="0 0 24 24" aria-hidden="true">${IC[k] || IC.site}</svg>`;
  const MARK = `<svg viewBox="0 0 32 32" aria-hidden="true"><rect width="32" height="32" rx="8" fill="#00061C"/><path d="M16 16 8.5 10M16 16l8-5M16 16v9" stroke="#fff" stroke-opacity=".45" stroke-width="1.5"/><circle cx="8.5" cy="10" r="3" fill="#2887FF"/><circle cx="24" cy="11" r="3" fill="#00D492"/><circle cx="16" cy="25" r="3" fill="#7C5CFF"/><circle cx="16" cy="16" r="3.5" fill="#fff"/></svg>`;
  const EXT = ' target="_blank" rel="noopener"';
  const CO = () => tx("：", ": ");
  const more = (href, label, out) => `<a class="more" href="${esc(href)}"${out ? EXT : ""}>${esc(label)} ${out ? "↗" : "→"}</a>`;
  const empty = t => `<p class="empty">${esc(t)}</p>`;
  const tile = (title, right, body, cls = "") => `<article class="tile ${cls}"><header class="th"><h2>${esc(title)}</h2>${right || ""}</header>${body}</article>`;
  const head = (eyebrow, h1, lede, extra = "") => `<section class="ph"><div class="wrap"><p class="eyebrow">${eyebrow.filter(Boolean).map(esc).join("\u00A0· ")}</p><h1 class="h1">${h1}</h1>${lede ? `<p class="lede">${lede}</p>` : ""}${extra}</div></section>`;
  const sec = (body, cls = "") => `<section class="sec ${cls}"><div class="wrap">${body}</div></section>`;
  // An owner is "all", "staff", "adv", a seat code from the System site, or plain words { zh, en }.
  const who = c => !c ? "" : typeof c === "object" ? L(c) : c === "all" ? tx("全隊", "Team") : c === "staff" ? tx("老師", "Instructors") : c === "adv" ? "Advisor" : ROLE[c] ? L(ROLE[c].name) : String(c);
  const whoHTML = c => (typeof c === "string" && ROLE[c] ? `<a href="team.html#${esc(c)}">${esc(who(c))}</a>` : esc(who(c)));
  const linkTo = (id, label) => { const l = LINK[id]; return !l ? "" : l.url ? `<a href="${esc(l.url)}"${EXT}>${esc(label || L(l.t))} ↗</a>` : `<a href="links.html#${esc(id)}">${esc(label || L(l.t))}</a>`; };
  const nodeWhen = n => (n.dl ? L(n.dl) : mdw(n.date));
  const hwDone = store.json("gems27.hw", {});
  const hwLive = h => h.due >= TODAY;
  const pins = () => store.json("gems27.pins", {});
  const isPinned = l => { const p = pins(); return l.id in p ? p[l.id] : !!l.pin; };
  // One event, as every list shows it. A milestone keeps the colour and the name of its lane.
  const evC = e => (e.src === "node" ? lane(e).c : (CK[e.kind] || {}).c) || "var(--ink3)";
  const evK = e => (e.src === "node" ? L(lane(e)) : L(CK[e.kind]));
  const evT = e => (CALLIB ? CALLIB.title(e, lang) : L(e.t));
  const evTime = e => (e.s ? (e.f ? `${e.s}–${e.f}` : e.s) : "");
  const evHref = e => e.href || `calendar.html#${e.key}`;
  const evGroup = e => e.group.map(gName).join(tx("、", ", "));
  // The task an event belongs to, as "T0101 title"; the ID alone where the title is already the event's own.
  // A task is a roadmap task (T0101) or a small task on the Tasks board (K004, read through HubTasks when it is loaded).
  let KT = null;
  const ktask = id => { if (!KT) { KT = {}; const H = ext("HubTasks"); ((H && safeCall(() => H.list())) || []).forEach(t => { KT[t.id] = t; }); } return KT[id]; };
  const taskT = id => (TASK[id] ? L(TASK[id].t) : ktask(id) ? L(ktask(id).t) : L((EV.find(e => e.task === id) || {}).taskT));
  const taskName = id => (taskT(id) ? `${id} ${taskT(id)}` : id || "");
  const taskHref = id => (TASK[id] || !/^K\d/.test(id) ? `roadmap.html#${id}` : `tasks.html#${id}`);
  // An entry's own task goes through cal.js (taskLabel, taskHref), so the page and the .ics feed name it the same way.
  const evLabel = e => (CALLIB && CALLIB.taskLabel ? CALLIB.taskLabel(e, lang) : taskName(e.task));
  const evTaskHref = e => (CALLIB && CALLIB.taskHref ? CALLIB.taskHref(e) : taskHref(e.task));
  const evTask = e => (!e.task ? "" : e.src === "shift" && !L(e.t) ? (L(e.taskT) ? e.task : "") : evLabel(e));
  // Due dates read the same everywhere: "2/12 截止", then "逾期 3 天" or "今天截止" when that is the case.
  const dueText = (due, done) => { const n = diff(TODAY, due); return !done && n === 0 ? tx("今天截止", "Due today") : tx(`${md(due)} 截止`, `Due ${md(due)}`) + (!done && n < 0 ? tx(` · 逾期 ${-n} 天`, ` · ${-n} ${n === -1 ? "day" : "days"} overdue`) : ""); };
  const leftText = due => { const n = diff(TODAY, due); return n < 0 ? tx(`逾期 ${-n} 天`, `${-n} ${n === -1 ? "day" : "days"} overdue`) : n === 0 ? tx("今天截止", "Due today") : tx(`還有 ${n} 天`, `${n} ${n === 1 ? "day" : "days"} left`); };
  // Links inside the hub keep ?lang and ?now when the page was opened with them.
  const keep = href => { const k = []; if (QS.has("lang")) k.push(["lang", lang]); if (isDate((QS.get("now") || "").slice(0, 10))) k.push(["now", TODAY]); if (!k.length) return href;
    const m = /^([^?#]*)(\?[^#]*)?(#.*)?$/.exec(href), q = new URLSearchParams(m[2] || ""); k.forEach(([a, b]) => q.set(a, b)); return `${m[1]}?${q}${m[3] || ""}`; };
  const carry = root => { if (root) $$("a[href]", root).forEach(a => { const h = a.getAttribute("href"); if (/^[\w-]+\.html/.test(h)) a.setAttribute("href", keep(h)); }); };
  const evMeta = e => [evK(e), evTime(e) || (e.e > e.d ? `${md(e.d)} – ${md(e.e)}` : ""), L(e.where), evTask(e), e.group.includes("all") ? "" : evGroup(e), e.optional ? tx("選做", "optional") : "", e.tentative ? tx("暫定", "provisional") : ""].filter(Boolean).join(" · ");
  const dated = e => e.kind !== "break";
  // The remembered Calendar filters: one task, one type of work, and the kinds switched off. They narrow the
  // Calendar page only; Today and This week always show the whole team's dates.
  const CF = Object.assign({ g: "all", t: "", off: [] }, store.json("gems27.cal", {}));
  if (!Array.isArray(CF.off)) CF.off = [];
  // calendar.html?task=K004&kind=lab,training opens the Calendar with those filters, so other pages can link in.
  const CQ = PAGE === "calendar" && (QS.has("task") || QS.has("kind"));
  if (CQ) { if (QS.has("task")) CF.t = QS.get("task") || ""; if (QS.has("kind")) { const on = QS.get("kind").split(",").filter(Boolean); CF.off = on.length ? (CALLIB ? CALLIB.KINDS : []).map(k => k.id).filter(k => k !== "break" && !on.includes(k)) : []; } }

  // ---------- shell ----------
  // The pages in the nav. The others stay reachable from Today and the footer (MORE).
  // Six since 1 Jan 2027 (週報 moved to the footer: Today shows this week and links to the rest), because the nav is read on a phone and because a page that leads somewhere blank teaches a student
  // that the site is not where things happen. The rest stay in the footer and are linked from Today and search.
  // The nav is a phase decision, not a permanent one. As the season moves, move a page up here and another down:
  //   when tasks are published (N04r, 30 Jan): add 任務 tasks.html, and drop 題目提案 once the topic is fixed
  //   when the lab opens: add 實驗 runs.html      · in the last weeks: add 交付物 deliverables.html
  const NAV = [
    ["home", "index.html", "今天", "Today"], ["proposal", "proposal.html", "題目提案", "Proposal"], ["research", "research.html", "研究", "Research"],
    ["calendar", "calendar.html", "行事曆", "Calendar"],
    ["credits", "attributions.html", "貢獻", "Growth"], ["links", "links.html", "連結", "Links"]
  ].map(([k, href, zh, en]) => ({ k, href, zh, en }));
  const MORE = [
    ["weekly", "weekly.html", "週報", "Weekly"], ["start", "start.html", "從這裡開始", "Start here"], ["me", "me.html", "我的", "Mine"], ["roadmap", "roadmap.html", "Roadmap", "Roadmap"],
    ["homework", "homework.html", "作業", "Homework"],
    ["team", "team.html", "團隊", "Team"], ["guide", "guide.html", "參考", "Reference"], ["write", "write.html", "更新", "Update"]
  ].map(([k, href, zh, en]) => ({ k, href, zh, en }));
  // Pages that exist but hold nothing yet. They are not in the nav, the footer or the search: Today links to each one
  // the day its data arrives (the tiles and cards there draw only when there is something to say). Move a line up
  // into MORE, or into NAV, when its page has content: tasks on 30 Jan, project once the topic is fixed, and so on.
  const LATER = [
    ["tasks", "tasks.html", "任務", "Tasks"], ["project", "project.html", "題目", "Project"], ["training", "training.html", "訓練", "Training"],
    ["lab", "lab.html", "Lab", "Lab"], ["runs", "runs.html", "實驗", "Experiments"], ["deliverables", "deliverables.html", "交付物", "Deliverables"]
  ].map(([k, href, zh, en]) => ({ k, href, zh, en }));
  // The three direction pages are reached from Research, not from the nav or the footer, but they still need a title.
  const DIRPAGES = [["denovo", "De novo 蛋白質設計", "De novo protein design"], ["opto", "光遺傳學", "Optogenetics"], ["ideas", "問題與自己的想法", "Problems and your own ideas"]]
    .map(([id, zh, en]) => ({ k: "direction", id, href: `d-${id}.html`, zh, en }));
  const SITE = () => tx("GEMS 2027 專案中心", "GEMS 2027 Project Hub");
  function shell() {
    $("#nav").innerHTML = `<a class="skip" href="#main">${tx("跳到內容", "Skip to content")}</a><div class="nav__in">
      <a class="brand" href="index.html">${MARK}<b>${SITE()}</b></a>
      <nav class="nav__links" aria-label="${tx("頁面", "Pages")}">${NAV.map(p => `<a href="${p.href}"${p.k === PAGE ? ' aria-current="page"' : ""}>${esc(L(p))}</a>`).join("")}</nav>
      <div class="nav__act">
        <button class="find" data-find aria-label="${tx("搜尋", "Search")}">${ic("search")}<span>${tx("搜尋", "Search")}</span><kbd>/</kbd></button>
        <div class="lang" role="group" aria-label="Language"><button data-lang="zh" aria-pressed="${lang === "zh"}">中</button><button data-lang="en" aria-pressed="${lang === "en"}">EN</button></div>
      </div></div>`;
    $("#foot").innerHTML = `<div class="foot__in">
      <div><h4>${SITE()}</h4>
        <p>${tx("GEMS Taiwan 2027 iGEM 隊的入口。", "The front door for the GEMS Taiwan 2027 iGEM team.")}</p>
        <p>${tx("公開網站：不放學校、年級、聯絡方式和照片。", "A public site: no schools, grades, contact details or photos.")}</p></div>
      <div><h4>${tx("頁面", "Pages")}</h4><nav>${NAV.concat(MORE).map(p => `<a href="${p.href}">${esc(L(p))}</a>`).join("")}</nav></div>
    </div>`;
    document.documentElement.lang = lang === "zh" ? "zh-Hant" : "en";
    const p = PAGE === "direction" ? DIRPAGES.find(x => x.id === document.body.dataset.dir) : NAV.concat(MORE, LATER).find(x => x.k === PAGE);
    document.title = !p || PAGE === "home" ? SITE() : `${L(p)} · ${SITE()}`;
  }
  // A file that could not be read is named to everyone. Skipped rows are an editor's business: ?staff shows them.
  const problems = () => { const lost = PROBLEMS.filter(p => !p.n), bad = STAFF ? PROBLEMS.filter(p => p.n) : [], name = p => `<code>${esc(p.path || "data/" + p.file)}</code>`;
    return lost.length || bad.length ? `<div class="wrap"><p class="warn">${[lost.length ? tx("讀不到：", "Could not be read: ") + lost.map(name).join(tx("、", ", ")) : "", bad.length ? bad.map(p => `${name(p)} ${tx(`略過 ${p.n} 筆格式不對的`, `${p.n} malformed ${p.n === 1 ? "entry" : "entries"} skipped`)}`).join(tx("；", "; ")) : ""].filter(Boolean).join(tx("。", ". "))}${tx("。", ".")}</p></div>` : ""; };

  // ---------- year ribbon ----------
  // Every phase is numbered. A capsule shows its name when the name fits and its number when it does not (fitBands, after
  // the page is drawn and on resize), and the key under the ribbon gives every number its name: a phone has no hover.
  const fitBands = () => $$(".rb__band").forEach(b => { b.classList.remove("is-tight"); const t = b.lastElementChild; b.classList.toggle("is-tight", !!t && t.offsetWidth > b.clientWidth - 16); });
  // The page links scroll sideways on a narrow screen; the edge that still has links beyond it fades out.
  const navEdges = () => { const n = $(".nav__links"); if (!n) return; const max = n.scrollWidth - n.clientWidth; n.classList.toggle("is-l", n.scrollLeft > 4); n.classList.toggle("is-r", n.scrollLeft < max - 4); };
  function ribbon() {
    const dates = [...NODES.map(n => n.date), ...PHASES.flatMap(b => [b.s, b.e])].sort();
    if (!dates.length) return "";
    const m0 = utc(dates[0].slice(0, 7) + "-01"), m1 = utc(dates[dates.length - 1].slice(0, 7) + "-01");
    m1.setUTCMonth(m1.getUTCMonth() + 1);
    const R0 = iso(m0), span = diff(R0, iso(m1)), rx = d => (diff(R0, d) / span) * 100, nextN = (nextNode() || {}).n;
    const months = []; for (let x = new Date(m0); x < m1; x.setUTCMonth(x.getUTCMonth() + 1)) months.push(iso(x));
    const dot = n => `<a class="rb__dot${n.date < TODAY ? " is-past" : ""}${n.n === nextN ? " is-next" : ""}" href="roadmap.html#${esc(n.n)}" style="left:${rx(n.date)}%;--c:${lane(n).c}" title="${esc(`${nodeWhen(n)} · ${L(n.t)}`)}" aria-label="${esc(`${nodeWhen(n)} ${L(n.t)}`)}"></a>`;
    return `<div class="rb"><div class="rb__in" style="min-width:${months.length * 60}px">
      <div class="rb__months">${months.map(m => `<span style="left:${rx(m)}%">${esc(monthShort(m))}</span>`).join("")}</div>
      <div class="rb__bands">${PHASES.map((b, i) => { const w = rx(b.e) - rx(b.s); return `<span class="rb__band${TODAY >= b.s && TODAY <= b.e ? " is-now" : ""}" style="left:${rx(b.s)}%;width:calc(${w}% - 3px)" title="${esc(L(b.n))}"><b>${i + 1}</b><span>${esc(L(b.n))}</span></span>`; }).join("")}</div>
      <div class="rb__row rb__row--a">${NODES.filter(n => n.lane === "deadline").map(dot).join("")}</div>
      <div class="rb__row rb__row--b">${NODES.filter(n => n.lane !== "deadline").map(dot).join("")}</div>
      ${TODAY >= R0 && TODAY < iso(m1) ? `<div class="rb__today" style="left:${rx(TODAY)}%"><span>${tx("今天", "Today")}</span></div>` : ""}
    </div></div>
    <ol class="rb__key" aria-label="${tx("階段", "Phases")}">${PHASES.map((b, i) => `<li${TODAY >= b.s && TODAY <= b.e ? ' class="is-now"' : ""}><b>${i + 1}</b>${esc(L(b.n))}</li>`).join("")}</ol>
    <p class="legend">${[...new Set(NODES.map(n => n.lane))].map(k => lane({ lane: k })).map(l => `<span><i style="--c:${l.c}"></i>${esc(L(l))}</span>`).join("")}<span>${tx("? 是推估日期", "? marks an estimate")}</span></p>`;
  }

  // ---------- shared lists ----------
  const linkRow = (l, full) => {
    // gone: the thing this link pointed at was replaced by another way of working. The entry stays, because
    // homework, past weekly posts and shared links still name it, and its description says where to go instead.
    const d = full ? linkD(l) : "", a = l.gone ? tx("已改用別的做法", "Replaced") : !l.url ? tx("尚未開放", "Not open yet") : l.access === "team" ? "lock" : "";
    const lock = a === "lock" ? `<i class="lk__lock" title="${tx("用已加入團隊 Drive 的 Google 帳號開", "Opens with the Google account added to the team Drive")}">${ic("lock")}<span class="sr">${tx("團隊帳號", "Team account")}</span></i>` : "";
    const main = `<b>${esc(L(l.t))}${l.url ? " ↗" : ""}${lock}</b>${d ? `<small>${esc(d)}</small>` : ""}${a && a !== "lock" ? `<em>${esc(a)}</em>` : ""}`;
    return `<li class="lk${l.url ? "" : " is-soon"}"${full ? ` id="${esc(l.id)}"` : ""}>${ic(l.kind)}${l.url ? `<a class="lk__main" href="${esc(l.url)}"${EXT}>${main}</a>` : `<span class="lk__main">${main}</span>`}
      ${full ? `<button data-pin="${esc(l.id)}" aria-pressed="${isPinned(l)}" title="${tx("放到今天頁", "Show on Today")}" aria-label="${tx("放到今天頁", "Show on Today")}">${ic("star")}</button>` : ""}</li>`;
  };

  // ================= pages: each is a list of sections, and a section that throws does not take the page down =================
  const S = { lg: "all", q: "" };
  const seg = (key, opts) => `<div class="seg">${opts.map(([v, label, c]) => `<button data-set="${key}:${esc(v)}" aria-pressed="${S[key] === v}"${c ? ` style="--c:${c}"` : ""}>${c ? "<i></i>" : ""}${esc(label)}</button>`).join("")}</div>`;
  const P = {};

  // ----- Today: what matters now -----
  // The page follows the season. stage() reads where the team stands from the data (has the season opened, is the
  // topic fixed, are training days still ahead, is the Wiki freeze near, is anything left), and each stage names the
  // tiles that lead and the cards under them. A tile or card with nothing to say returns "" and is not drawn.
  // Everything comes from files loaded before this one, so the page is drawn once and nothing moves afterwards.
  const ext = k => { try { return window[k] || null; } catch (e) { return null; } };
  const safeCall = f => { try { return f(); } catch (e) { return null; } };
  // The pages each expose a small checked API (assets/tasks.js, weekly.js, project.js, training.js, lab.js, …).
  const sum = k => { const h = ext(k); return h && typeof h.summary === "function" ? safeCall(() => h.summary(TODAY)) : null; };
  const rows = (k, fn) => { const h = ext(k); const v = h && typeof h[fn] === "function" ? safeCall(() => h[fn]()) : null; return Array.isArray(v) ? v : []; };

  // The season as one bar: each phase is a segment, filled up to today.
  const track = (mon, showWeek) => {
    if (!PHASES.length || TODAY < KICK || TODAY > LAST) return "";
    const span = diff(KICK, LAST) || 1, x = d => Math.max(0, Math.min(100, (diff(KICK, d) / span) * 100));
    const total = Math.max(1, Math.ceil((diff(W1, LAST) + 1) / 7)), where = phaseOn(TODAY) || stageName() || L((shadeOn(TODAY) || {}).n);
    return `<div class="pt" aria-hidden="true">${PHASES.map(b => { const fill = TODAY > b.e ? 100 : TODAY < b.s ? 0 : ((diff(b.s, TODAY) + 1) / (diff(b.s, b.e) + 1)) * 100;
      return `<i style="left:${x(b.s)}%;width:calc(${x(addDays(b.e, 1)) - x(b.s)}% - 3px)" title="${esc(L(b.n))}"><u style="width:${fill}%"></u></i>`; }).join("")}</div>
      <p class="pt__k"><b>${esc(where)}</b><span class="tn">${showWeek ? esc(weekLabel(mon)) + tx(" ／ ", " of ") : ""}${tx(`共 ${total} 週`, showWeek ? total : `${total} weeks`)}</span></p>`;
  };

  // pre: before the first phase. over: the last phase has ended and no milestone is left.
  // topic: the project is not fixed yet. fixed: it is, and training has not begun (or the first phase is still running).
  // training: between the first and the last training day. late: crunch has begun or the Wiki freeze is within ten weeks.
  // work: everything in between.
  const stage = () => {
    if (!HAS) return "work";
    if (TODAY < KICK) return "pre";
    if (TODAY > (PHASES.length ? PHASES[PHASES.length - 1].e : KICK) && !NODES.some(n => n.date > TODAY)) return "over";
    const pj = sum("HubProject"), tr = sum("HubTraining"), dv = sum("HubDeliverables");
    const first = PHASES.filter(b => b.s <= TODAY).length <= 1, crunch = PHASES.some(b => b.kind === "crunch" && b.s <= TODAY);
    if (pj && pj.status !== "set" && !crunch && (first || pj.days == null || pj.days >= -14)) return "topic";
    if (tr && tr.total && tr.start && TODAY >= tr.start && TODAY <= tr.end) return "training";
    if ((tr && tr.total && tr.start && TODAY < tr.start) || first) return "fixed";
    if (crunch || (dv && dv.freeze && dv.freeze.days <= 70)) return "late";
    return "work";
  };

  // Between two phases of data/season.js the bar still says where the team is, from the stage worked out above.
  const STAGE_N = { topic: ["選題", "Choosing the topic"], fixed: ["題目已定", "Topic fixed"], training: ["訓練", "Training"] };
  const stageName = () => { const n = STAGE_N[stage()]; return n ? tx(...n) : ""; };

  // The next six weeks from the merged list: a repeating event shows its next date only, and ticked homework and
  // lab shifts are left out. noHw: the homework tile is on the page, so homework is not listed twice.
  const agenda = noHw => {
    const seen = {}, out = [];
    evIn(TODAY, addDays(TODAY, 42)).forEach(e => {
      if (!dated(e) || e.src === "shift" || (e.src === "hw" && (noHw || hwDone[e.key])) || (e.series && seen[e.series])) return;
      if (e.series) seen[e.series] = 1;
      out.push({ d: e.d < TODAY ? TODAY : e.d, c: evC(e), t: evT(e), k: evMeta(e), href: evHref(e) });
    });
    return out.sort((a, b) => a.d.localeCompare(b.d)).slice(0, 6);
  };
  const agRow = e => `<li><time datetime="${e.d}"${diff(TODAY, e.d) <= 3 ? ' class="is-soon"' : ""}><b class="tn">${esc(md(e.d))}</b>${esc(wd(e.d))}</time>
    <div>${e.href ? `<a href="${esc(e.href)}">${esc(e.t)}</a>` : `<span>${esc(e.t)}</span>`}<small>${e.c ? `<i style="--c:${e.c}"></i>` : ""}${esc(e.k)}</small></div><em>${esc(rel(e.d))}</em></li>`;
  const spark = v => { const m = Math.max(1, ...v); return `<div class="sp" aria-hidden="true">${v.map((n, i) => `<i${i === v.length - 1 ? ' class="is-now"' : ""} style="height:${Math.max(6, (n / m) * 100)}%"></i>`).join("")}</div>`; };
  const stack = parts => `<div class="sb" aria-hidden="true">${parts.filter(p => p[0] > 0).map(([n, c]) => `<i style="flex:${n};background:${c}"></i>`).join("") || "<i></i>"}</div>`;
  const stat = (href, label, big, unit, viz, sub) => `<a class="st" href="${href}"><span class="st__k">${esc(label)}<svg class="i" viewBox="0 0 24 24" aria-hidden="true">${IC.right}</svg></span>
      <p class="st__n"><b class="tn">${esc(big)}</b>${unit ? `<span>${esc(unit)}</span>` : ""}</p>${viz}<small>${esc(sub)}</small></a>`;
  const nextHTML = post => `<ul class="list goals">${post.next.map(g => `<li class="${g.done ? "is-done" : ""}">${g.done ? ic("check") : "<i></i>"}<div><p>${esc(L(g.t))}</p><small>${[g.done ? tx("完成", "Done") : "", g.owner ? whoHTML(g.owner) : "", g.due ? esc(dueText(g.due, g.done)) : "",
    g.task ? `<a href="${esc(taskHref(g.task))}">${esc(taskName(g.task))}</a>` : "", g.link ? linkTo(g.link) : ""].filter(Boolean).join(" · ")}</small></div></li>`).join("")}</ul>`;
  const byWeek = (list, weeks) => weeks.slice(-8).map(w => list.filter(r => r.wk === w).length);
  const ST4 = [["done", "var(--green)"], ["doing", "var(--blue)"], ["stuck", "var(--red)"], ["todo", "var(--tile2)"]];
  const plural = (n, one, many) => (n === 1 ? one : many);
  const pct = r => Math.round(r * 100);

  // ---- the dark tile: one number to watch ----
  const darkTile = (title, days, h3, sub, extra, foot) => tile(title, "", `<p class="next__n">${days === 0 ? `<b>${tx("今天", "Today")}</b>` : `<b class="tn">${days}</b><span>${tx("天後", plural(days, "day", "days"))}</span>`}</p>
    <h3>${esc(h3)}</h3><p class="next__d">${esc(sub)}</p>${extra || ""}${foot || ""}`, "tile--dark next o2");
  // Until the hand-in day, the dark tile says the proposal is due and where to read what it asks (proposal.html).
  const propLine = () => { const pp = sum("HubProposal"); if (!pp || pp.days == null || pp.days < 0) return "";
    return `<p class="next__pass"><span>${pp.days === 0 ? tx("今天截止", "Due today") : tx(`${md(pp.due)} 前要交`, `To hand in by ${md(pp.due)}`)}</span><a href="proposal.html">${tx("題目提案：要交什麼、怎麼填", "Topic proposal: what to hand in and how")} →</a></p>`; };
  const nodeTile = () => { const next = nextNode(); if (!next) return "";
    return darkTile(tx("下一個里程碑", "Next milestone"), diff(TODAY, next.date), L(next.t), `${nodeWhen(next)} · ${L(lane(next))}`,
      (L(next.pass) ? `<p class="next__pass"><span>${tx("通過條件", "To pass")}</span>${esc(L(next.pass))}</p>` : "") + (stage() === "topic" && safeCall(decideTile) ? "" : propLine()), more("roadmap.html#milestones", tx("全部里程碑", "All milestones"))); };
  const decideTile = () => { const pj = sum("HubProject"); if (!pj || pj.status === "set" || pj.days == null || pj.days < 0) return "";
    return darkTile(tx("題目", "Project"), pj.days, tx("定題", "The topic is fixed"), mdw(pj.decide),
      (pj.counts.candidates ? `<p class="next__pass"><span>${tx("候選題目", "Candidates")}</span>${tx(`還有 ${pj.counts.candidates} 個`, `${pj.counts.candidates} still in`)}</p>` : "") + propLine(), more("project.html", tx("題目", "Project"))); };
  const trainTile = () => { const tr = sum("HubTraining"); if (!tr || !tr.total) return "";
    const pick = [tr.next && Object.assign({ k: "day" }, tr.next), tr.nextAssess && Object.assign({ k: "assess" }, tr.nextAssess)].filter(Boolean).sort((a, b) => a.date.localeCompare(b.date))[0]; if (!pick) return "";
    const m = rows("HubTraining", "modules").find(x => x.id === pick.id) || {}, prep = (m.prep || []).filter(p => p && L(p.t)).slice(0, 4), lb = sum("HubLab");
    return darkTile(pick.k === "day" ? tx("下一堂訓練", "Next training") : tx("下一次評量", "Next assessment"), diff(TODAY, pick.date), L(pick.t), mdw(pick.date),
      (prep.length ? `<ul class="list">${prep.map(p => `<li>${p.url ? `<a href="${esc(p.url)}"${/^https?:/.test(p.url) ? EXT : ""}>${esc(L(p.t))}${/^https?:/.test(p.url) ? " ↗" : ""}</a>` : `<span>${esc(L(p.t))}</span>`}</li>`).join("")}</ul>` : "")
      + (pick.k === "assess" && L(m.pass) ? `<p class="next__pass"><span>${tx("怎麼評量", "How it is assessed")}</span>${esc(L(m.pass))}</p>` : ""),
      `<p class="next__more">${more(`training.html#${pick.id}`, tx("訓練", "Training"))}${lb && lb.rules ? more("lab.html", tx(`Lab 守則 ${lb.rules} 條`, `${lb.rules} lab ${plural(lb.rules, "rule", "rules")}`)) : ""}</p>`); };
  const freezeTile = () => { const dv = sum("HubDeliverables"), fz = dv && dv.freeze; if (!fz || fz.days < 0) return "";
    const left = dv.total - (dv.done || 0);
    return darkTile("Wiki freeze", fz.days, L(fz.t), L(fz.when) || mdw(fz.date),
      dv.total ? `<p class="next__pass"><span>${tx("交付物", "Deliverables")}</span>${left ? tx(`還有 ${left} 項沒完成，共 ${dv.total} 項`, `${left} of ${dv.total} still open`) : tx(`${dv.total} 項都完成了`, `All ${dv.total} done`)}${dv.late ? tx(` · 逾期 ${dv.late}`, ` · ${dv.late} overdue`) : ""}</p>` : "",
      more("deliverables.html", tx("交付物", "Deliverables"))); };

  // ---- the tiles that lead ----
  // The same three rules as the Research page (core.js): a question has an id and a text and is open unless answered or
  // closed; a source has a reader and a week.
  const rsOpen = () => (RS && Array.isArray(RS.rqs) ? RS.rqs : []).filter(q => q && q.id && L(q.q) && q.st !== "answered" && q.st !== "closed");
  const rsCards = () => (RS && Array.isArray(RS.cards) ? RS.cards : []).filter(c => c && c.p && isDate(c.wk));
  // The findings wall, as it stands this week. While nobody has posted, the tile says what the three directions
  // are and invites the first card; once there are findings it shows the newest, under the name of whoever found it.
  const researchTile = () => {
    const F = ext("HubFindings"), sm = F ? safeCall(() => F.summary(TODAY)) : null;
    if (!sm) return researchTileOld();
    const list = (safeCall(() => F.list()) || []).filter(x => !x.example);
    const body = list.length
      ? `<ul class="list">${list.slice(0, 3).map(f => `<li><p><a href="research.html#${esc(f.id)}"><b>${esc(L(f.head))}</b></a></p><small>${[f.by, md(f.wk)].filter(Boolean).map(esc).join(" · ")}</small></li>`).join("")}</ul>`
        + `<p class="note">${tx(`本週 ${sm.week} 個 · 累計 ${sm.total} 個，${sm.people} 個人`, `${sm.week} this week · ${sm.total} in all, by ${sm.people} ${plural(sm.people, "person", "people")}`)}</p>`
      : "";
    // Nobody has posted yet: the three directions are three pictures to walk into, across the whole row.
    if (!list.length) return `<section class="hm__dirs" aria-label="${tx("三個方向", "Three directions")}"><div class="h2row"><h2 class="h2">${tx("三個方向", "Three directions")}</h2>${more("research.html", tx("研究", "Research"))}</div>
      <ul>${sm.byDeck.map(k => `<li><a href="d-${esc(k.id)}.html" style="--c:${esc(k.c)}"><span class="hm__art">${hcover(k.id, k.c)}</span><b><i></i>${esc(L(k.t))}</b></a></li>`).join("")}</ul></section>`;
    return tile(list.length ? tx("研究發現", "Findings") : tx("三個方向", "Three directions"), more("research.html", sm.total ? tx(`${sm.total} 個`, `${sm.total}`) : tx("研究", "Research")), body, "o3");
  };
  const researchTileOld = () => { if (!RS || !Array.isArray(RS.cards)) return "";
    const qs = rsOpen(), cards = rsCards(); if (!qs.length && !cards.length) return "";
    const wk = cards.map(c => c.wk).sort().pop(), n = cards.filter(c => c.wk === wk).length;
    return tile("Research", more("research.html", cards.length ? tx(`${cards.length} 份來源`, `${cards.length} ${plural(cards.length, "source", "sources")}`) : "Research"),
      (qs.length ? `<ul class="list">${qs.slice(0, 3).map(q => { const c = cards.filter(x => x.rq === q.id).length; return `<li><p><b>${esc(L(q.q))}</b></p><small>${esc(q.id)}${c ? ` · ${tx(`${c} 份來源`, `${c} ${plural(c, "source", "sources")}`)}` : tx(" · 還沒有來源", " · no source yet")}</small></li>`; }).join("")}</ul>` : "")
      + (n ? `<p class="note">${tx(`${md(wk)} 那一週新增 ${n} 份`, `${n} added in the week of ${md(wk)}`)}${qs.length > 3 ? tx(` · 共 ${qs.length} 題進行中`, ` · ${qs.length} questions open`) : ""}</p>` : ""), "o3"); };
  const hwLiveList = () => HW.filter(h => hwLive(h) && !hwDone[h.id]).sort((a, b) => a.due.localeCompare(b.due));
  const hwTile = () => { const live = hwLiveList(); if (!live.length) return "";
    return tile(tx("作業", "Homework"), more("homework.html", tx(`${live.length} 份還沒截止`, `${live.length} not yet due`)),
      `<ul class="list ag">${live.slice(0, 3).map(h => agRow({ d: h.due, t: L(h.t), k: [h.optional ? tx("選做", "optional") : "", dueText(h.due)].filter(Boolean).join(" · "), href: `homework.html#${h.id}` })).join("")}</ul>`, "o3"); };
  const projectTile = () => { const pj = sum("HubProject"); if (!pj || pj.status !== "set" || !L(pj.name)) return "";
    return tile(tx("題目", "Project"), more("project.html", pj.counts.open ? tx(`${pj.counts.open} 個未解`, `${pj.counts.open} open ${plural(pj.counts.open, "question", "questions")}`) : tx("題目", "Project")),
      `<h3 class="lead__h">${esc(L(pj.name))}</h3>${L(pj.line) ? `<p class="lead__p">${esc(L(pj.line))}</p>` : ""}`, "o3"); };
  const tasksTile = () => { const tk = sum("HubTasks"); if (!tk || !tk.total) return "";
    const open = rows("HubTasks", "list").filter(t => t.st !== "done" && t.open > 0).sort((a, b) => (a.due || "9").localeCompare(b.due || "9") || a.id.localeCompare(b.id));
    const line = [tx(`${tk.total} 項任務`, `${tk.total} ${plural(tk.total, "task", "tasks")}`), tk.by.stuck ? `${tx("卡住", "Stuck")} ${tk.by.stuck}` : "", tk.late ? `${tx("逾期", "Overdue")} ${tk.late}` : ""].filter(Boolean).join(" · ");
    return tile(open.length ? tx("需要人的任務", "Tasks that need people") : tx("任務", "Tasks"), more("tasks.html", tk.open ? tx(`${tk.open} 個空位`, `${tk.open} open ${plural(tk.open, "seat", "seats")}`) : tx("任務", "Tasks")),
      `${stack(ST4.map(([k, c]) => [tk.by[k], c]))}<p class="lead__k">${esc(line)}</p>`
      + (open.length ? `<ul class="list">${open.slice(0, 3).map(t => `<li><p><a href="tasks.html#${esc(t.id)}"><b>${esc(L(t.t))}</b></a></p><small>${[tx(`${t.open} 個空位`, `${t.open} open ${plural(t.open, "seat", "seats")}`), t.due ? dueText(t.due) : ""].filter(Boolean).map(esc).join(" · ")}</small></li>`).join("")}</ul>` : ""), "o3"); };
  const startTile = () => { const H = ext("HubStart"), p = H && safeCall(() => H.progress()); if (!p || !p.total || p.done >= p.total || !p.next) return "";
    return tile(tx("從這裡開始", "Start here"), more("start.html", `${p.done} / ${p.total}`), `<ul class="list goals"><li><i></i><div><p>${esc(L(p.next.t))}</p>${L(p.next.d) ? `<small>${esc(L(p.next.d))}</small>` : ""}</div></li></ul>`, "o3"); };
  const passTile = () => { const ms = rows("HubTraining", "modules").filter(m => m && m.of > 0); if (!ms.length) return "";
    return tile(tx("通過人數", "Passed so far"), more("training.html", tx("訓練", "Training")),
      `<ul class="pb">${ms.slice(0, 8).map(m => `<li><a href="training.html#${esc(m.id)}">${esc(L(m.t))}</a><span class="tn">${m.n} / ${m.of}</span><i aria-hidden="true"><u style="width:${Math.min(100, (m.n / m.of) * 100)}%"></u></i></li>`).join("")}</ul>`, "o3"); };
  const RSTAGE = [["design", "設計", "Design"], ["ordered", "已下單", "Ordered"], ["arrived", "已到貨", "Arrived"], ["built", "已組裝", "Built"], ["verified", "已確認", "Verified"], ["tested", "已測試", "Tested"]];
  const runsTile = () => { const rn = sum("HubRuns"); if (!rn || rn.empty) return "";
    const a = weekOf(TODAY), b = addDays(a, 6), wk = rows("HubRuns", "runs").filter(r => r.d >= a && r.d <= b).length;
    return tile(tx("實驗", "Experiments"), more("runs.html", tx(`這週 ${wk} 次`, `${wk} this week`)),
      (rn.constructs ? `<ol class="stg">${RSTAGE.map(([k, zh, en]) => `<li${rn.byStage[k] ? "" : ' class="is-0"'}><b class="tn">${rn.byStage[k] || 0}</b><span>${esc(tx(zh, en))}</span></li>`).join("")}</ol>` : "")
      + (rn.runs ? `<p class="lead__k">${[tx(`累計 ${rn.runs} 次實驗`, `${rn.runs} ${plural(rn.runs, "run", "runs")} so far`), rn.rate != null ? tx(`${pct(rn.rate)}% 成功`, `${pct(rn.rate)}% worked`) : "", rn.last ? tx(`最近一次 ${md(rn.last)}`, `last on ${md(rn.last)}`) : ""].filter(Boolean).map(esc).join(" · ")}</p>` : ""), "o3"); };
  const delivTile = () => { const dv = sum("HubDeliverables"); if (!dv || dv.empty || !dv.total) return "";
    const goal = new Set(dv.groups.filter(g => g.goal).map(g => g.id));
    const todo = rows("HubDeliverables", "items").filter(x => goal.has(x.group) && x.st !== "done" && x.due).sort((a, b) => a.due.localeCompare(b.due) || a.id.localeCompare(b.id));
    return tile(tx("交付物", "Deliverables"), more("deliverables.html", `${dv.done || 0} / ${dv.total} ${tx("完成", "done")}`),
      stack(ST4.map(([k, c]) => [dv[k], c])) + (todo.length ? `<ul class="list">${todo.slice(0, 3).map(x => `<li><p><a href="deliverables.html#${esc(x.id)}"><b>${esc(L(x.t))}</b></a></p><small>${esc(dueText(x.due))}</small></li>`).join("")}</ul>` : ""), "o3"); };

  // ---- the cards: one number each ----
  const CARD = {
    project() { const pj = sum("HubProject"); if (!pj) return "";
      if (pj.status === "set" && L(pj.name) && pj.counts.unknowns) return stat("project.html", tx("題目", "Project"), pj.counts.open, tx("個未解", plural(pj.counts.open, "open question", "open questions")), stack([[pj.counts.unknowns - pj.counts.open, "var(--green)"], [pj.counts.open, "var(--tile2)"]]), L(pj.name));
      if (pj.status !== "set" && pj.counts.candidates) return stat("project.html", tx("題目", "Project"), pj.counts.candidates, tx("個候選題目", plural(pj.counts.candidates, "candidate", "candidates")), stack([]), pj.decide ? tx(`${md(pj.decide)} 定題`, `Fixed on ${md(pj.decide)}`) : tx("選題中", "Choosing a topic"));
      return ""; },
    tasks() { const tk = sum("HubTasks"); if (!tk || !tk.total) return "";
      return stat("tasks.html", tx("任務", "Tasks"), tk.open, tx("個空位", plural(tk.open, "open seat", "open seats")), stack(ST4.map(([k, c]) => [tk.by[k], c])),
        [tx(`${tk.total} 項任務`, `${tk.total} ${plural(tk.total, "task", "tasks")}`), tk.by.stuck ? `${tx("卡住", "Stuck")} ${tk.by.stuck}` : "", tk.late ? `${tx("逾期", "Overdue")} ${tk.late}` : ""].filter(Boolean).join(" · ")); },
    roadmap() { if (!RM || !Array.isArray(RM.tasks) || !RM.tasks.length) return "";
      const rt = RM.tasks.filter(t => t && t.st), now = RM.mock && isDate(RM.asof) ? RM.asof : TODAY, n = st => rt.filter(t => t.st === st).length, late = rt.filter(t => t.st !== "done" && isDate(t.e) && t.e < now).length;
      if (!(n("done") + n("doing") + n("stuck") + late)) return "";   // nothing has started: no news
      return stat("roadmap.html", "Roadmap", n("done"), `/ ${rt.length}`, stack(ST4.map(([k, c]) => [n(k), c])),
        [`${tx("進行中", "In progress")} ${n("doing")}`, n("stuck") ? `${tx("卡住", "Stuck")} ${n("stuck")}` : "", late ? `${tx("逾期", "Overdue")} ${late}` : ""].filter(Boolean).join(" · ")); },
    research() { const F = ext("HubFindings"), sm = F ? safeCall(() => F.summary(TODAY)) : null;
      if (sm) { if (!sm.total) return "";
        const list = (safeCall(() => F.list()) || []).filter(x => !x.example), v = byWeek(list, sm.weeks);
        return stat("research.html", tx("研究發現", "Findings"), sm.total, tx("個", plural(sm.total, "finding", "findings")), spark(v),
          `${tx("本週", "This week")} +${sm.week} · ${sm.people} ${tx("個人貢獻", plural(sm.people, "contributor", "contributors"))}`); }
      const cards = rsCards(); if (!cards.length) return "";
      const weeks = [...new Set(cards.map(c => c.wk))].sort(), v = byWeek(cards, weeks), open = rsOpen().length;
      return stat("research.html", "Research", cards.length, tx("份來源", plural(cards.length, "source", "sources")), spark(v), `${tx("最近一週", "Latest week")} +${v[v.length - 1]} · ${open} ${tx("題進行中", plural(open, "open question", "open questions"))}`); },
    growth() { const es = BD && Array.isArray(BD.entries) ? BD.entries.filter(e => e && isDate(e.wk)) : []; if (!es.length) return "";
      const weeks = [...new Set(es.map(e => e.wk))].sort(), v = byWeek(es, weeks), at = (Array.isArray(BD.att) ? BD.att : []).filter(a => a && a.wk);
      const aw = [...new Set(at.map(a => a.wk))].sort().pop(), att = at.filter(a => a.wk === aw), rate = att.length ? Math.round((att.filter(a => a.s === "P" || a.s === "L").length / att.length) * 100) : null;
      return stat("attributions.html", tx("貢獻與出席", "Growth"), rate == null ? v[v.length - 1] : rate, rate == null ? tx("筆", "entries") : tx("% 出席", "% present"), spark(v), `${tx("最近一週", "Latest week")} ${v[v.length - 1]} ${tx("筆紀錄", "entries")}`); },
    training() { const tr = sum("HubTraining"); if (!tr || !tr.total || !tr.people) return "";
      const all = tr.total * tr.people;
      return stat("training.html", tx("訓練", "Training"), tr.passes, tx("人次通過", plural(tr.passes, "pass", "passes")), stack([[tr.passes, "var(--green)"], [Math.max(0, all - tr.passes), "var(--tile2)"]]),
        [tx(`${tr.total} 個單元`, `${tr.total} ${plural(tr.total, "module", "modules")}`), tr.all != null ? tx(`${tr.all} 人全部通過`, `${tr.all} passed all`) : ""].filter(Boolean).join(" · ")); },
    lab() { const lb = sum("HubLab"); if (!lb || lb.empty || !lb.waiting) return "";
      return stat("lab.html#orders", "Lab", lb.waiting, tx("筆訂單在路上", plural(lb.waiting, "order on the way", "orders on the way")), stack([[lb.orders.arrived, "var(--green)"], [lb.orders.shipped + lb.orders.ordered, "var(--blue)"], [lb.orders.asked, "var(--tile2)"]]),
        lb.late ? tx(`${lb.late} 筆過了需要的日期`, `${lb.late} past the day needed`) : tx(`${lb.orders.arrived} 筆已到貨`, `${lb.orders.arrived} arrived`)); },
    runs() { const rn = sum("HubRuns"); if (!rn || rn.empty || !rn.runs) return "";
      return stat("runs.html", tx("實驗", "Experiments"), rn.runs, tx("次實驗", plural(rn.runs, "run", "runs")), stack([[rn.byOut.worked, "var(--green)"], [rn.byOut.partly, "var(--amber)"], [rn.byOut.failed, "var(--red)"], [rn.byOut.pending, "var(--tile2)"]]),
        [rn.rate != null ? tx(`${pct(rn.rate)}% 成功`, `${pct(rn.rate)}% worked`) : "", rn.last ? tx(`最近一次 ${md(rn.last)}`, `last on ${md(rn.last)}`) : ""].filter(Boolean).join(" · ")); },
    tasksDone() { const tk = sum("HubTasks"); if (!tk || !tk.total) return "";
      return stat("tasks.html", tx("任務", "Tasks"), tk.by.done, `/ ${tk.total} ${tx("完成", "done")}`, stack(ST4.map(([k, c]) => [tk.by[k], c])), tk.total - tk.by.done ? tx(`${tk.total - tk.by.done} 項沒做完`, `${tk.total - tk.by.done} not finished`) : tx("全部完成", "All done")); },
    delivDone() { const dv = sum("HubDeliverables"); if (!dv || dv.empty || !dv.total) return "";
      return stat("deliverables.html", tx("交付物", "Deliverables"), dv.done || 0, `/ ${dv.total} ${tx("完成", "done")}`, stack(ST4.map(([k, c]) => [dv[k], c])), dv.total - (dv.done || 0) ? tx(`${dv.total - (dv.done || 0)} 項沒完成`, `${dv.total - (dv.done || 0)} not finished`) : tx("全部完成", "All done")); },
    deliverables() { const dv = sum("HubDeliverables"); if (!dv || dv.empty || !dv.total) return "";
      const left = dv.total - (dv.done || 0);
      return stat("deliverables.html", tx("交付物", "Deliverables"), left, tx("項沒完成", "still open"), stack(ST4.map(([k, c]) => [dv[k], c])),
        [tx(`共 ${dv.total} 項`, `of ${dv.total}`), dv.late ? `${tx("逾期", "Overdue")} ${dv.late}` : "", dv.next ? `${tx("下一項", "Next")} ${md(dv.next.due)}` : ""].filter(Boolean).join(" · ")); }
  };
  // What each stage puts forward. dark: the first that has something to say. lead: every one that does.
  // cards: the first three that do (all of them once the season is over). A tile that leads is not repeated as a card.
  const PLAN = {
    pre: { dark: [nodeTile], lead: [startTile, hwTile], cards: ["project", "research", "roadmap"] },
    topic: { dark: [decideTile, nodeTile], lead: [researchTile, hwTile], cards: ["project", "growth", "roadmap"] },
    fixed: { dark: [trainTile, nodeTile], lead: [projectTile, tasksTile], cards: ["training", "research", "roadmap", "growth"] },
    training: { dark: [trainTile, nodeTile], lead: [passTile, tasksTile], cards: ["project", "lab", "research", "roadmap", "growth"] },
    work: { dark: [nodeTile], lead: [tasksTile, runsTile], cards: ["roadmap", "deliverables", "lab", "research", "growth", "project"] },
    late: { dark: [freezeTile, nodeTile], lead: [delivTile, runsTile, tasksTile], cards: ["roadmap", "research", "growth", "lab"] },
    over: { dark: [], lead: [], cards: ["tasksDone", "runs", "delivDone", "roadmap", "research", "growth"] }
  };
  const firstOf = fns => { for (const f of fns) { const h = safeCall(f); if (h) return h; } return ""; };

  // ---- mine: one row for the member this device is set to ----
  const mineRow = () => { const M = ext("HubMe"); if (!M || typeof M.who !== "function") return "";
    const n = safeCall(() => M.who());
    if (!n) return `<p class="mine"><a href="me.html">${tx("選名字", "Pick your name")} →</a></p>`;
    const k = n.toLowerCase(), TK = ext("HubTasks"), mineT = ((TK && safeCall(() => TK.forPerson(n))) || []).filter(t => t.st !== "done");
    const due = mineT.map(t => t.due).filter(Boolean).sort()[0], sh = EV.find(e => e.src === "shift" && e.d >= TODAY && (e.who || []).some(w => String(w).toLowerCase() === k));
    const bits = [mineT.length ? tx(`${mineT.length} 項任務`, `${mineT.length} ${plural(mineT.length, "task", "tasks")}`) : tx("沒有進行中的任務", "No open task"), due ? dueText(due) : "", sh ? `${tx("值班", "Shift")} ${md(sh.d)} ${sh.s}` : ""].filter(Boolean);
    return `<p class="mine"><a href="me.html"><b>${esc(n)}</b>${bits.map(b => `<span>${esc(b)}</span>`).join("")}<svg class="i" viewBox="0 0 24 24" aria-hidden="true">${IC.right}</svg></a></p>`; };

  // ---- instructors: what has gone stale. index.html?staff switches it on for this device, ?staff=0 or the button off.
  // It reads nothing a student cannot open; it is only out of their way.
  if (QS.has("staff")) store.set("gems27.staff", QS.get("staff") === "0" ? "" : "1");
  let STAFF = QS.has("staff") ? QS.get("staff") !== "0" : store.get("gems27.staff") === "1";
  const old = d => isDate(d) && diff(d, TODAY) > 14;
  const staleList = () => {
    const out = [], add = (t, href) => out.push({ t, href });
    const season = HAS && TODAY >= KICK && TODAY <= LAST;
    const WK = ext("HubWeekly"), st = WK && safeCall(() => WK.stale(TODAY)), lastSat = addDays(weekOf(TODAY), -1);
    if (st) add(tx(`${md(lastSat)} 那一週還沒有週報（最新的一篇是 ${md(st.week)}）`, `No weekly post for the week of ${md(lastSat)} (the newest is ${md(st.week)})`), "weekly.html");
    else if (WK && season && !safeCall(() => WK.latest())) add(tx("還沒有任何週報", "No weekly post yet"), "weekly.html");
    // a link with no address whose own description names a day that has passed ("11/29 前開放")
    LNK.filter(l => !l.url).forEach(l => { const m = /(\d{1,2})\/(\d{1,2})/.exec(both(l.d)); if (!m || !HAS) return;
      const y = +KICK.slice(0, 4), mm = String(m[1]).padStart(2, "0"), dd = String(m[2]).padStart(2, "0"), d = `${+m[1] >= +KICK.slice(5, 7) ? y : y + 1}-${mm}-${dd}`;
      if (isDate(d) && d < TODAY) add(tx(`連結「${L(l.t)}」還沒有網址，說明寫的是 ${md(d)}`, `Link "${L(l.t)}" has no address; its note says ${md(d)}`), `links.html#${l.id}`); });
    if (season && HW.length && !HW.some(hwLive)) { const h = HW.slice().sort((a, b) => b.due.localeCompare(a.due))[0]; add(tx(`作業都過期了，最後一份 ${md(h.due)} 截止`, `Every homework is past due; the last was due ${md(h.due)}`), "homework.html"); }
    const pj = sum("HubProject"); if (pj && pj.status !== "set" && pj.days != null && pj.days < 0) add(tx(`定題日 ${md(pj.decide)} 過了，題目頁還是「選題中」`, `The decision day ${md(pj.decide)} has passed and Project still says "choosing"`), "project.html");
    // hand-edited files that hold something, and the three weekly boards
    const tk = sum("HubTasks"), tr = sum("HubTraining"), lb = sum("HubLab"), dv = sum("HubDeliverables"), rn = sum("HubRuns");
    [["tasks.js", tk && tk.total && tk.asof, "tasks.html"], ["project.js", pj && pj.status === "set" && pj.asof, "project.html"], ["training.js", tr && tr.total && TODAY <= (tr.end || "") && tr.asof, "training.html"],
      ["lab.js", lb && !lb.empty && lb.waiting && lb.asof, "lab.html"], ["deliverables.js", dv && !dv.empty && dv.total > (dv.done || 0) && dv.asof, "deliverables.html"], ["runs.js", rn && !rn.empty && rn.asof, "runs.html"],
      ["roadmap.js", season && RM && RM.asof, "roadmap.html"], ["research.js", season && RS && RS.asof, "research.html"], ["board-data.js", season && BD && typeof BD.updated === "string" && BD.updated.slice(0, 10), "attributions.html"]]
      .forEach(([f, d, href]) => { if (old(d)) add(tx(`data/${f} 停在 ${md(d)}，${diff(d, TODAY)} 天沒更新`, `data/${f} is as of ${md(d)}, ${diff(d, TODAY)} days ago`), href); });
    const seen = {}; EV.forEach(e => { if (e.src !== "rep" || !e.tentative || e.d < TODAY || e.d > addDays(TODAY, 14) || seen[e.series]) return; seen[e.series] = 1;
      add(tx(`${md(e.d)} 的「${evT(e)}」還標暫定`, `"${evT(e)}" on ${md(e.d)} is still provisional`), evHref(e)); });
    return out;
  };
  const staffTile = () => { if (!STAFF) return ""; const list = safeCall(staleList) || [];
    return `<article class="tile stf"><header class="th"><h2>${tx("老師：該更新的", "Instructors: to update")}</h2><button class="more" data-staffx>${tx("隱藏", "Hide")}</button></header>
      ${list.length ? `<ul class="list goals">${list.map(x => `<li><i></i><div><p><a href="${esc(x.href)}">${esc(x.t)}</a></p></div></li>`).join("")}</ul>` : empty(tx("沒有過期的資料。", "Nothing is stale."))}</article>`; };

  // ----- Today, drawn as one picture and three lists -----
  // The hero is the only dark tile on the site. It says which week this is, the one date to watch, and where today
  // sits in the whole season: every phase is a block, every milestone a dot, and only a few dots carry a name.
  // The date to watch follows the stage, the same way the tiles under it do.
  const focus = () => {
    const sg = stage(), pj = sum("HubProject"), dv = sum("HubDeliverables"), tr = sum("HubTraining"), pp = sum("HubProposal");
    if (sg === "topic" && pj && pj.status !== "set" && pj.days != null && pj.days >= 0)
      return { days: pj.days, t: tx("定題", "The topic is fixed"), when: mdw(pj.decide), d: pj.decide, href: "proposal.html", cta: pp && pp.days >= 0 ? tx("題目提案要交什麼", "What the proposal asks for") : tx("題目", "Project") };
    if ((sg === "fixed" || sg === "training") && tr && tr.total) {
      const pick = [tr.next, tr.nextAssess].filter(Boolean).sort((a, b) => a.date.localeCompare(b.date))[0];
      if (pick) return { days: diff(TODAY, pick.date), t: L(pick.t), when: mdw(pick.date), d: pick.date, href: `training.html#${pick.id}`, cta: tx("訓練", "Training") };
    }
    if (sg === "late" && dv && dv.freeze && dv.freeze.days >= 0)
      return { days: dv.freeze.days, t: L(dv.freeze.t), when: L(dv.freeze.when) || mdw(dv.freeze.date), d: dv.freeze.date, href: "deliverables.html", cta: tx("交付物", "Deliverables") };
    const n = nextNode();
    return n ? { days: diff(TODAY, n.date), t: L(n.t), when: nodeWhen(n), d: n.date, href: `roadmap.html#${n.n}`, cta: tx("全部里程碑", "All milestones") } : null;
  };
  // Which dots carry a name: the next one, the date the hero counts down to, then the few the whole year hangs on.
  // data/season.js can say so itself with pin:true; until it does, these five are named here.
  const KEYN = ["N04", "N08", "N19", "N31", "N34j"];
  const fitMap = () => $$(".sm__band").forEach(b => { b.classList.remove("is-tight"); const t = b.firstElementChild; b.classList.toggle("is-tight", !!t && t.scrollWidth > b.clientWidth - 14); });
  function seasonMap(fc) {
    const dates = [...NODES.map(n => n.date), ...PHASES.flatMap(b => [b.s, b.e])].sort();
    if (!dates.length) return "";
    const m0 = utc(dates[0].slice(0, 7) + "-01"), m1 = utc(dates[dates.length - 1].slice(0, 7) + "-01");
    m1.setUTCMonth(m1.getUTCMonth() + 1);
    const R0 = iso(m0), R1 = iso(m1), span = diff(R0, R1), rx = d => (diff(R0, d) / span) * 100;
    const months = []; for (let x = new Date(m0); x < m1; x.setUTCMonth(x.getUTCMonth() + 1)) months.push(iso(x));
    const next = nextNode(), pinned = NODES.some(n => n.pin);
    // The dot the hero counts down to is the one that stands out; failing that, the next one.
    const lead = (fc && NODES.find(n => n.date === fc.d)) || next;
    const want = [lead, next, ...NODES.filter(n => (pinned ? n.pin : KEYN.includes(n.n)) && n.date >= TODAY)].filter(Boolean);
    // A name is kept only if it clears the names already kept. Widths are estimated (a CJK character is about twice a Latin one).
    const W = Math.max(months.length * 72, 940), tw = n => Math.max([...L(n.t)].reduce((a, c) => a + (c.charCodeAt(0) > 0x2e7f ? 12.5 : 7), 0), 40) / W * 100;
    const named = []; want.forEach(n => { if (!named.includes(n) && named.every(k => Math.abs(rx(k.date) - rx(n.date)) > (tw(k) + tw(n)) / 2 + 3)) named.push(n); });
    const dot = n => `<a class="sm__dot${n.date < TODAY ? " is-past" : ""}${n === lead ? " is-next" : ""}" href="roadmap.html#${esc(n.n)}" style="left:${rx(n.date)}%;--c:${lane(n).c}" title="${esc(`${nodeWhen(n)} · ${L(n.t)}`)}" aria-label="${esc(`${nodeWhen(n)} ${L(n.t)}`)}"></a>`;
    const inside = TODAY >= R0 && TODAY < R1;
    return `<div class="sm" role="img" aria-label="${tx("整個賽季", "The whole season")}"><div class="sm__in" style="min-width:${months.length * 72}px">
      <div class="sm__mo">${months.map(m => `<span style="left:${rx(m)}%">${esc(monthShort(m))}</span>`).join("")}</div>
      <div class="sm__bands">${PHASES.map(b => `<span class="sm__band sm__band--${esc(b.kind)}${TODAY > b.e ? " is-past" : TODAY >= b.s ? " is-now" : ""}" style="left:${rx(b.s)}%;width:calc(${rx(addDays(b.e, 1)) - rx(b.s)}% - 4px)" title="${esc(`${L(b.n)} · ${md(b.s)} – ${md(b.e)}`)}"><b>${esc(L(b.n))}</b></span>`).join("")}</div>
      <div class="sm__off">${OFF.map(b => `<i style="left:${rx(b.s)}%;width:${rx(addDays(b.e, 1)) - rx(b.s)}%" title="${esc(`${L(b.n)} · ${md(b.s)} – ${md(b.e)}`)}"></i>`).join("")}</div>
      <div class="sm__dots">${NODES.map(dot).join("")}</div>
      <div class="sm__names">${named.map(n => { const x = rx(n.date); return `<a href="roadmap.html#${esc(n.n)}" class="${n === lead ? "is-next " : ""}${x > 88 ? "is-r" : x < 8 ? "is-l" : ""}" style="left:${x}%"><b>${esc(L(n.t))}</b><span class="tn">${esc(md(n.date))}</span></a>`; }).join("")}</div>
      ${inside ? `<div class="sm__today" style="left:${rx(TODAY)}%"><span>${tx("今天", "Today")}</span></div>` : ""}
    </div></div>
    <p class="sm__key"><span><i style="--c:var(--red)"></i>${tx("iGEM 截止", "iGEM deadline")}</span><span><i style="--c:var(--sky)"></i>${tx("內部關卡", "Internal gate")}</span><span><i class="is-off"></i>${tx("假期與考試", "Breaks and exams")}</span></p>`;
  }
  const tlRow = e => `<li${diff(TODAY, e.d) <= 3 ? ' class="is-soon"' : ""}><i style="--c:${e.c || "var(--ink4)"}"></i><time datetime="${e.d}" class="tn">${esc(md(e.d))}<span>${esc(wd(e.d))}</span></time>
    ${e.href ? `<a href="${esc(e.href)}">${esc(e.t)}</a>` : `<b>${esc(e.t)}</b>`}<em>${esc(rel(e.d))}</em></li>`;
  const quickRow = l => `<li><a href="${esc(l.url)}"${EXT}>${ic(l.kind)}<b>${esc(L(l.t))}</b>${l.access === "team" ? `<span class="qk__lock" title="${tx("用已加入團隊 Drive 的 Google 帳號開", "Opens with the Google account added to the team Drive")}">${ic("lock")}</span>` : ""}</a></li>`;


  // ---- this week's three doors ----
  // What a member opens every week, as the exact file for this week (data/weeklinks.js), right under the hero:
  // the Weekly Attribution document the team fills in together 14:45-15:00, the recording of the last class,
  // and the Research Attribution decks. A week with no file listed falls back to the folder, never to nothing.
  const weekDoors = () => {
    const W = obj(() => WEEKLINKS, null); if (!W) return "";
    const id = v => (typeof v === "string" && /^[\w-]{20,}$/.test(v) ? v : ""), map = m => (m && typeof m === "object" ? m : {});
    const DOC = "https://docs.google.com/document/d/", DIR = "https://drive.google.com/drive/folders/";
    const sat = addDays(weekOf(TODAY), 6), aId = id(map(W.attribution)[sat]), aDir = id(W.attributionFolder);
    const aHref = aId ? `${DOC}${aId}/edit` : aDir ? DIR + aDir : "";
    const days = Object.keys(map(W.recordings)).filter(d => isDate(d) && d <= TODAY && id(W.recordings[d])).sort(), last = days[days.length - 1], rDir = id(W.recordingsFolder);
    const rHref = last ? DIR + W.recordings[last] : rDir ? DIR + rDir : "";
    const F = ext("HubFindings"), decks = ((F && safeCall(() => F.decks())) || []).filter(k => k && /^https:\/\//.test(k.url || "")), sDir = id(W.researchFolder);
    const isSat = dow(TODAY) === 6;
    const a = aHref ? `<a class="wd wd--lead" href="${esc(aHref)}"${EXT}><span class="wd__i">${ic("pen")}</span>
        <span class="wd__k">${isSat ? tx("今天 14:45–15:00，一起寫", "Today 14:45–15:00, written together") : tx("週六 14:45–15:00，一起寫", "Saturday 14:45–15:00, written together")}</span>
        <b>${tx("每週貢獻紀錄", "Weekly Attribution")}</b>
        <span class="wd__d tn">${aId ? tx(`${md(addDays(sat, -6))} – ${md(sat)} 這一週的文件`, `This week’s document · ${md(addDays(sat, -6))} – ${md(sat)}`) : tx("文件夾", "Folder")}</span>
        <em>${tx("打開", "Open")} ↗</em></a>` : "";
    const r = rHref ? `<a class="wd" href="${esc(rHref)}"${EXT}><span class="wd__i">${ic("play")}</span>
        <span class="wd__k">${tx("上一堂課", "Last class")}</span><b>${tx("課堂錄影", "Class recording")}</b>
        <span class="wd__d tn">${last ? esc(mdw(last)) : tx("文件夾", "Folder")}</span><em>${tx("打開", "Open")} ↗</em></a>` : "";
    const sl = decks.length || sDir ? `<div class="wd wd--set"><span class="wd__i">${ic("card")}</span>
        <span class="wd__k">${tx("讀到有用的就加一張", "Add a card when you learn something")}</span><b>${tx("研究貢獻", "Research Attribution")}</b>
        <span class="wd__decks">${decks.map(k => `<a href="${esc(k.url)}"${EXT} style="--c:${esc(k.c)}"><i></i>${esc(L(k.t))} ↗</a>`).join("")}${!decks.length && sDir ? `<a href="${DIR + sDir}"${EXT}>${tx("文件夾", "Folder")} ↗</a>` : ""}</span></div>` : "";
    return a || r || sl ? sec(`<div class="wds" aria-label="${tx("這一週", "This week")}">${a}${r}${sl}</div>`, "sec--doors") : "";
  };

  P.home = [() => {
    const mon = weekOf(TODAY), sg = stage(), WK = ext("HubWeekly"), cur = WK && !WK.stale(TODAY) ? WK.current(TODAY) : null, w = cur && cur.theme ? cur : null, toKick = HAS ? diff(TODAY, KICK) : 0;
    const lastN = NODES[NODES.length - 1], fc = sg === "over" ? null : safeCall(focus);
    const total = HAS ? Math.max(1, Math.ceil((diff(W1, LAST) + 1) / 7)) : 0, wl = weekLabel(mon), inSeason = HAS && TODAY >= KICK && TODAY <= LAST;
    const h1 = sg === "pre" ? tx(`距開季還有 <b class="tn">${toKick}</b> 天`, `<b class="tn">${toKick}</b> ${plural(toKick, "day", "days")} to kickoff`)
      : sg === "over" ? tx("這一季結束了", "The season is over") : esc((w && L(w.theme)) || wl || tx("今天", "Today"));
    const lede = sg === "pre" ? tx(`${mdw(KICK)} 開季。`, `The season opens on ${mdw(KICK)}.`) : sg === "over" ? (lastN ? esc(`${md(lastN.date)} · ${L(lastN.t)}`) : "") : w && L(w.note) ? esc(L(w.note)) : "";
    const where = phaseOn(TODAY) || stageName() || L((shadeOn(TODAY) || {}).n);
    const eyebrow = [longDate(TODAY), inSeason && w && wl ? `${wl}${tx(" ／ 共 ", " of ")}${total}${tx(" 週", "")}` : "", inSeason ? where : ""].filter(Boolean).map(esc).join("\u00A0· ");
    return `<section class="hm"><div class="wrap"><div class="hm__hero">
      <div class="hm__top"><div class="hm__say"><p class="hm__eye">${eyebrow}</p><h1 class="hm__h1">${h1}</h1>${lede ? `<p class="hm__lede">${lede}</p>` : ""}${mineRow()}</div>
        ${fc ? `<a class="hm__n" href="${esc(fc.href)}"><p>${fc.days === 0 ? `<b>${tx("今天", "Today")}</b>` : `<b class="tn">${fc.days}</b><span>${tx("天後", plural(fc.days, "day", "days"))}</span>`}</p><h2>${esc(fc.t)}</h2><small>${esc(fc.when)}</small><em>${esc(fc.cta)} →</em></a>` : ""}</div>
      ${seasonMap(fc)}</div></div></section>`;
  }, () => safeCall(weekDoors) || "", () => {
    const sg = stage(), plan = PLAN[sg] || PLAN.work, over = sg === "over";
    const WK = ext("HubWeekly"), sat = WK ? WK.week(TODAY) : addDays(weekOf(TODAY), 6), stale = WK && WK.stale(TODAY), post = WK && !stale ? WK.current(TODAY) : null, last = WK && WK.latest();
    const gs = post ? post.next : [], nDone = gs.filter(g => g.done).length;
    const news = WK ? WK.notices(TODAY).slice(0, 3) : [];
    const goals = !last || (over && !post) ? "" : tile(`${tx("本週要做的", "To do this week")} · ${md(addDays(sat, -6))} – ${md(sat)}`, (gs.length ? `<svg class="ring" viewBox="0 0 36 36" aria-hidden="true"><circle cx="18" cy="18" r="15"/><circle cx="18" cy="18" r="15" pathLength="100" stroke-dasharray="${Math.round((nDone / gs.length) * 100)} 100"/></svg>` : "") + more(post ? `weekly.html#${post.week}` : "weekly.html", gs.length ? `${nDone} / ${gs.length} ${tx("完成", "done")}` : tx("週報", "Weekly")),
      gs.length ? nextHTML(post) : empty(post ? tx("這週沒有要交的事。", "Nothing to hand in this week.") : tx("這週的週報還沒發。", "This week’s post is not up yet.")) + (!post ? `<p class="note"><a href="weekly.html#${last.week}">${tx(`上一篇：${md(last.week)} 那一週`, `Last post: week of ${md(last.week)}`)} →</a></p>` : ""), "hm__goals");
    // Homework is a dated thing, so it sits in the timeline with everything else instead of in a tile of its own.
    const ag = over ? [] : agenda(false).slice(0, 5);
    const agT = ag.length ? tile(tx("接下來", "Coming up"), more("calendar.html", tx("行事曆", "Calendar")), `<ol class="tl">${ag.map(tlRow).join("")}</ol>`, "hm__next") : "";
    const lead = plan.lead.filter(f => f !== hwTile).map(f => safeCall(f) || "").join("");
    const newsT = news.length ? tile(tx("公告", "News"), more("weekly.html#all", tx("全部", "All")), `<ul class="list list--date">${news.map(a => `<li><time datetime="${a.d}">${esc(md(a.d))}</time><a href="${a.to ? esc(a.to) : `weekly.html#${a.week}`}">${esc(L(a.t))}</a></li>`).join("")}</ul>`) : "";
    const st = staffTile(), top = goals + agT, low = lead + newsT;
    if (!top && !low && !st) return "";
    return sec(`${st}${top ? `<div class="hm__row${goals && agT ? " hm__row--2" : ""}">${top}</div>` : ""}${low ? `<div class="hm__row hm__row--auto">${low}</div>` : ""}`, "sec--first");
  }, () => {
    const sg = stage(), plan = PLAN[sg] || PLAN.work;
    const b = plan.cards.map(k => safeCall(CARD[k]) || "").filter(Boolean).slice(0, sg === "over" ? 6 : 3);
    return b.length ? sec(`<div class="sts sts--${Math.min(3, Math.max(2, b.length))}">${b.join("")}</div>`, "sec--tight") : "";
  }, () => {
    const quick = LNK.filter(l => isPinned(l) && l.url);
    return quick.length ? sec(`<div class="h2row"><h2 class="h2">${tx("常用連結", "Quick links")}</h2>${more("links.html", tx("全部連結", "All links"))}</div><ul class="qk">${quick.map(quickRow).join("")}</ul>`) : "";
  }];

  // ----- Calendar: a list by week, a month grid and a week of time slots, all from EV -----
  const narrow = () => { try { return matchMedia("(max-width: 700px)").matches; } catch (e) { return false; } };
  const CGROUPS = (CALLIB ? CALLIB.GROUPS : []).map(g => g.id);
  if (!CGROUPS.includes(CF.g) || !EV.some(e => e.group.includes(CF.g))) CF.g = "all";   // a filter nothing is filed under cannot be chosen
  // cal.js gives an entry for a board task (K004) the roadmap task above it as taskP: choosing T0004 keeps its K entries too.
  const taskHit = (e, t) => !!t && (e.task === t || e.taskP === t);
  const nodeOf = t => (TASK[t] || TASK[(EV.find(e => e.task === t) || {}).taskP] || {}).n;
  // Checked on the Calendar page only: elsewhere the page's own data may load after this file, and HubTasks must not be read before it.
  if (typeof CF.t !== "string" || (PAGE === "calendar" && !EV.some(e => taskHit(e, CF.t)))) CF.t = "";
  Object.assign(S, { cv: /^(list|month|week)$/.test(CF.v) ? CF.v : narrow() ? "list" : "month", cg: CF.g, cd: TODAY, sel: TODAY, cn: 8, ev: "" });
  const calKinds = () => (CALLIB ? CALLIB.KINDS : []).filter(k => k.id !== "break" && EV.some(e => e.kind === k.id));
  const saveCF = () => { store.set("gems27.cal", JSON.stringify({ g: CF.g, t: CF.t, off: CF.off, v: S.cv }));
    const q = new URLSearchParams(location.search), on = calKinds().map(k => k.id).filter(k => !CF.off.includes(k));
    if (CF.t) q.set("task", CF.t); else q.delete("task");
    if (CF.off.some(k => calKinds().some(x => x.id === k)) && on.length) q.set("kind", on.join(",")); else q.delete("kind");
    const str = q.toString().replace(/%2C/g, ","); try { history.replaceState(null, "", location.pathname + (str ? "?" + str : "") + location.hash); } catch (e) {} };
  // A chosen task keeps its own entries and the milestone it leads to. A chosen type of work keeps that work and
  // everything not filed under a type.
  const shown = e => dated(e) && !CF.off.includes(e.kind) && (CF.g === "all" || e.group.includes("all") || e.group.includes(CF.g))
    && (!CF.t || taskHit(e, CF.t) || (e.src === "node" && nodeOf(CF.t) === e.key));
  // After a filter changes, the view moves to the first entry that matches: today's or the next one, else the last one.
  // force: always move (a task was chosen); otherwise only when the dates on screen hold nothing that matches.
  function calFocus(force) {
    const list = EV.filter(shown).sort((a, b) => a.d.localeCompare(b.d)); if (!list.length) return;
    const ym = S.cd.slice(0, 7), a = S.cv === "month" ? ym + "-01" : weekOf(S.cd), b = S.cv === "month" ? ym + "-31" : addDays(a, (S.cv === "week" ? 7 : S.cn * 7) - 1);
    const here = list.filter(e => e.d <= b && e.e >= a);
    if (!force && here.length) {   // the month stays; the day panel moves off a day the filter has emptied
      if (S.cv === "month" && !here.some(e => e.d <= S.sel && e.e >= S.sel)) { const e = here.find(x => x.e >= TODAY) || here[0]; S.sel = e.d < a ? a : e.d; }
      return;
    }
    const e = list.find(x => x.e >= TODAY) || list[list.length - 1];
    S.cd = S.sel = e.d < TODAY && e.e >= TODAY ? TODAY : e.d;
  }
  if (CQ) { calFocus(!!CF.t); if (QS.has("task") && !CF.t) { const q = new URLSearchParams(location.search); q.delete("task"); const str = q.toString().replace(/%2C/g, ","); try { history.replaceState(null, "", location.pathname + (str ? "?" + str : "") + location.hash); } catch (e) {} } }   // an unknown task leaves the address too
  const calIn = (a, b) => evIn(a, b).filter(shown);
  const offNote = (a, b) => OFF.filter(x => x.s <= b && x.e >= a).map(x => `${L(x.n)} ${md(x.s)} – ${md(x.e)}`).join(tx("；", "; "));
  const evSub = e => [evK(e), L(e.where), evTask(e), e.group.includes("all") || (e.src === "shift" && !L(e.t) && !e.task) ? "" : evGroup(e), (e.who || []).join(tx("、", ", ")), e.optional ? tx("選做", "optional") : "", e.tentative ? tx("暫定", "provisional") : ""].filter(Boolean).join(" · ");
  const evRow = e => `<li><button class="cev${e.e < TODAY ? " is-past" : ""}" data-ev="${esc(e.key)}"><span class="cev__t tn">${esc(evTime(e) || (e.e > e.d ? `${md(e.d)} – ${md(e.e)}` : ""))}</span><b>${esc(evT(e))}</b><small><i style="--c:${evC(e)}"></i>${esc(evSub(e))}</small></button></li>`;
  const evChip = e => `<button class="ev" data-ev="${esc(e.key)}" style="--c:${evC(e)}" title="${esc([evTime(e), evT(e)].filter(Boolean).join(" "))}">${e.s ? `<span class="tn">${esc(e.s)}</span> ` : ""}${esc(evT(e))}</button>`;

  function calList() {
    const start = weekOf(S.cd), now = weekOf(TODAY), weeks = [];
    for (let i = 0; i < S.cn; i++) { const mon = addDays(start, i * 7), sun = addDays(mon, 6), evs = calIn(mon, sun); if (evs.length || mon === now) weeks.push({ mon, sun, evs }); }
    const body = weeks.map(w => {
      const on = e => (e.d < w.mon ? w.mon : e.d), days = [...new Set(w.evs.map(on))].sort();
      return `<section class="cw${w.mon === now ? " is-now" : ""}" id="w-${w.mon}"><header class="cw__h"><h3 class="tn">${esc(md(w.mon))} – ${esc(md(w.sun))}</h3><p>${[w.mon === now ? tx("這一週", "This week") : "", weekLabel(w.mon), phaseOn(w.mon), offNote(w.mon, w.sun)].filter(Boolean).map(esc).join(" · ")}</p></header>
        ${days.map(d => `<div class="cd${d === TODAY ? " is-today" : ""}"><time datetime="${d}"><b class="tn">${utc(d).getUTCDate()}</b><span>${esc(wd(d))}</span></time><ul class="list">${w.evs.filter(e => on(e) === d).map(evRow).join("")}</ul></div>`).join("")}
        ${w.evs.length ? "" : empty(tx("這週沒有排定的日期。", "Nothing is scheduled this week."))}</section>`;
    }).join("");
    return `<div class="cws">${body || empty(tx("這八週沒有符合篩選的日期。", "Nothing in these eight weeks matches the filters."))}</div>
      <p class="calmore"><button class="btn btn--ghost btn--s" data-cmore>${tx("再看 8 週", "8 more weeks")}</button></p>`;
  }

  const dayPanel = d => { const list = calIn(d, d), sh = shadeOn(d);
    return `<div class="cdp"><h3>${esc(mdw(d))}${d === TODAY ? `<span>${tx("今天", "Today")}</span>` : ""}${sh ? `<span>${esc(L(sh.now || sh.n))}</span>` : ""}</h3>${list.length ? `<ul class="list">${list.map(evRow).join("")}</ul>` : empty(tx("這天沒有排定的日期。", "Nothing is scheduled on this day."))}</div>`; };
  function calMonth() {
    const ym = S.cd.slice(0, 7), cells = [];
    for (let d = weekOf(ym + "-01"); cells.length < 42; d = addDays(d, 1)) { if (cells.length >= 28 && cells.length % 7 === 0 && d.slice(0, 7) !== ym) break; cells.push(d); }
    const evs = calIn(cells[0], cells[cells.length - 1]);
    return `<div class="cal"><div class="cal__g">${cells.slice(0, 7).map(d => `<div class="cal__w">${esc(wd(d))}</div>`).join("")}${cells.map(d => { const sh = shadeOn(d), list = evs.filter(e => e.d <= d && e.e >= d);
      return `<div class="cal__d${d.slice(0, 7) !== ym ? " is-out" : ""}${d === TODAY ? " is-today" : ""}${d === S.sel ? " is-sel" : ""}${sh ? " is-shade" : ""}"><button class="cal__n tn" data-day="${d}" aria-pressed="${d === S.sel}" aria-label="${esc(mdw(d))}${list.length ? tx(`，${list.length} 筆`, `, ${list.length} ${list.length === 1 ? "entry" : "entries"}`) : ""}">${utc(d).getUTCDate()}</button>${list.slice(0, 3).map(evChip).join("")}${list.length > 3 ? `<span class="ev__more tn">+${list.length - 3}</span>` : ""}${sh && (d === sh.s || dow(d) === 0 || d === cells[0]) ? `<span class="band">${esc(L(sh.n))}</span>` : ""}</div>`; }).join("")}</div></div>
      ${cells.includes(S.sel) ? dayPanel(S.sel) : ""}`;
  }

  // The week as columns of time. Entries that overlap share the column side by side; the chosen day is wider,
  // and on a phone it is the only one shown.
  function calWeek() {
    const mon = weekOf(S.cd), days = Array.from({ length: 7 }, (_, i) => addDays(mon, i)), evs = calIn(mon, days[6]);
    if (!days.includes(S.sel)) S.sel = days.includes(TODAY) ? TODAY : mon;
    const min = t => +t.slice(0, 2) * 60 + +t.slice(3), end = e => (e.f ? min(e.f) : min(e.s) + 60), PX = 52;
    const timed = evs.filter(e => e.s && e.d === e.e), allDay = evs.filter(e => !e.s || e.d !== e.e);
    const h0 = timed.length ? Math.floor(Math.min(...timed.map(e => min(e.s))) / 60) : 0, h1 = timed.length ? Math.ceil(Math.max(...timed.map(end)) / 60) : 0;
    const col = d => {
      const out = []; let ends = [], run = [], until = -1;
      const flush = () => { run.forEach(o => { o.n = ends.length; }); ends = []; run = []; until = -1; };
      timed.filter(e => e.d === d).forEach(e => { const s = min(e.s), f = end(e); if (run.length && s >= until) flush(); let i = ends.findIndex(x => x <= s); if (i < 0) i = ends.length; ends[i] = f; const o = { e, s, f, i }; run.push(o); out.push(o); until = Math.max(until, f); });
      flush();
      return out.map(o => `<button class="blk${o.n > 2 ? " blk--3" : o.n > 1 ? " blk--2" : ""}" data-ev="${esc(o.e.key)}" title="${esc([evTime(o.e), evT(o.e)].join(" "))}" style="top:${((o.s - h0 * 60) / 60) * PX}px;height:${Math.max(24, ((o.f - o.s) / 60) * PX - 3)}px;left:${(o.i / o.n) * 100}%;width:calc(${100 / o.n}% - 3px);--c:${evC(o.e)}"><b>${esc(evT(o.e))}</b><span class="tn">${esc(evTime(o.e))}</span><span>${esc([L(o.e.where), (o.e.who || []).join(tx("、", ", ")), o.e.tentative ? tx("暫定", "provisional") : ""].filter(Boolean).join(" · "))}</span></button>`).join("");
    };
    const cls = d => `${d === S.sel ? " is-sel" : ""}${shadeOn(d) ? " is-off" : ""}${d === TODAY ? " is-today" : ""}`;
    return `<div class="wkv" style="--cols:${days.map(d => (d === S.sel ? "minmax(0,2.2fr)" : "minmax(0,1fr)")).join(" ")}">
      <div class="wkv__r wkv__head"><span></span>${days.map(d => `<button class="sday${cls(d)}" data-day="${d}" aria-pressed="${d === S.sel}" aria-label="${esc(mdw(d))}"><span>${esc(wd(d))}</span><b class="tn">${utc(d).getUTCDate()}</b><p>${[...new Set(evs.filter(e => e.d <= d && e.e >= d).map(evC))].slice(0, 4).map(c => `<i style="--c:${c}"></i>`).join("")}</p></button>`).join("")}</div>
      ${allDay.length ? `<div class="wkv__r wkv__all"><span class="wkv__k">${tx("整天", "All day")}</span>${days.map(d => `<div class="wkv__c${cls(d)}">${allDay.filter(e => e.d <= d && e.e >= d).map(evChip).join("")}</div>`).join("")}</div>` : ""}
      ${timed.length ? `<div class="wkv__r wkv__grid" style="height:${(h1 - h0) * PX}px"><div class="wkv__hrs tn">${Array.from({ length: h1 - h0 }, (_, i) => `<span style="top:${i * PX}px">${String(h0 + i).padStart(2, "0")}:00</span>`).join("")}</div>${days.map(d => `<div class="wkv__c wkv__col${cls(d)}">${col(d)}</div>`).join("")}</div>` : ""}
      ${evs.length ? "" : empty(tx("這週沒有符合篩選的日期。", "Nothing this week matches the filters."))}</div>`;
  }

  const HERE = location.href.split(/[?#]/)[0].replace(/[^/]*$/, "");
  const icsOf = list => CALLIB.ics(list, { lang, name: tx("GEMS iGEM 2027 行事曆", "GEMS iGEM 2027"), base: HERE + "calendar.html" });
  const download = (name, text) => { const a = document.createElement("a"); a.href = URL.createObjectURL(new Blob([text], { type: "text/calendar;charset=utf-8" })); a.download = name; document.body.appendChild(a); a.click(); a.remove(); setTimeout(() => URL.revokeObjectURL(a.href), 4000); };
  const copyText = (text, btn) => { const done = () => { const old = btn.textContent; btn.textContent = tx("已複製", "Copied"); setTimeout(() => { btn.textContent = old; }, 1600); };
    try { navigator.clipboard.writeText(text).then(done, () => window.prompt(tx("複製這個網址", "Copy this address"), text)); } catch (e) { window.prompt(tx("複製這個網址", "Copy this address"), text); } };

  // One event in full. Its key goes in the address (#N07, #R-sat-2@2027-04-17) so the link can be shared.
  const evWhen = e => [e.e > e.d ? `${mdw(e.d)} – ${mdw(e.e)}` : L(e.when) && L(e.when) !== md(e.d) ? `${L(e.when)}${tx("（", " (")}${longDate(e.d)}${tx("）", ")")}` : longDate(e.d), evTime(e)].filter(Boolean).join(" · ");
  function sheetOpen(key, keepHash) {
    const e = EVK[key]; if (!e) return;
    let el = $("#sheet");
    if (!el) { el = document.createElement("div"); el.id = "sheet"; el.className = "sheet"; document.body.appendChild(el); }
    const rows = [[tx("時間", "When"), `${esc(evWhen(e))}${e.e >= TODAY ? `<small>${esc(e.d <= TODAY ? tx("今天", "today") : rel(e.d))}</small>` : ""}`], [tx("地點", "Where"), esc(L(e.where))],
      [tx("任務", "Task"), e.task ? `<a href="${esc(evTaskHref(e))}">${esc(evLabel(e))}</a>` : ""], [tx("工作類型", "Type of work"), e.group.includes("all") ? "" : esc(evGroup(e))],
      [tx("值班", "On shift"), esc((e.who || []).join(tx("、", ", ")))], [tx("通過條件", "To pass"), esc(L(e.pass))], [tx("說明", "Note"), esc(L(e.note))], [tx("連結", "Link"), e.link ? linkTo(e.link) : ""]].filter(r => r[1]);
    el.innerHTML = `<div class="sheet__box" role="dialog" aria-modal="true" aria-labelledby="sheet-t">
      <button class="sheet__x" data-evx aria-label="${tx("關閉", "Close")}">${tx("關閉", "Close")}</button>
      <p class="sheet__k"><i style="--c:${evC(e)}"></i>${[evK(e), e.optional ? tx("選做", "optional") : "", e.tentative ? tx("暫定", "provisional") : ""].filter(Boolean).map(esc).join(" · ")}</p>
      <h2 id="sheet-t">${esc(evT(e))}</h2>
      <dl>${rows.map(([k, v]) => `<dt>${esc(k)}</dt><dd>${v}</dd>`).join("")}</dl>
      <div class="sheet__a">${e.src === "node" ? `<a class="btn btn--s" href="${esc(e.href)}">${tx("在 Roadmap 看", "Open in Roadmap")}</a>` : e.src === "hw" ? `<a class="btn btn--s" href="${esc(e.href)}">${tx("看作業內容", "Open the homework")}</a>` : ""}
        <button class="btn btn--ghost btn--s" data-ics="${esc(e.key)}">${tx("加到手機行事曆", "Add to my calendar")}</button><button class="btn btn--ghost btn--s" data-copy="${esc(HERE + "calendar.html#" + e.key)}">${tx("複製連結", "Copy link")}</button></div></div>`;
    el.classList.add("is-open"); S.ev = key; carry(el);
    if (!keepHash) try { history.replaceState(null, "", "#" + key); } catch (x) {}
    $(".sheet__x", el).focus();
  }
  const sheetClose = () => { const el = $("#sheet"); if (!el || !el.classList.contains("is-open")) return; el.classList.remove("is-open"); const b = $(`[data-ev="${S.ev}"]`); S.ev = ""; try { history.replaceState(null, "", location.pathname + location.search); } catch (x) {} if (b) b.focus(); };

  const seasonFig = () => {
    if (!PHASES.length) return "";
    const nice = { phase: "phase", crunch: "crunch", trip: "trip", break: "break" };
    const bands = BANDS.filter(b => nice[b.kind]).map(b => ({ kind: b.kind, s: b.s, e: b.e, n: L(b.n) }));
    // Which dates get pinned is a judgement, so data/season.js makes it: a node with pin:true. Without any,
    // the figure draws the band alone rather than guessing.
    const gates = NODES.filter(n => n.pin && n.date >= KICK).map(n => ({ d: n.date, t: L(n.t), sub: md(n.date) }));
    return hfig("season", { bands, gates, today: TODAY >= KICK && TODAY <= LAST ? TODAY : "",
      todayLabel: tx("今天", "today"),
      kick: tx("整個賽季", "THE WHOLE SEASON"), title: tx("我們走到哪裡了", "Where we are"),
      sub: tx("每一段是一個階段，直線是不能動的日期。", "Each block is a phase; each line is a date that cannot move."),
      foot: tx("八月以後的日期暫定。詳細的里程碑在 Roadmap。", "Dates after August are provisional. The milestones themselves are on the Roadmap.") });
  };
  P.calendar = [() => head([longDate(TODAY)], tx("行事曆", "Calendar"), ""), () => sec(seasonFig()), () => {
    const kinds = calKinds(), groups = CGROUPS.filter(g => g !== "all" && EV.some(e => e.group.includes(g)));
    const tasks = [...new Set(EV.flatMap(e => (e.task ? [e.task, e.taskP] : [])).filter(Boolean))].sort();
    const mon = weekOf(S.cd), n = EV.filter(shown).length, step = { list: tx("四週", "four weeks"), month: tx("一個月", "month"), week: tx("一週", "week") }[S.cv];
    const title = S.cv === "month" ? `<h2>${esc(monthName(S.cd.slice(0, 7)))}</h2>` : S.cv === "week" ? `<h2 class="tn">${esc(md(mon))} – ${esc(md(addDays(mon, 6)))}</h2><p>${[weekLabel(mon), phaseOn(mon), offNote(mon, addDays(mon, 6))].filter(Boolean).map(esc).join(" · ")}</p>` : "";
    return sec(`<div class="bar calbar">${seg("cv", [["list", tx("清單", "List")], ["month", tx("月", "Month")], ["week", tx("週", "Week")]])}<span class="bar__gap"></span>
        <div class="calnav"><button class="btn btn--ghost btn--s" data-cgo="0">${tx("今天", "Today")}</button><button class="rnd" data-cgo="-1" aria-label="${tx(`往前${step}`, `Back one ${step}`)}">${ic("left")}</button><button class="rnd" data-cgo="1" aria-label="${tx(`往後${step}`, `Forward one ${step}`)}">${ic("right")}</button></div></div>
      ${tasks.length || groups.length ? `<div class="chips">${tasks.length ? `<select class="tsel" data-ct aria-label="${tx("任務", "Task")}"><option value="">${tx("全部任務", "All tasks")}</option>${tasks.map(id => `<option value="${esc(id)}"${id === CF.t ? " selected" : ""}>${esc(taskName(id))}</option>`).join("")}</select>` : ""}
        ${groups.length ? seg("cg", [["all", tx("全部工作", "All work")], ...groups.map(g => [g, gName(g), group(g).c])]) : ""}</div>` : ""}
      ${kinds.length > 1 ? `<div class="chips" role="group" aria-label="${tx("類型", "Kind")}">${kinds.map(k => `<button class="kc" data-ck="${k.id}" aria-pressed="${!CF.off.includes(k.id)}" style="--c:${k.c}"><i></i>${esc(L(k))}</button>`).join("")}</div>` : ""}
      ${title ? `<div class="calt">${title}</div>` : ""}
      <div class="calv calv--${S.cv}">${!EV.length ? empty(tx("行事曆的資料還沒載入。", "The calendar data has not loaded.")) : S.cv === "month" ? calMonth() : S.cv === "week" ? calWeek() : calList()}</div>
      ${CALLIB && EV.length ? `<div class="calx"><button class="btn btn--ghost btn--s" data-ics="all"${n ? "" : " disabled"}>${tx(`下載 .ics（${n} 筆）`, `Download .ics (${n})`)}</button>
        ${location.protocol === "https:" ? `<a class="btn btn--ghost btn--s" href="${esc((HERE + tx("calendar.ics", "calendar.en.ics")).replace(/^https/, "webcal"))}">${tx("訂閱", "Subscribe")}</a>` : ""}<button class="btn btn--ghost btn--s" data-copy="${esc(HERE + tx("calendar.ics", "calendar.en.ics"))}">${tx("複製訂閱網址", "Copy the feed address")}</button></div>
      <p class="note">${tx("下載的檔案只含目前篩選的日期，之後不會更新。訂閱的行事曆含全部日期，資料改了以後會自動重建，手機大約每天抓一次。兩者都不含隊員的名字。", "The download holds the dates in the current filter and does not update later. The subscribed calendar holds every date, is rebuilt when the data changes, and phones fetch it about once a day. Neither holds a member’s name.")}</p>` : ""}`, "sec--first");
  }];

  // ----- Homework -----
  const hwItem = h => { const live = hwLive(h), soon = isDate(h.assigned) && h.assigned > TODAY, how = h.submit && L(h.submit.how), to = h.submit && h.submit.link ? linkTo(h.submit.link) : "";
    return `<article class="hw tile${live ? "" : " is-closed"}${hwDone[h.id] ? " is-ticked" : ""}" id="${esc(h.id)}">
      <div class="hw__date"><b class="tn">${utc(h.due).getUTCDate()}</b><span>${esc(monthShort(h.due))}</span><small>${esc(wd(h.due))}</small></div>
      <div class="hw__body"><p class="hw__k">${typeChip(h.group)}${[live ? dueText(h.due) : tx("已截止", "Closed"), soon ? tx(`${md(h.assigned)} 發布`, `Set ${md(h.assigned)}`) : "", h.optional ? tx("選做", "Optional") : ""].filter(Boolean).map(x => `<span>${esc(x)}</span>`).join("")}</p>
        <h3>${esc(L(h.t))}</h3>${L(h.body) ? `<p>${esc(L(h.body))}</p>` : ""}
        ${how || to || h.review ? `<dl>${how || to ? `<dt>${tx("交到哪裡", "Hand in")}</dt><dd>${esc(how)} ${to}</dd>` : ""}${h.review ? `<dt>${tx("誰會看", "Read by")}</dt><dd>${whoHTML(h.review)}</dd>` : ""}</dl>` : ""}
        <label class="hw__done"><input type="checkbox" data-hw="${esc(h.id)}"${hwDone[h.id] ? " checked" : ""}>${tx("我交了", "Handed in")}</label></div></article>`; };
  P.homework = [() => { const live = HW.filter(hwLive).length; return head([live ? tx(`${live} 份還沒截止`, `${live} not yet due`) : ""], tx("作業", "Homework"), ""); },
    () => {
      const all = HW.slice().sort((a, b) => a.due.localeCompare(b.due)), live = all.filter(hwLive), closed = all.filter(h => !hwLive(h)).reverse();
      return sec(`<div class="hws">${live.length ? live.map(hwItem).join("") : empty(tx("目前沒有作業。", "Nothing is due."))}</div>
        ${closed.length ? `<details class="past" id="past"><summary>${tx(`已截止 ${closed.length} 份`, `${closed.length} closed`)}</summary><div class="hws">${closed.map(hwItem).join("")}</div></details>` : ""}
        ${all.length ? `<p class="note">${tx("「我交了」只記在這台裝置。", "“Handed in” is kept on this device only.")}</p>` : ""}`, "sec--first");
    }];

  // ----- Team -----
  const hit = (q, ...parts) => { const hay = parts.map(both).join(" ").toLowerCase(); return q.toLowerCase().split(/\s+/).filter(Boolean).every(w => hay.includes(w)); };
  const seatRow = r => { const names = Array.isArray(HOLD[r.code]) ? HOLD[r.code] : [], week = (r.week || []).filter(Boolean), bk = typeof r.backup === "string" && ROLE[r.backup] && r.backup !== r.code ? r.backup : "";
    const top = `<h4>${esc(L(r.name))}<code>${esc(r.code)}</code></h4>${L(r.own) ? `<p>${esc(L(r.own))}</p>` : ""}<small>${[names.length ? names.join("、") : tx("尚未指派", "Not yet named"), L(r.when)].filter(Boolean).map(esc).join(" · ")}</small>`;
    return week.length || bk ? `<details class="sc" id="${esc(r.code)}"><summary>${top}${ic("right")}</summary><div class="sc__b">
        ${week.length ? `<h5>${tx("每週", "Each week")}</h5><ul>${week.map(w => `<li>${esc(L(w))}</li>`).join("")}</ul>` : ""}${bk ? `<h5>${tx("不在時找", "Backup")}</h5><p>${whoHTML(bk)}</p>` : ""}</div></details>`
      : `<div class="sc" id="${esc(r.code)}"><div class="sc__s">${top}</div></div>`; };
  // Seats are listed once someone holds one; until then they stay folded, so the page does not read as if groups existed.
  const teamList = () => {
    const q = S.q.trim(), ask = ASKS.filter(a => !q || hit(q, a.q, a.a));
    const rs = ROLES.filter(r => !q || hit(q, r.code, r.name, r.own, ...(r.week || []), (Array.isArray(HOLD[r.code]) ? HOLD[r.code] : []).join(" ")));
    const gs = [...new Set([...GROUPS.map(g => g.id), ...rs.map(r => r.group)])].filter(id => rs.some(r => r.group === id)).map(group);
    const ros = ROS.filter(p => !q || hit(q, p.n)), held = ROLES.filter(r => Array.isArray(HOLD[r.code]) && HOLD[r.code].length).length;
    const roster = ros.length ? `<h2 class="h2${ask.length ? " h2--gap" : ""}" id="roster">${tx("隊員", "Members")}<span class="tn">${ros.length}</span></h2>
      <ul class="ros">${ros.map(p => `<li>${esc(p.n)}</li>`).join("")}</ul>` : "";
    const seats = gs.map(g => `<section class="grp"><h3><i style="--c:${g.c}"></i>${esc(L(g))}</h3><div class="seats">${rs.filter(r => r.group === g.id).map(seatRow).join("")}</div></section>`).join("");
    return `${ask.length ? `<h2 class="h2" id="ask">${tx("問誰", "Who to ask")}</h2><ul class="ask">${ask.map(a => `<li><h3>${esc(L(a.q))}</h3><p>${esc(L(a.a))}</p></li>`).join("")}</ul>` : ""}${roster}
      ${!gs.length ? "" : held || q ? `<div class="h2row h2--gap" id="seats"><h2 class="h2">${tx("席位", "Seats")}<span class="tn">${q ? rs.length : `${held} / ${ROLES.length}`}</span></h2>${more(SYS + "people.html", tx("系統網站", "System site"), 1)}</div><div class="grps">${seats}</div>`
        : `<details class="past past--gap" id="seats"><summary>${tx(`${ROLES.length} 個席位，都還沒有人`, `${ROLES.length} seats, none held yet`)}</summary><div class="grps">${seats}</div></details>`}
      ${!ask.length && !gs.length && !ros.length ? empty(q ? tx("找不到。", "Nothing found.") : tx("尚未開放", "Not open yet")) : ""}`;
  };
  P.team = [() => head([ROS.length ? tx(`${ROS.length} 位隊員`, `${ROS.length} members`) : ""], tx("團隊", "Team"), ""),
    () => sec(`<div class="bar"><input class="q" type="search" data-q value="${esc(S.q)}" placeholder="${tx("搜尋", "Search")}" aria-label="${tx("搜尋", "Search")}" autocomplete="off"></div><div id="list">${teamList()}</div>`, "sec--first")];

  // ----- Attributions -----
  P.roadmap = []; P.research = [];   // rendered by assets/core.js into #core
  P.project = []; P.proposal = []; P.tasks = []; P.weekly = []; P.training = []; P.lab = []; P.start = []; P.me = []; P.deliverables = []; P.runs = []; P.write = []; P.direction = [];   // each rendered by its own script (assets/<page>.js) into <section id="page">
  // Where credit is actually recorded, drawn above the board into <section id="pre"> on attributions.html.
  // It is the first thing on the page while the board is still empty, because at that point the page's job is
  // not to show a record but to tell a student how one gets made. Once the board has weeks, this moves below it.
  // Figures come from assets/fig.js, drawn in S.lang. A name that is not a figure draws nothing, so every
  // figure on these pages is an addition to prose that already stands on its own.
  const FIGLIB = () => (typeof HubFig === "object" && HubFig ? HubFig : null);
  let HFIGN = 0;
  function hfig(name, data) {
    const F = FIGLIB(); if (!F || !name || !F.has(name) || !F.figure) return "";
    const f = F.figure(name, lang, data); if (!f || !f.svg) return "";
    HFIGN += 1;
    return `<figure class="hfig">
      <div class="hfig__s">${f.svg}</div>
      <p class="hfig__swipe">${tx("← 左右滑動看完整張圖", "Swipe sideways for the whole figure")}</p>
      <figcaption class="hfig__cap"><b>${tx("圖", "Fig.")} ${HFIGN} |</b> ${esc(f.title)}${f.caption ? `<details class="figmore"><summary>${tx("圖說", "Legend")}</summary><p>${esc(f.caption)}</p></details>` : ""}</figcaption>
    </figure>`;
  }
  const hcover = (kind, c) => { const F = FIGLIB(); return F && F.cover ? F.cover(kind, c) : hglyph(kind, c); };
  const hglyph = (kind, c) => { const F = FIGLIB(); return F && F.glyph ? F.glyph(kind, c) : ""; };

  const creditsLede = () => {
    const F = ext("HubFindings"), fs = F ? safeCall(() => F.summary(TODAY)) : null;
    const wl = LINK["attr-weekly"];
    // Three routes, one row each: the row is the link. The long how-to for each waits in the fold below.
    const where = [
      { c: "var(--blue)", t: tx("每週貢獻紀錄", "Weekly Attribution"), s: tx("週六 14:45 · 大教室 · 自己的分頁", "Sat 14:45 · big room · your own tab"),
        d: tx("每週六 14:45 在大教室，自己填：這週做了什麼、和誰一起、work 的連結。一週一份文件，每個人一個分頁。", "At 14:45 each Saturday in the big room, you fill in your own: what you did this week, who with, a link to the work. One document a week, one tab each."),
        href: wl ? wl.url || "links.html#attr-weekly" : "", out: !!(wl && wl.url), go: tx("打開這一週", "Open this week") },
      { c: "var(--violet, #7C5CFF)", t: tx("研究貢獻", "Research Attribution"), s: tx("讀到有用的，就做一張卡", "One card per useful thing you read"),
        d: tx("讀到有用的東西，就做一張卡：你弄懂了什麼、團隊因此可以做什麼。卡會出現在研究發現那一頁。", "When you read something useful, make a card: what you figured out and what the team can do about it. The cards show up on the Research page."),
        href: "research.html", go: tx("研究發現", "Findings"),
        n: fs && !fs.empty ? tx(`${fs.total} 個發現 · ${fs.people} 人`, `${fs.total} findings · ${fs.people} people`) : "" },
      { c: "var(--green, #00A86B)", t: tx("任務", "Tasks"), s: tx("第一批 1/30 公布", "First tasks out 30 Jan"),
        d: tx("第一階段的任務 1/30 公布。認領了什麼、做完了什麼，都會留在紀錄裡。", "The first tasks are published on 30 Jan. What you claim and what you finish stays on the record."),
        href: "roadmap.html", go: "Roadmap" }
    ];
    const row = w => { const body = `<i style="background:${w.c}"></i><b>${esc(w.t)}</b><span>${esc(w.s)}</span>${w.n ? `<strong>${esc(w.n)}</strong>` : ""}${w.href ? `<em>${esc(w.go)} ${w.out ? "↗" : "→"}</em>` : ""}`;
      return `<li>${w.href ? `<a href="${esc(w.href)}"${w.out ? EXT : ""}>${body}</a>` : `<div>${body}</div>`}</li>`; };
    return sec(`<div class="ph ph--tight"><p class="eyebrow">${tx("貢獻", "Growth")}</p>
      <h1 class="h1">${tx("你做的事，怎麼被記下來", "How what you do gets recorded")}</h1>
      <p class="lede">${tx("每週記一次，只記做了什麼：不放成績、不放評語，也不放誰沒交。", "Recorded weekly, and only what was done: no grades, no reviews, no list of who has not handed in.")}</p></div>
      ${hfig("findings")}
      <ul class="gro">${where.map(row).join("")}</ul>
      <details class="lg gro__why" id="why"><summary class="lg__h"><h2>${tx("為什麼每週記，三條路怎麼走", "Why weekly, and how each route works")}</h2></summary>
        <p>${tx("iGEM 要每一隊在 wiki 凍結前交一份 Attributions：誰做了什麼、哪裡有人幫忙。十月才回想，只會剩下模糊的功勞，對做最多的人最不公平。所以我們每週記。",
          "Before the wiki freezes, iGEM asks every team for an Attributions page: who did what, and where they had help. Reconstructing it in October leaves everyone with the same vague credit, which is least fair to whoever did the most. So we record it weekly.")}</p>
        <dl>${where.map(w => `<dt>${esc(w.t)}</dt><dd>${esc(w.d)}</dd>`).join("")}</dl>
        <p>${tx("wiki 凍結前，這些紀錄會整理成正式的 Attributions 頁，送出前每個人先確認自己那一行。誰負責哪一塊，看", "Before the wiki freezes, this record becomes the official Attributions page, and each member checks their own line before it ships. For who owns which area, see")} <a href="team.html">${tx("團隊", "Team")}</a>${tx("。", ".")}</p>
      </details>`, "sec--first");
  };
  // Below the board. A kind of outside help is drawn once it has an entry; with none, the section is not drawn.
  // What the site is built from waits under its title.
  P.credits = [
    () => { const got = OUT.map(o => ({ o, items: (Array.isArray(o.items) ? o.items : []).filter(x => x && x.who) })).filter(x => x.items.length);
      return got.length ? sec(`<h2 class="h2" id="outside">${tx("隊外的協助", "Help from outside the team")}</h2>
      <ul class="out">${got.map(({ o, items }) => `<li><h3>${esc(L(o.t))}</h3><ul>${items.map(x => `<li><b>${esc(L(x.who))}</b> ${esc(L(x.what))}${x.when ? ` <span class="muted">· ${esc(x.when)}</span>` : ""}</li>`).join("")}</ul></li>`).join("")}</ul>
      <details class="figmore gro__fine"><summary>${tx("寫名字的規則", "The rule on names")}</summary><p>${tx("要寫出一個人的名字，先要有對方同意的紀錄。", "Naming a person here needs their recorded consent first.")}</p></details>`) : ""; },
    () => CRED.length ? sec(`<details class="lg" id="built"><summary class="lg__h"><h2>${tx("這個網站用了什麼", "What this site is built from")}</h2><span class="tn">${CRED.length}</span></summary><ul class="out">${CRED.map(c => `<li><h3>${esc(L(c.t))}</h3><p>${esc(L(c.d))}</p>${c.url ? `<p>${more(c.url, c.url.replace(/^https:\/\//, "").replace(/\/$/, ""), 1)}</p>` : ""}</li>`).join("")}</ul></details>`) : ""];

  // ----- Links -----
  const linkList = () => {
    const q = S.q.trim(), ok = l => (!q || hit(q, l.t, l.d, driveNote(L(l.t)), l.id, l.kind)) && (S.lg === "all" || (S.lg === "pins" ? isPinned(l) : l.g === S.lg));
    const known = LGROUPS.map(g => g.id), rest = LNK.some(l => !known.includes(l.g)) ? [{ id: "", name: { zh: "其他", en: "Other" } }] : [];
    const gs = S.lg === "pins" ? [{ id: "pins", name: { zh: "我的常用", en: "My quick links" } }] : [...LGROUPS, ...rest];
    // Ninety links at once is six screens. With everything showing, the first group is open and the others wait
    // under their name and a count; a search or a single group opens whatever matches.
    let first = true;
    return gs.map(g => { const ls = LNK.filter(l => ok(l) && (g.id === "pins" || l.g === g.id || (!g.id && !known.includes(l.g))));
      if (!ls.length) return "";
      const open = !!q || S.lg !== "all" || first; first = false;
      return `<details class="lg" id="g-${esc(g.id)}"${open ? " open" : ""}><summary class="lg__h"><h2>${esc(L(g.name))}</h2><span class="tn">${ls.length}</span></summary><ul class="lks">${ls.map(l => linkRow(l, 1)).join("")}</ul></details>`; }).join("")
      || empty(tx("找不到。", "Nothing found."));
  };
  P.links = [() => { const soon = LNK.filter(l => !l.url && !l.gone).length; return head([tx(`${LNK.length} 個連結`, `${LNK.length} links`), soon ? tx(`${soon} 個尚未開放`, `${soon} not open yet`) : ""], tx("連結", "Links"), ""); },
    () => sec(`<div class="bar"><input class="q" type="search" data-q value="${esc(S.q)}" placeholder="${tx("搜尋", "Search")}" aria-label="${tx("搜尋", "Search")}" autocomplete="off">${seg("lg", [["all", tx("全部", "All")], ["pins", tx("常用", "Starred")], ...LGROUPS.map(g => [g.id, L(g.name)])])}</div>
      <div id="list">${linkList()}</div>`, "sec--first")];

  // ----- Reference (guide.html): what no other page holds. IDs, file names, the Hub Sheet tabs, the gates and the rules,
  // all from what the System site publishes (data/season.js). The weekly routine, the record list and the tool list
  // are not drawn: Start here, Weekly and Links say those now. A synced line that still describes the earlier
  // workflow (rows in a Hub Tasks tab, the gallery, a rotating secretary) is left out until the source is fixed.
  const OLDFLOW = /Hub Tasks|Tasks[、,]|gallery|書記|secretar|組別週會/i;
  const current = (...parts) => !OLDFLOW.test(parts.map(both).join(" "));
  const REF_TABS = () => sea("hubTabs").filter(h => h.tab && h.tab !== "Tasks" && current(h.why));
  const REF_RULES = () => sea("principles").filter(x => x.t && current(x.t, x.d));
  const REF_GATES = () => sea("gates").filter(x => x.t && current(x.t, x.rule));
  const REF_IDS = () => (Array.isArray(SEA.ids) ? SEA.ids : []).filter(r => Array.isArray(r) && r[0]);
  // The ids this site's own pages use, each with the page that lists them. Written here because no data file holds them.
  const SITE_IDS = [
    ["K001", "任務", "Task", "tasks.html"], ["T0101", "Roadmap 任務", "Roadmap task", "roadmap.html"], ["N04", "里程碑", "Milestone", "roadmap.html#milestones"],
    ["D001", "交付物", "Deliverable", "deliverables.html"], ["HW01", "作業", "Homework", "homework.html"], ["RQ01", "研究問題", "Research question", "research.html"],
    ["A1", "系統的組成", "Part of the system", "project.html"], ["U1", "還不知道的事", "Open question", "project.html"], ["H1", "目前的假設", "Assumption", "project.html"], ["C1", "候選題目", "Candidate topic", "project.html"], ["R01", "Rubric 的列", "Rubric row", "proposal.html#rubric"],
    ["P01", "Protocol", "Protocol", "lab.html"], ["G01", "設備", "Equipment", "lab.html"], ["O01", "採購", "Order", "lab.html"],
    ["C01", "Construct", "Construct", "runs.html"], ["R001", "實驗", "Run", "runs.html"]];
  const G = [
    ["site", ["本站的編號", "IDs on this site"], () => `<h2 class="h2">${tx("本站的編號", "IDs on this site")}<span class="tn">${SITE_IDS.length}</span></h2>
      <ul class="ids ids--site">${SITE_IDS.map(([c, zh, en, href]) => `<li><code>${c}</code><h3><a href="${href}">${tx(zh, en)}</a></h3></li>`).join("")}</ul>`],
    ["ids", ["Hub 試算表的 ID", "Hub Sheet IDs"], () => { const ids = REF_IDS(), ch = sea("chains").filter(c => Array.isArray(c.ids)); return ids.length ? `<h2 class="h2">${tx("Hub 試算表的 ID", "Hub Sheet IDs")}<span class="tn">${ids.length}</span></h2>
      ${ch.length ? `<div class="chains">${ch.map(c => `<p><b>${esc(L(c.name))}</b>${c.ids.map(x => `<code>${esc(x)}</code>`).join("<span>→</span>")}</p>`).join("")}</div>` : ""}
      <ul class="ids">${ids.map(r => `<li><code>${esc(r[0])}</code><h3>${esc(L(r[1]))}</h3>${r[3] ? `<p>${esc(r[3])}</p>` : ""}</li>`).join("")}</ul>` : ""; }],
    ["names", ["檔名", "File names"], () => { const parts = [["var(--blue)", "20270412", tx("日期", "Date"), tx("年月日八碼", "Eight digits")], ["var(--green)", "R0412", "ID", tx("屬於哪一筆紀錄", "The record it belongs to")], ["var(--violet)", "label", tx("標籤", "Label"), tx("幾個英文字，用連字號", "A few words, hyphenated")], ["var(--amber)", "v2", tx("版本", "Version"), tx("改了就加一，不寫 final", "Add one per change, never “final”")]];
      return `<div class="h2row"><h2 class="h2">${tx("檔名", "File names")}</h2><span class="more">${linkTo("file-rules", "File Rules")}</span></div>
      <div class="tile"><p class="name__ex">${parts.map(([c, ex]) => `<i style="--c:${c}">${ex}</i>`).join("<u>_</u>")}</p><div class="name__k">${parts.map(([c, , k, d]) => `<p><b><i style="--c:${c}"></i>${esc(k)}</b>${esc(d)}</p>`).join("")}</div></div>`; }],
    ["tabs", ["Hub 分頁", "Hub tabs"], () => { const t = REF_TABS(); return t.length ? `<div class="h2row"><h2 class="h2">${tx("Hub 試算表的分頁", "Hub Sheet tabs")}<span class="tn">${t.length}</span></h2><span class="more">${linkTo("hubsheet", tx("Hub 試算表", "Hub Sheet"))}</span></div>
      <ul class="ids ids--tab">${t.map(h => `<li><h3>${esc(h.tab)}</h3><p>${esc(L(h.why))}</p></li>`).join("")}</ul>` : ""; }],
    ["gates", ["關卡", "Gates"], () => { const g = REF_GATES(); return g.length ? `<h2 class="h2">${tx("關卡", "Gates")}<span class="tn">${g.length}</span></h2>
      <ol class="rules">${g.map(x => `<li><h3>${esc(L(x.t))}</h3><p>${esc(L(x.rule))}</p></li>`).join("")}</ol>` : ""; }],
    ["rules", ["規則", "Rules"], () => { const p = REF_RULES(); return p.length ? `<div class="h2row"><h2 class="h2">${tx("規則", "Rules")}<span class="tn">${p.length}</span></h2>${more(SYS + "system.html", tx("系統網站", "System site"), 1)}</div>
      <ol class="rules">${p.map(x => `<li><h3>${esc(L(x.t))}</h3><p>${esc(L(x.d))}</p></li>`).join("")}</ol>` : ""; }]
  ];
  P.guide = [() => {
    const parts = G.map(([id, name, fn]) => ({ id, name, html: safe(fn, "guide#" + id) })).filter(p => p.html);
    return head([], tx("參考", "Reference"), "")
      + (parts.length ? `<div class="subnav"><div>${parts.map(p => `<a href="#${p.id}">${esc(tx(...p.name))}</a>`).join("")}</div></div>${parts.map(p => `<section class="gsec" id="${p.id}"><div class="wrap">${p.html}</div></section>`).join("")}` : sec(empty(tx("尚未開放", "Not open yet"))));
  }];

  // ================= search =================
  // One list of everything that has an address. Results come grouped by kind with a count; what is on the page
  // you are on comes first; Enter opens the first result. A kind's heading shows all of that kind.
  let INDEX = null;
  const KIND = { page: ["頁面", "Pages"], find: ["研究發現", "Findings"], task: ["任務", "Tasks"], date: ["日期", "Dates"], node: ["里程碑", "Milestones"], hw: ["作業", "Homework"], news: ["週報", "Weekly"], train: ["訓練", "Training"], proto: ["Protocol", "Protocols"], run: ["實驗", "Experiments"], deliv: ["交付物", "Deliverables"], proj: ["題目", "Project"], prop: ["題目提案", "Proposal"], rtask: ["Roadmap", "Roadmap"],
    link: ["連結", "Links"], member: ["隊員", "Members"], seat: ["席位", "Seats"], ask: ["問誰", "Who to ask"], id: ["ID", "IDs"], rec: ["Hub 分頁", "Hub tabs"], rule: ["規則", "Rules"] };
  const FILE = () => location.pathname.split("/").pop() || "index.html";
  function buildIndex() {
    const E = [], add = (k, t, s, href, hay, ext, id) => { if (t) E.push({ k, t, s, href, ext, id, hay: `${t} ${s} ${hay || ""}`.toLowerCase() }); };
    NAV.concat(MORE).forEach(p => add("page", L(p), "", p.href, `${p.zh} ${p.en}${p.k === "guide" ? " 指南 guide" : ""}`));
    DIRPAGES.forEach(p => add("page", L(p), tx("研究方向", "Research direction"), p.href, `${p.zh} ${p.en} ${p.id} 方向 direction research 研究`));
    // Findings are searchable wherever assets/research.js is loaded: a student looking for "光遺傳" or a number
    // should land on the card that holds it, not have to remember which week it was posted in.
    const FDs = ext("HubFindings");
    if (FDs) safeCall(() => FDs.list().forEach(f => add("find", L(f.head), [f.by, f.src, md(f.wk)].filter(Boolean).join(" · "), `research.html#${f.id}`,
      `${both(f.head)} ${both(f.got)} ${both(f.so)} ${f.src} ${f.by} ${f.with.join(" ")} ${f.deck} ${f.kind}`)));
    NODES.forEach(n => add("node", L(n.t), `${nodeWhen(n)}${L(n.pass) ? " · " + L(n.pass) : ""}`, `roadmap.html#${n.n}`, `${n.n} ${both(n.t)} ${both(n.pass)} ${both(n.owner)} ${both(n.dl)}`));
    HW.forEach(h => add("hw", L(h.t), dueText(h.due, true), `homework.html#${h.id}`, `${both(h.t)} ${both(h.body)}`));
    const pick = {}; EV.forEach(e => { if (e.src === "cal") pick[e.key] = e; else if (e.src === "rep" && (!pick[e.series] || pick[e.series].d < TODAY)) pick[e.series] = e; });
    Object.values(pick).forEach(e => add("date", evT(e), `${mdw(e.d)} · ${evMeta(e)}`, evHref(e), `${both(e.t)} ${both(e.where)} ${both(e.note)} ${e.task} ${both(e.taskT)}`));
    const WKs = ext("HubWeekly"), TKs = ext("HubTasks");
    if (WKs) { safeCall(() => WKs.notices(TODAY).forEach(a => add("news", L(a.t), `${md(a.d)}${L(a.body) ? " · " + L(a.body) : ""}`, `weekly.html#${a.week}`, `${both(a.t)} ${both(a.body)}`)));
      safeCall(() => WKs.posts().forEach(p => add("news", L(p.theme) || md(p.week), md(p.week), `weekly.html#${p.week}`, `${both(p.theme)} ${both(p.note)} ${p.decided.map(d => both(d.t)).join(" ")} ${p.next.map(n => both(n.t)).join(" ")} ${p.did.map(both).join(" ")}`))); }
    if (TKs) safeCall(() => TKs.list().forEach(t => add("task", `${t.id} · ${L(t.t)}`, [L(t.done), t.who.join("、")].filter(Boolean).join(" · "), `tasks.html#${t.id}`, `${both(t.t)} ${both(t.done)} ${t.who.join(" ")} ${t.type}`)));
    // The project and the roadmap need only their data file on the page; project.js, where loaded, has already checked the entries.
    const PJ = safeCall(() => ext("HubProject").get()) || obj(() => PROJECT, null);
    if (PJ) { const rows = k => (Array.isArray(PJ[k]) ? PJ[k] : []).filter(x => x && typeof x.id === "string" && x.id && L(x.t));
      if (L(PJ.name) || L(PJ.line)) add("proj", L(PJ.name) || tx("題目", "Project"), L(PJ.line), "project.html", `${both(PJ.name)} ${both(PJ.line)} ${both(PJ.problem)} ${both(PJ.approach)}`);
      [["parts", "d"], ["unknowns", "how"], ["claims", "evidence"], ["candidates", ""]].forEach(([k, sub]) => rows(k).forEach(x => add("proj", `${x.id} · ${L(x.t)}`, sub ? L(x[sub]) : "", `project.html#${x.id}`, `${both(x.t)} ${sub ? both(x[sub]) : ""}`))); }
    // The proposal needs only data/proposal.js, which every page loads: the written parts, the rubric rows and the directions.
    const PP = obj(() => PROPOSAL, null);
    if (PP) { const li = k => (Array.isArray(PP[k]) ? PP[k] : []).filter(x => x && typeof x.id === "string" && x.id);
      li("sections").forEach(x => add("prop", L(x.t), L(x.d), `proposal.html#${x.id}`, `${x.id} ${both(x.t)} ${both(x.d)}`));
      li("rows").forEach(x => { if (typeof x.t === "string") add("prop", [x.t, x.zh].filter(Boolean).join(" · "), L(x.ask), `proposal.html#${x.id}`, `${x.id} rubric ${both(x.ask)}`); });
      li("directions").forEach(x => add("prop", L(x.t), L(x.note) || tx("題目方向", "Topic direction"), `proposal.html#${x.id}`, `${x.id} ${both(x.t)} ${both(x.note)}`)); }
    // read again here: on some pages data/roadmap.js comes after this file, and the index is built at the first search
    const rm = liveD(obj(() => ROADMAP, null));
    (rm && Array.isArray(rm.tasks) ? rm.tasks : []).forEach(t => { if (t && t.id && L(t.t)) add("rtask", `${t.id} · ${L(t.t)}`, isDate(t.s) && isDate(t.e) ? `${md(t.s)} – ${md(t.e)}` : "", `roadmap.html#${t.id}`, `${both(t.t)} ${t.n || ""}`); });
    // The pages below add themselves only where their own script is loaded; tasks and weekly posts load on every page.
    const each = (k, get, f) => { const H = ext(k); if (H) safeCall(() => get(H).forEach(x => { if (x && x.id) f(x); })); };
    each("HubTraining", H => H.modules(), m => add("train", L(m.t), L(m.goal), `training.html#${m.id}`, `${m.id} ${both(m.t)} ${both(m.goal)}`));
    each("HubLab", H => H.protocols(), x => add("proto", `${x.id} · ${L(x.t)}`, L(x.use), `lab.html#${x.id}`, `${both(x.t)} ${both(x.use)}`));
    each("HubDeliverables", H => H.items(), x => add("deliv", `${x.id} · ${L(x.t)}`, L(x.need), `deliverables.html#${x.id}`, `${both(x.t)} ${both(x.need)}`));
    each("HubRuns", H => H.constructs().concat(H.runs()), x => add("run", `${x.id} · ${L(x.t)}`, L(x.what) || L(x.aim), `runs.html#${x.id}`, `${both(x.t)} ${both(x.what)} ${both(x.aim)}`));
    LNK.forEach(l => add("link", L(l.t), linkD(l) || (l.url ? l.url.replace(/^https?:\/\//, "") : ""), l.url || `links.html#${l.id}`, `${both(l.t)} ${both(l.d)} ${l.id} ${l.kind}`, !!l.url, l.id));
    ROLES.forEach(r => add("seat", `${L(r.name)} · ${r.code}`, L(r.own), `team.html#${r.code}`, `${both(r.name)} ${both(r.own)} ${(r.week || []).map(both).join(" ")}`));
    ROS.forEach(p => add("member", p.n, "", "team.html#roster"));
    ASKS.forEach(a => add("ask", L(a.q), L(a.a), "team.html#ask", `${both(a.q)} ${both(a.a)}`));
    SITE_IDS.forEach(([c, zh, en, href]) => add("id", `${c} · ${tx(zh, en)}`, tx("本站的編號", "IDs on this site"), "guide.html#site", `${zh} ${en}`));
    REF_IDS().forEach(r => add("id", `${r[0]} · ${L(r[1])}`, r[3] || tx("Hub 試算表", "Hub Sheet"), "guide.html#ids", both(r[1])));
    REF_TABS().forEach(h => add("rec", h.tab, L(h.why), "guide.html#tabs", both(h.why)));
    REF_RULES().forEach(p => add("rule", L(p.t), L(p.d), "guide.html#rules", `${both(p.t)} ${both(p.d)}`));
    REF_GATES().forEach(g => add("rule", L(g.t), L(g.rule), "guide.html#gates", `${both(g.t)} ${both(g.rule)}`));
    return E;
  }
  const PAL_N = 5;   // rows a kind shows before its heading is asked for the rest
  const pal = { q: "", f: "", i: 0, res: [] };
  function palSearch() {
    INDEX = INDEX || buildIndex();
    const ws = pal.q.toLowerCase().split(/\s+/).filter(Boolean), here = FILE(), on = e => !e.ext && e.href.split("#")[0] === here;
    let hits;
    if (!ws.length) {
      const up = NODES.filter(n => n.date >= TODAY).slice(0, 3).map(n => `roadmap.html#${n.n}`);
      hits = INDEX.filter(e => pal.f ? e.k === pal.f : e.k === "page" || up.includes(e.href) || (e.k === "link" && isPinned(LINK[e.id]))).map(e => ({ e, sc: 0 }));
    } else {
      hits = INDEX.map(e => { let sc = on(e) ? 100 : 0; const t = e.t.toLowerCase();
        for (const w of ws) { if (!e.hay.includes(w)) return null; sc += t.startsWith(w) ? 4 : t.includes(w) ? 3 : 1; }
        return { e, sc }; }).filter(Boolean);
    }
    // Groups: the kind with the best hit first (a hit on this page outranks any other); the index order breaks ties.
    const by = {}; hits.forEach(h => { (by[h.e.k] = by[h.e.k] || []).push(h); });
    const order = Object.keys(KIND).filter(k => by[k]).map(k => { by[k].sort((a, b) => b.sc - a.sc); return k; });
    if (ws.length) order.sort((a, b) => by[b][0].sc - by[a][0].sc);
    if (pal.f && !by[pal.f]) pal.f = "";
    const show = pal.f ? [pal.f] : order;
    pal.res = []; let html = "";
    show.forEach(k => { const all = by[k], rows = pal.f ? all.slice(0, 80) : all.slice(0, PAL_N), rest = all.length - rows.length;
      html += `<div class="pal__g"><h3>${esc(tx(...KIND[k]))}<span class="tn">${all.length}</span></h3>${pal.f ? `<button data-pf="">${tx("全部結果", "All results")}</button>` : rest > 0 ? `<button data-pf="${k}">${tx(`再 ${rest} 筆`, `${rest} more`)}</button>` : ""}</div>`
        + rows.map(({ e }) => { const i = pal.res.push(e) - 1; return `<a class="pal__r${i === pal.i ? " is-on" : ""}" href="${esc(e.href)}"${e.ext ? EXT : ""} data-i="${i}"><div><b>${esc(e.t)}</b>${e.s ? `<small>${esc(e.s)}</small>` : ""}</div>${e.ext ? "<em>↗</em>" : on(e) ? `<em>${tx("這一頁", "This page")}</em>` : ""}</a>`; }).join(""); });
    pal.i = Math.min(pal.i, Math.max(0, pal.res.length - 1));
    $("#pal-list").innerHTML = html || `<p class="pal__none">${tx("找不到。", "Nothing found.")}</p>`;
    $$("#pal-list .pal__r").forEach((r, i) => r.classList.toggle("is-on", i === pal.i));
    $("#pal-count").textContent = ws.length && hits.length ? tx(`${hits.length} 筆`, `${hits.length} ${hits.length === 1 ? "result" : "results"}`) : "";
    carry($("#pal-list"));
    const cur = $(".pal__r.is-on"); if (cur && pal.i) cur.scrollIntoView({ block: "nearest" }); else $("#pal-list").scrollTop = 0;
  }
  function palOpen(q) {
    let el = $("#pal");
    if (!el) { el = document.createElement("div"); el.id = "pal"; el.className = "pal"; document.body.appendChild(el); }
    el.innerHTML = `<div class="pal__box" role="dialog" aria-modal="true" aria-label="${tx("搜尋", "Search")}"><div class="pal__in">${ic("search")}<input id="pal-q" type="search" autocomplete="off" spellcheck="false" placeholder="${tx("搜尋", "Search")}" aria-label="${tx("搜尋", "Search")}"><span class="pal__n tn" id="pal-count" aria-live="polite"></span><button data-palx aria-label="${tx("關閉", "Close")}">${tx("關閉", "Close")}</button></div>
      <div class="pal__list" id="pal-list"></div></div>`;
    el.classList.add("is-open"); pal.q = q || ""; pal.i = 0; pal.f = "";
    const inp = $("#pal-q"); inp.value = pal.q; inp.focus(); palSearch();
  }
  const palClose = () => { const el = $("#pal"); if (el && el.classList.contains("is-open")) { el.classList.remove("is-open"); const b = $("[data-find]"); if (b) b.focus(); } };
  const palGo = e => { if (!e) return; palClose(); if (e.ext) window.open(e.href, "_blank", "noopener"); else if (e.href.split("#")[0] === FILE()) { location.hash = e.href.split("#")[1] || ""; gotoHash(); } else location.href = keep(e.href); };

  // ================= render and events =================
  function safe(fn, name) {
    try { return fn(); } catch (e) { if (window.console) console.error("[hub] " + name, e); document.documentElement.dataset.err = name;
      return `<div class="wrap"><p class="warn">${tx("這一段顯示不出來", "This part could not be shown")} (${esc(name)}: ${esc(e && e.message)})</p></div>`; }
  }
  function render() {
    safe(shell, "shell");
    HFIGN = 0;
    $("#main").innerHTML = problems() + (P[PAGE] || P.home).map((f, i) => safe(f, `${PAGE}#${i + 1}`)).join("");
    const pre = $("#pre"); if (pre) { pre.innerHTML = PAGE === "credits" ? safe(creditsLede, "credits#lede") : ""; carry(pre); }
    carry($("#nav")); carry($("#main")); carry($("#foot"));
    const cur = $(".nav__links [aria-current]"); if (cur) cur.parentElement.scrollLeft = cur.offsetLeft - (cur.parentElement.clientWidth - cur.offsetWidth) / 2;
    const links = $(".nav__links"); if (links) links.addEventListener("scroll", navEdges, { passive: true });
    navEdges(); fitBands(); fitMap();
    if (S.ev && $("#sheet.is-open")) sheetOpen(S.ev, 1);
    $$(".rb, .sm").forEach(el => { const t = $(".rb__today, .sm__today", el); if (t) el.scrollLeft = t.offsetLeft - el.clientWidth / 2; });
  }
  // Today's two columns. 本週要做的 opens the left one and the number to watch the right one; the other tiles are split
  // so the two columns end as level as they can, each column keeping the reading order. It runs before the first paint, so nothing moves
  // on screen. On a phone the columns are one list and --o is the order.
  function balance() {
    const box = $(".cols--t"); if (!box) return;
    const a = box.children[0], b = box.children[1], tiles = $$(".tile", box);
    if (!tiles[0].style.getPropertyValue("--o")) tiles.map((t, i) => [+(/\bo(\d)\b/.exec(t.className) || [0, 9])[1], i, t]).sort((x, y) => x[0] - y[0] || x[1] - y[1]).forEach((x, i) => x[2].style.setProperty("--o", i + 1));
    if (!b || matchMedia("(max-width: 900px)").matches) return;
    tiles.sort((x, y) => x.style.getPropertyValue("--o") - y.style.getPropertyValue("--o")).forEach(t => t.remove());
    // Each free tile is measured in both columns (they differ in width); with at most six of them every split is tried.
    const fixed = t => (t.classList.contains("o1") ? a : t.classList.contains("o2") ? b : null), free = tiles.filter(t => !fixed(t)).slice(0, 6), GAP = 20;
    tiles.forEach(t => { const c = fixed(t); if (c) c.appendChild(t); });
    const ha = a.children.length ? a.offsetHeight + GAP : 0, hb = b.children.length ? b.offsetHeight + GAP : 0;
    const h = free.map(t => [a, b].map(c => { c.appendChild(t); const v = t.offsetHeight + GAP; t.remove(); return v; }));
    let best = 0, gap = Infinity;
    for (let m = 0; m < 1 << free.length; m++) { let x = ha, y = hb; free.forEach((t, i) => { if (m >> i & 1) y += h[i][1]; else x += h[i][0]; }); if (Math.abs(x - y) < gap) { gap = Math.abs(x - y); best = m; } }
    tiles.forEach(t => { const i = free.indexOf(t); if (!fixed(t)) (i >= 0 && best >> i & 1 ? b : a).appendChild(t); });
  }
  let balT = 0, edgeT = 0;
  addEventListener("resize", () => { clearTimeout(edgeT); edgeT = setTimeout(() => { navEdges(); fitBands(); fitMap(); }, 120); });
  if (PAGE === "home") addEventListener("resize", () => { clearTimeout(balT); balT = setTimeout(balance, 120); });
  function gotoHash() {
    let h = ""; try { h = decodeURIComponent(location.hash.slice(1)); } catch (e) {}
    if (!h) return;
    if (PAGE === "calendar") {
      const m = /^([dw])=(\d{4}-\d\d-\d\d)$/.exec(h), e = EVK[h], t = /^t=(.+)$/.exec(h);
      if (t && EV.some(x => taskHit(x, t[1]))) { CF.t = t[1]; saveCF(); calFocus(true); render(); }
      else if (m && isDate(m[2])) { S.cd = S.sel = m[2]; if (m[1] === "w") S.cv = "week"; render(); }
      else if (e) { S.cd = S.sel = e.d < TODAY && e.e >= TODAY ? TODAY : e.d; render(); sheetOpen(h, 1); }
      return;
    }
    if ((PAGE === "team" || PAGE === "links") && (S.q || S.lg !== "all")) { S.q = ""; S.lg = "all"; render(); }
    if (PAGE === "guide" && ({ weekly: 1, where: 1, records: 1, tools: 1 })[h]) return;   // parts of the old Guide that are gone
    const el = document.getElementById(h); if (!el) return;
    for (let d = el.closest("details"); d; d = d.parentElement && d.parentElement.closest("details")) d.open = true;
    el.scrollIntoView({ block: el.classList.contains("gsec") || el.tagName === "DETAILS" ? "start" : "center" });
    $$(".flash").forEach(x => x.classList.remove("flash"));
    if (!el.classList.contains("gsec")) el.classList.add("flash");
  }
  const repaintList = () => { const el = $("#list"); if (el) { el.innerHTML = PAGE === "team" ? teamList() : linkList(); carry(el); } };

  document.addEventListener("click", e => {
    const el = e.target.closest("[data-lang],[data-find],[data-set],[data-staffx],[data-pin],[data-pf],[data-palx],[data-ev],[data-evx],[data-day],[data-cgo],[data-ck],[data-cmore],[data-ics],[data-copy],.pal__r,.pal,.sheet");
    if (!el) return;
    const d = el.dataset;
    if (d.lang) { lang = d.lang; store.set("lang", lang); INDEX = null;
      if (QS.has("lang")) { QS.set("lang", lang); const q = new URLSearchParams(location.search); q.set("lang", lang); try { history.replaceState(null, "", location.pathname + "?" + q + location.hash); } catch (x) {} }
      render(); }
    else if ("find" in d) palOpen();
    else if (d.set) { const [k, v] = d.set.split(":"); S[k] = v; if (k === "lg") { repaintList(); $$(`[data-set^="${k}:"]`).forEach(b => b.setAttribute("aria-pressed", b.dataset.set === d.set)); } else { if (k === "cv" || k === "cg") { CF.g = S.cg; saveCF(); if (k === "cg") calFocus(false); } render(); } }
    else if (d.ev) sheetOpen(d.ev);
    else if ("evx" in d || (el.classList.contains("sheet") && e.target === el)) sheetClose();
    else if (d.day) { S.sel = d.day; if (S.cv === "week" || d.day.slice(0, 7) !== S.cd.slice(0, 7)) S.cd = d.day; render(); const b = $(`[data-day="${d.day}"]`); if (b) b.focus({ preventScroll: true }); }
    else if (d.cgo) {
      const n = +d.cgo;
      if (!n) S.cd = S.sel = TODAY;
      else if (S.cv === "month") { const x = utc(S.cd.slice(0, 7) + "-01"); x.setUTCMonth(x.getUTCMonth() + n); S.cd = iso(x); }
      else S.cd = addDays(S.cd, n * (S.cv === "week" ? 7 : 28));
      if (n && S.cv === "week") S.sel = addDays(S.sel, n * 7);
      render();
      if (!n && S.cv === "list") { const w = $(".cw.is-now"); if (w) w.scrollIntoView({ block: "start" }); }
    }
    else if (d.ck) { CF.off = CF.off.includes(d.ck) ? CF.off.filter(k => k !== d.ck) : CF.off.concat(d.ck); saveCF(); calFocus(false); render(); }
    else if ("cmore" in d) { S.cn += 8; render(); }
    else if (d.ics) { if (!CALLIB) return; if (d.ics === "all") download("gems-igem-2027.ics", icsOf(EV.filter(shown))); else if (EVK[d.ics]) download(`gems-${d.ics.replace(/[^A-Za-z0-9-]/g, "-")}.ics`, icsOf([EVK[d.ics]])); }
    else if (d.copy) copyText(d.copy, el);
    else if ("staffx" in d) { STAFF = false; store.set("gems27.staff", ""); render(); }
    else if (d.pin) { const p = pins(), l = LINK[d.pin]; if (!l) return; p[l.id] = !isPinned(l); store.set("gems27.pins", JSON.stringify(p)); if (S.lg === "pins") repaintList(); else el.setAttribute("aria-pressed", p[l.id]); }
    else if ("pf" in d) { pal.f = d.pf; pal.i = 0; palSearch(); const i = $("#pal-q"); if (i) i.focus(); }
    else if ("palx" in d) palClose();
    else if (el.classList.contains("pal__r")) { e.preventDefault(); palGo(pal.res[+d.i]); }
    else if (e.target === el) palClose();
  });
  document.addEventListener("change", e => {
    const d = e.target.dataset;
    if ("ct" in d) { CF.t = e.target.value; saveCF(); calFocus(!!CF.t); render(); const s = $("[data-ct]"); if (s) s.focus(); }
    else if (d.hw) { hwDone[d.hw] = e.target.checked; store.set("gems27.hw", JSON.stringify(hwDone)); e.target.closest(".hw").classList.toggle("is-ticked", e.target.checked); }
  });
  document.addEventListener("input", e => {
    if (e.target.id === "pal-q") { pal.q = e.target.value; pal.i = 0; pal.f = ""; palSearch(); }
    else if ("q" in e.target.dataset) { S.q = e.target.value; repaintList(); }
  });
  document.addEventListener("keydown", e => {
    const open = $("#pal.is-open"), typing = /^(INPUT|TEXTAREA|SELECT)$/.test(document.activeElement.tagName);
    if (e.key === "Escape" && !open && $("#sheet.is-open")) { sheetClose(); return; }
    if (open) {
      if (e.key === "Escape") palClose();
      else if (e.key === "ArrowDown" || e.key === "ArrowUp") { e.preventDefault(); pal.i = Math.max(0, Math.min(pal.res.length - 1, pal.i + (e.key === "ArrowDown" ? 1 : -1))); $$(".pal__r").forEach((r, i) => r.classList.toggle("is-on", i === pal.i)); const on = $(".pal__r.is-on"); if (on) on.scrollIntoView({ block: "nearest" }); }
      else if (e.key === "Enter" && e.target.id === "pal-q") { e.preventDefault(); palGo(pal.res[pal.i]); }
    } else if ((e.key === "/" && !typing) || (e.key.toLowerCase() === "k" && (e.metaKey || e.ctrlKey))) { e.preventDefault(); palOpen(); }
  });
  addEventListener("hashchange", gotoHash);

  render();
  if (QS.get("q")) palOpen(QS.get("q"));
  addEventListener("load", gotoHash, { once: true });
})();
