// Mine (me.html): one member's view of the hub. Two parts in one file.
// Part 1 has no DOM: window.HubMe = { who(), set(name), clear() } reads and writes the name picked on this device.
// The name lives in localStorage["gems27.tasks"].who, the same field the Tasks board's person picker uses, so a
// name picked in either place applies in both (it is mirrored to "gems27.training" for the Training page's picker).
// Part 2 draws the page into <section id="page"> and only runs on <body data-page="me">.
// There is no login and nothing is sent anywhere. The page is a filter over what the rest of the site already
// shows in public; it must never show something another page does not.
// Everything is read through the other pages' helpers (HubTasks, HubWeekly, HubTraining, HubStart, GEMSCal).
// Any of them, or any data file, may be missing: its section is then left out.
(function (root) {
  "use strict";
  const safe = f => { try { return f(); } catch (e) { return undefined; } };
  const arr = v => (Array.isArray(v) ? v : []);
  const isStr = v => typeof v === "string" && v.trim() !== "";
  const KEY = "gems27.tasks", MIRROR = "gems27.training";

  const names = () => { const out = []; arr(safe(() => ROSTER)).forEach(p => { if (p && isStr(p.n) && !out.includes(p.n)) out.push(p.n); }); return out; };
  const match = n => { const k = String(n == null ? "" : n).trim().toLowerCase(); return (k && names().find(p => p.toLowerCase() === k)) || ""; };
  const readObj = k => { const v = safe(() => JSON.parse(localStorage.getItem(k))); return v && typeof v === "object" && !Array.isArray(v) ? v : {}; };
  const write = n => [KEY, MIRROR].forEach(k => safe(() => { const o = readObj(k); o.who = n; localStorage.setItem(k, JSON.stringify(o)); }));
  const saved = () => match(readObj(KEY).who);
  const asked = () => (typeof location === "undefined" ? "" : match(safe(() => new URLSearchParams(location.search).get("who"))));

  const api = {
    KEY,
    // The member this device is set to: ?who= in the address when it names a roster member (never saved), else the saved name, else "".
    who: () => asked() || saved(),
    saved,
    // Saves a roster name (case does not matter) and returns it as the roster spells it; "" when it is not on the roster.
    set(name) { const n = match(name); if (n) write(n); return n; },
    clear() { write(""); }
  };
  root.HubMe = api;
  if (typeof module !== "undefined" && module.exports) module.exports = api;

  // =====================================================================================
  // Part 2: the page
  // =====================================================================================
  if (typeof document === "undefined") return;
  const el = document.getElementById("page");
  if (!el || document.body.dataset.page !== "me") return;

  // The page is a personal dashboard, drawn phone-first, in this order:
  //   hero      "Hi <name>", the date, the ONE next thing with a countdown, and where the season stands
  //   Saturday  the class time and this week's three doors (same data and rules as Today's doors in hub.js)
  //   to-dos    homework, the weekly post's to-dos, my tasks and the first-day checklist as one checklist
  //   record    what the Growth board and the findings wall already show under this name; one quiet tile before there is any
  //   dates, training, the calendar file. A block with nothing in it is not drawn.
  // Ticks are the reader's own and stay on the device: homework in "gems27.hw" (shared with homework.html),
  // weekly to-dos and the Home Screen hint in "gems27.me". Nothing here compares one member with another.
  const QS = new URLSearchParams(location.search);
  const DAY = 864e5;
  const isDate = v => typeof v === "string" && /^\d{4}-\d\d-\d\d$/.test(v) && !isNaN(Date.parse(v + "T00:00:00Z")) && new Date(v + "T00:00:00Z").toISOString().slice(0, 10) === v;
  const isText = v => isStr(v) || (!!v && typeof v === "object" && (isStr(v.zh) || isStr(v.en)));
  const utc = d => new Date(d + "T00:00:00Z");
  const addDays = (d, n) => new Date(utc(d).getTime() + n * DAY).toISOString().slice(0, 10);
  const diff = (a, b) => Math.round((utc(b) - utc(a)) / DAY);
  const dow = d => utc(d).getUTCDay();
  const weekOf = d => addDays(d, -dow(d));                 // weeks run Sunday to Saturday, as everywhere on the hub
  const qNow = (QS.get("now") || "").slice(0, 10);
  const REAL = new Date(Date.now() + 8 * 36e5).toISOString();   // Taipei wall clock
  const NOW = isDate(qNow) ? qNow : REAL.slice(0, 10);
  const CLOCK = isDate(qNow) ? "" : REAL.slice(11, 16);    // "14:50" only when the page shows the real day

  const readLang = () => { const q = QS.get("lang"); if (q === "en" || q === "zh") return q; try { return localStorage.getItem("lang") === "zh" ? "zh" : "en"; } catch (e) { return "en"; } };
  let lang = readLang();
  const tx = (zh, en) => (lang === "zh" ? zh : en);
  const L = o => (o && typeof o === "object" ? o[lang] || o.zh || o.en || "" : o || "");
  const esc = s => String(s == null ? "" : s).replace(/[&<>"']/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
  const MON = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
  const WD = [["日", "Sun"], ["一", "Mon"], ["二", "Tue"], ["三", "Wed"], ["四", "Thu"], ["五", "Fri"], ["六", "Sat"]];
  const md = d => tx(`${+d.slice(5, 7)}/${+d.slice(8, 10)}`, `${+d.slice(8, 10)} ${MON[+d.slice(5, 7) - 1]}`);
  const wd = d => WD[utc(d).getUTCDay()][lang === "zh" ? 0 : 1];
  const mdw = d => tx(`${md(d)}（${wd(d)}）`, `${wd(d)} ${md(d)}`);
  const plural = (n, a, b) => (n === 1 ? a : b);

  // A helper that another page's script exposes, or null. Every call into one goes through safe().
  const H = k => { const v = root[k]; return v && typeof v === "object" ? v : null; };
  const ST = { todo: ["未開始", "Not started", "var(--todo)"], doing: ["進行中", "In progress", "var(--doing)"], stuck: ["卡住", "Stuck", "var(--stuck)"], done: ["完成", "Done", "var(--done)"] };
  const EXT = ' target="_blank" rel="noopener"';
  const IC = {
    pen: '<path d="M4 20h4L19 9l-4-4L4 16z"/><path d="m13.5 6.5 4 4"/>', play: '<rect x="3" y="5" width="18" height="14" rx="3"/><path d="m10 9 5 3-5 3z"/>',
    card: '<rect x="3" y="5" width="18" height="13" rx="2"/><path d="M7 10h6M7 14h10"/>', right: '<path d="m9 6 6 6-6 6"/>',
    cal: '<rect x="3.5" y="5" width="17" height="15" rx="3"/><path d="M3.5 10h17M8 3v4M16 3v4"/>', x: '<path d="m6 6 12 12M18 6 6 18"/>',
    home: '<rect x="4" y="4" width="16" height="16" rx="4.5"/><path d="M12 8.5v7M8.5 12h7"/>', search: '<circle cx="11" cy="11" r="7"/><path d="m20 20-3.5-3.5"/>',
    leaf: '<path d="M5 19c0-8 5-13 14-14 0 9-5 14-14 14z"/><path d="M5 19 13 11"/>'
  };
  const ic = k => `<svg class="me-i" viewBox="0 0 24 24" aria-hidden="true">${IC[k] || ""}</svg>`;
  // A ring: f is 0..1. The track and the value are two circles; the value starts at twelve o'clock.
  const ring = (f, cls, label) => `<svg class="me-ring${cls ? " " + cls : ""}" viewBox="0 0 36 36" ${label ? `role="img" aria-label="${esc(label)}"` : 'aria-hidden="true"'}><circle cx="18" cy="18" r="15"/>${f > 0 ? `<circle class="me-ring__v" cx="18" cy="18" r="15" pathLength="100" stroke-dasharray="${Math.max(1, Math.min(100, Math.round(f * 100)))} 100" transform="rotate(-90 18 18)"/>` : ""}</svg>`;

  // ---------- state ----------
  const S = { who: api.who(), pick: false, q: "", all: false, first: true, hint: false };
  const ME_KEY = "gems27.me", HW_KEY = "gems27.hw";
  const meStore = () => readObj(ME_KEY);
  const meSave = f => safe(() => { const o = meStore(); f(o); localStorage.setItem(ME_KEY, JSON.stringify(o)); });

  // ---------- data, each piece on its own ----------
  const myTasks = () => { const T = H("HubTasks"); return arr(T && safe(() => T.forPerson(S.who))).filter(t => t && isStr(t.id) && isText(t.t)); };

  // The merged calendar, built the way hub.js builds it.
  function events() {
    const C = H("GEMSCal"); if (!C || typeof C.build !== "function") return [];
    const out = safe(() => C.build({ nodes: safe(() => SEASON.nodes), bands: safe(() => SEASON.bands), homework: safe(() => HOMEWORK),
      events: safe(() => CAL_EVENTS), repeats: safe(() => CAL_REPEATS), shifts: safe(() => CAL_SHIFTS), tasks: safe(() => ROADMAP.tasks) }));
    return arr(out && out.events).filter(e => e && isDate(e.d) && isDate(e.e));
  }
  const evTitle = e => { const C = H("GEMSCal"); return (C && safe(() => C.title(e, lang))) || L(e.t); };
  const evKind = e => { const C = H("GEMSCal"); return arr(C && C.KINDS).find(k => k.id === e.kind) || {}; };
  const evTime = e => (e.s ? (e.f ? `${e.s}–${e.f}` : e.s) : "");
  const evHref = e => (typeof e.href === "string" && /^[\w-]+\.html(#[\w@.:-]*)?$/.test(e.href) ? e.href : `calendar.html#${encodeURIComponent(e.key)}`);
  const isClass = e => e.kind === "class" || e.kind === "training";

  // Where today sits in the season, worked out the way hub.js does it: the season opens with the first phase,
  // ends at the last milestone, and week 1 is the first full week.
  function season() {
    const nodes = arr(safe(() => SEASON.nodes)).filter(n => n && isStr(n.n) && isDate(n.date) && isText(n.t)).sort((a, b) => a.date.localeCompare(b.date));
    const bands = arr(safe(() => SEASON.bands)).filter(b => b && isDate(b.s) && isDate(b.e));
    const phases = bands.filter(b => ["phase", "crunch", "trip"].includes(b.kind)).sort((a, b) => a.s.localeCompare(b.s));
    if (!nodes.length && !phases.length) return null;
    const kick = phases.length ? phases[0].s : nodes[0].date, last = nodes.length ? nodes[nodes.length - 1].date : phases[phases.length - 1].e;
    const w1 = dow(kick) === 0 ? kick : addDays(weekOf(kick), 7), total = Math.max(1, Math.ceil((diff(w1, last) + 1) / 7)), mon = weekOf(NOW);
    const on = bands.find(b => NOW >= b.s && NOW <= b.e && phases.includes(b)) || bands.find(b => NOW >= b.s && NOW <= b.e);
    return { nodes, kick, last, total, wk: mon >= w1 && NOW <= last ? diff(w1, mon) / 7 + 1 : 0, f: Math.max(0, Math.min(1, diff(kick, NOW) / Math.max(1, diff(kick, last)))),
      phase: on && NOW >= kick && NOW <= last ? L(on.n) : "", state: NOW < kick ? "pre" : NOW > last ? "over" : "in" };
  }

  // Homework not past due. The tick is the one homework.html keeps: localStorage["gems27.hw"] = { HW01: true }.
  const hwTicks = () => readObj(HW_KEY);
  const liveHw = () => arr(safe(() => HOMEWORK)).filter(h => h && isStr(h.id) && /^[A-Za-z0-9_-]+$/.test(h.id) && isDate(h.due) && h.due >= NOW && isText(h.t)).sort((a, b) => a.due.localeCompare(b.due));

  // ---------- hero: the one next thing ----------
  // The nearest of: homework not ticked on this device, the next class (or a lab shift that names this member),
  // and the next milestone. On the same day, what has to be finished comes before what only has to be attended.
  function nextThing(evs, sea) {
    const c = [], ticks = hwTicks();
    const hw = liveHw().find(h => !ticks[h.id] && !h.optional);
    if (hw) c.push({ o: 0, d: hw.due, k: tx("作業截止", "Homework due"), t: L(hw.t), href: `homework.html#${hw.id}` });
    const cls = evs.filter(e => e.e >= NOW && (isClass(e) || (e.src === "shift" && arr(e.who).includes(S.who)))).sort((a, b) => a.d.localeCompare(b.d) || (a.s || "").localeCompare(b.s || ""))[0];
    if (cls) c.push({ o: 1, d: cls.d < NOW ? NOW : cls.d, k: cls.src === "shift" ? tx("你的實驗室班", "Your lab shift") : tx("下一堂課", "Next class"), t: evTitle(cls), meta: [evTime(cls), L(cls.where), cls.tentative ? tx("暫定", "provisional") : ""].filter(Boolean).join(" · "), href: evHref(cls) });
    const n = sea && sea.nodes.find(x => x.date >= NOW);
    if (n) c.push({ o: 2, d: n.date, k: n.lane === "deadline" ? tx("iGEM 截止", "iGEM deadline") : tx("下一個里程碑", "Next milestone"), t: L(n.t), href: `roadmap.html#${n.n}` });
    return c.sort((a, b) => a.d.localeCompare(b.d) || a.o - b.o)[0] || null;
  }
  function hero(evs, sea) {
    const nx = safe(() => nextThing(evs, sea)), n = nx ? diff(NOW, nx.d) : 0;
    const count = !nx ? "" : n === 0 ? `<b>${tx("今天", "Today")}</b>` : n === 1 ? `<b>${tx("明天", "Tomorrow")}</b>` : tx(`<b class="me-num">${n}</b><span>天後</span>`, `<b class="me-num">${n}</b><span>days</span>`);
    const pos = !sea ? "" : sea.state === "pre" ? tx(`${diff(NOW, sea.kick)} 天後開季`, `Kickoff in ${diff(NOW, sea.kick)} ${plural(diff(NOW, sea.kick), "day", "days")}`)
      : sea.state === "over" ? tx("這一季結束了", "The season is over") : sea.wk ? tx(`第 ${sea.wk} 週，共 ${sea.total} 週`, `Week ${sea.wk} of ${sea.total}`) : tx("開季週", "Kickoff week");
    return `<section class="me-hero" aria-label="${esc(S.who)}">
      <div class="me-hero__top"><p class="me-hero__date">${esc(mdw(NOW))}</p><button class="me-swap" data-swap>${tx("換人", "Switch")}</button></div>
      <h1 class="me-hi">${tx("嗨，", "Hi ")}${esc(S.who)}</h1>
      ${nx ? `<a class="me-nx" href="${esc(nx.href)}"><small>${esc(nx.k)}${n > 1 ? ` · ${esc(mdw(nx.d))}` : ""}</small><p class="me-nx__n">${count}</p><span class="me-nx__t">${esc(nx.t)}</span>${nx.meta ? `<span class="me-nx__m">${esc(nx.meta)}</span>` : ""}</a>` : ""}
      ${sea ? `<a class="me-pos" href="roadmap.html">${ring(sea.state === "over" ? 1 : sea.f, "", tx(`賽季走了 ${Math.round(sea.f * 100)}%`, `${Math.round(sea.f * 100)}% of the season`))}<span><b>${esc(pos)}</b>${sea.phase ? `<small>${esc(sea.phase)}</small>` : ""}</span></a>` : ""}
    </section>`;
  }

  // ---------- this Saturday: the class and the week's three doors ----------
  // The doors read data/weeklinks.js by the same rules as weekDoors() in hub.js: the Weekly Attribution document is keyed
  // by the Saturday that ends the week, the recording is the latest class folder up to today, and a week with no file
  // falls back to the folder. The decks come from HubFindings, as on Today.
  function doors() {
    const W = safe(() => WEEKLINKS); if (!W || typeof W !== "object") return null;
    const id = v => (typeof v === "string" && /^[\w-]{20,}$/.test(v) ? v : ""), map = m => (m && typeof m === "object" ? m : {});
    const DOC = "https://docs.google.com/document/d/", DIR = "https://drive.google.com/drive/folders/";
    const sat = addDays(weekOf(NOW), 6), aId = id(map(W.attribution)[sat]), aDir = id(W.attributionFolder);
    const days = Object.keys(map(W.recordings)).filter(d => isDate(d) && d <= NOW && id(W.recordings[d])).sort(), last = days[days.length - 1], rDir = id(W.recordingsFolder);
    const F = H("HubFindings"), decks = arr(F && safe(() => F.decks())).filter(k => k && isText(k.t) && /^https:\/\/[^\s"'<>]+$/.test(k.url || "")), sDir = id(W.researchFolder);
    return { sat, aHref: aId ? `${DOC}${aId}/edit` : aDir ? DIR + aDir : "", aDoc: !!aId, rHref: last ? DIR + W.recordings[last] : rDir ? DIR + rDir : "", last, decks, sHref: sDir ? DIR + sDir : "" };
  }
  function saturdayCard(evs) {
    const sat = addDays(weekOf(NOW), 6), today = sat === NOW, D = safe(doors);
    const cls = evs.filter(e => isClass(e) && e.d <= sat && e.e >= sat).sort((a, b) => (a.s || "").localeCompare(b.s || ""))[0];
    const later = cls ? null : evs.filter(e => isClass(e) && e.d > sat).sort((a, b) => a.d.localeCompare(b.d))[0];
    const W = H("HubWeekly"), off = !cls && W && safe(() => W.isOff(sat));
    if (!cls && !later && !(D && (D.aHref || D.rHref || D.decks.length || D.sHref))) return "";
    const live = today && CLOCK >= "14:40" && CLOCK < "15:05";      // the quarter hour the team writes together
    const head = cls ? `<p class="me-sat__when"><b>${esc(evTime(cls) || evTitle(cls))}</b><span>${esc([evTime(cls) ? evTitle(cls) : "", L(cls.where), cls.tentative ? tx("暫定", "provisional") : ""].filter(Boolean).join(" · "))}</span></p>`
      : `<p class="me-sat__when me-sat__when--off"><b>${tx("這週六沒有課", "No class this Saturday")}</b>${later ? `<span>${tx(`下一堂 ${mdw(later.d)}`, `Next class ${mdw(later.d)}`)}</span>` : off ? "" : ""}</p>`;
    const a = D && D.aHref ? `<a class="me-door me-door--lead${live ? " is-live" : ""}" href="${esc(D.aHref)}"${EXT}><span class="me-door__i">${ic("pen")}</span>
        <span class="me-door__b"><small><b class="tn">14:45–15:00</b>${live ? tx(" · 現在", " · now") : today ? tx(" · 今天", " · today") : ""}</small><b>${tx("每週貢獻紀錄", "Weekly Attribution")}</b>
        <span class="tn">${D.aDoc ? tx(`${md(addDays(D.sat, -6))} – ${md(D.sat)} 這一週的文件`, `This week’s document · ${md(addDays(D.sat, -6))} – ${md(D.sat)}`) : tx("文件夾", "Folder")}</span></span><em>${tx("打開", "Open")} ↗</em></a>` : "";
    const r = D && D.rHref ? `<a class="me-door" href="${esc(D.rHref)}"${EXT}><span class="me-door__i">${ic("play")}</span>
        <span class="me-door__b"><small>${tx("上一堂課", "Last class")}</small><b>${tx("課堂錄影", "Class recording")}</b><span class="tn">${D.last ? esc(mdw(D.last)) : tx("文件夾", "Folder")}</span></span><em>↗</em></a>` : "";
    const s = D && (D.decks.length || D.sHref) ? `<div class="me-door me-door--set"><span class="me-door__i">${ic("card")}</span>
        <span class="me-door__b"><small>${tx("讀到有用的就加一張", "Add a card when you learn something")}</small><b>${tx("研究貢獻", "Research Attribution")}</b></span>
        <span class="me-decks">${D.decks.map(k => `<a href="${esc(k.url)}"${EXT} style="--c:${esc(k.c || "var(--ink4)")}"><i></i>${esc(L(k.t))}<em>↗</em></a>`).join("")}${!D.decks.length ? `<a href="${esc(D.sHref)}"${EXT}><i></i>${tx("文件夾", "Folder")}<em>↗</em></a>` : ""}</span></div>` : "";
    return `<section class="me-sec" id="saturday"><header class="me-sh"><h2>${today ? tx("今天", "Today") : tx("這個週六", "This Saturday")}</h2><span class="tn">${esc(mdw(sat))}</span></header>
      <div class="me-sat">${head}${a}${r}${s}</div></section>`;
  }

  // ---------- my to-dos: one checklist ----------
  // Same words as the Tasks board: "還有 11 天", "今天截止", "逾期 1 天"; nothing past two weeks out.
  const left = due => { const n = diff(NOW, due); return n < 0 ? tx(`逾期 ${-n} 天`, `${-n} ${plural(-n, "day", "days")} overdue`) : n === 0 ? tx("今天截止", "due today") : n <= 14 ? tx(`還有 ${n} 天`, `${n} ${plural(n, "day", "days")} left`) : ""; };
  const dueBit = due => { const l = left(due); return `<time datetime="${due}"${diff(NOW, due) <= 2 ? ' class="is-soon"' : ""}>${tx(`${md(due)} 截止`, `Due ${md(due)}`)}${l ? ` · ${l}` : ""}</time>`; };
  const hash = s => { let h = 5381; for (let i = 0; i < s.length; i++) h = ((h << 5) + h + s.charCodeAt(i)) >>> 0; return h.toString(36); };
  const box = (attr, on, locked, label) => `<label class="me-box"><input type="checkbox" ${attr}${on ? " checked" : ""}${locked ? " disabled" : ""} aria-label="${esc(label)}"><i aria-hidden="true"></i></label>`;
  function todos(ts) {
    const out = [], ticks = hwTicks(), mine = new Set(ts.map(t => t.id)), local = meStore().todo || {};
    // homework: the tick homework.html keeps
    liveHw().forEach(h => { const on = !!ticks[h.id];
      out.push({ done: on, html: `<li class="me-td${on ? " is-done" : ""}">${box(`data-me-hw="${esc(h.id)}"`, on, false, tx(`我交了：${L(h.t)}`, `Handed in: ${L(h.t)}`))}
        <a class="me-td__b" href="homework.html#${esc(h.id)}"><span class="me-t">${esc(L(h.t))}</span><span class="me-m"><i class="me-tag">${tx("作業", "Homework")}${h.optional ? tx("・選做", " · optional") : ""}</i>${on ? "" : dueBit(h.due)}</span></a></li>` }); });
    // this week's to-dos from the weekly post: the ones for everyone, and the ones tied to a task this member holds.
    // The post says when the team has finished one; a member can also tick their own, on this device.
    const W = H("HubWeekly"), post = W && !safe(() => W.stale(NOW)) ? safe(() => W.current(NOW)) : null, links = arr(safe(() => LINKS));
    arr(post && post.next).filter(n => n && isText(n.t) && (n.task && mine.has(n.task) ? true : n.owner === "all" || (!n.owner && !n.task))).forEach(n => {
      const key = `${post.week}|${hash(isStr(n.t) ? n.t : (n.t.en || n.t.zh))}`, team = !!safe(() => W.isDone(n)), on = team || !!local[key], own = n.task && mine.has(n.task);
      const lk = n.link ? links.find(l => l && l.id === n.link && isText(l.t) && /^https:\/\/[^\s"'<>]+$/.test(l.url || "")) : null;
      const meta = `<span class="me-m"><i class="me-tag">${own ? tx("你的任務", "Your task") : tx("本週", "This week")}</i>${isDate(n.due) && !on ? dueBit(n.due) : ""}${lk && !on ? `<i class="me-open">${esc(L(lk.t))} ↗</i>` : ""}</span>`;
      const body = `<span class="me-t">${esc(L(n.t))}</span>${meta}`;
      out.push({ done: on, html: `<li class="me-td${on ? " is-done" : ""}">${box(`data-me-todo="${esc(key)}"`, on, team, tx(`做完了：${L(n.t)}`, `Done: ${L(n.t)}`))}
        ${lk && !on ? `<a class="me-td__b" href="${esc(lk.url)}"${EXT}>${body}</a>` : own ? `<a class="me-td__b" href="tasks.html#${esc(n.task)}">${body}</a>` : `<a class="me-td__b" href="weekly.html#${esc(post.week)}">${body}</a>`}</li>` }); });
    // my tasks: the board says when one is done
    ts.forEach(t => { const on = t.st === "done", late = !on && isDate(t.due) && t.due < NOW, s = ST[t.st] || ST.todo;
      out.push({ done: on, html: `<li class="me-td${on ? " is-done" : ""}"><span class="me-box me-box--st" style="--c:${s[2]}" role="img" aria-label="${esc(tx(s[0], s[1]))}"><i></i></span>
        <a class="me-td__b" href="tasks.html#${esc(t.id)}"><span class="me-t">${esc(L(t.t))}</span><span class="me-m"><i class="me-tag">${tx("任務", "Task")}${t.lead === S.who ? tx("・負責", " · lead") : ""} · ${tx(s[0], s[1])}</i>${isDate(t.due) && !on ? `<time datetime="${t.due}"${late ? ' class="is-soon"' : ""}>${tx(`${md(t.due)} 截止`, `Due ${md(t.due)}`)}${left(t.due) ? ` · ${left(t.due)}` : ""}</time>` : ""}</span></a></li>` }); });
    // the first-day checklist, until it is finished. Its ticks are on this device (HubStart reads them).
    const P = H("HubStart"), p = P && safe(() => P.progress());
    if (p && p.total > 0 && p.done < p.total) out.push({ done: false, html: `<li class="me-td"><span class="me-box me-box--part" role="img" aria-label="${p.done} / ${p.total}">${ring(p.done / p.total, "me-ring--s")}</span>
      <a class="me-td__b" href="start.html"><span class="me-t">${tx("第一天清單", "First-day checklist")}</span><span class="me-m"><i class="me-tag tn">${p.done} / ${p.total}</i>${p.next && isText(p.next.t) ? `<span>${tx("下一步：", "Next: ")}${esc(L(p.next.t))}</span>` : ""}</span></a></li>` });
    return out;
  }
  function todoCard(ts) {
    const all = todos(ts); if (!all.length) return "";
    const open = all.filter(x => !x.done), done = all.filter(x => x.done);
    return `<section class="me-sec" id="todo"><header class="me-sh"><h2>${tx("我要做的", "My to-dos")}</h2>
        <span class="me-count">${ring(done.length / all.length, "me-ring--ink")}<b class="tn">${done.length} / ${all.length}</b></span></header>
      <div class="me-tile">${open.length ? `<ul class="me-tds">${open.map(x => x.html).join("")}</ul>` : `<p class="me-clear">${tx("都做完了。", "All done.")}</p>`}
      ${done.length ? `<details class="me-done"${S.doneOpen ? " open" : ""}><summary>${tx(`完成 ${done.length} 項`, `${done.length} done`)}</summary><ul class="me-tds">${done.map(x => x.html).join("")}</ul></details>` : ""}</div></section>`;
  }

  // ---------- my record ----------
  // Only what the Growth board (data/board-data.js) and the findings wall already show under this name, and only what
  // was done: entries that count as contributions, confirmed levels, Saturdays present, findings posted. No rank, no
  // comparison, nothing about a Saturday that was missed. Demo data ("mock": true) is shown only with ?demo.
  function record() {
    const B = safe(() => BOARD_DATA), live = B && typeof B === "object" && B.ok !== false && (!B.mock || QS.has("demo"));
    const p = live ? arr(B.people).find(x => x && x.n === S.who && isStr(x.id)) : null;
    const LV = {}; arr(safe(() => BOARD_SPEC.levels)).forEach(l => { if (l && isStr(l.k)) LV[l.k] = l; });
    const es = p ? arr(B.entries).filter(e => e && e.p === p.id && e.lv !== "b" && !e.redo && isDate(e.wk)) : [];
    const ok = es.filter(e => LV[e.lv] && !e.pend), lv = ["v", "o", "q"].map(k => ({ k, l: LV[k], n: ok.filter(e => e.lv === k).length })).filter(x => x.l && x.n);
    const weeks = live ? arr(B.weeks).filter(isDate).sort() : [], wrote = new Set(es.map(e => e.wk));
    const here = p ? arr(B.att).filter(a => a && a.p === p.id && (a.s === "P" || a.s === "L")).length : 0;
    let streak = 0; for (let i = weeks.length - 1; i >= 0 && wrote.has(weeks[i]); i--) streak++;
    const F = H("HubFindings"), fs = arr(F && safe(() => F.forPerson(S.who))).filter(x => x && !x.example && isStr(x.id));
    return { p, es, lv, weeks, wrote, here, streak, fs, mock: !!(B && B.mock), href: p ? `attributions.html?who=${encodeURIComponent(p.id)}` : "attributions.html" };
  }
  function recordCard() {
    const R = record(), n = R.es.length, more = `<a href="${esc(R.href)}">${tx("成長板", "Growth board")} →</a>`;
    if (!n && !R.fs.length && !R.here) return `<section class="me-sec" id="record"><header class="me-sh"><h2>${tx("我的紀錄", "My record")}</h2>${more}</header>
      <a class="me-tile me-quiet" href="${esc(R.href)}">${ic("leaf")}<span>${tx("你的第一筆紀錄，週六之後會出現在這裡。", "Your first entry appears here after Saturday.")}</span></a></section>`;
    const strip = R.weeks.filter(w => R.wrote.has(w)).slice(-12), tot = R.lv.reduce((a, x) => a + x.n, 0);
    const a = n || R.here ? `<div class="me-fig"><p class="me-fig__n"><b class="tn">${n}</b><span>${tx("筆貢獻紀錄", plural(n, "entry", "entries"))}</span></p>
        ${strip.length ? `<p class="me-strip" role="img" aria-label="${esc(tx(`最近 ${strip.length} 個週六，其中 ${strip.filter(w => R.wrote.has(w)).length} 個有紀錄`, `Entries on ${strip.filter(w => R.wrote.has(w)).length} of the last ${strip.length} Saturdays`))}">${strip.map(w => `<i${R.wrote.has(w) ? ' class="on"' : ""} title="${esc(md(w))}"></i>`).join("")}</p>` : ""}
        <p class="me-fig__k">${[R.streak > 1 ? tx(`連續 ${R.streak} 個週六`, `${R.streak} Saturdays in a row`) : "", R.here ? tx(`出席 ${R.here} 個週六`, `${R.here} ${plural(R.here, "Saturday", "Saturdays")} present`) : ""].filter(Boolean).join(" · ")}</p></div>` : "";
    const b = tot ? `<div class="me-fig"><p class="me-fig__n"><b class="tn">${tot}</b><span>${tx("筆已核定", "confirmed")}</span></p>
        <p class="me-lv" role="img" aria-label="${esc(R.lv.map(x => `${L({ zh: x.l.zh, en: x.l.en })} ${x.n}`).join(tx("、", ", ")))}">${R.lv.map(x => `<i class="lv-${x.k}" style="flex:${x.n}"></i>`).join("")}</p>
        <p class="me-fig__k me-lvk">${R.lv.map(x => `<span title="${esc(L({ zh: x.l.zh, en: x.l.en }))}"><i class="lv-${x.k}"></i>${x.n}</span>`).join("")}</p></div>` : "";
    const c = R.fs.length ? `<a class="me-fig me-fig--a" href="research.html?who=${encodeURIComponent(S.who)}#wall"><p class="me-fig__n"><b class="tn">${R.fs.length}</b><span>${tx("則研究發現", plural(R.fs.length, "finding", "findings"))}</span></p>
        <p class="me-fig__q">${esc(L(R.fs[0].head))}</p></a>` : "";
    return `<section class="me-sec" id="record"><header class="me-sh"><h2>${tx("我的紀錄", "My record")}</h2>${more}</header>
      <div class="me-figs">${a}${b}${c}</div>${R.mock ? `<p class="me-note">${tx("示範資料，不是真的紀錄。", "Sample data, not a real record.")}</p>` : ""}</section>`;
  }

  // ---------- dates ----------
  // The next six weeks. Everyone's dates, plus lab shifts that name this member and entries for a task they hold.
  // A repeating entry shows its next date only. Homework is in the checklist; breaks are left out.
  function upcoming(evs, ts) {
    const mineTask = new Set(ts.filter(t => t.st !== "done").flatMap(t => [t.id, t.parent]).filter(Boolean));
    const seen = {}, all = [];
    evs.filter(e => e.e >= NOW && e.d <= addDays(NOW, 42)).sort((a, b) => a.d.localeCompare(b.d) || (a.s || "").localeCompare(b.s || "")).forEach(e => {
      if (e.kind === "break" || e.src === "hw") return;
      const shift = e.src === "shift", mine = shift ? arr(e.who).includes(S.who) : !!e.task && mineTask.has(e.task);
      if (shift && !mine) return;
      if (e.series) { if (seen[e.series]) return; seen[e.series] = 1; }
      all.push({ e, mine, shift, d: e.d < NOW ? NOW : e.d });
    });
    return all.filter((x, i) => i < 7 || x.mine).slice(0, 13);
  }
  const mineTag = x => (x.mine ? (x.shift ? tx("你的班", "your shift") : tx("你的任務", "your task")) : "");
  function calendarCard(rows) {
    if (!rows.length) return "";
    const row = x => { const e = x.e, d = x.d, meta = [evTime(e), L(e.where), e.tentative ? tx("暫定", "provisional") : ""].filter(Boolean).map(esc).join(" · ");
      return `<li><a href="${esc(evHref(e))}"><time datetime="${d}"><b>${esc(md(d))}</b>${esc(wd(d))}</time>
        <span class="me-t"><i class="me-dot" style="--c:${esc(evKind(e).c || "var(--ink3)")}"></i>${esc(evTitle(e))}${x.mine ? `<small class="me-mine">${mineTag(x)}</small>` : ""}</span>
        ${meta ? `<span class="me-m">${meta}</span>` : ""}</a></li>`; };
    // Four rows, and every one of this member's own; the rest fold.
    const top = rows.filter((x, i) => i < 4 || x.mine), rest = rows.filter(x => !top.includes(x));
    return `<section class="me-sec" id="calendar"><header class="me-sh"><h2>${tx("接下來", "Coming up")}</h2><a href="calendar.html">${tx("行事曆", "Calendar")} →</a></header>
      <div class="me-tile"><ul class="me-list me-list--date">${top.map(row).join("")}</ul>
      ${rest.length ? `<details class="me-done"><summary>${tx(`還有 ${rest.length} 個`, `${rest.length} more`)}</summary><ul class="me-list me-list--date">${rest.map(row).join("")}</ul></details>` : ""}</div></section>`;
  }

  // Training. A member's own passes only when the Training page itself shows names (hasPassed is then not null).
  function trainingCard() {
    const T = H("HubTraining"); if (!T) return "";
    const ms = arr(safe(() => T.modules())).filter(m => m && isStr(m.id) && isText(m.t)); if (!ms.length) return "";
    const known = safe(() => T.hasPassed(S.who, ms[0].id)) != null;
    const when = m => (isDate(m.day) ? `${tx("上課", "Class")} ${md(m.day)}` : "") + (isDate(m.assess) ? `${isDate(m.day) ? " · " : ""}${tx("評量", "Assessed")} ${md(m.assess)}` : "");
    const row = (m, label) => `<li><a href="training.html#${esc(m.id)}"><span class="me-t"><small class="me-lab">${label}</small>${esc(L(m.t))}</span>${when(m) ? `<span class="me-m">${esc(when(m))}</span>` : ""}</a></li>`;
    const wrap = body => `<section class="me-sec" id="training"><header class="me-sh"><h2>${tx("訓練", "Training")}</h2><a href="training.html">${tx("全部模組", "All modules")} →</a></header><div class="me-tile">${body}</div></section>`;
    if (known) {
      const got = ms.filter(m => safe(() => T.hasPassed(S.who, m.id)) === true), next = ms.find(m => !got.includes(m));
      return wrap(`<div class="me-prog"><span class="me-pips" role="img" aria-label="${esc(tx(`${ms.length} 個模組，通過 ${got.length} 個`, `${got.length} of ${ms.length} modules passed`))}">${ms.map(m => `<i${got.includes(m) ? ' class="on"' : ""}></i>`).join("")}</span><b>${got.length} / ${ms.length}</b><span>${tx("通過", "passed")}</span></div>
        ${next ? `<ul class="me-list">${row(next, tx("下一個", "Next"))}</ul>` : ""}`);
    }
    const next = ms.filter(m => (isDate(m.assess) ? m.assess : m.day) >= NOW && (isDate(m.day) || isDate(m.assess))).sort((a, b) => (a.day || a.assess).localeCompare(b.day || b.assess))[0];
    return next ? wrap(`<ul class="me-list">${row(next, tx("下一個", "Next"))}</ul>`) : "";
  }

  // ---------- the calendar file, and the Home Screen hint ----------
  // calendar.ics is the Chinese feed and calendar.en.ics the English one (tools/build-ics.js). Over https a phone
  // can subscribe with webcal:, so new dates arrive by themselves; the plain file is a one-time copy.
  function calCard() {
    const file = tx("calendar.ics", "calendar.en.ics"), here = safe(() => new URL(file, location.href).href) || file;
    const sub = location.protocol === "https:" ? `<a class="me-pill" href="${esc(here.replace(/^https/, "webcal"))}">${tx("訂閱", "Subscribe")}</a>` : "";
    return `<section class="me-sec" id="add"><div class="me-tile me-add">${ic("cal")}<p><b>${tx("加到我的行事曆", "Add to my calendar")}</b><span>${tx("上課、截止日、里程碑", "Classes, due dates, milestones")}</span></p>
      <span class="me-add__a">${sub}<a class="me-pill${sub ? " me-pill--q" : ""}" href="${esc(file)}" download>${tx("下載", "Download")}</a></span></div></section>`;
  }
  // Shown on a phone, in the browser (not when already opened from the Home Screen), until it is dismissed.
  // It is marked as seen the first time it is drawn, so it never comes back on a later visit.
  const onPhone = () => !!safe(() => matchMedia("(pointer: coarse)").matches && matchMedia("(max-width: 820px)").matches && !matchMedia("(display-mode: standalone)").matches && !navigator.standalone);
  function hintCard() {
    if (!S.hint) { if (meStore().a2hs || !onPhone()) return ""; S.hint = true; meSave(o => { o.a2hs = 1; }); }
    if (S.hint === "off") return "";
    const ios = /iPhone|iPad|iPod/.test(navigator.userAgent || "");
    return `<p class="me-hint">${ic("home")}<span>${ios ? tx("點「分享」，再點「加入主畫面」，下次一點就開。", "Tap Share, then Add to Home Screen, and this page is one tap away.") : tx("點瀏覽器選單，再點「加到主畫面」，下次一點就開。", "Tap the browser menu, then Add to Home screen, and this page is one tap away.")}</span><button data-hintx aria-label="${tx("關掉", "Dismiss")}">${ic("x")}</button></p>`;
  }

  // ---------- name picker ----------
  // A search box and nothing else above the fold: names appear as you type. "All names" opens the whole list.
  function picker() {
    const all = names(), cur = S.who;
    if (!all.length) return `<div class="wrap"><div class="me-pick"><h1 class="me-pick__h">${tx("我的", "Mine")}</h1><p class="me-pick__p">${tx("名單讀不到。", "The roster could not be read.")}</p></div></div>`;
    return `<div class="wrap"><div class="me-pick">
      <h1 class="me-pick__h">${tx("你是誰？", "Who are you?")}</h1>
      <label class="me-find">${ic("search")}<input type="search" data-q value="${esc(S.q)}" placeholder="${tx("打你的名字", "Type your name")}" aria-label="${tx("打你的名字", "Type your name")}" autocomplete="off" autocapitalize="off" spellcheck="false" enterkeyhint="go"></label>
      <ul class="me-names">${all.map(n => `<li hidden><button data-pick="${esc(n)}" aria-pressed="${n === cur}"><span>${esc(n)}</span>${ic("right")}</button></li>`).join("")}</ul>
      <p class="me-none" hidden>${tx("沒有這個名字。", "No such name.")}</p>
      <p class="me-pick__p">${tx("只記在這台裝置上，不會送到任何地方。", "Stays on this device. Nothing is sent anywhere.")}</p>
      <p class="me-acts"><button data-all aria-expanded="${S.all}">${S.all ? tx("收起名單", "Hide the list") : tx(`全部 ${all.length} 個名字`, `All ${all.length} names`)}</button>${cur ? `<button data-cancel>${tx("取消", "Cancel")}</button><button data-clear>${tx("清除這台裝置上的名字", "Clear the name on this device")}</button>` : ""}</p></div></div>`;
  }
  function filterNames() {
    const k = S.q.trim().toLowerCase(); let n = 0;
    el.querySelectorAll("[data-pick]").forEach(b => { const on = k ? b.dataset.pick.toLowerCase().includes(k) : S.all; b.parentNode.hidden = !on; if (on) n++; });
    const none = el.querySelector(".me-none"); if (none) none.hidden = !k || n > 0;
    const ul = el.querySelector(".me-names"); if (ul) ul.classList.toggle("is-grid", !k && S.all);
  }

  // ---------- page ----------
  // Links keep ?lang and ?now, as on the Project, Lab and Deliverables pages.
  const keep = href => { const p = new URLSearchParams(); ["lang", "now"].forEach(k => { if (QS.get(k)) p.set(k, QS.get(k)); }); const q = p.toString(); if (!q) return href; const [u, h] = href.split("#"); return `${u}${u.includes("?") ? "&" : "?"}${q}${h ? "#" + h : ""}`; };
  const carry = () => el.querySelectorAll("a[href]").forEach(a => { const h = a.getAttribute("href"); if (/^[\w-]+\.html/.test(h)) a.setAttribute("href", keep(h)); });
  const part = f => safe(f) || "";   // one broken helper never blanks the page
  function render() {
    if (!S.who || S.pick) { el.innerHTML = picker(); filterNames(); return; }
    const d = el.querySelector("#todo .me-done"); if (d) S.doneOpen = d.open;
    const ts = part(myTasks) || [], evs = part(events) || [], sea = safe(season) || null, up = part(() => upcoming(evs, ts)) || [];
    // Phone order: what to open and finish first, then the record, then dates. On a wide screen the two halves sit side by side.
    const a = [part(() => saturdayCard(evs)), part(() => todoCard(ts))].join(""), b = [part(recordCard), part(() => calendarCard(up)), part(trainingCard), part(calCard)].join("");
    el.innerHTML = `<div class="wrap me${S.first ? " me--in" : ""}">${part(() => hero(evs, sea))}${part(hintCard)}
      <div class="me-cols"><div class="me-col">${a}</div><div class="me-col">${b}</div></div></div>`;
    S.first = false;
    carry();
  }

  el.addEventListener("click", e => {
    const b = e.target.closest("[data-pick],[data-swap],[data-cancel],[data-clear],[data-all],[data-hintx]"); if (!b) return;
    const d = b.dataset;
    if ("hintx" in d) { S.hint = "off"; const h = b.closest(".me-hint"); if (h) h.remove(); return; }
    if ("all" in d) { S.all = !S.all; b.setAttribute("aria-expanded", S.all); b.textContent = S.all ? tx("收起名單", "Hide the list") : tx(`全部 ${names().length} 個名字`, `All ${names().length} names`); filterNames(); return; }
    if (d.pick) { const n = api.set(d.pick); if (!n) return; S.who = n; S.pick = false; S.q = ""; S.all = false; S.first = true;
      if (QS.has("who")) { QS.delete("who"); const q = QS.toString(); safe(() => history.replaceState(null, "", location.pathname + (q ? "?" + q : "") + location.hash)); } }   // a saved choice replaces ?who=
    else if ("swap" in d) S.pick = true;
    else if ("cancel" in d) { S.pick = false; S.q = ""; S.all = false; }
    else if ("clear" in d) { api.clear(); S.who = ""; S.pick = false; S.q = ""; S.all = false; }
    render(); scrollTo(0, 0);
    const f = el.querySelector(S.who && !S.pick ? "[data-swap]" : "[data-q]"); if (f && (S.pick || !S.who) && matchMedia("(pointer: fine)").matches) f.focus();
  });
  el.addEventListener("input", e => { if (e.target.dataset && "q" in e.target.dataset) { S.q = e.target.value; filterNames(); } });
  // Enter in the search box picks the only match (or the first, when the typed text starts it).
  el.addEventListener("keydown", e => {
    if (e.key !== "Enter" || !e.target.dataset || !("q" in e.target.dataset)) return;
    const hit = [...el.querySelectorAll("li:not([hidden]) > [data-pick]")]; if (hit.length && S.q.trim()) { e.preventDefault(); hit[0].click(); }
  });
  el.addEventListener("change", e => {
    const ds = e.target.dataset || {}, on = e.target.checked;
    if (ds.meHw) safe(() => { const o = hwTicks(); o[ds.meHw] = on; localStorage.setItem(HW_KEY, JSON.stringify(o)); });
    else if (ds.meTodo) meSave(o => { const t = o.todo && typeof o.todo === "object" ? o.todo : {}, wk = ds.meTodo.split("|")[0];
      if (on) t[ds.meTodo] = 1; else delete t[ds.meTodo];
      Object.keys(t).forEach(k => { if (diff(k.split("|")[0], wk) > 56) delete t[k]; });   // ticks from posts two months back are dropped
      o.todo = t; });
    else return;
    const sel = ds.meHw ? `[data-me-hw="${ds.meHw}"]` : `[data-me-todo="${ds.meTodo}"]`;
    render(); const f = safe(() => el.querySelector(sel)); if (f && f.offsetParent) f.focus({ preventScroll: true });
  });
  // Another tab changed the name, a tick or the checklist: show it here too.
  addEventListener("storage", e => { if (![KEY, HW_KEY, ME_KEY, "gems27.start"].includes(e.key)) return; if (e.key === KEY && !asked()) S.who = saved(); if (!S.pick) render(); });
  // Coming back to the tab (from homework.html, from Drive): ticks made there show at once.
  addEventListener("pageshow", e => { if (e.persisted && !S.pick) render(); });
  // hub.js saves the language on the same click, before this runs.
  document.addEventListener("click", e => {
    const b = e.target.closest("[data-lang]");
    if (!b || (b.dataset.lang !== "zh" && b.dataset.lang !== "en") || b.dataset.lang === lang) return;
    lang = b.dataset.lang; render();
  });

  render();
})(typeof globalThis !== "undefined" ? globalThis : this);
