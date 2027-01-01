// Season report (report.html): one page for people who do not follow the hub week to week.
// Everything on it is counted from the data files the other pages already read. There is no data file of its own
// and no number typed in here. A block whose data is missing is left out; a safety item with nothing behind it yet
// says "not started yet" instead of disappearing.
// PUBLIC and the members are minors: this page shows counts only. It never reads a name out of roster.js (only
// its length), and never shows who has or has not done something.
// ?now=YYYY-MM-DD previews another day and ?lang=zh|en another language, as on every other page.
(function () {
  "use strict";
  if (typeof document === "undefined") return;
  const el = document.getElementById("page");
  if (!el || document.body.dataset.page !== "report") return;

  const safe = f => { try { return f(); } catch (e) { return undefined; } };
  const arr = v => (Array.isArray(v) ? v : []);
  const obj = f => { const v = safe(f); return v && typeof v === "object" ? v : null; };
  const QS = new URLSearchParams(location.search);
  const DAY = 864e5;
  const isDate = v => typeof v === "string" && /^\d{4}-\d\d-\d\d$/.test(v) && !isNaN(Date.parse(v + "T00:00:00Z")) && new Date(v + "T00:00:00Z").toISOString().slice(0, 10) === v;
  const utc = d => new Date(d + "T00:00:00Z");
  const addDays = (d, n) => new Date(utc(d).getTime() + n * DAY).toISOString().slice(0, 10);
  const diff = (a, b) => Math.round((utc(b) - utc(a)) / DAY);
  const dow = d => utc(d).getUTCDay();
  const weekOf = d => addDays(d, -dow(d));
  const qNow = (QS.get("now") || "").slice(0, 10);
  const NOW = isDate(qNow) ? qNow : new Date(Date.now() + 8 * 36e5).toISOString().slice(0, 10);

  const readLang = () => { const q = QS.get("lang"); if (q === "en" || q === "zh") return q; return safe(() => localStorage.getItem("lang")) === "zh" ? "zh" : "en"; };
  let lang = readLang();
  const tx = (zh, en) => (lang === "zh" ? zh : en);
  const L = o => (o && typeof o === "object" ? o[lang] || o.zh || o.en || "" : o || "");
  const esc = s => String(s == null ? "" : s).replace(/[&<>"']/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
  const MON = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
  const MONL = ["January", "February", "March", "April", "May", "June", "July", "August", "September", "October", "November", "December"];
  const WDL = [["日", "Sunday"], ["一", "Monday"], ["二", "Tuesday"], ["三", "Wednesday"], ["四", "Thursday"], ["五", "Friday"], ["六", "Saturday"]];
  const md = d => tx(`${+d.slice(5, 7)}/${+d.slice(8, 10)}`, `${+d.slice(8, 10)} ${MON[+d.slice(5, 7) - 1]}`);
  const span = (a, b) => (a === b ? md(a) : `${md(a)}–${md(b)}`);
  const longDate = d => tx(`${+d.slice(0, 4)} 年 ${+d.slice(5, 7)} 月 ${+d.slice(8, 10)} 日 週${WDL[dow(d)][0]}`, `${WDL[dow(d)][1]} ${+d.slice(8, 10)} ${MONL[+d.slice(5, 7) - 1]} ${d.slice(0, 4)}`);
  const inDays = n => (n === 0 ? tx("今天", "today") : n === 1 ? tx("明天", "tomorrow") : tx(`${n} 天後`, `in ${n} days`));

  // ---------- the data, each file on its own ----------
  const SEA = obj(() => SEASON) || {};
  const NODES = arr(SEA.nodes).filter(n => n && n.n && isDate(n.date) && n.t).sort((a, b) => a.date.localeCompare(b.date));
  const BANDS = arr(SEA.bands).filter(b => b && isDate(b.s) && isDate(b.e)).sort((a, b) => a.s.localeCompare(b.s));
  const PHASES = BANDS.filter(b => ["phase", "crunch", "trip"].includes(b.kind)), OFF = BANDS.filter(b => ["break", "exam"].includes(b.kind));
  const KICK = PHASES.length ? PHASES[0].s : NODES.length ? NODES[0].date : NOW;
  const LAST = NODES.length ? NODES[NODES.length - 1].date : PHASES.length ? PHASES[PHASES.length - 1].e : KICK;
  const W1 = dow(KICK) === 0 ? KICK : addDays(weekOf(KICK), 7);
  const HAS = PHASES.length + NODES.length > 0;
  const IN = HAS && NOW >= KICK && NOW <= LAST;
  const weekNo = () => diff(W1, weekOf(NOW)) / 7 + 1;
  const weeksAll = () => diff(W1, weekOf(LAST)) / 7 + 1;
  const phaseNow = () => PHASES.find(p => NOW >= p.s && NOW <= p.e);
  const offNow = () => OFF.find(p => NOW >= p.s && NOW <= p.e);
  const past = () => NODES.filter(n => n.date < NOW), ahead = () => NODES.filter(n => n.date >= NOW);
  const LANE = { deadline: ["var(--red)", "iGEM 截止", "iGEM deadline"], gate: ["var(--blue)", "內部關卡", "Internal gate"], adv: ["var(--amber)", "Advisor", "Advisor"] };
  const lane = n => LANE[n.lane] || LANE.gate;
  const when = n => (n.dl ? L(n.dl) : md(n.date));

  const members = () => arr(safe(() => ROSTER)).filter(p => p && p.n).length;          // a count, never a name
  const W = () => obj(() => window.HubWeekly);
  const posts = () => arr(safe(() => W().posts())).filter(p => p && isDate(p.week) && p.week <= NOW);
  const offWeeks = () => arr(safe(() => W().off())).map(o => o && o.week).filter(isDate);
  // Classes and training days come from the calendar the hub already builds; visits and judging from its one-off events.
  const events = () => { const C = obj(() => GEMSCal); if (!C || typeof C.build !== "function") return [];
    return arr(safe(() => C.build({ events: arr(safe(() => CAL_EVENTS)), repeats: arr(safe(() => CAL_REPEATS)) }).events)).filter(e => e && isDate(e.d)); };
  // A class day is a class or training day on the calendar that has come, unless that Saturday is marked "no class",
  // or the Saturday of a weekly post that records what happened in class (the first class predates the calendar entries).
  const classDays = () => { const off = offWeeks(), set = new Set();
    events().filter(e => (e.kind === "class" || e.kind === "training") && e.d <= NOW && !off.includes(addDays(weekOf(e.d), 6))).forEach(e => set.add(e.d));
    posts().filter(p => arr(p.did).length).forEach(p => set.add(p.week));
    return set.size; };
  const findings = () => { const F = obj(() => window.HubFindings); const s = F && safe(() => F.summary(NOW)); return s && typeof s.total === "number" ? s.total : null; };
  const TR = () => obj(() => TRAINING) || {};
  const modules = () => arr(TR().modules).filter(m => m && m.id && m.t);
  const passed = () => { const log = arr(TR().log).filter(x => x && isDate(x.d) && x.passed && x.d <= NOW).sort((a, b) => b.d.localeCompare(a.d))[0];
    const p = (log && log.passed) || (arr(TR().log).length ? null : TR().passed) || {};
    return Object.fromEntries(Object.entries(p).map(([k, v]) => [k, Array.isArray(v) ? v.length : +v || 0])); };

  // ---------- 1. where the season stands ----------
  const ic = { check: '<svg class="i" viewBox="0 0 16 16" aria-hidden="true"><path d="M3.5 8.4l3 3 6-6.6"/></svg>', print: '<svg class="i" viewBox="0 0 16 16" aria-hidden="true"><path d="M4.5 6V2.5h7V6M4.5 11.5h-2V6h11v5.5h-2M4.5 9.5h7v4h-7z"/></svg>' };
  const printBtn = () => `<button class="btn btn--ghost btn--s rp-print" data-print>${ic.print}<span>${tx("列印", "Print")}</span></button>`;

  function statusLine() {
    if (!HAS) return "";
    if (NOW > LAST) return tx("賽季已經結束。", "The season is over.");
    const ph = phaseNow(), off = offNow(), nx = ahead()[0], bits = [];
    if (NOW < KICK) bits.push(tx(`賽季在 ${md(KICK)} 開始。`, `The season starts on ${md(KICK)}.`));
    else if (ph) bits.push(tx(`目前在「${L(ph.n)}」階段。`, `In the ${L(ph.n)} phase.`));
    else { const np = PHASES.find(p => p.s > NOW); bits.push(np ? tx(`兩個階段之間；「${L(np.n)}」${md(np.s)} 開始。`, `Between phases; ${L(np.n)} starts on ${md(np.s)}.`) : tx("所有階段已結束，正在收尾。", "Every phase is done; closing out.")); }
    if (off) bits.push(tx(`${L(off.now || off.n)}到 ${md(off.e)}。`, `${L(off.now || off.n)} until ${md(off.e)}.`));
    if (nx) bits.push(tx(`下一個里程碑：${L(nx.t)}，${inDays(diff(NOW, nx.date))}。`, `Next milestone: ${L(nx.t)}, ${inDays(diff(NOW, nx.date))}.`));
    return bits.join(tx("", " "));
  }

  // The season as one strip: a capsule per phase, a red dot per iGEM deadline, a month scale, today marked.
  function strip() {
    if (!PHASES.length || LAST <= KICK) return "";
    const total = diff(KICK, LAST), pc = d => Math.max(0, Math.min(100, (diff(KICK, d) / total) * 100));
    const caps = PHASES.map(p => { const a = pc(p.s), b = pc(addDays(p.e, 1)), st = !IN && NOW > LAST ? "past" : NOW > p.e ? "past" : NOW >= p.s ? "now" : "next";
      return `<i class="rp-cap is-${st}" style="left:${a.toFixed(2)}%;width:${Math.max(b - a, .6).toFixed(2)}%" title="${esc(L(p.n))} ${esc(span(p.s, p.e))}"></i>`; }).join("");
    const dots = NODES.filter(n => n.lane === "deadline" && n.date >= KICK).map(n => `<i class="rp-dl${n.date < NOW ? " is-past" : ""}" style="left:${pc(n.date).toFixed(2)}%" title="${esc(L(n.t))} ${esc(when(n))}"></i>`).join("");
    const months = []; for (let y = +KICK.slice(0, 4), m = +KICK.slice(5, 7); ; m++) { if (m > 12) { m = 1; y++; } const d = `${y}-${String(m).padStart(2, "0")}-01`; if (d > LAST) break; if (d >= KICK) months.push(d); }
    const ticks = months.map((d, i) => `<span class="${i % 2 ? "is-odd" : ""}" style="left:${pc(d).toFixed(2)}%">${tx(`${+d.slice(5, 7)} 月`, MON[+d.slice(5, 7) - 1])}</span>`).join("");
    const t = IN ? pc(NOW) : -1, side = t < 14 ? "l" : t > 86 ? "r" : "c";
    const today = IN ? `<div class="rp-today is-${side}" style="left:${t.toFixed(2)}%"><b>${tx("今天", "Today")}</b></div>` : "";
    const ph = phaseNow();
    return `<figure class="rp-strip" role="img" aria-label="${esc(tx("整個賽季的階段與今天的位置", "The phases of the season and where today falls"))}">
      <div class="rp-track">${today}<div class="rp-caps">${caps}</div><div class="rp-dls">${dots}</div><div class="rp-months">${ticks}</div></div>
      <figcaption class="rp-key">${ph ? `<span><i class="rp-k is-now"></i>${esc(L(ph.n))}</span>` : ""}${PHASES.some(p => p.e < NOW) ? `<span><i class="rp-k is-past"></i>${tx("已結束的階段", "Finished phases")}</span>` : ""}${PHASES.some(p => p.s > NOW) ? `<span><i class="rp-k is-next"></i>${tx("還沒到的階段", "Phases ahead")}</span>` : ""}<span><i class="rp-k is-dl"></i>${tx("iGEM 截止日", "iGEM deadline")}</span></figcaption>
    </figure>`;
  }

  // ---------- 2. key numbers ----------
  const bar = (a, b, c) => `<svg class="rp-bar" viewBox="0 0 100 4" preserveAspectRatio="none" aria-hidden="true"><rect width="100" height="4" rx="2" fill="currentColor" opacity=".14"/><rect width="${b ? Math.max(0, Math.min(100, (a / b) * 100)).toFixed(1) : 0}" height="4" rx="2" fill="${c}"/></svg>`;
  function numbers() {
    const out = [], n = members(), ps = posts(), f = findings(), mods = modules(), nx = ahead()[0];
    const tile = (v, label, o = {}) => `<${o.href ? `a href="${o.href}"` : "div"} class="tile rp-n${o.dark ? " tile--dark" : ""}"><b class="rp-n__v tn">${v}</b><span class="rp-n__l">${esc(label)}</span>${o.sub ? `<small>${esc(o.sub)}</small>` : ""}${o.fig || ""}</${o.href ? "a" : "div"}>`;
    if (nx) { const d = diff(NOW, nx.date); out.push(tile(d === 0 ? tx("今天", "Today") : `${d}<i>${tx("天", d === 1 ? "day" : "days")}</i>`, d === 0 ? tx("里程碑日", "Milestone day") : tx("距離下一個里程碑", "To the next milestone"), { dark: true, href: "roadmap.html", sub: `${L(nx.t)} · ${when(nx)}` })); }
    if (NODES.length) out.push(tile(`${past().length}<i>/ ${NODES.length}</i>`, tx("已過的里程碑日期", "Milestone dates passed"), { href: "roadmap.html", fig: bar(past().length, NODES.length, "var(--blue)") }));
    if (IN) out.push(tile(`${weekNo()}<i>/ ${weeksAll()}</i>`, tx("賽季第幾週", "Week of the season"), { href: "calendar.html", fig: bar(weekNo(), weeksAll(), "var(--green)") }));
    if (n) out.push(tile(n, tx("位隊員", "Members")));
    const cd = classDays(); if (cd || ps.length) out.push(tile(cd, tx("已上課天數", "Class days so far"), { href: "calendar.html" }));
    if (mods.length) { const taught = mods.filter(m => isDate(m.day) && m.day <= NOW).length; out.push(tile(`${taught}<i>/ ${mods.length}</i>`, tx("已教的訓練單元", "Training modules taught"), { href: "training.html", fig: bar(taught, mods.length, "var(--amber)") })); }
    if (f != null) out.push(tile(f, tx("則研究發現", "Research findings posted"), { href: "research.html" }));
    if (ps.length && out.length < 8) out.push(tile(ps.length, tx("篇週報", "Weekly posts"), { href: "weekly.html" }));
    const show = out.slice(0, out.length >= 8 ? 8 : out.length >= 6 ? 6 : out.length);
    return show.length ? `<div class="rp-nums rp-nums--${show.length % 4 === 0 ? 4 : 3}">${show.join("")}</div>` : "";
  }

  // ---------- 3. milestones: the last few passed, the next few coming ----------
  function milestones() {
    if (!NODES.length) return "";
    const a = past().slice(-3), b = ahead().slice(0, 4);
    const row = (n, done, first) => `<li class="rp-ms${done ? " is-done" : ""}"><span class="rp-ms__d" style="--c:${lane(n)[0]}">${done ? ic.check : ""}</span><time class="tn">${esc(when(n))}</time>
      <div><h3>${esc(L(n.t))}</h3>${first && n.pass ? `<p>${tx("通過條件：", "Passes when: ")}${esc(L(n.pass))}</p>` : ""}${!done && n.lane === "deadline" ? `<small>${esc(tx(LANE.deadline[1], LANE.deadline[2]))}</small>` : ""}</div></li>`;
    return `<section class="tile rp-t rp-o1"><div class="th"><h2>${tx("里程碑", "Milestones")}</h2><a class="more" href="roadmap.html">${tx(`全部 ${NODES.length} 個`, `All ${NODES.length}`)}</a></div>
      <ol class="rp-line">${a.map(n => row(n, true)).join("")}${IN || NOW < KICK ? `<li class="rp-nowrow"><span></span><b>${tx("今天", "Today")} · ${esc(md(NOW))}</b></li>` : ""}${b.map((n, i) => row(n, false, i === 0)).join("")}</ol></section>`;
  }

  // ---------- 4. the last four weeks, from the weekly posts ----------
  function recent() {
    const all = posts(); if (!all.length) return "";
    const from = addDays(NOW, -28), ps = all.filter(p => (isDate(p.until) ? p.until : p.week) >= from).slice(0, 4);
    const body = ps.length ? `<ul class="list rp-wk">${ps.map(p => { const did = arr(p.did).map(L).filter(Boolean).slice(0, 3), dec = arr(p.decided).map(d => L(d && d.t)).filter(Boolean).slice(0, 3);
      return `<li><small class="tn">${esc(md(p.week))}</small><h3>${esc(L(p.theme))}</h3>${did.length || dec.length ? `<ul class="rp-did">${dec.map(t => `<li class="is-dec"><i></i><span><b>${tx("決定", "Decided")}</b> ${esc(t)}</span></li>`).join("")}${did.map(t => `<li><i></i><span>${esc(t)}</span></li>`).join("")}</ul>` : ""}</li>`; }).join("")}</ul>`
      : `<p class="empty">${tx("最近四週沒有週報。", "No weekly post in the last four weeks.")}</p>`;
    return `<section class="tile rp-t rp-o2"><div class="th"><h2>${tx("最近四週", "The last four weeks")}</h2><a class="more" href="weekly.html">${tx("週報", "Weekly")}</a></div>${body}</section>`;
  }

  // ---------- 5. safety and conduct: what the data says, including "not yet" ----------
  function safety() {
    const rows = [], ST = { ok: ["var(--green)", "已就緒", "In place"], due: ["var(--blue)", "已排定", "Scheduled"], no: ["var(--ink4)", "尚未開始", "Not started yet"] };
    const add = (st, t, d, label) => rows.push({ st, t, d, label });
    // the safety exam: the milestone that gates lab access, and how many have passed the safety module
    const ex = NODES.find(n => /safety exam|安全考/i.test(`${L(n.pass)} ${n.pass && n.pass.en}`));
    const sm = modules().find(m => /safety/i.test(m.id)), np = sm ? passed()[sm.id] || 0 : 0;
    if (ex || sm) add(np ? "ok" : ex && ex.date >= NOW ? "due" : "no", tx("進實驗室前的安全考", "Safety exam before lab work"),
      tx("通過安全考才能進實驗室。", "Nobody works in the lab before passing it.") + (ex ? tx(`訓練：${when(ex)}。`, ` Training: ${when(ex)}.`) : ""), np ? tx(`${np} 人已通過`, `${np} passed`) : "");
    const LB = obj(() => LAB); if (LB) { const r = arr(LB.rules).length; add(r ? "ok" : "no", tx("實驗室守則", "Lab rules"), r ? tx(`${r} 條守則已公布在 Lab 頁。`, `${r} rules are published on the Lab page.`) : tx("還沒公布在這個網站上。", "Not published on this site yet."), ""); }
    const sf = NODES.filter(n => /safety form/i.test(n.t && n.t.en || ""));
    if (sf.length) { const nx = sf.find(n => n.date >= NOW); add(nx ? "due" : "no", tx("iGEM Safety Form", "iGEM Safety Form"), sf.map(n => `${L(n.t)}：${when(n)}`).join(tx("；", "; ")).replace(/：/g, tx("：", ": ")), nx ? tx(`${when(nx)} 截止`, `Due ${when(nx)}`) : tx("日期已過", "Dates passed")); }
    if (obj(() => WHITELIST)) add("ok", tx("題目的安全邊界", "Safety limit on the topic"), tx("題目只能用 iGEM White List 上的生物、part 和活動；高中隊伍不能申請例外。", "The project may only use organisms, parts and activities on iGEM’s White List. A high-school team cannot apply for exceptions."));
    const cg = arr(SEA.gates).find(g => g && /consent|同意/i.test(`${g.t && g.t.en} ${g.t && g.t.zh}`)), cn = NODES.find(n => /consent/i.test(n.t && n.t.en || ""));
    if (cg) add("ok", L(cg.t), tx("人臉、姓名和引述要有當事人同意才發布；未成年另需校方或家長許可。", "Faces, names and quotes are published only with consent. Minors also need school or parent permission.") + (cn && cn.date >= NOW ? tx(`全數結清：${when(cn)}。`, ` All cleared by ${when(cn)}.`) : ""));
    add("ok", tx("公開網站的隱私", "Privacy on this public site"), tx("不放學校、年級、聯絡方式和照片。這份報告只有人數，沒有姓名。", "No schools, grades, contact details or photos. This report shows counts, never names."));
    const n = k => rows.filter(r => r.st === k).length;
    const sum = [["ok", n("ok")], ["due", n("due")], ["no", n("no")]].filter(x => x[1]).map(([k, c]) => `<span><i style="background:${ST[k][0]}"></i>${c} ${esc(tx(ST[k][1], ST[k][2]).toLowerCase())}</span>`).join("");
    return `<section class="tile rp-t rp-o3"><div class="th"><h2>${tx("安全與規範", "Safety and conduct")}</h2><p class="rp-sum">${sum}</p></div>
      <ul class="list rp-sf">${rows.map(r => `<li><i class="rp-sf__d" style="background:${ST[r.st][0]}"></i><div><h3>${esc(r.t)}</h3><p>${esc(r.d)}</p></div><span class="rp-sf__s">${esc(r.label || tx(ST[r.st][1], ST[r.st][2]))}</span></li>`).join("")}</ul></section>`;
  }

  // ---------- 6. dates that need the school's or a family's support ----------
  function support() {
    const K = { deadline: ["var(--red)", "iGEM 截止", "iGEM deadline"], exam: ["var(--amber)", "考試", "Exams"], break: ["var(--ink4)", "假期", "Break"], trip: ["var(--violet)", "出國", "Travel"],
      crunch: ["var(--navy2)", "衝刺期", "Crunch"], visit: ["var(--blue2)", "參訪", "Visit"], judging: ["var(--navy)", "評審與模擬", "Judging"] };
    const all = [];
    NODES.filter(n => n.lane === "deadline").forEach(n => all.push({ k: "deadline", s: n.date, e: n.date, t: L(n.t), w: when(n) }));
    BANDS.filter(b => ["exam", "break", "trip", "crunch"].includes(b.kind)).forEach(b => all.push({ k: b.kind, s: b.s, e: b.e, t: L(b.kind === "crunch" ? b.n : b.now || b.n), w: span(b.s, b.e) }));
    events().filter(e => e.kind === "visit" || e.kind === "judging").forEach(e => all.push({ k: e.kind, s: e.d, e: e.e || e.d, t: L(e.t), w: span(e.d, e.e || e.d) }));
    const up = all.filter(x => x.e >= NOW).sort((a, b) => a.s.localeCompare(b.s) || a.e.localeCompare(b.e));
    if (!up.length) return "";
    // the next six, and the trip abroad whenever it is still ahead: it is the date a school and a family plan around first
    const show = up.slice(0, 6), trip = up.filter(x => x.k === "trip" && !show.includes(x)).slice(0, 1);
    return `<section class="tile rp-t rp-o4"><div class="th"><h2>${tx("需要學校與家長配合的日期", "Dates to plan around")}</h2><a class="more" href="calendar.html">${tx("行事曆", "Calendar")}</a></div>
      <ul class="list rp-up">${show.concat(trip).map(x => `<li><i class="rp-up__d" style="background:${K[x.k][0]}"></i><time class="tn">${esc(x.w)}</time><div><h3>${esc(x.t)}</h3><small>${esc(tx(K[x.k][1], K[x.k][2]))}${x.s <= NOW ? tx(" · 進行中", " · now") : ""}</small></div></li>`).join("")}</ul></section>`;
  }

  // ---------- the page ----------
  const part = f => safe(f) || "";   // one broken block never blanks the page
  function render() {
    const eyebrow = [longDate(NOW), !HAS ? "" : NOW > LAST ? tx("賽季結束", "Season over") : NOW < W1 ? tx("開季前", "Pre-season") : tx(`第 ${weekNo()} 週`, `Week ${weekNo()}`), IN && phaseNow() ? L(phaseNow().n) : ""].filter(Boolean);
    // two columns that each keep their own height: milestones over the dates, the weeks over safety. On a phone they are one list in reading order.
    const col = (x, y) => (x || y ? `<div class="rp-col">${x}${y}</div>` : ""), cols = col(part(milestones), part(support)) + col(part(recent), part(safety));
    el.innerHTML = `<div class="wrap rp">
      <header class="rp-head"><div><p class="eyebrow">${eyebrow.map(esc).join("\u00A0· ")}</p><h1 class="h1">${tx("賽季報告", "Season report")}</h1>
        <p class="lede">${tx("給學校和家長。資料和這個網站其他頁面是同一份。", "For the school and parents. Built from the same data as the rest of the hub.")}</p></div>${printBtn()}</header>
      ${part(statusLine) ? `<p class="rp-status">${esc(part(statusLine))}</p>` : ""}
      ${part(strip)}
      ${part(numbers)}
      <div class="rp-grid">${cols}</div>
      <footer class="rp-foot"><p>${tx(`${longDate(NOW)}由這個網站的資料產生。`, `Generated from the hub’s data on ${longDate(NOW)}.`)}</p>${printBtn()}</footer>
    </div>`;
    document.documentElement.lang = lang === "zh" ? "zh-Hant" : "en";
  }

  el.addEventListener("click", e => { if (e.target.closest("[data-print]")) window.print(); });
  // hub.js saves the language on the same click, before this runs.
  document.addEventListener("click", e => {
    const b = e.target.closest && e.target.closest("[data-lang]");
    if (!b || (b.dataset.lang !== "zh" && b.dataset.lang !== "en") || b.dataset.lang === lang) return;
    lang = b.dataset.lang; render();
  });
  render();
})();
