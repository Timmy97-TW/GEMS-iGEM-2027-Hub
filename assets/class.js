// Class (class.html): the classroom kit for Saturday class, shown on the projector and opened on phones in the room.
// Four tools, drawn into <section id="page">; it only runs on <body data-page="class">.
//   1. Scan to open   QR codes (assets/qr.js, nothing fetched) for this week's Weekly Attribution document, the class
//                     recording folder, this hub, and the three Research Attribution decks. The addresses are worked out
//                     the way Today's three doors are (weekDoors in hub.js): data/weeklinks.js by date, with the folder as
//                     the fallback, and HubFindings.decks(). A tile opens one code full-screen; on a phone a tile is a link.
//   2. Countdown      On a class day it counts down to 14:45, says it is attribution time until 15:00 with that week's
//                     code beside it, and otherwise names the next class day.
//   3. Timer          1, 2, 3, 5, 10 minutes. Space starts and pauses, R resets, F is full-screen.
//   4. Pick and group A fair pick that does not repeat until everyone has had a turn, and shuffled groups.
// PUBLIC page, the members are minors. Names are display names from data/roster.js and nothing else about anyone.
// Who is marked "not here today" lives in this page's memory only: it is never stored, never sent, and never shown
// anywhere but inside the pick tool. Who has been picked this round is kept in sessionStorage so a reload does not
// restart the round; it is gone when the tab closes. Groups are not kept at all. Nothing on this page is sent anywhere.
// ?now=2027-01-09 previews a day, ?now=2027-01-09T14:40 (or ?at=14:40) a time on it; the clock then runs on from there.
(function (root) {
  "use strict";
  if (typeof document === "undefined") return;
  const el = document.getElementById("page");
  if (!el || document.body.dataset.page !== "class") return;

  const safe = f => { try { return f(); } catch (e) { return undefined; } };
  const arr = v => (Array.isArray(v) ? v : []);
  const isStr = v => typeof v === "string" && v.trim() !== "";
  const $ = (s, r) => (r || document).querySelector(s);
  const QS = new URLSearchParams(location.search);
  const esc = s => String(s == null ? "" : s).replace(/[&<>"']/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
  const readLang = () => { const q = QS.get("lang"); if (q === "en" || q === "zh") return q; return safe(() => localStorage.getItem("lang")) === "zh" ? "zh" : "en"; };
  let lang = readLang();
  const tx = (zh, en) => (lang === "zh" ? zh : en);
  const L = o => (o && typeof o === "object" ? o[lang] || o.zh || o.en || "" : o || "");
  const calm = () => !!(root.matchMedia && root.matchMedia("(prefers-reduced-motion: reduce)").matches);

  // ---------- the clock (Taipei) ----------
  const DAY = 864e5;
  const isDate = v => typeof v === "string" && /^\d{4}-\d\d-\d\d$/.test(v) && !isNaN(Date.parse(v + "T00:00:00Z")) && new Date(v + "T00:00:00Z").toISOString().slice(0, 10) === v;
  const wall = () => Date.now() + 8 * 36e5;                      // Taipei wall time, read with the UTC getters
  const OFFSET = (() => {
    const q = QS.get("now") || "", d = isDate(q.slice(0, 10)) ? q.slice(0, 10) : "";
    const t = /^\d{4}-\d\d-\d\dT(\d\d):(\d\d)(?::(\d\d))?$/.exec(q) || /^(\d\d):(\d\d)(?::(\d\d))?$/.exec(QS.get("at") || "");
    const ok = t && +t[1] < 24 && +t[2] < 60 && +(t[3] || 0) < 60;
    if (!d && !ok) return 0;
    const real = new Date(wall()).toISOString();
    return Date.parse(`${d || real.slice(0, 10)}T${ok ? `${t[1]}:${t[2]}:${t[3] || "00"}` : real.slice(11, 19)}Z`) - wall();
  })();
  const now = () => wall() + OFFSET;
  const today = () => new Date(now()).toISOString().slice(0, 10);
  const utc = d => new Date(d + "T00:00:00Z");
  const addDays = (d, n) => new Date(utc(d).getTime() + n * DAY).toISOString().slice(0, 10);
  const dow = d => utc(d).getUTCDay();
  const MON = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
  const WD = [["日", "Sun", "Sunday"], ["一", "Mon", "Monday"], ["二", "Tue", "Tuesday"], ["三", "Wed", "Wednesday"], ["四", "Thu", "Thursday"], ["五", "Fri", "Friday"], ["六", "Sat", "Saturday"]];
  const MONTH = ["January", "February", "March", "April", "May", "June", "July", "August", "September", "October", "November", "December"];
  const md = d => tx(`${+d.slice(5, 7)}/${+d.slice(8, 10)}`, `${+d.slice(8, 10)} ${MON[+d.slice(5, 7) - 1]}`);
  const mdw = d => tx(`${md(d)}（${WD[dow(d)][0]}）`, `${WD[dow(d)][1]} ${md(d)}`);
  const longDate = d => tx(`${+d.slice(0, 4)} 年 ${+d.slice(5, 7)} 月 ${+d.slice(8, 10)} 日 週${WD[dow(d)][0]}`, `${WD[dow(d)][2]} ${+d.slice(8, 10)} ${MONTH[+d.slice(5, 7) - 1]} ${d.slice(0, 4)}`);
  // Class runs 09:00 to 15:00 on a Saturday; the last quarter of an hour is for the Weekly Attribution document.
  const ATTR = 14 * 60 + 45, END = 15 * 60;
  const offDays = () => arr(safe(() => WEEKLY.off)).map(o => o && o.week).filter(isDate);
  const classDay = d => dow(d) === 6 && !offDays().includes(d);
  const nextClass = from => { for (let i = 0, d = from; i < 400; i++, d = addDays(d, 1)) if (classDay(d)) return d; return ""; };

  // ---------- the doors: the same addresses as Today's, by the same rules ----------
  const DOC = "https://docs.google.com/document/d/", DIR = "https://drive.google.com/drive/folders/";
  const home = () => {
    const local = /^(localhost|127\.0\.0\.1|\[::1\]|)$/.test(location.hostname) || !/^https?:$/.test(location.protocol);
    const live = safe(() => PAGES_GH) || "";
    return local && isStr(live) ? `${live}GEMS-iGEM-2027-Hub/` : new URL(".", location.href).href.replace(/[?#].*$/, "");
  };
  const short = url => safe(() => { const u = new URL(url); return u.host + (/google\.com$/.test(u.host) ? "" : u.pathname.replace(/\/$/, "")); }) || "";
  const doors = () => {
    const W = safe(() => WEEKLINKS) || {}, t = today();
    const id = v => (typeof v === "string" && /^[\w-]{20,}$/.test(v) ? v : ""), map = m => (m && typeof m === "object" ? m : {});
    const sat = addDays(t, 6 - dow(t)), aId = id(map(W.attribution)[sat]), aDir = id(W.attributionFolder);
    const days = Object.keys(map(W.recordings)).filter(d => isDate(d) && d <= t && id(W.recordings[d])).sort(), last = days[days.length - 1], rDir = id(W.recordingsFolder);
    const F = root.HubFindings, decks = arr(F && safe(() => F.decks())).filter(k => k && /^https:\/\//.test(k.url || ""));
    const out = [];
    const aUrl = aId ? `${DOC}${aId}/edit` : aDir ? DIR + aDir : "";
    if (aUrl) out.push({ k: "attr", c: "var(--blue)", url: aUrl, t: tx("每週貢獻紀錄", "Weekly Attribution"), d: aId ? `${md(addDays(sat, -6))} – ${md(sat)}` : tx("文件夾", "Folder") });
    const rUrl = last ? DIR + W.recordings[last] : rDir ? DIR + rDir : "";
    if (rUrl) out.push({ k: "rec", c: "var(--pink)", url: rUrl, t: tx("課堂錄影", "Class recording"), d: last ? mdw(last) : tx("文件夾", "Folder") });
    out.push({ k: "hub", c: "var(--navy)", url: home(), t: tx("專案中心", "Project Hub"), d: "" });
    decks.forEach(k => out.push({ k: "deck-" + k.id, c: /^(var\(--[\w-]+\)|#[0-9a-f]{3,8})$/i.test(k.c) ? k.c : "var(--ink2)", url: k.url, t: L(k.t), d: tx("研究貢獻", "Research Attribution") }));
    if (!decks.length && id(W.researchFolder)) out.push({ k: "deck", c: "var(--violet)", url: DIR + W.researchFolder, t: tx("研究貢獻", "Research Attribution"), d: tx("文件夾", "Folder") });
    out.forEach(o => { o.where = [short(o.url), o.d].filter(Boolean).join(" · "); });
    return out;
  };
  const QRC = {};
  const qr = url => QRC[url] || (QRC[url] = safe(() => root.HubQR.svg(url)) || "");

  // ---------- randomness ----------
  // A whole number from 0 to n-1, every one as likely as another: values past the last whole multiple of n are drawn again.
  const rand = n => {
    if (n <= 1) return 0;
    const c = root.crypto || root.msCrypto, buf = new Uint32Array(1), lim = Math.floor(0x100000000 / n) * n;
    for (;;) { c.getRandomValues(buf); if (buf[0] < lim) return buf[0] % n; }
  };
  const shuffle = list => { const a = list.slice(); for (let i = a.length - 1; i > 0; i--) { const j = rand(i + 1), x = a[i]; a[i] = a[j]; a[j] = x; } return a; };

  // ---------- state ----------
  const names = () => { const out = []; arr(safe(() => ROSTER)).forEach(p => { if (p && isStr(p.n) && !out.includes(p.n)) out.push(p.n); }); return out; };
  const KEY = "gems27.class.picked";
  const S = {
    view: "",            // what the full-screen sheet holds: "" | "qr" | "timer"
    qr: "", byMouse: false,
    clock: "",           // what the countdown tile was last drawn for
    day: "",             // the day the doors were last drawn for
    away: new Set(),     // not here today. Memory only: never stored.
    picked: arr(safe(() => JSON.parse(sessionStorage.getItem(KEY)))).filter(isStr),
    name: "", pickN: 0, who: false,
    gMode: "count", gCount: 6, gSize: 4, groups: null,
    timer: { dur: 180e3, left: 180e3, run: false, end: 0, done: false, beep: false }
  };
  const here = () => names().filter(n => !S.away.has(n));
  const savePicked = () => safe(() => sessionStorage.setItem(KEY, JSON.stringify(S.picked)));

  // ---------- small parts ----------
  const I = {
    full: '<path d="M4 9V4h5M20 9V4h-5M4 15v5h5M20 15v5h-5"/>', small: '<path d="M9 4v5H4M15 4v5h5M9 20v-5H4M15 20v-5h5"/>',
    bell: '<path d="M6 16v-5a6 6 0 0 1 12 0v5l1.5 2h-15z"/><path d="M10 20.5a2 2 0 0 0 4 0"/>', off: '<path d="M6 16v-5a6 6 0 0 1 12 0v5l1.5 2h-15z"/><path d="M10 20.5a2 2 0 0 0 4 0M4 4l16 16"/>',
    x: '<path d="M6 6l12 12M18 6 6 18"/>', left: '<path d="m15 6-6 6 6 6"/>', right: '<path d="m9 6 6 6-6 6"/>',
    qr: '<rect x="4" y="4" width="6" height="6" rx="1"/><rect x="14" y="4" width="6" height="6" rx="1"/><rect x="4" y="14" width="6" height="6" rx="1"/><path d="M14 14h2.5v2.5H14zM17.5 17.5H20V20h-2.5zM20 14v1M14 20v-1"/>'
  };
  const ic = k => `<svg class="ci" viewBox="0 0 24 24" aria-hidden="true">${I[k]}</svg>`;
  const EXT = ' target="_blank" rel="noopener"';
  const setText = (node, s) => { if (!node) return; if (node.firstChild && node.firstChild.nodeType === 3 && node.childNodes.length === 1) { if (node.firstChild.nodeValue !== s) node.firstChild.nodeValue = s; } else node.textContent = s; };
  const part = cls => { const d = document.createElement("div"); d.className = cls; return d; };

  // The page is six parts that are each redrawn on their own, so a ticking clock never redraws a running timer.
  const hero = part("wrap cl-hero"), clockEl = part("cl-clock"), doorsEl = part("cl-doors"), timerEl = part("cl-timer"), pickEl = part("cl-pick"), groupEl = part("cl-groups");
  const timerHome = part("cl-slot");
  const body = part("wrap cl-body"), tools = part("cl-tools");
  timerHome.appendChild(timerEl); tools.append(timerHome, pickEl); body.append(clockEl, doorsEl, tools, groupEl);
  el.textContent = ""; el.append(hero, body);

  // ---------- the full-screen sheet ----------
  const dlg = document.createElement("dialog");
  dlg.className = "cl-dlg"; dlg.id = "cl-dlg"; dlg.tabIndex = -1;
  document.body.appendChild(dlg);
  // The sheet itself takes the focus, not its first button, so Space and the arrows keep their meaning.
  const openSheet = () => { if (!dlg.open) { if (dlg.showModal) dlg.showModal(); else dlg.setAttribute("open", ""); } dlg.focus(); };
  const closeSheet = () => { if (dlg.open) { if (dlg.close) dlg.close(); else { dlg.removeAttribute("open"); onClose(); } } };
  function onClose() {
    if (S.view === "timer") timerHome.appendChild(timerEl);
    S.view = ""; dlg.textContent = ""; dlg.removeAttribute("data-view");
    drawTimer();
    // A sheet opened with the mouse gives the focus back to the page, so Space goes to the timer and not to the tile.
    if (S.byMouse && document.activeElement && document.activeElement !== document.body) document.activeElement.blur();
  }
  dlg.addEventListener("close", onClose);
  dlg.addEventListener("click", e => { if (e.target === dlg) closeSheet(); });

  const showQR = k => {
    const list = doors(), i = Math.max(0, list.findIndex(o => o.k === k)), o = list[i]; if (!o) return;
    if (S.view === "timer") timerHome.appendChild(timerEl);
    S.view = "qr"; S.qr = o.k; dlg.dataset.view = "qr";
    dlg.innerHTML = `<div class="fs fs--qr" style="--c:${esc(o.c)}">
      <button type="button" class="fs__x" data-x aria-label="${tx("關閉", "Close")}">${ic("x")}</button>
      <div class="fs__code">${qr(o.url)}</div>
      <div class="fs__cap"><h2><i></i>${esc(o.t)}</h2><p class="tn">${esc(o.where)}</p>
        <div class="fs__nav">${list.length > 1 ? `<button type="button" class="cb cb--r" data-step="-1" aria-label="${tx("上一個", "Previous")}">${ic("left")}</button><button type="button" class="cb cb--r" data-step="1" aria-label="${tx("下一個", "Next")}">${ic("right")}</button>` : ""}<a class="cb" href="${esc(o.url)}"${EXT}>${tx("打開", "Open")} ↗</a></div></div></div>`;
    openSheet();
  };
  const stepQR = n => { const list = doors(), i = list.findIndex(o => o.k === S.qr); if (list.length) showQR(list[(i + n + list.length) % list.length].k); };
  const fullTimer = on => {
    if (on === (S.view === "timer")) return;
    if (!on) return closeSheet();
    S.view = "timer"; dlg.dataset.view = "timer"; dlg.textContent = "";
    const box = part("fs fs--tm"); box.appendChild(timerEl); dlg.appendChild(box);
    drawTimer(); openSheet();
  };

  // ---------- 1. the doors ----------
  const drawDoors = () => {
    const list = doors(); S.day = today();
    doorsEl.innerHTML = `<div class="cl-h"><h2><span class="cl-wide">${tx("掃描開啟", "Scan to open")}</span><span class="cl-narrow">${tx("開啟", "Open")}</span></h2></div>
      <div class="cq-grid">${list.map((o, i) => `<article class="cq" style="--c:${esc(o.c)};--i:${i}">
        <button type="button" class="cq__qr" data-qr="${esc(o.k)}" aria-label="${esc(tx(`全螢幕顯示 QR：${o.t}`, `Show the code full-screen: ${o.t}`))}">${qr(o.url)}${ic("qr")}</button>
        <a class="cq__a" href="${esc(o.url)}"${EXT}><i></i><b>${esc(o.t)}</b><span class="tn">${esc(o.where)}</span><em aria-hidden="true">↗</em></a>
      </article>`).join("")}</div>`;
  };

  // ---------- 2. the countdown ----------
  const two = n => String(n).padStart(2, "0");
  const hms = s => { s = Math.max(0, s); const h = Math.floor(s / 3600), m = Math.floor((s % 3600) / 60); return h ? `${h}:${two(m)}:${two(s % 60)}` : `${two(m)}:${two(s % 60)}`; };
  const drawClock = () => {
    const t = today(), d = new Date(now()), sec = d.getUTCHours() * 3600 + d.getUTCMinutes() * 60 + d.getUTCSeconds();
    const st = !classDay(t) || sec >= END * 60 ? "next" : sec >= ATTR * 60 ? "attr" : "before";
    const key = `${st}|${t}|${lang}`;
    if (S.clock !== key) {
      S.clock = key;
      const a = doors().find(o => o.k === "attr"), nx = st === "next" ? nextClass(classDay(t) ? addDays(t, 1) : t) : "", n = nx ? Math.round((utc(nx) - utc(t)) / DAY) : 0;
      const k = st === "before" ? tx("寫貢獻紀錄倒數", "Attribution in") : st === "attr" ? tx("現在一起寫貢獻紀錄", "Attribution time") : tx("下一堂課", "Next class");
      const sub = st === "before" ? "14:45 – 15:00" : st === "attr" ? tx("到 15:00", "until 15:00") : nx ? `${n === 1 ? tx("明天", "tomorrow") : tx(`${n} 天後`, `in ${n} days`)} · 09:00 – 15:00` : "";
      clockEl.innerHTML = `<section class="tile tile--dark cc" data-state="${st}" aria-label="${tx("倒數", "Countdown")}">
        <div class="cc__main"><span class="cc__k"><i></i>${k}</span><b class="cc__n tn" id="cc-n">${st === "next" ? esc(nx ? mdw(nx) : "—") : " "}</b><span class="cc__d tn">${sub}${sub ? " · " : ""}${tx("現在", "now")} <span id="cc-now"> </span></span></div>
        ${st === "attr" && a ? `<button type="button" class="cc__qr" data-qr="attr" aria-label="${esc(tx(`全螢幕顯示 QR：${a.t}`, `Show the code full-screen: ${a.t}`))}">${qr(a.url)}</button>` : ""}</section>`;
    }
    setText($("#cc-now", clockEl), `${two(d.getUTCHours())}:${two(d.getUTCMinutes())}`);
    if (st !== "next") setText($("#cc-n", clockEl), hms((st === "before" ? ATTR : END) * 60 - sec));
    if (S.day !== t) drawDoors();
  };

  // ---------- 3. the timer ----------
  const PRESETS = [1, 2, 3, 5, 10];
  const T = S.timer;
  const leftNow = () => (T.run ? Math.max(0, T.end - Date.now()) : T.left);
  const tState = () => { const l = leftNow(); return T.done ? "done" : l <= 10e3 && (T.run || l < T.dur) ? "last" : T.run ? "run" : l < T.dur ? "pause" : "idle"; };
  const mmss = ms => { const s = Math.ceil(ms / 1000); return `${Math.floor(s / 60)}:${two(s % 60)}`; };
  const drawTimer = () => {
    const full = S.view === "timer";
    timerEl.innerHTML = `<section class="${full ? "" : "tile "}tm" id="tm" data-s="${tState()}" aria-label="${tx("計時器", "Timer")}">
      <div class="th"><h2>${tx("計時器", "Timer")}</h2><div class="tm__act">
        <button type="button" class="cb cb--r" data-tm="beep" aria-pressed="${T.beep}" title="${tx("結束時的提示音", "Sound at the end")}" aria-label="${tx("結束時的提示音", "Sound at the end")}">${ic(T.beep ? "bell" : "off")}</button>
        <button type="button" class="cb cb--r" data-tm="full" title="${tx("全螢幕（F）", "Full-screen (F)")}" aria-label="${tx("全螢幕（F）", "Full-screen (F)")}">${ic(full ? "small" : "full")}</button></div></div>
      <div class="tm__ring"><svg viewBox="0 0 120 120" aria-hidden="true"><circle class="tm__bg" cx="60" cy="60" r="54"/><circle class="tm__fg" id="tm-fg" cx="60" cy="60" r="54" pathLength="1000" transform="rotate(-90 60 60)"/></svg>
        <b class="tm__n tn" id="tm-n" role="timer"> </b></div>
      <div class="seg tm__pre" role="group" aria-label="${tx("分鐘", "Minutes")}">${PRESETS.map(m => `<button type="button" data-min="${m}" aria-pressed="${T.dur === m * 60e3}">${m}<small>${tx(" 分", " min")}</small></button>`).join("")}</div>
      <div class="tm__go"><button type="button" class="cb cb--k" data-tm="toggle" id="tm-go"> </button><button type="button" class="cb" data-tm="reset">${tx("重設", "Reset")}<kbd>R</kbd></button></div>
    </section>`;
    tick();
  };
  const tick = () => {
    const l = leftNow();
    if (T.run && l <= 0) { T.run = false; T.left = 0; T.done = true; if (T.beep) chime(); }
    const box = $("#tm", timerEl); if (!box) return;
    const st = tState(); if (box.dataset.s !== st) box.dataset.s = st;
    setText($("#tm-n", box), mmss(l));
    const fg = $("#tm-fg", box), off = String(Math.round(1000 * (1 - l / T.dur)));
    if (fg && fg.style.strokeDashoffset !== off) fg.style.strokeDashoffset = off;
    const go = $("#tm-go", box), label = T.run ? tx("暫停", "Pause") : T.done ? tx("再一次", "Again") : l < T.dur ? tx("繼續", "Resume") : tx("開始", "Start");
    if (go && go.dataset.l !== label) { go.dataset.l = label; go.innerHTML = `${esc(label)}<kbd>${tx("空白鍵", "Space")}</kbd>`; }
  };
  const tToggle = () => {
    if (T.run) { T.left = leftNow(); T.run = false; }
    else { if (T.done || T.left <= 0) { T.left = T.dur; T.done = false; } T.end = Date.now() + T.left; T.run = true; }
    tick();
  };
  const tReset = () => { T.run = false; T.done = false; T.left = T.dur; tick(); };
  const tPreset = m => { T.dur = m * 60e3; T.run = false; T.done = false; T.left = T.dur; drawTimer(); };
  // Three soft notes. The audio context is made on the click that turns the sound on, which is when a browser allows it.
  let AC = null;
  const chime = () => safe(() => {
    if (!AC) return;
    [0, 0.45, 0.9].forEach((at, i) => {
      const o = AC.createOscillator(), g = AC.createGain(), t0 = AC.currentTime + at;
      o.type = "sine"; o.frequency.value = i === 2 ? 660 : 528;
      g.gain.setValueAtTime(0.0001, t0); g.gain.exponentialRampToValueAtTime(0.12, t0 + 0.03); g.gain.exponentialRampToValueAtTime(0.0001, t0 + 0.4);
      o.connect(g); g.connect(AC.destination); o.start(t0); o.stop(t0 + 0.45);
    });
  });
  const tBeep = () => {
    T.beep = !T.beep;
    if (T.beep) safe(() => { const C = root.AudioContext || root.webkitAudioContext; if (!AC && C) AC = new C(); if (AC && AC.state === "suspended") AC.resume(); });
    drawTimer();
  };

  // ---------- 4. pick and group ----------
  let flick = 0, rolling = false;
  const drawPick = () => {
    const all = names(), h = here(), left = h.filter(n => !S.picked.includes(n)).length;
    pickEl.innerHTML = `<section class="tile pk" aria-label="${tx("抽一位", "Pick one")}">
      <div class="th"><h2>${tx("抽一位", "Pick one")}</h2><span class="pk__left tn" id="pk-left">${h.length ? tx(`還有 ${left || h.length} 位`, `${left || h.length} to go`) : ""}</span></div>
      <div class="pk__name" id="pk-name" aria-live="polite" data-n="${S.pickN}">${esc(S.name || "—")}</div>
      <div class="pk__go"><button type="button" class="cb cb--k" data-pk="pick"${h.length ? "" : " disabled"}>${tx("抽", "Pick")}</button>
        <button type="button" class="cb" data-pk="who" aria-expanded="${S.who}" aria-controls="pk-who">${tx("今天在場", "Here today")} <span class="tn">${h.length}</span></button>
        ${S.picked.length ? `<button type="button" class="cb cb--t" data-pk="again">${tx("重新開始", "Start over")}</button>` : ""}</div>
      <div class="pk__who" id="pk-who"${S.who ? "" : " hidden"}>${all.map(n => `<button type="button" data-away="${esc(n)}" aria-pressed="${!S.away.has(n)}">${esc(n)}</button>`).join("")}</div>
    </section>`;
  };
  const pick = () => {
    const h = here(); if (!h.length || rolling) return;
    let pool = h.filter(n => !S.picked.includes(n));
    if (!pool.length) { S.picked = []; pool = h.length > 1 ? h.filter(n => n !== S.name) : h; }   // a new round never opens with the name that closed the last
    const name = pool[rand(pool.length)];
    S.picked.push(name); S.name = name; S.pickN++; savePicked();
    clearInterval(flick);
    const show = () => { rolling = false; drawPick(); const n = $("#pk-name", pickEl); if (n) n.classList.add("is-new"); };
    if (calm() || h.length < 3) return show();
    const box = $("#pk-name", pickEl); let i = 0;
    if (box) box.classList.add("is-roll");
    rolling = true;
    flick = setInterval(() => { if (++i > 9) { clearInterval(flick); show(); } else setText(box, h[rand(h.length)]); }, 55);
  };
  const sizes = () => {
    const n = here().length; if (!n) return [];
    const g = Math.max(1, Math.min(n, S.gMode === "count" ? S.gCount : Math.ceil(n / Math.max(1, S.gSize))));
    return Array.from({ length: g }, (_, i) => Math.floor(n / g) + (i < n % g ? 1 : 0));
  };
  const makeGroups = () => { const order = shuffle(here()); let at = 0; S.groups = sizes().map(k => order.slice(at, (at += k))); drawGroups(true); };
  const DOTS = ["var(--blue)", "var(--green)", "var(--violet)", "var(--amber)", "var(--pink)", "var(--teal)", "var(--red)", "var(--navy2)"];
  const drawGroups = fresh => {
    const n = here().length, count = S.gMode === "count", v = count ? S.gCount : S.gSize;
    groupEl.innerHTML = `<section class="gp" aria-label="${tx("分組", "Make groups")}">
      <div class="cl-h gp__bar"><h2>${tx("分組", "Make groups")}</h2>
        <div class="seg" role="group"><button type="button" data-gm="count" aria-pressed="${count}">${tx("幾組", "Groups")}</button><button type="button" data-gm="size" aria-pressed="${!count}">${tx("每組幾人", "Per group")}</button></div>
        <div class="gp__step"><button type="button" class="cb cb--r" data-gs="-1" aria-label="${tx("少一", "One fewer")}"${v <= 2 ? " disabled" : ""}>−</button><b class="tn" id="gp-n">${v}</b><button type="button" class="cb cb--r" data-gs="1" aria-label="${tx("多一", "One more")}"${v >= Math.max(2, n) ? " disabled" : ""}>+</button></div>
        <button type="button" class="cb cb--k" data-gp="go"${n ? "" : " disabled"}>${S.groups ? tx("重新分組", "Reshuffle") : tx("分組", "Make groups")}</button></div>
      ${S.groups ? `<div class="gp__out${fresh ? " is-new" : ""}">${S.groups.map((g, i) => `<div class="gp__g" style="--c:${DOTS[i % DOTS.length]};--i:${i}"><h3><i></i>${tx(`第 ${i + 1} 組`, `Group ${i + 1}`)}</h3><ul>${g.map(x => `<li>${esc(x)}</li>`).join("")}</ul></div>`).join("")}</div>` : ""}
    </section>`;
  };

  // ---------- draw ----------
  const render = () => {
    const t = today();
    hero.innerHTML = `<p class="eyebrow">${esc(longDate(t))}</p><h1 class="h1">${tx("課堂", "Class")}</h1>`;
    S.clock = ""; drawDoors(); drawClock(); drawTimer(); drawPick(); drawGroups();
    if (S.view === "qr") showQR(S.qr);
  };

  // ---------- events ----------
  document.addEventListener("click", e => {
    const t = e.target instanceof Element ? e.target : null; if (!t) return;
    const lb = t.closest("[data-lang]");
    if (lb) { if ((lb.dataset.lang === "zh" || lb.dataset.lang === "en") && lb.dataset.lang !== lang) { lang = lb.dataset.lang; render(); } return; }
    const b = t.closest("button"); if (!b || !(el.contains(b) || dlg.contains(b))) return;
    const d = b.dataset;
    if ("x" in d) closeSheet();
    else if (d.qr) { S.byMouse = e.detail > 0; showQR(d.qr); }
    else if (d.step) stepQR(+d.step);
    else if (d.min) tPreset(+d.min);
    else if (d.tm === "toggle") tToggle();
    else if (d.tm === "reset") tReset();
    else if (d.tm === "beep") tBeep();
    else if (d.tm === "full") { S.byMouse = e.detail > 0; fullTimer(S.view !== "timer"); }
    else if (d.pk === "pick") pick();
    else if (d.pk === "who") { S.who = !S.who; drawPick(); }
    else if (d.pk === "again") { S.picked = []; S.name = ""; savePicked(); drawPick(); }
    else if (d.away) { S.away.has(d.away) ? S.away.delete(d.away) : S.away.add(d.away); drawPick(); const again = pickEl.querySelector(`[data-away="${CSS.escape(d.away)}"]`); if (again && e.detail === 0) again.focus(); S.groups = null; drawGroups(); }
    else if (d.gm) { S.gMode = d.gm; drawGroups(); }
    else if (d.gs) { const max = Math.max(2, here().length), k = S.gMode === "count" ? "gCount" : "gSize"; S[k] = Math.max(2, Math.min(max, S[k] + +d.gs)); drawGroups(); }
    else if (d.gp === "go") makeGroups();
  });
  // Space is the timer's, wherever the pointer last clicked. A control reached with the keyboard keeps its own Space.
  const timerKey = e => {
    if (e.defaultPrevented || e.metaKey || e.ctrlKey || e.altKey) return "";
    const a = document.activeElement, typing = !!a && (/^(INPUT|TEXTAREA|SELECT)$/.test(a.tagName) || a.isContentEditable);
    if (typing || $("#pal.is-open") || $("#sheet.is-open")) return "";
    const k = e.key === " " || e.code === "Space" ? "space" : e.key.toLowerCase();
    if (S.view === "qr") return k === "arrowleft" ? "prev" : k === "arrowright" ? "next" : "";
    if (k === "space") return a && a !== document.body && !timerEl.contains(a) && /^(BUTTON|A|SUMMARY)$/.test(a.tagName) && safe(() => a.matches(":focus-visible")) ? "" : "space";
    return k === "r" || k === "f" ? k : "";
  };
  document.addEventListener("keydown", e => {
    const k = timerKey(e); if (!k) return;
    e.preventDefault();
    if (e.repeat) return;
    if (k === "space") tToggle(); else if (k === "r") tReset(); else if (k === "f") { S.byMouse = true; fullTimer(S.view !== "timer"); }
    else stepQR(k === "next" ? 1 : -1);
  });
  document.addEventListener("keyup", e => { if (timerKey(e) === "space") e.preventDefault(); });

  render();
  setInterval(drawClock, 250);
  setInterval(() => { if (T.run) tick(); }, 100);
  document.addEventListener("visibilitychange", () => { if (!document.hidden) { drawClock(); tick(); } });
})(typeof window !== "undefined" ? window : globalThis);
