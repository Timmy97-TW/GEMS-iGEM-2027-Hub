// Training page (training.html). Two parts in one file.
// Part 1 has no DOM: it checks data/training.js against data/roster.js and data/links.js and exposes
//   HubTraining = { modules(), summary(today), hasPassed(name, id), problems(), validate(raw, roster, links), … }
// so other pages (and tools/check-training.js, in node) read the same checked list.
// Part 2 draws the page into <section id="page"> and only runs on <body data-page="training">.
// Privacy: only passes are recorded. While TRAINING.showNames is false nothing here holds or returns a name,
// only counts. Nobody is ever marked as "not passed"; there are no scores, attempts or pass dates.
// training.html?demo shows an invented sample (counts only); ?demo=names shows it with placeholder people.
(function (root) {
  "use strict";
  // one problem, in both languages; a row that was left out says so
  const WHY = p => { const said = /not read/.test(p.msg); return { zh: (p.zh || p.msg) + (p.skip && !said ? "，沒有顯示。" : "。"), en: p.msg + (p.skip && !said ? "; not shown." : ".") }; };
  const DAY = 864e5;
  const isDate = v => typeof v === "string" && /^\d{4}-\d\d-\d\d$/.test(v) && !isNaN(Date.parse(v + "T00:00:00Z")) && new Date(v + "T00:00:00Z").toISOString().slice(0, 10) === v;
  const isStr = v => typeof v === "string" && v.trim() !== "";
  const isText = v => isStr(v) || (!!v && typeof v === "object" && (isStr(v.zh) || isStr(v.en)));
  const arr = v => (Array.isArray(v) ? v : []);
  const none = v => v == null || v === "";
  const isUrl = v => typeof v === "string" && /^https?:\/\//i.test(v);
  const diff = (a, b) => Math.round((Date.parse(b + "T00:00:00Z") - Date.parse(a + "T00:00:00Z")) / DAY);
  const taipeiToday = () => new Date(Date.now() + 8 * 36e5).toISOString().slice(0, 10);
  const TYPES = [["all", "全隊任務", "Team-wide"], ["wet", "Wet lab", "Wet lab"], ["dry", "Dry lab", "Dry lab"], ["hp", "Human Practices", "Human Practices"], ["wiki", "Wiki 與交付物", "Wiki & deliverables"]].map(([k, zh, en]) => ({ k, zh, en }));
  // short names for chips, tags and filter buttons; headings and legends use the full names in TYPES
  const SHORT = { all: { zh: "全隊", en: "Team" }, wet: { zh: "Wet", en: "Wet" }, dry: { zh: "Dry", en: "Dry" }, hp: { zh: "HP", en: "HP" }, wiki: { zh: "Wiki", en: "Wiki" } };
  const TYPE = Object.fromEntries(TYPES.map(x => [x.k, x]));

  // ---------- validation ----------
  // skip: true = the module was left out. warn: true = allowed, but worth a look (tools/check-training.js does not fail on it).
  // A problem never quotes a name from `passed`, unless opt.reveal is set (the check script, run on the editor's own machine).
  function validate(raw, roster, links, opt) {
    opt = opt || {};
    const problems = [], out = { asof: null, showNames: false, modules: [], problems, people: 0, names: [] };
    // a message is [English, 中文]: check scripts print msg, pages and write.html show why
    const bad = (where, m, skip, warn) => { const [msg, zh] = Array.isArray(m) ? m : [m, m]; problems.push({ where, msg, zh, skip: !!skip, warn: !!warn }); };
    const show = v => { try { return JSON.stringify(v); } catch (e) { return String(v); } };
    const names = [];
    arr(roster).forEach(p => { if (p && isStr(p.n) && !names.includes(p.n)) names.push(p.n); });
    out.people = names.length;
    const LINK = Object.fromEntries(arr(links).filter(l => l && isStr(l.id)).map(l => [l.id, l]));
    if (!raw || typeof raw !== "object" || !Array.isArray(raw.modules)) { bad("TRAINING", ["is missing, or TRAINING.modules is not a list", "檔案沒有載入，或 TRAINING.modules 不是清單"], true); out.broken = true; return out; }
    // asof is optional: the day shown is the newest day in the log, unless asof is later
    if (isDate(raw.asof)) out.asof = raw.asof; else if (!none(raw.asof)) bad("TRAINING.asof", [`${show(raw.asof)} is not a YYYY-MM-DD date`, `${show(raw.asof)} 不是 YYYY-MM-DD 的日期`]);
    if (raw.showNames === true) out.showNames = true; else if (raw.showNames !== false) bad("TRAINING.showNames", [`${show(raw.showNames)} is not true or false; names stay hidden`, `${show(raw.showNames)} 不是 true 或 false，名字維持不顯示`]);
    if (out.showNames) out.names = names;
    if (!names.length) bad("ROSTER", ["data/roster.js did not load or lists nobody, so nobody can be counted", "data/roster.js 沒有載入或沒有人，人數算不出來"]);

    const seen = new Set();
    raw.modules.forEach((x, i) => {
      const at = `modules[${i}]` + (x && isStr(x.id) ? ` ${x.id}` : "");
      const skip = msg => bad(at, msg, true);
      if (!x || typeof x !== "object" || Array.isArray(x)) return skip(["is not an object", "不是 { } 物件"]);
      if (typeof x.id !== "string" || !/^[a-z0-9][a-z0-9-]*$/.test(x.id)) return skip([`id ${show(x.id)} is not lower-case letters, digits and -`, `id ${show(x.id)} 只能用小寫英文、數字和 -`]);
      if (seen.has(x.id)) return skip(["id is used twice", "id 用了兩次"]);
      if (x.type != null && !TYPE[x.type]) return skip([`type ${show(x.type)} is not one of all, wet, dry, hp, wiki`, `type ${show(x.type)} 只能是 all、wet、dry、hp、wiki`]);
      if (!isText(x.t)) return skip(["has no title (t)", "沒有標題（t）"]);
      if (x.order != null && !(typeof x.order === "number" && isFinite(x.order))) return skip([`order ${show(x.order)} is not a number`, `order ${show(x.order)} 不是數字`]);
      if (!none(x.day) && !isDate(x.day)) return skip([`day ${show(x.day)} is not a YYYY-MM-DD date`, `day ${show(x.day)} 不是 YYYY-MM-DD 的日期`]);
      if (!none(x.assess) && !isDate(x.assess)) return skip([`assess ${show(x.assess)} is not a YYYY-MM-DD date`, `assess ${show(x.assess)} 不是 YYYY-MM-DD 的日期`]);
      seen.add(x.id);
      if (x.day && x.assess && x.assess < x.day) bad(at, [`is assessed (${x.assess}) before it is taught (${x.day})`, `評量日（${x.assess}）比上課日（${x.day}）早`], false, true);
      ["goal", "pass"].forEach(k => { if (!none(x[k]) && !isText(x[k])) bad(at, [`${k} is not text`, `${k} 不是文字`]); });
      if (x.prep != null && !Array.isArray(x.prep)) bad(at, ["prep is not a list", "prep 不是清單"]);
      const prep = [];
      arr(x.prep).forEach((p, j) => {
        const o = p && typeof p === "object" && !Array.isArray(p) ? p : { t: p };   // a bare string is a title with no link
        if (!isText(o.t) && !(isStr(o.link) && LINK[o.link])) return bad(at, [`prep[${j}] has no title (t)`, `prep[${j}] 沒有標題（t）`]);
        let url = "", soon = false, t = o.t;
        if (!none(o.link)) { const p = o;
          if (isUrl(p.link)) url = p.link;
          else if (isStr(p.link) && LINK[p.link]) { const l = LINK[p.link]; if (isUrl(l.url)) url = l.url; else soon = true; if (!isText(t)) t = l.t; }
          else bad(at, [`prep[${j}] link ${show(p.link)} is not an id in data/links.js or an https:// address`, `prep[${j}] 的 link ${show(p.link)} 不是 data/links.js 的編號，也不是 https:// 網址`]);
        }
        prep.push({ t, url, soon });
      });
      if (x.needs != null && !Array.isArray(x.needs)) bad(at, ["needs is not a list", "needs 不是清單"]);
      out.modules.push({ id: x.id, order: x.order == null ? null : x.order, type: x.type || "all", t: x.t, goal: isText(x.goal) ? x.goal : "", day: x.day || "", assess: x.assess || "",
        prep, pass: isText(x.pass) ? x.pass : "", needs: arr(x.needs).slice(), n: 0, of: names.length, _at: at, _i: i });
    });
    out.modules.sort((a, b) => (a.order == null ? 1e9 + a._i : a.order) - (b.order == null ? 1e9 + b._i : b.order) || a._i - b._i);
    const pos = Object.fromEntries(out.modules.map((m, i) => [m.id, i]));
    out.modules.forEach((m, i) => {
      const at = m._at; delete m._at; delete m._i;
      m.no = i + 1;
      m.needs = m.needs.filter((n, k, a) => {
        if (n === m.id) { bad(at, ["needs itself", "needs 寫了自己"]); return false; }
        if (!seen.has(n)) { bad(at, [`needs ${show(n)}, which is not a module in this list`, `needs 的 ${show(n)} 不是這份清單裡的模組`]); return false; }
        if (pos[n] > i) bad(at, [`needs ${show(n)}, which comes later in the path`, `needs 的 ${show(n)} 排在它後面`], false, true);
        return a.indexOf(n) === k;
      });
    });

    // passes: a count, or a list of names. Names are kept only while showNames is true.
    // They are read from the newest entry of `log` (by its day; the first one when two share a day). Older entries are history.
    // Without a log, the old `passed` is read.
    let P = raw.passed == null ? {} : raw.passed, PW = "passed";
    if (raw.log != null && !Array.isArray(raw.log)) bad("TRAINING.log", ["is not a list", "不是清單"]);
    const log = arr(raw.log).map((e, i) => {
      if (!e || typeof e !== "object" || none(e.d)) { bad(`log[${i}]`, ["has no day (d: \"YYYY-MM-DD\"), so it is not read", "沒有日期（d: \"YYYY-MM-DD\"），這一筆沒有讀"], true); return null; }
      if (!isDate(e.d)) { bad(`log[${i}]`, [`d ${show(e.d)} is not a real day (YYYY-MM-DD), so it is not read`, `d ${show(e.d)} 不是真的日期（YYYY-MM-DD），這一筆沒有讀`], true); return null; }
      if (!e.passed || typeof e.passed !== "object" || Array.isArray(e.passed)) { bad(`log[${i}] ${e.d}`, ["passed is not an object of module id → count or names, so it is not read", "passed 要寫成「模組編號: 人數或名單」，這一筆沒有讀"], true); return null; }
      return { d: e.d, passed: e.passed, i };
    }).filter(Boolean).sort((a, b) => b.d.localeCompare(a.d) || a.i - b.i);
    if (log.length) {
      P = log[0].passed; PW = `log ${log[0].d} passed`;
      if (!out.asof || log[0].d > out.asof) out.asof = log[0].d;
      // names beside a date, twice, show the day someone passed: the file is public, so that is an error
      log.slice(1).forEach(e => { if (Object.values(e.passed).some(Array.isArray)) bad(`log ${e.d}`, ["an older entry lists names: two dated lists show the day someone passed. Keep one entry with names (replace it each time), or write counts", "較舊的一筆列了名字：兩份有日期的名單會看得出誰哪天通過。有名字的只留一筆（每次取代它），或改寫人數"]); });
      if (raw.passed && typeof raw.passed === "object" && Object.keys(raw.passed).length) bad("TRAINING.passed", ["is not read: log has entries", "沒有讀：log 裡已經有資料"], false, true);
    }
    out.log = log.map(e => e.d);
    if (typeof P !== "object" || Array.isArray(P)) bad("TRAINING.passed", ["is not an object of module id → count or names", "要寫成「模組編號: 人數或名單」"]);
    else Object.keys(P).forEach(id => {
      const m = out.modules.find(z => z.id === id), v = P[id], at = `${PW}.${id}`;
      if (!m) return bad(at, ["is not a module in this list", "不是這份清單裡的模組"]);
      if (Number.isInteger(v) && v >= 0) {
        if (v > names.length) bad(at, [`${v} passes for a roster of ${names.length}`, `通過 ${v} 人，名單只有 ${names.length} 人`]);
        m.n = Math.min(v, names.length);
        if (out.showNames) bad(at, ["is a count, so the page has no names to show for it", "寫的是人數，頁面沒有名字可以顯示"], false, true);
      } else if (Array.isArray(v)) {
        const who = [];
        v.forEach((n, j) => {
          const q = opt.reveal ? ` (${show(n)})` : "";
          if (!isStr(n)) bad(`${at}[${j}]`, ["is not a name", "不是名字"]);
          else if (who.includes(n)) bad(`${at}[${j}]`, [`is listed twice${q}`, `出現兩次${q}`]);
          else if (!names.includes(n)) bad(`${at}[${j}]`, [`is not a name in data/roster.js${q}`, `不在 data/roster.js 的名單裡${q}`]);
          else who.push(n);
        });
        m.n = who.length;
        if (out.showNames) m.who = who;
        else if (v.length) bad(at, ["lists names while showNames is false: this file is public, so write the count instead", "showNames 是 false 卻列了名字：這個檔案是公開的，請改寫人數"], false, true);
      } else bad(at, [`${show(typeof v === "object" ? "…" : v)} is not a count or a list of names`, `${show(typeof v === "object" ? "…" : v)} 不是人數，也不是名單`]);
    });
    if (out.showNames) out.modules.forEach(m => { if (!m.who) m.who = []; });
    return out;
  }

  // ---------- the checked list other pages read ----------
  const safe = f => { try { return f(); } catch (e) { return undefined; } };
  let forced = null, cache = null;
  const data = () => cache || (cache = validate(forced || safe(() => TRAINING), forced ? forced.roster : safe(() => ROSTER), safe(() => LINKS)));
  const copy = m => Object.assign({}, m, { needs: m.needs.slice(), prep: m.prep.map(p => Object.assign({}, p)) }, m.who ? { who: m.who.slice() } : null);

  const api = {
    TYPES, validate,
    // In path order: { id, no, order, type, t, goal, day, assess, prep: [{ t, url, soon }], pass, needs, n, of }.
    // n of `of` people have passed. `who` (names) is present only while showNames is true.
    modules: () => data().modules.map(copy),
    // Numbers for a card. `all` (people who passed every module) is null while names are hidden.
    summary(today) {
      const d = data(), now = isDate(today) ? today : taipeiToday(), ms = d.modules;
      const days = ms.flatMap(m => [m.day, m.assess]).filter(Boolean).sort();
      const pick = (k) => { const m = ms.filter(z => z[k] && z[k] >= now).sort((a, b) => a[k].localeCompare(b[k]))[0]; return m ? { id: m.id, t: m.t, date: m[k] } : null; };
      return { asof: d.asof, today: now, showNames: d.showNames, total: ms.length, people: d.people, start: days[0] || "", end: days[days.length - 1] || "",
        next: pick("day"), nextAssess: pick("assess"), passes: ms.reduce((n, m) => n + m.n, 0),
        all: d.showNames && ms.length ? d.names.filter(n => ms.every(m => m.who.includes(n))).length : null };
    },
    // true or false while showNames is true; null (never an answer about a person) while it is false.
    hasPassed(name, id) {
      const d = data(); if (!d.showNames) return null;
      const m = d.modules.find(z => z.id === id), k = String(name || "").trim().toLowerCase();
      return !!m && m.who.some(n => n.toLowerCase() === k);
    },
    showNames: () => data().showNames,
    asof: () => data().asof,
    // Each problem: { where, msg, skip, warn } and, in the shape every page helper uses, { id, field, why: { zh, en } } (why is the same English sentence in both).
    problems: () => data().problems.map(p => Object.assign({ id: p.where, field: "", why: WHY(p) }, p)),
    // the days the passes were counted, newest first
    log: () => (data().log || []).slice(),
    broken: () => !!data().broken,
    demo
  };
  root.HubTraining = api;
  if (typeof module !== "undefined" && module.exports) module.exports = api;

  // ---------- sample set (?demo, ?demo=names) ----------
  function demo(lang, withNames) {
    const P = i => (lang === "en" ? "Member " : "隊員 ") + (i < 26 ? String.fromCharCode(65 + i) : "A" + String.fromCharCode(65 + i - 26));
    const roster = Array.from({ length: 31 }, (_, i) => ({ n: P(i) }));
    const m = (id, type, zh, en, gzh, gen, day, assess, prep, pzh, pen, needs) =>
      ({ id, type, t: { zh, en }, goal: { zh: gzh, en: gen }, day, assess, prep: prep.map(([a, b]) => ({ t: { zh: a, en: b } })), pass: { zh: pzh, en: pen }, needs });
    const modules = [
      m("safety", "all", "實驗室安全", "Lab safety", "知道實驗室裡什麼不能做，出事時先做什麼。", "Know what never to do in the lab, and what to do first when something goes wrong.", "2027-02-13", "2027-02-14",
        [["安全手冊第 1–3 章", "Safety handbook, chapters 1–3"], ["iGEM 安全規則摘要", "Summary of the iGEM safety rules"]], "筆試 20 題，答對 18 題。", "A 20-question written test; 18 correct to pass.", []),
      m("notebook", "all", "實驗紀錄", "Lab notebook", "寫出別人照著做得出來的紀錄。", "Write a record someone else could repeat.", "2027-02-13", "2027-02-20",
        [["紀錄範本", "Notebook template"]], "交一份當天的紀錄，老師看過。", "Hand in that day's record, reviewed by a teacher.", []),
      m("pipetting", "wet", "微量吸管", "Pipetting", "三種量程都能吸準。", "Pipette accurately in all three ranges.", "2027-02-14", "2027-02-20",
        [["微量吸管操作影片", "Pipetting video"]], "秤重法，誤差在 2% 內。", "By weight, within 2% error.", ["safety"]),
      m("sterile", "wet", "無菌操作", "Aseptic technique", "倒盤、塗盤、接種都不污染。", "Pour, spread and inoculate without contamination.", "2027-02-20", "2027-02-21",
        [["無菌操作講義", "Aseptic technique handout"]], "隔夜的陰性對照盤沒有長菌。", "The overnight negative-control plate stays clean.", ["safety", "pipetting"]),
      m("transformation", "wet", "轉形", "Transformation", "把質體送進大腸桿菌，算出轉形效率。", "Get a plasmid into E. coli and work out the efficiency.", "2027-02-27", "2027-02-28",
        [["轉形 SOP", "Transformation SOP"], ["轉形效率怎麼算", "How to work out transformation efficiency"]], "盤上有菌落，效率算對。", "Colonies on the plate and a correct efficiency.", ["sterile"]),
      m("pcr", "wet", "PCR", "PCR", "照 SOP 配好反應、設定程式。", "Set up a reaction and a programme from the SOP.", "2027-02-28", "2027-03-06",
        [["PCR 原理講義", "PCR handout"]], "膠上看到預期大小的條帶。", "A band of the expected size on the gel.", ["pipetting"]),
      m("gel", "wet", "電泳", "Gel electrophoresis", "自己鑄膠、上樣、判讀條帶。", "Cast, load and read a gel on your own.", "2027-03-06", "2027-03-07",
        [["電泳 SOP", "Gel SOP"]], "Ladder 清楚，樣品條帶判讀正確。", "A clean ladder and bands read correctly.", ["pcr"])
    ].map((x, i) => Object.assign(x, { order: i + 1 }));
    const counts = { safety: 31, notebook: 27, pipetting: 24, sterile: 12 }, passed = {};
    Object.keys(counts).forEach(id => { passed[id] = withNames ? roster.map(p => p.n).filter((_, i) => (i * 7) % 31 < counts[id]) : counts[id]; });
    return { now: "2027-02-24", roster, asof: "2027-02-24", showNames: !!withNames, modules, passed };
  }

  // =====================================================================================
  // Part 2: the page
  // =====================================================================================
  if (typeof document === "undefined") return;
  const el = document.getElementById("page");
  if (!el || document.body.dataset.page !== "training") return;

  const QS = new URLSearchParams(location.search);
  const DEMO = QS.has("demo"), DEMO_NAMES = QS.get("demo") === "names";
  const KEY = "gems27.training";
  const readLang = () => { const q = QS.get("lang"); if (q === "en" || q === "zh") return q; try { return localStorage.getItem("lang") === "en" ? "en" : "zh"; } catch (e) { return "zh"; } };
  let lang = readLang();
  const tx = (zh, en) => (lang === "zh" ? zh : en);
  const L = o => (o && typeof o === "object" ? o[lang] || o.zh || o.en || "" : o || "");
  const esc = s => String(s == null ? "" : s).replace(/[&<>"']/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
  const MON = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
  const md = d => tx(`${+d.slice(5, 7)}/${+d.slice(8, 10)}`, `${+d.slice(8, 10)} ${MON[+d.slice(5, 7) - 1]}`);
  const calm = () => { try { return matchMedia("(prefers-reduced-motion: reduce)").matches; } catch (e) { return false; } };
  const qNow = (QS.get("now") || "").slice(0, 10);

  let NOW, D;
  function load() {
    forced = DEMO ? demo(lang, DEMO_NAMES) : null; cache = null;
    D = data();
    NOW = isDate(qNow) ? qNow : forced ? forced.now : taipeiToday();
  }
  load();

  const S = { who: "", open: {}, hit: "" };
  const person = n => { const k = String(n || "").trim().toLowerCase(); return D.names.find(p => p.toLowerCase() === k) || ""; };
  if (!DEMO && D.showNames) S.who = person((safe(() => JSON.parse(localStorage.getItem(KEY))) || {}).who);
  const save = () => { if (!DEMO) try { localStorage.setItem(KEY, JSON.stringify({ who: S.who })); } catch (e) {} };
  const M = id => D.modules.find(m => m.id === id);

  // The real training dates, for the empty state: the roadmap's training task, else the season's training phase.
  function period() {
    const t = arr(safe(() => ROADMAP.tasks)).find(x => x && x.id === "T0004" && isDate(x.s) && isDate(x.e));
    const b = t ? null : arr(safe(() => SEASON.bands)).find(x => x && x.kind === "phase" && x.n && x.n.en === "Training" && isDate(x.s) && isDate(x.e));
    return t ? [t.s, t.e] : b ? [b.s, b.e] : null;
  }

  // ---------- one module on the path ----------
  function step(m) {
    const state = (m.assess || m.day) && (m.assess || m.day) < NOW ? "past" : D.modules.find(z => (z.assess || z.day) >= NOW) === m ? "next" : "";
    const when = [m.day ? `<span><small>${tx("上課", "Class")}</small><time datetime="${m.day}">${md(m.day)}</time></span>` : "", m.assess ? `<span><small>${tx("評量", "Assessed")}</small><time datetime="${m.assess}">${md(m.assess)}</time></span>` : ""].join("");
    const mine = S.who && m.who && m.who.includes(S.who);
    const pct = m.of ? (m.n / m.of) * 100 : 0;
    const head = `<span class="tr-top"><span class="tr-type" title="${esc(L(TYPE[m.type]))}">${esc(L(SHORT[m.type]))}</span>${mine ? `<span class="tr-ok"><i></i>${tx("已通過", "Passed")}</span>` : ""}${when ? `<span class="tr-when">${when}</span>` : ""}</span>
      <h3>${esc(L(m.t))}</h3>
      ${L(m.goal) ? `<p class="tr-goal">${esc(L(m.goal))}</p>` : ""}
      <span class="tr-prog"><span class="tr-bar" role="img" aria-label="${esc(tx(`${m.of} 人中 ${m.n} 人通過`, `${m.n} of ${m.of} passed`))}"><i style="width:${pct}%"></i></span><span class="tr-cnt">${m.n} / ${m.of}</span></span>`;
    const needs = m.needs.length ? `<p class="tr-needs">${tx("先通過", "After")} ${m.needs.map(n => `<a href="#${n}">${M(n).no}. ${esc(L(M(n).t))}</a>`).join("")}</p>` : "";
    const more = [
      m.prep.length ? `<div><h4>${tx("先讀", "Before class")}</h4><ul>${m.prep.map(p => `<li>${p.url ? `<a href="${esc(p.url)}" target="_blank" rel="noopener">${esc(L(p.t))} ↗</a>` : esc(L(p.t))}${p.soon ? `<small>${tx("尚未開放", "not open yet")}</small>` : ""}</li>`).join("")}</ul></div>` : "",
      L(m.pass) ? `<div><h4>${tx("怎麼評量", "How it is assessed")}</h4><p>${esc(L(m.pass))}</p></div>` : ""
    ].join("");
    return `<li class="tr-step${state ? " is-" + state : ""}${S.hit === m.id ? " is-hit" : ""}" id="m-${m.id}"><span class="tr-node" aria-hidden="true">${m.no}</span>
      <div class="tr-card">${more ? `<details data-m="${m.id}"${S.open[m.id] ? " open" : ""}><summary>${head}</summary><div class="tr-more">${more}</div></details>` : `<div class="tr-plain">${head}</div>`}${needs}</div></li>`;
  }

  // ---------- summary strip ----------
  function strip() {
    const m = api.summary(NOW), nx = m.nextAssess || m.next, d = nx ? diff(NOW, nx.date) : null;
    return `<div class="tr-sum">
      <div class="tr-n"><b>${m.total}</b><small>${tx("模組", "Modules")}</small></div>
      ${m.start ? `<div class="tr-n"><b class="tr-range">${md(m.start)}${m.end !== m.start ? `<span> – </span>${md(m.end)}` : ""}</b><small>${tx("訓練期間", "Training dates")}</small></div>` : ""}
      ${m.start ? `<div class="tr-n tr-n--wide"><b>${nx ? (d === 0 ? tx("今天", "Today") : `${d}<span> ${tx("天後", d === 1 ? "day" : "days")}</span>`) : tx("結束", "Over")}</b><small>${nx ? `${m.nextAssess ? tx("下一次評量", "Next assessment") : tx("下一堂課", "Next class")} · ${md(nx.date)} ${esc(L(nx.t))}` : tx("沒有排定的評量", "Nothing scheduled")}</small></div>` : ""}
      ${m.all != null ? `<div class="tr-n"><b>${m.all}<span> / ${m.people}</span></b><small>${tx("人全部通過", "passed every module")}</small></div>` : ""}
    </div>`;
  }

  // ---------- who has passed what (only while showNames is true) ----------
  function grid() {
    if (!D.showNames) return "";
    const ms = D.modules;
    return `<section class="tr-sec"><header><h2>${tx("通過紀錄", "Passes")}</h2>
        <select class="tr-sel${S.who ? " is-on" : ""}" data-who aria-label="${tx("我的進度", "My progress")}"><option value="">${S.who ? tx("不標示", "Nobody") : tx("我的進度", "My progress")}</option>${D.names.map(n => `<option${S.who === n ? " selected" : ""}>${esc(n)}</option>`).join("")}</select></header>
      <div class="tr-gridwrap" tabindex="0" role="group" aria-label="${tx("通過紀錄表", "Table of passes")}"><table class="tr-grid">
        <thead><tr><th scope="col">${tx("成員", "Member")}</th>${ms.map(m => `<th scope="col"><a href="#${m.id}" title="${esc(L(m.t))}" aria-label="${esc(`${m.no}. ${L(m.t)}`)}"><b>${m.no}</b><span>${esc(L(m.t))}</span></a></th>`).join("")}</tr></thead>
        <tbody>${D.names.map(n => `<tr${S.who === n ? ' class="is-me"' : ""}><th scope="row">${esc(n)}</th>${ms.map(m => `<td>${m.who.includes(n) ? `<i aria-label="${esc(tx("已通過", "Passed"))}" role="img"></i>` : ""}</td>`).join("")}</tr>`).join("")}</tbody>
      </table></div>
      <p class="tr-key"><i></i>${tx("已通過；欄是模組編號。", "Passed; columns are module numbers.")}</p></section>`;
  }

  // ---------- page ----------
  // Instructors only (index.html?staff stores gems27.staff on this device): what the page left out of the data file, and why.
  const staffNote = (list, demo) => { let on = false; try { on = localStorage.getItem("gems27.staff") === "1"; } catch (e) {}
    const w = el.querySelector(".wrap"); if (!on || demo || !w || !list.length) return;
    w.insertAdjacentHTML("beforeend", `<details class="staff-note" id="problems"><summary>${tx(`${list.length} 筆資料有問題`, `${list.length} data problem${list.length === 1 ? "" : "s"}`)}</summary><ul>${list.map(p => `<li><b>${esc([p.id, p.field].filter(Boolean).join(" · "))}</b>${esc(L(p.why))}</li>`).join("")}</ul></details>`); };
  function render() { draw(); staffNote(D.problems.filter(p => !p.warn).map(p => ({ id: p.where, field: "", why: WHY(p) })), DEMO); }
  function draw() {
    const title = `<h1 class="h1">${tx("訓練", "Training")}</h1>`;
    const shown = D.problems.filter(p => !p.warn);
    const note = shown.length ? `<p class="tr-note">${tx(`data/training.js 有 ${shown.length} 處格式問題，其中 ${shown.filter(p => p.skip).length} 個模組沒有顯示。`, `data/training.js has ${shown.length} format problem${shown.length === 1 ? "" : "s"}; ${shown.filter(p => p.skip).length} module(s) are not shown.`)}</p>` : "";
    if (!D.modules.length) {
      const p = period();
      const line = D.broken ? tx("資料讀不到。", "The data could not be read.")
        : p && NOW <= p[1] ? tx(`模組會在 ${md(p[0])} 訓練開始前公布，訓練到 ${md(p[1])}。`, `The modules are published before training starts on ${md(p[0])}; it runs until ${md(p[1])}.`)
        : tx("模組會在訓練開始前公布。", "The modules are published before training starts.");
      el.innerHTML = `<div class="wrap"><div class="tr-hero">${title}<p class="tr-empty">${line}</p></div>${D.broken ? "" : note}</div>`;
      return;
    }
    el.innerHTML = `<div class="wrap">
      <div class="tr-hero">${D.asof ? `<p class="eyebrow">${tx(`資料截至 ${md(D.asof)}`, `Data as of ${md(D.asof)}`)}</p>` : ""}${title}
        ${DEMO ? `<p class="tr-mock">${D.showNames ? tx("示範資料：模組、日期和人名都是虛構的。", "Sample data: every module, date and name is invented.") : tx("示範資料：模組、日期和人數都是虛構的。", "Sample data: every module, date and count is invented.")}</p>` : ""}</div>
      ${strip()}
      <ol class="tr-path">${D.modules.map(step).join("")}</ol>
      ${grid()}
      ${note}
    </div>`;
  }

  // #safety opens that module and scrolls to it. (The element id is m-safety, so a module can never clash with #main or #page.)
  function goHash(smooth) {
    const id = decodeURIComponent(location.hash.slice(1));
    if (!M(id)) return;
    S.open[id] = true; S.hit = id; render();
    const c = document.getElementById("m-" + id);
    if (c) c.scrollIntoView({ block: "center", behavior: smooth && !calm() ? "smooth" : "auto" });
  }

  el.addEventListener("toggle", e => { const id = e.target.dataset && e.target.dataset.m; if (id) S.open[id] = e.target.open; }, true);
  el.addEventListener("change", e => { if (!("who" in e.target.dataset)) return; S.who = person(e.target.value); save(); render(); const s = el.querySelector("[data-who]"); if (s) s.focus({ preventScroll: true }); });
  addEventListener("hashchange", () => goHash(true));
  // hub.js saves the language on the same click, before this runs.
  document.addEventListener("click", e => {
    const b = e.target.closest("[data-lang]");
    if (!b || (b.dataset.lang !== "zh" && b.dataset.lang !== "en") || b.dataset.lang === lang) return;
    const i = D.names.indexOf(S.who);
    lang = b.dataset.lang;
    if (DEMO) { load(); S.who = i < 0 ? "" : D.names[i]; }   // the placeholder names are translated too
    render();
  });

  render();
  if (location.hash) goHash(false);
})(typeof globalThis !== "undefined" ? globalThis : this);
