// Tasks board (tasks.html). Two parts in one file.
// Part 1 has no DOM: it checks data/tasks.js against data/roster.js and data/roadmap.js and exposes
//   HubTasks = { list(), summary(today), forPerson(name), people(), problems(), validate(raw, roster, roadmap), … }
// so other pages (and tools/check-tasks.js, in node) read the same checked list.
// Part 2 draws the board into <section id="page"> and only runs on <body data-page="tasks">.
// tasks.html?demo shows an invented sample set (placeholder people, never the roster) and says so on the page.
(function (root) {
  "use strict";
  // one problem, in both languages; a row that was left out says so
  const WHY = p => ({ zh: (p.zh || p.msg) + (p.skip ? "，沒有顯示。" : "。"), en: p.msg + (p.skip ? "; not shown." : ".") });
  const DAY = 864e5;
  const isDate = v => typeof v === "string" && /^\d{4}-\d\d-\d\d$/.test(v) && !isNaN(Date.parse(v + "T00:00:00Z")) && new Date(v + "T00:00:00Z").toISOString().slice(0, 10) === v;
  const isStr = v => typeof v === "string" && v.trim() !== "";
  const isText = v => isStr(v) || (!!v && typeof v === "object" && (isStr(v.zh) || isStr(v.en)));
  const arr = v => (Array.isArray(v) ? v : []);
  const none = v => v == null || v === "";
  const diff = (a, b) => Math.round((Date.parse(b + "T00:00:00Z") - Date.parse(a + "T00:00:00Z")) / DAY);
  const taipeiToday = () => new Date(Date.now() + 8 * 36e5).toISOString().slice(0, 10);

  // Same keys as PIPES and ST in assets/core.js.
  const TYPES = [["all", "全隊任務", "Team-wide"], ["wet", "Wet lab", "Wet lab"], ["dry", "Dry lab", "Dry lab"], ["hp", "Human Practices", "Human Practices"], ["wiki", "Wiki 與交付物", "Wiki & deliverables"]].map(([k, zh, en]) => ({ k, zh, en }));
  const STS = [["todo", "未開始", "Not started", "var(--todo)"], ["doing", "進行中", "In progress", "var(--doing)"], ["stuck", "卡住", "Stuck", "var(--stuck)"], ["done", "完成", "Done", "var(--done)"]].map(([k, zh, en, c]) => ({ k, zh, en, c }));
  // short names for chips, tags and filter buttons; headings and legends use the full names in TYPES
  const SHORT = { all: { zh: "全隊", en: "Team" }, wet: { zh: "Wet", en: "Wet" }, dry: { zh: "Dry", en: "Dry" }, hp: { zh: "HP", en: "HP" }, wiki: { zh: "Wiki", en: "Wiki" } };
  const TYPE = Object.fromEntries(TYPES.map(x => [x.k, x])), ST = Object.fromEntries(STS.map(x => [x.k, x]));

  // ---------- validation ----------
  // Returns the rows that can be shown and every problem found. skip: true means the row was left out;
  // otherwise only the bad part was dropped (an unknown name, an unknown parent, a bad link).
  // warn: true means the row is fine as written but worth a look (tools/check-tasks.js does not fail on it).
  // project is optional (data/project.js): when it is given, a part that it does not list is a warning.
  function validate(raw, roster, roadmap, project) {
    const problems = [], out = { asof: null, claim: null, tasks: [], problems, people: [] };
    // a message is [English, 中文]: check scripts print msg, pages and write.html show why
    const bad = (where, m, skip, warn) => { const [msg, zh] = Array.isArray(m) ? m : [m, m]; problems.push({ where, msg, zh, skip: !!skip, warn: !!warn }); };
    const PARTS = project && Array.isArray(project.parts) ? new Set(project.parts.filter(p => p && isStr(p.id)).map(p => p.id)) : null;
    const show = v => { try { return JSON.stringify(v); } catch (e) { return String(v); } };
    arr(roster).forEach(p => { if (p && isStr(p.n) && !out.people.includes(p.n)) out.people.push(p.n); });
    const NAME = new Set(out.people);
    const PARENT = new Set(arr(roadmap && roadmap.tasks).filter(t => t && isStr(t.id)).map(t => t.id));
    if (!raw || typeof raw !== "object" || !Array.isArray(raw.tasks)) { bad("TASKS", ["is missing, or TASKS.tasks is not a list", "檔案沒有載入，或 TASKS.tasks 不是清單"], true); out.broken = true; return out; }
    if (!out.people.length) bad("ROSTER", ["data/roster.js did not load or lists nobody, so no name can be shown", "data/roster.js 沒有載入或沒有人，名字顯示不出來"]);

    // asof is optional: the day shown is the newest `upd` among the tasks, unless asof is later
    if (isDate(raw.asof)) out.asof = raw.asof; else if (!none(raw.asof)) bad("TASKS.asof", [`${show(raw.asof)} is not a YYYY-MM-DD date`, `${show(raw.asof)} 不是 YYYY-MM-DD 的日期`]);
    if (raw.claim != null) {
      if (raw.claim && typeof raw.claim === "object" && /^https?:\/\//i.test(raw.claim.url || "")) out.claim = { url: raw.claim.url, label: isText(raw.claim.label) ? raw.claim.label : null };
      else bad("TASKS.claim", ["needs a url that starts with https://", "url 要用 https:// 開頭"]);
    }

    const seen = new Set();
    raw.tasks.forEach((x, i) => {
      const at = `tasks[${i}]` + (x && isStr(x.id) ? ` ${x.id}` : "");
      const skip = msg => bad(at, msg, true);
      if (!x || typeof x !== "object" || Array.isArray(x)) return skip(["is not an object", "不是 { } 物件"]);
      if (typeof x.id !== "string" || !/^K\d{3}$/.test(x.id)) return skip([`id ${show(x.id)} is not K + 3 digits`, `id ${show(x.id)} 不是 K 加三位數字`]);
      if (seen.has(x.id)) return skip(["id is used twice", "id 用了兩次"]);
      if (!TYPE[x.type]) return skip([`type ${show(x.type)} is not one of all, wet, dry, hp, wiki`, `type ${show(x.type)} 只能是 all、wet、dry、hp、wiki`]);
      if (!isText(x.t)) return skip(["has no title (t)", "沒有標題（t）"]);
      if (x.st != null && !ST[x.st]) return skip([`st ${show(x.st)} is not one of todo, doing, stuck, done`, `st ${show(x.st)} 只能是 todo、doing、stuck、done`]);
      if (!none(x.s) && !isDate(x.s)) return skip([`s ${show(x.s)} is not a YYYY-MM-DD date`, `s ${show(x.s)} 不是 YYYY-MM-DD 的日期`]);
      if (!none(x.due) && !isDate(x.due)) return skip([`due ${show(x.due)} is not a YYYY-MM-DD date`, `due ${show(x.due)} 不是 YYYY-MM-DD 的日期`]);
      if (!none(x.s) && !none(x.due) && x.s > x.due) return skip([`starts (${x.s}) after it is due (${x.due})`, `開始日（${x.s}）比截止日（${x.due}）晚`]);
      if (x.who != null && !Array.isArray(x.who)) return skip(["who is not a list of names", "who 不是名字的清單"]);
      if (x.seats != null && !(Number.isInteger(x.seats) && x.seats >= 1 && x.seats <= 99)) return skip([`seats ${show(x.seats)} is not a whole number from 1 to 99`, `seats ${show(x.seats)} 要是 1 到 99 的整數`]);
      seen.add(x.id);

      const who = [];
      arr(x.who).forEach(n => {
        if (!isStr(n)) bad(at, [`who has an entry that is not a name: ${show(n)}`, `who 裡有一筆不是名字：${show(n)}`]);
        else if (who.includes(n)) bad(at, [`"${n}" is listed twice in who`, `「${n}」在 who 裡出現兩次`]);
        else if (!NAME.has(n)) bad(at, [`"${n}" is not a name in data/roster.js`, `「${n}」不在 data/roster.js 的名單裡`]);
        else who.push(n);
      });
      let seats = x.seats == null ? Math.max(1, who.length) : x.seats;
      if (arr(x.who).length > seats) bad(at, [`${arr(x.who).length} people for ${seats} seat${seats === 1 ? "" : "s"}`, `${arr(x.who).length} 個人，名額只有 ${seats} 個`]);
      seats = Math.max(seats, who.length);
      let lead = "";
      if (!none(x.lead)) { if (who.includes(x.lead)) lead = x.lead; else bad(at, [`lead ${show(x.lead)} is not one of who`, `lead ${show(x.lead)} 不在 who 裡`]); }
      let parent = "";
      if (!none(x.parent)) { if (PARENT.has(x.parent)) parent = x.parent; else bad(at, [`parent ${show(x.parent)} is not a task in data/roadmap.js`, `parent ${show(x.parent)} 不是 data/roadmap.js 裡的任務`]); }
      if (x.st == null) bad(at, ["has no st; shown as todo", "沒有 st，顯示成未開始"]);
      if (x.done != null && x.done !== "" && !isText(x.done)) bad(at, ["done is not text", "done 不是文字"]);
      const train = [];
      if (x.train != null && !Array.isArray(x.train)) bad(at, ["train is not a list", "train 不是清單"]);
      arr(x.train).forEach(m => { if (typeof m === "string" && /^[A-Za-z0-9][A-Za-z0-9_-]*$/.test(m)) { if (!train.includes(m)) train.push(m); } else bad(at, [`train id ${show(m)} is not a short id`, `train 的 ${show(m)} 不是編號`]); });
      let link = "";
      if (!none(x.link)) { if (typeof x.link === "string" && /^https?:\/\//i.test(x.link)) link = x.link; else bad(at, ["link does not start with https://", "link 不是 https:// 開頭的網址"]); }
      if (x.needs != null && !Array.isArray(x.needs)) bad(at, ["needs is not a list", "needs 不是清單"]);
      let part = "";
      if (!none(x.part)) {
        if (typeof x.part === "string" && /^[A-Za-z][A-Za-z0-9_-]*$/.test(x.part)) { part = x.part; if (PARTS && !PARTS.has(part)) bad(at, [`part ${show(part)} is not a part in data/project.js`, `part ${show(part)} 不是 data/project.js 裡的部分`], false, true); }
        else bad(at, [`part ${show(x.part)} is not an id`, `part ${show(x.part)} 不是編號`]);
      }
      const st = x.st || "todo";
      let upd = "";
      if (!none(x.upd)) { if (isDate(x.upd)) upd = x.upd; else bad(at, [`upd ${show(x.upd)} is not a YYYY-MM-DD date`, `upd ${show(x.upd)} 不是 YYYY-MM-DD 的日期`]); }
      if (upd && (!out.asof || upd > out.asof)) out.asof = upd;
      out.tasks.push({ id: x.id, parent, part, type: x.type, t: x.t, done: isText(x.done) ? x.done : "", seats, who, lead, s: x.s || "", due: x.due || "", st,
        needs: arr(x.needs).slice(), train, link, upd, open: st === "done" ? 0 : seats - who.length, _at: at });
    });
    // needs can only point at a row that was kept
    out.tasks.forEach(t => {
      const at = t._at; delete t._at;
      t.needs = t.needs.filter((n, i, a) => {
        if (n === t.id) { bad(at, ["needs itself", "needs 寫了自己"]); return false; }
        if (!seen.has(n)) { bad(at, [`needs ${show(n)}, which is not a task in this list`, `needs 的 ${show(n)} 不是這份清單裡的任務`]); return false; }
        return a.indexOf(n) === i;
      });
    });
    return out;
  }

  // ---------- the checked list other pages read ----------
  const safe = f => { try { return f(); } catch (e) { return undefined; } };
  let forced = null, cache = null;
  const data = () => cache || (cache = forced
    ? validate(forced.tasks, forced.roster, safe(() => ROADMAP))
    : validate(safe(() => TASKS), safe(() => ROSTER), safe(() => ROADMAP), safe(() => PROJECT)));
  const isLate = (t, today) => t.st !== "done" && !!t.due && t.due < (today || taipeiToday());
  const copy = t => Object.assign({}, t, { who: t.who.slice(), needs: t.needs.slice(), train: t.train.slice() });

  const api = {
    TYPES, STS, validate, isLate,
    // Every valid task: { id, parent, part, type, t, done, seats, who, lead, s, due, st, needs, train, link, open }. open = seats still free (0 once done).
    list: () => data().tasks.map(copy),
    // Numbers for a card: tasks, open seats, people holding nothing that is still running, counts by status, overdue.
    summary(today) {
      const d = data(), now = isDate(today) ? today : taipeiToday(), live = d.tasks.filter(t => t.st !== "done");
      const busy = new Set(live.flatMap(t => t.who));
      const by = {}; STS.forEach(s => { by[s.k] = d.tasks.filter(t => t.st === s.k).length; });
      return { asof: d.asof, today: now, total: d.tasks.length, by, late: d.tasks.filter(t => isLate(t, now)).length,
        seats: live.reduce((n, t) => n + t.seats, 0), filled: live.reduce((n, t) => n + t.who.length, 0),
        open: live.reduce((n, t) => n + t.open, 0), openTasks: live.filter(t => t.open > 0).length,
        people: d.people.length, idle: d.people.filter(n => !busy.has(n)) };
    },
    // One person's tasks, soonest due first. The name is matched as written in data/roster.js (case does not matter).
    forPerson(name) {
      const k = String(name || "").trim().toLowerCase();
      return data().tasks.filter(t => t.who.some(n => n.toLowerCase() === k)).map(copy)
        .sort((a, b) => (a.st === "done") - (b.st === "done") || (a.due || "9").localeCompare(b.due || "9") || a.id.localeCompare(b.id));
    },
    people: () => data().people.slice(),
    claim: () => data().claim,
    asof: () => data().asof,
    // Each problem: { where, msg, skip, warn } and, in the shape every page helper uses, { id, field, why: { zh, en } } (why is the same English sentence in both).
    problems: () => data().problems.map(p => Object.assign({ id: (/\bK\d{3}\b/.exec(p.where) || [p.where])[0], field: "", why: WHY(p) }, p)),
    broken: () => !!data().broken,
    // The sample set behind ?demo, also used to test tools/check-tasks.js. Placeholder people only.
    demo
  };
  root.HubTasks = api;
  if (typeof module !== "undefined" && module.exports) module.exports = api;

  // ---------- sample set (?demo) ----------
  function demo(lang) {
    const P = i => (lang === "en" ? "Member " : "隊員 ") + (i < 26 ? String.fromCharCode(65 + i) : "A" + String.fromCharCode(65 + i - 26));
    const roster = Array.from({ length: 31 }, (_, i) => ({ n: P(i) }));
    const p = (...ix) => ix.map(P);
    const k = (id, parent, type, zh, en, dzh, den, seats, who, lead, s, due, st, more) =>
      Object.assign({ id, parent, type, t: { zh, en }, done: { zh: dzh, en: den }, seats, who: p(...who), lead: lead == null ? undefined : P(lead), s, due, st }, more);
    return { now: "2027-03-20", roster, tasks: { asof: "2027-03-20", claim: { url: "https://example.org/", label: { zh: "認領", en: "Claim" } }, tasks: [
      k("K001", "T0004", "all", "安全考題庫整理", "Safety exam question bank", "題庫 40 題，全隊考過一次。", "40 questions, taken once by the whole team.", 3, [0, 1, 2], 0, "2027-02-13", "2027-03-06", "done"),
      k("K015", "T0004", "all", "安全考", "Safety exam", "全隊 31 人都考過。", "All 31 members pass.", 31, [0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12, 13, 14, 15, 16, 17, 18, 19, 20, 21, 22, 23], null, "2027-02-13", "2027-03-27", "doing", { train: ["safety"] }),
      k("K002", "T0004", "wet", "微量吸管練習紀錄", "Pipetting practice log", "每人交一份誤差在 2% 內的紀錄。", "Everyone hands in a log within 2% error.", 4, [3, 4, 5, 6], 3, "2027-02-20", "2027-03-07", "done"),
      k("K003", "T0005", "all", "Roadmap v1 海報", "Roadmap v1 poster", "一頁海報，貼在教室。", "A one-page poster on the classroom wall.", 2, [7, 8], 7, "2027-03-01", "2027-03-13", "doing"),
      k("K004", "T0101", "wet", "挑選啟動子與 RBS", "Pick promoters and RBS", "三組候選，每組附文獻來源。", "Three candidate sets, each with its source.", 3, [9, 10], 9, "2027-03-13", "2027-03-24", "doing", { train: ["safety"] }),
      k("K005", "T0101", "wet", "Construct 圖", "Construct maps", "每個 construct 一張標好元件的圖。", "One annotated map per construct.", 2, [], null, "2027-03-20", "2027-03-27", "todo", { needs: ["K004"], train: ["safety"] }),
      k("K006", "T0202", "dry", "密碼子最佳化", "Codon optimisation", "最佳化後的序列檔和參數紀錄。", "Optimised sequence files and a record of the settings.", 2, [11], 11, "2027-03-13", "2027-03-26", "stuck", { needs: ["K004"] }),
      k("K007", "T0201", "dry", "模型計畫一頁", "One-page model plan", "寫明模型要回答的問題和需要的數據。", "States the question the model answers and the data it needs.", 2, [12, 13], 12, "2027-03-06", "2027-03-20", "doing"),
      k("K008", "T0201", "dry", "文獻參數表", "Parameter table from papers", "每個參數有數值、單位和出處。", "Each parameter has a value, a unit and a source.", 3, [13], null, "2027-03-13", "2027-03-27", "todo"),
      k("K009", "T0301", "hp", "利害關係人名單", "Stakeholder list", "至少 15 位，分成四類。", "At least 15 people in four categories.", 4, [14, 15, 16], 14, "2027-03-06", "2027-03-22", "doing"),
      k("K010", "T0301", "hp", "訪談大綱", "Interview guide", "十題，老師看過。", "Ten questions, reviewed by a teacher.", 2, [], null, "2027-03-20", "2027-03-27", "todo", { needs: ["K009"], train: ["notebook"] }),
      k("K011", "T0301", "hp", "第一封邀請信", "First invitation email", "一封可以直接寄出的信。", "One email ready to send.", 1, [15], 15, "2027-03-18", "2027-03-25", "todo"),
      k("K012", "T0102", "wet", "訂單檢查表", "Order checklist", "每條序列都有兩個人核對過。", "Every sequence checked by two people.", 2, [9], null, "2027-03-27", "2027-04-01", "todo", { needs: ["K005"] }),
      k("K013", "", "wiki", "會議紀錄範本", "Meeting notes template", "一份全隊共用的範本。", "One template the whole team uses.", 1, [17], 17, "2027-03-13", "2027-03-19", "done"),
      k("K014", "", "wiki", "Wiki 色票與字體", "Wiki colours and type", "一頁規格，附三個頁面草圖。", "A one-page spec with three page sketches.", 2, [9], null, "2027-03-20", "2027-04-03", "todo")
    ] } };
  }

  // =====================================================================================
  // Part 2: the page
  // =====================================================================================
  if (typeof document === "undefined") return;
  const el = document.getElementById("page");
  if (!el || document.body.dataset.page !== "tasks") return;

  const QS = new URLSearchParams(location.search);
  const DEMO = QS.has("demo");
  const PUBLISH = "2027-01-30";   // the class where the first task list is shown
  const KEY = "gems27.tasks";
  const readLang = () => { const q = QS.get("lang"); if (q === "en" || q === "zh") return q; try { return localStorage.getItem("lang") === "en" ? "en" : "zh"; } catch (e) { return "zh"; } };
  let lang = readLang();
  const tx = (zh, en) => (lang === "zh" ? zh : en);
  const L = o => (o && typeof o === "object" ? o[lang] || o.zh || o.en || "" : o || "");
  const esc = s => String(s == null ? "" : s).replace(/[&<>"']/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
  const MON = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
  const md = d => tx(`${+d.slice(5, 7)}/${+d.slice(8, 10)}`, `${+d.slice(8, 10)} ${MON[+d.slice(5, 7) - 1]}`);
  const calm = () => { try { return matchMedia("(prefers-reduced-motion: reduce)").matches; } catch (e) { return false; } };
  const qNow = (QS.get("now") || "").slice(0, 10);
  // keep ?lang and ?now when moving to another hub page
  const keep = href => { const p = new URLSearchParams(); ["lang", "now"].forEach(k => { if (QS.get(k)) p.set(k, QS.get(k)); }); const q = p.toString(); if (!q) return href; const [u, h] = href.split("#"); return `${u}${u.includes("?") ? "&" : "?"}${q}${h ? "#" + h : ""}`; };

  let NOW, D, RMT, NODE, TRN, PRT;
  function load() {
    const dm = DEMO ? demo(lang) : null;
    forced = dm ? { tasks: dm.tasks, roster: dm.roster } : null; cache = null;
    D = data();
    NOW = isDate(qNow) ? qNow : dm ? dm.now : taipeiToday();
    RMT = Object.fromEntries(arr(safe(() => ROADMAP.tasks)).filter(t => t && isStr(t.id)).map(t => [t.id, t]));
    // Module titles from data/training.js, when that file is loaded: a task then names the module and links to it.
    TRN = {}; arr(safe(() => TRAINING.modules)).forEach(m => { if (m && isStr(m.id) && isText(m.t) && !TRN[m.id]) TRN[m.id] = m.t; });   // the first of a repeated id, as training.js keeps
    // Part titles from data/project.js, when that file is loaded: a task then names its part and links to it.
    PRT = {}; arr(safe(() => PROJECT.parts)).forEach(x => { if (x && isStr(x.id) && isText(x.t) && !PRT[x.id]) PRT[x.id] = x.t; });
    NODE = Object.fromEntries(arr(safe(() => SEASON.nodes)).filter(n => n && isStr(n.n) && isDate(n.date)).map(n => [n.n, n]));
  }
  load();

  // ---------- state: saved on this device; ?who=, ?type=, ?parent= and ?part= open a filtered page ----------
  // parent (a roadmap task) and part (a project part) come only from the address and are never saved.
  const S = { view: "tasks", type: "*", st: "*", open: false, who: "", parent: "", part: "", hit: "", more: {} };
  const person = n => { const k = String(n || "").trim().toLowerCase(); return D.people.find(p => p.toLowerCase() === k) || ""; };
  if (!DEMO) {
    const v = safe(() => JSON.parse(localStorage.getItem(KEY))) || {};
    if (v.view === "people") S.view = "people";
    if (TYPE[v.type]) S.type = v.type;
    if (ST[v.st] || v.st === "late") S.st = v.st;
    S.open = v.open === true;
    S.who = person(v.who);
  }
  // A link that arrives with a filter in its address (type, st, parent, part) shows exactly that: the filters kept on this
  // device, the person filter included, are set aside unless the address names a person too.
  const qId = k => { const v = QS.get(k) || ""; return /^[A-Za-z][\w-]{0,23}$/.test(v) ? v : ""; };
  const qType = TYPE[QS.get("type")] ? QS.get("type") : "", qSt = ST[QS.get("st")] || QS.get("st") === "late" ? QS.get("st") : "";
  if (qType || qSt || qId("parent") || qId("part")) Object.assign(S, { view: "tasks", type: qType || "*", st: qSt || "*", open: false, who: "", parent: qId("parent"), part: qId("part") });
  if (QS.has("who")) { S.who = person(QS.get("who")); S.view = "tasks"; }
  // dropping the filter also drops it from the address, so a reload does not bring it back
  const dropQuery = (...ks) => { try { const u = new URL(location.href); if (!ks.some(k => u.searchParams.has(k))) return; ks.forEach(k => u.searchParams.delete(k)); history.replaceState(null, "", u); } catch (e) {} };
  const save = () => { if (!DEMO) try { localStorage.setItem(KEY, JSON.stringify({ view: S.view, type: S.type, st: S.st, open: S.open, who: S.who })); } catch (e) {} };
  const filtered = () => S.type !== "*" || S.st !== "*" || S.open || !!S.who || !!S.parent || !!S.part;
  const clear = () => { S.type = "*"; S.st = "*"; S.open = false; S.who = ""; S.parent = ""; S.part = ""; dropQuery("parent", "part", "type", "st"); };

  const late = t => isLate(t, NOW);
  const match = t => (S.type === "*" || t.type === S.type) && (S.st === "*" || (S.st === "late" ? late(t) : t.st === S.st)) && (!S.open || t.open > 0) && (!S.who || t.who.includes(S.who)) && (!S.parent || t.parent === S.parent) && (!S.part || t.part === S.part);
  const stName = k => L(ST[k]);
  const chip = t => `<span class="tk-st${late(t) ? " is-late" : ""}" style="--c:${ST[t.st].c}"><i></i>${esc(stName(t.st))}${late(t) ? tx("・逾期", " · overdue") : ""}</span>`;
  const people = n => tx(`${n} 人`, `${n} ${n === 1 ? "person" : "people"}`);

  // ---------- one card ----------
  function dueLine(t) {
    if (!t.due) return t.s ? `<span>${tx(`${md(t.s)} 開始`, `From ${md(t.s)}`)}</span>` : `<span>${tx("日期未定", "No date yet")}</span>`;
    const span = t.s && t.s !== t.due ? `${md(t.s)} – ${md(t.due)}` : tx(`${md(t.due)} 截止`, `Due ${md(t.due)}`), d = diff(NOW, t.due);
    const rel = t.st === "done" ? "" : d < 0 ? `<b class="late">${tx(`逾期 ${-d} 天`, `${-d} ${d === -1 ? "day" : "days"} overdue`)}</b>` : d === 0 ? `<b>${tx("今天截止", "Due today")}</b>` : d <= 14 ? tx(`還有 ${d} 天`, `${d} ${d === 1 ? "day" : "days"} left`) : "";
    if (t.st !== "done" && d === 0 && !(t.s && t.s !== t.due)) return `<span><time datetime="${t.due}">${rel}</time></span>`;   // not "1/30 截止 · 今天截止"
    return `<span><time datetime="${t.due}">${span}</time>${rel ? ` · ${rel}` : ""}</span>`;
  }
  function seatDots(t) {
    const label = tx(`${t.seats} 個名額，${t.who.length} 人已接`, `${t.seats} seats, ${t.who.length} taken`);
    if (t.seats > 8) return `<span class="tk-dots tk-dots--n" role="img" aria-label="${esc(label)}"><i style="width:${(t.who.length / t.seats) * 100}%"></i></span><span class="tk-cnt">${t.who.length} / ${t.seats}</span>`;
    return `<span class="tk-dots" role="img" aria-label="${esc(label)}">${"<i class=\"on\"></i>".repeat(t.who.length)}${"<i></i>".repeat(t.seats - t.who.length)}</span>`;
  }
  function card(t) {
    const T = Object.fromEntries(D.tasks.map(x => [x.id, x]));
    // More than 8 seats (an all-team task): a bar and a count, with the names behind a toggle.
    const big = t.seats > 8, names = big && !S.more[t.id] ? [] : t.who;
    const who = names.map(n => `<button class="tk-p" data-who="${esc(n)}" aria-pressed="${S.who === n}">${esc(n)}${n === t.lead ? `<small>${tx("負責", "lead")}</small>` : ""}</button>`).join("");
    const meta = [
      t.needs.length ? `<span>${tx("先完成", "After")} ${t.needs.map(n => `<a href="#${n}" title="${esc(L(T[n].t))}"${T[n].st === "done" ? ' class="ok"' : ""}>${n}</a>`).join(tx("、", ", "))}</span>` : "",
      t.train.length ? `<span>${tx("需要訓練", "Training")} ${t.train.map(m => (TRN[m] ? `<a class="tr" href="${keep("training.html#" + encodeURIComponent(m))}">${esc(L(TRN[m]))}</a>` : `<code>${esc(m)}</code>`)).join(" ")}</span>` : ""
    ].join("");
    const act = [
      t.link ? `<a href="${esc(t.link)}" target="_blank" rel="noopener">${tx("文件", "Doc")} ↗</a>` : "",
      t.open > 0 && D.claim ? `<a class="go" href="${esc(D.claim.url)}" target="_blank" rel="noopener">${esc(L(D.claim.label) || tx("認領", "Claim"))} →</a>` : ""
    ].join("");
    return `<article class="tk-card${t.st === "done" ? " is-done" : ""}${S.hit === t.id ? " is-hit" : ""}" id="${t.id}">
      <header><code>${t.id}</code><span class="tk-type" title="${esc(L(TYPE[t.type]))}">${esc(L(SHORT[t.type]))}</span>${chip(t)}</header>
      <h3>${esc(L(t.t))}</h3>
      ${t.part && PRT[t.part] ? `<p class="tk-part"><a href="${keep("project.html#" + encodeURIComponent(t.part))}" title="${esc(tx("題目的組成", "Part of the project") + " " + t.part)}">${esc(L(PRT[t.part]))}</a></p>` : ""}
      ${L(t.done) ? `<p class="tk-done"><small>${tx("完成標準", "Done when")}</small>${esc(L(t.done))}</p>` : ""}
      <div class="tk-seats">${seatDots(t)}${t.open > 0 ? `<b class="tk-open">${tx(`缺 ${t.open} 人`, `${t.open} open`)}</b>` : ""}${big && t.who.length ? `<button class="tk-names" data-more="${t.id}" aria-expanded="${!!S.more[t.id]}">${tx("名單", "Names")}</button>` : ""}</div>
      ${who ? `<div class="tk-who">${who}</div>` : ""}
      ${meta ? `<p class="tk-meta">${meta}</p>` : ""}
      <footer>${dueLine(t)}${act ? `<span class="tk-act">${act}</span>` : ""}</footer>
    </article>`;
  }

  // ---------- summary strip ----------
  function strip() {
    const m = api.summary(NOW), order = ["done", "doing", "stuck", "todo"];
    return `<div class="tk-sum">
      <div class="tk-n"><b>${m.total}</b><small>${tx("任務", "Tasks")}</small></div>
      <button class="tk-n" data-open-only aria-pressed="${S.view === "tasks" && S.open}"><b>${m.open}</b><small>${tx("空位", "Open seats")}</small>
        <i class="tk-meter" aria-hidden="true"><i style="width:${m.seats ? (m.filled / m.seats) * 100 : 0}%"></i></i></button>
      <button class="tk-n" data-view="people" aria-pressed="${S.view === "people"}"><b>${m.idle.length}<span> / ${m.people}</span></b><small>${tx("人還沒有任務", "with no task")}</small></button>
      <div class="tk-stat">
        <div class="tk-prog" aria-hidden="true">${order.map(k => (m.by[k] ? `<i style="flex:${m.by[k]};--c:${ST[k].c}"></i>` : "")).join("")}</div>
        <div class="tk-leg">${order.map(k => `<button data-st="${k}" aria-pressed="${S.view === "tasks" && S.st === k}"><i style="--c:${ST[k].c}"></i>${esc(stName(k))}<b>${m.by[k]}</b></button>`).join("")}
          ${m.late ? `<button data-st="late" aria-pressed="${S.view === "tasks" && S.st === "late"}"><i class="ring"></i>${tx("逾期", "Overdue")}<b>${m.late}</b></button>` : ""}</div>
      </div>
    </div>`;
  }

  // ---------- controls ----------
  function bar(shown) {
    const seg = `<div class="tk-seg" role="group" aria-label="${tx("檢視", "View")}">${[["tasks", tx("任務", "Tasks")], ["people", tx("成員", "People")]].map(([k, l]) => `<button data-view="${k}" data-fk="v-${k}" aria-pressed="${S.view === k}">${l}</button>`).join("")}</div>`;
    if (S.view === "people") return `<div class="tk-bar">${seg}</div>`;
    const used = new Set(D.tasks.map(t => t.type));
    return `<div class="tk-bar">${seg}
      <div class="tk-seg" role="group" aria-label="${tx("工作類型", "Type of work")}">${[["*", tx("全部", "All")], ...TYPES.filter(x => used.has(x.k)).map(x => [x.k, L(SHORT[x.k])])].map(([k, l]) => `<button data-type="${k}" data-fk="t-${k}" aria-pressed="${S.type === k}">${esc(l)}</button>`).join("")}</div>
      <select class="tk-sel" data-sel="st" data-fk="st" aria-label="${tx("狀態", "Status")}"><option value="*">${tx("所有狀態", "Any status")}</option>${STS.map(s => `<option value="${s.k}"${S.st === s.k ? " selected" : ""}>${esc(L(s))}</option>`).join("")}<option value="late"${S.st === "late" ? " selected" : ""}>${tx("逾期", "Overdue")}</option></select>
      <button class="tk-tog" data-open-only data-fk="open" aria-pressed="${S.open}">${tx("缺人", "Needs people")}</button>
      <select class="tk-sel${S.who ? " is-on" : ""}" data-sel="who" data-fk="who" aria-label="${tx("我的任務", "My tasks")}"><option value="">${S.who ? tx("所有人", "Everyone") : tx("我的任務", "My tasks")}</option>${D.people.map(n => `<option${S.who === n ? " selected" : ""}>${esc(n)}</option>`).join("")}</select>
      ${S.parent ? `<button class="tk-drop" data-drop="parent" data-fk="d-parent" aria-label="${esc(tx("取消篩選：", "Remove filter: ") + (RMT[S.parent] ? L(RMT[S.parent].t) : S.parent))}"><small>Roadmap</small>${esc(RMT[S.parent] ? L(RMT[S.parent].t) : S.parent)}<i aria-hidden="true">×</i></button>` : ""}${S.part ? `<button class="tk-drop" data-drop="part" data-fk="d-part" aria-label="${esc(tx("取消篩選：", "Remove filter: ") + (PRT[S.part] ? L(PRT[S.part]) : S.part))}"><small>${tx("組成", "Part")}</small>${esc(PRT[S.part] ? L(PRT[S.part]) : S.part)}<i aria-hidden="true">×</i></button>` : ""}
      <span class="tk-count">${filtered() ? `${tx(`${shown} / ${D.tasks.length} 項`, `${shown} of ${D.tasks.length}`)} <button data-clear>${tx("清除", "Clear")}</button>` : ""}</span>
    </div>`;
  }

  // ---------- view: by roadmap task ----------
  function board() {
    const shown = D.tasks.filter(match);
    // Roadmap order; a group with nothing left to do goes after the ones still running, "Other" last.
    const over = k => shown.every(t => t.parent !== k || t.st === "done");
    const keys = [...new Set(shown.map(t => t.parent))].sort((a, b) => !a - !b || over(a) - over(b) || ((RMT[a] || {}).s || "").localeCompare((RMT[b] || {}).s || "") || a.localeCompare(b));
    const groups = keys.map(k => {
      const ts = shown.filter(t => t.parent === k).sort((a, b) => (b.open > 0) - (a.open > 0) || (a.st === "done") - (b.st === "done") || (a.due || "9").localeCompare(b.due || "9") || a.id.localeCompare(b.id));
      const p = RMT[k], n = p && p.n && NODE[p.n], open = ts.reduce((s, t) => s + t.open, 0);
      const head = p
        ? `<h2><a href="${keep("roadmap.html#" + encodeURIComponent(p.id))}">${esc(L(p.t))}</a></h2><p><code>${esc(p.id)}</code>${isDate(p.s) && isDate(p.e) ? `<span>${md(p.s)} – ${md(p.e)}</span>` : ""}${n ? `<a class="tk-ms" href="${keep("roadmap.html#" + encodeURIComponent(n.n))}"><i></i>${md(n.date)} ${esc(L(n.t))}</a>` : ""}</p>`
        : `<h2>${tx("其他", "Other")}</h2><p><span>${tx("不屬於 Roadmap 上的任務", "Not under a roadmap task")}</span></p>`;
      return `<section class="tk-grp"><header><div>${head}</div><span class="tk-gn">${tx(`${ts.length} 項`, `${ts.length} task${ts.length === 1 ? "" : "s"}`)}${open ? ` · <b>${tx(`缺 ${open} 人`, `${open} open`)}</b>` : ""}</span></header>
        <div class="tk-grid">${ts.map(card).join("")}</div></section>`;
    }).join("");
    return bar(shown.length) + (groups || `<p class="tk-none">${tx("沒有符合的任務。", "No task matches.")} <button data-clear>${tx("清除篩選", "Clear filters")}</button></p>`);
  }

  // ---------- view: by person ----------
  function roster() {
    const rows = D.people.map((n, i) => { const ts = api.forPerson(n); return { n, i, ts, live: ts.filter(t => t.st !== "done") }; });
    const idle = rows.filter(r => !r.live.length), busy = rows.filter(r => r.live.length).sort((a, b) => b.live.length - a.live.length || a.i - b.i);
    const max = Math.max(1, ...busy.map(r => r.live.length));
    const tchip = (t, n) => `<a href="#${t.id}" class="${t.st === "done" ? "is-done" : ""}${late(t) ? " is-late" : ""}" style="--c:${ST[t.st].c}"><i></i>${esc(L(t.t))}${t.lead === n ? `<small>${tx("負責", "lead")}</small>` : ""}</a>`;
    return bar(0) + `
      <section class="tk-grp"><header><div><h2>${tx("還沒有任務", "No task yet")}</h2></div><span class="tk-gn">${people(idle.length)}</span></header>
        ${idle.length ? `<ul class="tk-idle">${idle.map(r => `<li>${esc(r.n)}${r.ts.length ? `<small>${tx(`完成 ${r.ts.length}`, `${r.ts.length} done`)}</small>` : ""}</li>`).join("")}</ul>` : `<p class="tk-none">${tx("每個人手上都有任務。", "Everyone holds a task.")}</p>`}</section>
      <section class="tk-grp"><header><div><h2>${tx("手上有任務", "Holding tasks")}</h2></div><span class="tk-gn">${people(busy.length)}</span></header>
        ${busy.length ? `<ol class="tk-ppl">${busy.map(r => `<li><button class="tk-pn" data-who="${esc(r.n)}">${esc(r.n)}</button>
          <span class="tk-load" role="img" aria-label="${esc(tx(`${r.live.length} 項進行中的任務`, `${r.live.length} running task${r.live.length === 1 ? "" : "s"}`))}"><span style="width:${(r.live.length / max) * 100}%">${r.live.map(t => `<i style="--c:${ST[t.st].c}"></i>`).join("")}</span></span><b>${r.live.length}</b>
          <div class="tk-pt">${r.ts.map(t => tchip(t, r.n)).join("")}</div></li>`).join("")}</ol>` : `<p class="tk-none">${tx("還沒有人接任務。", "Nobody holds a task yet.")}</p>`}</section>`;
  }

  // ---------- page ----------
  // Instructors only (index.html?staff stores gems27.staff on this device): what the page left out of the data file, and why.
  const staffNote = (list, demo) => { let on = false; try { on = localStorage.getItem("gems27.staff") === "1"; } catch (e) {}
    const w = el.querySelector(".wrap"); if (!on || demo || !w || !list.length) return;
    w.insertAdjacentHTML("beforeend", `<details class="staff-note" id="problems"><summary>${tx(`${list.length} 筆資料有問題`, `${list.length} data problem${list.length === 1 ? "" : "s"}`)}</summary><ul>${list.map(p => `<li><b>${esc([p.id, p.field].filter(Boolean).join(" · "))}</b>${esc(L(p.why))}</li>`).join("")}</ul></details>`); };
  function render() { draw(); staffNote(D.problems.filter(p => !p.warn).map(p => ({ id: p.where, field: "", why: WHY(p) })), DEMO); }
  function draw() {
    const fk = document.activeElement && el.contains(document.activeElement) ? document.activeElement.dataset.fk : "";
    const title = `<h1 class="h1">${tx("任務", "Tasks")}</h1>`;
    const errs = D.problems.filter(p => !p.warn);
    const note = errs.length ? `<p class="tk-note">${tx(`data/tasks.js 有 ${errs.length} 處格式問題，其中 ${errs.filter(p => p.skip).length} 筆沒有顯示。`, `data/tasks.js has ${errs.length} format problem${errs.length === 1 ? "" : "s"}; ${errs.filter(p => p.skip).length} row(s) are not shown.`)}</p>` : "";
    if (!D.tasks.length) {
      const line = D.broken ? tx("資料讀不到。", "The data could not be read.") : NOW < PUBLISH ? tx(`任務 ${md(PUBLISH)} 公布。`, `Tasks are published on ${md(PUBLISH)}.`) : tx("還沒有任務。", "No tasks yet.");
      el.innerHTML = `<div class="wrap"><div class="tk-hero">${title}<p class="tk-empty">${line}<a href="${keep("roadmap.html")}">${tx("看 Roadmap", "See the Roadmap")} →</a></p></div>${D.broken ? "" : note}</div>`;
      return;
    }
    el.innerHTML = `<div class="wrap">
      <div class="tk-hero">${D.asof ? `<p class="eyebrow">${tx(`資料截至 ${md(D.asof)}`, `Data as of ${md(D.asof)}`)}</p>` : ""}${title}
        ${DEMO ? `<p class="tk-mock">${tx("示範資料：任務和人名都是虛構的。", "Sample data: every task and name is invented.")}</p>` : ""}</div>
      ${strip()}
      ${S.view === "people" ? roster() : board()}
      ${note}
    </div>`;
    if (fk) { const f = el.querySelector(`[data-fk="${fk}"]`); if (f) f.focus({ preventScroll: true }); }
  }

  // #K001 opens the board at that card, dropping any filter that hides it.
  function goHash(smooth) {
    const id = decodeURIComponent(location.hash.slice(1)), t = D.tasks.find(x => x.id === id);
    if (!t) return;
    S.view = "tasks"; if (!match(t)) clear();
    S.hit = id; render();
    const c = document.getElementById(id);
    if (c) c.scrollIntoView({ block: "center", behavior: smooth && !calm() ? "smooth" : "auto" });
  }

  el.addEventListener("click", e => {
    const b = e.target.closest("[data-view],[data-type],[data-st],[data-open-only],[data-who],[data-more],[data-clear],[data-drop]");
    if (!b) return;
    const d = b.dataset; S.hit = "";
    if (d.view) S.view = d.view;
    else if (d.type) S.type = d.type;
    else if (d.st) { S.st = S.view === "tasks" && S.st === d.st ? "*" : d.st; S.view = "tasks"; }
    else if ("openOnly" in d) { S.open = S.view === "tasks" ? !S.open : true; S.view = "tasks"; }
    else if (d.who) { S.who = S.view === "tasks" && S.who === d.who ? "" : d.who; S.view = "tasks"; }
    else if (d.more) S.more[d.more] = !S.more[d.more];
    else if ("clear" in d) clear();
    else if (d.drop) { S[d.drop] = ""; dropQuery(d.drop); }
    save(); render();
    if (d.who && b.classList.contains("tk-pn")) scrollTo({ top: 0 });
  });
  el.addEventListener("change", e => {
    const k = e.target.dataset.sel; if (!k) return;
    S.hit = ""; S[k] = k === "who" ? person(e.target.value) : e.target.value;
    save(); render();
  });
  addEventListener("hashchange", () => goHash(true));
  // hub.js saves the language on the same click, before this runs.
  document.addEventListener("click", e => {
    const b = e.target.closest("[data-lang]");
    if (!b || (b.dataset.lang !== "zh" && b.dataset.lang !== "en") || b.dataset.lang === lang) return;
    const i = D.people.indexOf(S.who);
    lang = b.dataset.lang;
    if (DEMO) { load(); S.who = i < 0 ? "" : D.people[i]; }   // the placeholder names are translated too
    render();
  });

  render();
  if (location.hash) goHash(false);
})(typeof globalThis !== "undefined" ? globalThis : this);
