// GEMS 2027 Project Hub: the one list of everything with a date.
// build() merges the milestones and breaks from data/season.js, the homework from data/homework.js and the
// events, repeating events and lab shifts from data/calendar.js into one sorted list. An entry can point at a
// roadmap task (task: "T0101") or at a task on the Tasks board (task: "K004"); its group is optional and says what
// type of work it is, not who belongs to it. Today, This week and the Calendar page all read that list, and ics()
// turns it into a calendar file.
// A K id is looked up in data/tasks.js when that file is on the page (or handed to build() as subtasks): the entry
// then carries the task's title (taskT) and the roadmap task above it (taskP). Without it the entry keeps the id alone.
// No DOM in this file: the browser loads it before hub.js, and tools/build-ics.js runs it in node.
(function (root) {
  "use strict";
  const DAY = 864e5;
  // a real day: 2027-02-30 parses, and comes back as 3/2, so the date has to survive the round trip
  const isDate = v => typeof v === "string" && /^\d{4}-\d\d-\d\d$/.test(v) && !isNaN(Date.parse(v + "T00:00:00Z")) && new Date(v + "T00:00:00Z").toISOString().slice(0, 10) === v;
  const isTime = v => typeof v === "string" && /^([01]\d|2[0-3]):[0-5]\d$/.test(v);
  const isText = v => (typeof v === "string" && v.trim() !== "") || (!!v && typeof v === "object" && !!(v.zh || v.en));
  const isId = v => typeof v === "string" && /^[A-Za-z0-9_-]+$/.test(v);
  const arr = v => (Array.isArray(v) ? v : []);
  const addDays = (d, n) => new Date(Date.parse(d + "T00:00:00Z") + n * DAY).toISOString().slice(0, 10);
  const dow = d => new Date(d + "T00:00:00Z").getUTCDay();
  const L = (o, lang) => (o && typeof o === "object" ? o[lang] || o.zh || o.en : o) || "";

  // Every kind an entry can have. The colour is a token from hub.css. A milestone keeps the colour of its lane.
  // "deadline" in data/calendar.js is a date the team sets for itself. The official iGEM deadlines are the
  // milestones in the deadline lane of data/season.js; kindName() gives those their own label.
  const KINDS = [
    ["class", "var(--navy2)", "上課", "Class"],
    ["meeting", "var(--sky)", "線上會議", "Online meeting"],
    ["lab", "var(--teal)", "實驗", "Lab"],
    ["hp", "var(--green)", "HP 訪談", "HP meeting"],
    ["outreach", "var(--green2)", "推廣與教育", "Outreach"],
    ["training", "var(--amber)", "訓練", "Training"],
    ["visit", "var(--blue2)", "參訪", "Visit"],
    ["judging", "var(--navy)", "評審與模擬", "Judging"],
    ["media", "var(--pink)", "拍攝", "Filming"],
    ["deadline", "var(--red)", "截止", "Deadline"],
    ["milestone", "var(--blue)", "里程碑", "Milestone"],
    ["homework", "var(--violet)", "作業", "Homework"],
    ["break", "var(--ink4)", "假期與考試", "Break or exam"]
  ].map(([id, c, zh, en]) => ({ id, c, zh, en }));
  const KIND = Object.fromEntries(KINDS.map(k => [k.id, k]));
  const IGEM = { zh: "iGEM 截止", en: "iGEM deadline" };
  const isIgem = e => !!e && e.src === "node" && e.lane === "deadline";
  const kindName = (e, lang) => L(isIgem(e) ? IGEM : KIND[e && e.kind], lang);
  const GROUPS = [
    ["all", "全隊", "Everyone"], ["wet", "Wet lab", "Wet lab"], ["dry", "Dry lab", "Dry lab"], ["hw", "Hardware", "Hardware"],
    ["hp", "Human Practices", "Human Practices"], ["wiki", "Wiki", "Wiki"], ["media", "Media", "Media"]
  ].map(([id, zh, en]) => ({ id, zh, en }));
  const GROUP = Object.fromEntries(GROUPS.map(g => [g.id, g]));

  // "wet" or ["wet", "hw"]; nothing means everyone. An unknown group makes the entry malformed.
  const groupsOf = g => { const a = g == null ? ["all"] : Array.isArray(g) ? g : [g]; return a.length && a.every(x => GROUP[x]) ? (a.includes("all") ? ["all"] : a) : null; };
  const timesOk = (x, need) => (need ? isTime(x.start) && isTime(x.end) : (x.start == null || isTime(x.start)) && (x.end == null || (isTime(x.end) && isTime(x.start))));
  const optText = v => v == null || v === "" || isText(v);

  function build(src) {
    src = src || {};
    const out = [], keys = {};
    let skipped = 0;
    const push = e => { if (keys[e.key]) { skipped++; return; } keys[e.key] = 1; out.push(e); };
    const base = { s: "", f: "", group: ["all"], task: "", taskP: "" };
    // A task the roadmap does not list (yet) keeps its ID and simply has no title.
    // The same holds for a K id while data/tasks.js is not on the page. A roadmap task wins if both use one id.
    const RMT = Object.fromEntries(arr(src.tasks).filter(t => t && isId(t.id)).map(t => [t.id, t]));
    let subs = src.subtasks;
    if (subs == null) { try { subs = typeof TASKS !== "undefined" && TASKS ? TASKS.tasks : null; } catch (e) { subs = null; } }
    const SUB = Object.fromEntries(arr(subs).filter(k => k && isId(k.id) && isText(k.t)).map(k => [k.id, k]));
    const taskOk = x => x.task == null || x.task === "" || isId(x.task);
    const taskOf = x => {
      const r = RMT[x.task], k = r ? null : SUB[x.task];
      return { task: x.task || "", taskT: (r || k || {}).t, taskP: k && isId(k.parent) ? k.parent : "" };
    };

    arr(src.nodes).forEach(n => { if (n && isId(n.n) && isDate(n.date)) push(Object.assign({}, base, { key: n.n, src: "node", kind: n.lane === "deadline" ? "deadline" : "milestone", lane: n.lane, d: n.date, e: n.date, t: n.t, when: n.dl, pass: n.pass, note: n.d, href: "roadmap.html#" + n.n })); });
    arr(src.bands).forEach(b => { if (b && isDate(b.s) && isDate(b.e) && (b.kind === "break" || b.kind === "exam")) push(Object.assign({}, base, { key: "B-" + b.s, src: "band", kind: "break", d: b.s, e: b.e, t: b.n, note: b.now })); });
    arr(src.homework).forEach(h => { if (h && isId(h.id) && isDate(h.due) && isText(h.t)) push(Object.assign({}, base, { key: h.id, src: "hw", kind: "homework", d: h.due, e: h.due, t: h.t, group: groupsOf(h.group) || ["all"], optional: !!h.optional, href: "homework.html#" + h.id })); });

    arr(src.events).forEach(x => {
      const g = x && groupsOf(x.group), to = x && (x.to == null ? x.date : x.to);
      if (!x || !isId(x.id) || !isDate(x.date) || !isDate(to) || to < x.date || !isText(x.t) || !KIND[x.kind] || !g || !timesOk(x) || !optText(x.where) || !optText(x.note) || !taskOk(x)
        || (x.end && to === x.date && x.end <= x.start)) { skipped++; return; }
      push(Object.assign({ key: x.id, src: "cal", kind: x.kind, d: x.date, e: to, s: x.start || "", f: x.end || "", t: x.t, where: x.where, group: g, note: x.note, link: x.link, tentative: !!x.tentative }, taskOf(x)));
    });

    arr(src.repeats).forEach(x => {
      const g = x && groupsOf(x.group), ch = x && x.change && typeof x.change === "object" ? x.change : {};
      if (!x || !isId(x.id) || !isDate(x.from) || !isDate(x.to) || x.to < x.from || !Array.isArray(x.days) || !x.days.length || !x.days.every(n => Number.isInteger(n) && n >= 0 && n <= 6)
        || !isText(x.t) || !KIND[x.kind] || !g || !timesOk(x) || (x.end && x.end <= x.start) || !optText(x.where) || !optText(x.note) || !taskOk(x) || (x.skip != null && !arr(x.skip).every(isDate))
        || !Object.entries(ch).every(([d, c]) => isDate(d) && c && typeof c === "object" && (c.date == null || isDate(c.date)) && timesOk(c))) { skipped++; return; }
      const skip = arr(x.skip);
      for (let d = x.from, n = 0; d <= x.to && n < 800; d = addDays(d, 1), n++) {
        if (!x.days.includes(dow(d)) || skip.includes(d)) continue;
        const c = ch[d] || {}, on = c.date || d;
        push(Object.assign({ key: x.id + "@" + d, series: x.id, src: "rep", kind: x.kind, d: on, e: on, s: c.start || (c.start === "" ? "" : x.start) || "", f: c.end || (c.start === "" ? "" : x.end) || "",
          t: isText(c.t) ? c.t : x.t, where: isText(c.where) ? c.where : x.where, group: g, note: isText(c.note) ? c.note : x.note, link: x.link, tentative: !!x.tentative, changed: !!ch[d] }, taskOf(x)));
      }
    });

    arr(src.shifts).forEach(x => {
      const g = x && groupsOf(x.group);
      if (!x || !isDate(x.date) || !timesOk(x, true) || x.end <= x.start || !g || !optText(x.seat) || !optText(x.where) || !optText(x.note) || !optText(x.t) || !taskOk(x)
        || (x.who != null && !(Array.isArray(x.who) && x.who.every(n => typeof n === "string" && n.trim())))) { skipped++; return; }
      let key = `S-${x.date}-${x.start.replace(":", "")}-${x.task || g.join("-")}`;
      for (let n = 2, k = key; keys[key]; n++) key = `${k}-${n}`;
      push(Object.assign({ key, src: "shift", kind: "lab", d: x.date, e: x.date, s: x.start, f: x.end, t: x.t, seat: x.seat, where: x.where, group: g, note: x.note, who: arr(x.who), tentative: !!x.tentative }, taskOf(x)));
    });

    out.sort((a, b) => a.d.localeCompare(b.d) || (a.s || "").localeCompare(b.s || "") || a.key.localeCompare(b.key));
    return { events: out, skipped };
  }

  const groupName = (g, lang) => arr(g).map(id => L(GROUP[id], lang)).join(lang === "zh" ? "、" : ", ");
  // A lab shift names itself unless it was given a title: from its task, else its type of work, else "lab shift".
  const title = (e, lang) => {
    if (e.src !== "shift" || isText(e.t)) return L(e.t, lang);
    const g = e.group.includes("all") ? "" : groupName(e.group, lang), seat = L(e.seat, lang), task = L(e.taskT, lang) || e.task;
    return (task || (lang === "zh" ? (g ? `${g} 值班` : "實驗室值班") : `${g ? g + " " : "Lab "}shift`)) + (seat ? ` · ${seat}` : "");
  };

  // For the pages: "K004 訓練器材清點" (the id alone when the title is not known), and where the task lives.
  const taskLabel = (e, lang) => (e && e.task ? [e.task, L(e.taskT, lang)].filter(Boolean).join(" ") : "");
  const taskHref = e => (!e || !e.task ? "" : (/^K\d/.test(e.task) ? "tasks.html#" : "roadmap.html#") + e.task);

  // ---------- .ics ----------
  // Times are Taipei (UTC+8, no summer time) and are written in UTC. Member names never go into a calendar file.
  const icsText = s => String(s || "").replace(/\\/g, "\\\\").replace(/\r?\n/g, "\\n").replace(/([,;])/g, "\\$1");
  const fold = line => {   // 75 bytes a line, never inside a character
    const out = []; let cur = "", n = 0;
    for (const ch of line) { const b = ch.codePointAt(0) < 0x80 ? 1 : ch.codePointAt(0) < 0x800 ? 2 : ch.codePointAt(0) < 0x10000 ? 3 : 4; if (n + b > (out.length ? 74 : 75)) { out.push(cur); cur = ""; n = 0; } cur += ch; n += b; }
    out.push(cur);
    return out.join("\r\n ");
  };
  const stampOf = (d, t) => new Date(Date.parse(`${d}T${t}:00Z`) - 8 * 36e5).toISOString().replace(/[-:]/g, "").replace(/\.\d+/, "");
  function ics(events, opt) {
    opt = opt || {};
    const lang = opt.lang === "en" ? "en" : "zh", sep = lang === "zh" ? "：" : ": ";
    const lines = ["BEGIN:VCALENDAR", "VERSION:2.0", "PRODID:-//GEMS Taiwan//iGEM 2027 Project Hub//EN", "CALSCALE:GREGORIAN", "METHOD:PUBLISH",
      "X-WR-CALNAME:" + icsText(opt.name || "GEMS iGEM 2027"), "X-WR-TIMEZONE:Asia/Taipei", "REFRESH-INTERVAL;VALUE=DURATION:PT12H", "X-PUBLISHED-TTL:PT12H"];
    arr(events).forEach(e => {
      const k = KIND[e.kind] || {}, desc = [
        [kindName(e, lang), e.group.includes("all") ? "" : groupName(e.group, lang)].filter(Boolean).join(" · "),
        e.task && (lang === "zh" ? "任務" : "Task") + sep + taskLabel(e, lang),
        L(e.when, lang) && (lang === "zh" ? "日期" : "Date") + sep + L(e.when, lang),
        L(e.pass, lang) && (lang === "zh" ? "通過條件" : "To pass") + sep + L(e.pass, lang),
        L(e.note, lang),
        opt.base ? opt.base + "#" + e.key : ""
      ].filter(Boolean).join("\n");
      lines.push("BEGIN:VEVENT", `UID:${e.key}@gems-igem-2027-hub`, "DTSTAMP:" + (opt.stamp || "20261101T000000Z"));
      if (e.s) {
        const end = e.f ? stampOf(e.e, e.f) : new Date(Date.parse(`${e.d}T${e.s}:00Z`) - 7 * 36e5).toISOString().replace(/[-:]/g, "").replace(/\.\d+/, "");
        lines.push("DTSTART:" + stampOf(e.d, e.s), "DTEND:" + end);
      } else lines.push("DTSTART;VALUE=DATE:" + e.d.replace(/-/g, ""), "DTEND;VALUE=DATE:" + addDays(e.e, 1).replace(/-/g, ""));
      lines.push("SUMMARY:" + icsText(title(e, lang) + (e.tentative ? (lang === "zh" ? "（暫定）" : " (provisional)") : "")));
      if (L(e.where, lang)) lines.push("LOCATION:" + icsText(L(e.where, lang)));
      lines.push("DESCRIPTION:" + icsText(desc), "CATEGORIES:" + icsText(kindName(e, "en") || e.kind));
      if (opt.base) lines.push("URL:" + opt.base + "#" + e.key);
      lines.push("TRANSP:" + (e.s ? "OPAQUE" : "TRANSPARENT"), "END:VEVENT");
    });
    lines.push("END:VCALENDAR");
    return lines.map(fold).join("\r\n") + "\r\n";
  }

  const api = { KINDS, GROUPS, build, title, groupName, kindName, taskLabel, taskHref, ics };
  root.GEMSCal = api;
  if (typeof module !== "undefined" && module.exports) module.exports = api;
})(typeof globalThis !== "undefined" ? globalThis : this);
