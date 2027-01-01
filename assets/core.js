// Roadmap (roadmap.html) and Research (research.html). Renders into <section id="core">, outside hub.js's #main.
// Data: data/roadmap.js (ROADMAP), data/research.js (RESEARCH), data/season.js (SEASON milestones). No requests.
// Both data files are rebuilt each week from the Core Sheet by attribution-tools/core/build-core.js.
// Roadmap: every task row has its ID as an anchor (roadmap.html#T0003). When data/tasks.js is on the page (with or
// without assets/tasks.js, loaded before or after this file), a row also links to its sub-tasks on the Tasks board.
// Optional, each read only if the page has it: HubDeliverables (a milestone shows how many deliverables are due at it)
// and PROJECT (a research question links to the project claims that cite it). Anchors: #T0003, #N04, research.html#RQ01.
// Nothing is hover-only: a bar or a diamond is a button that opens its detail in the chart, a week's bar filters the list.
(() => {
  "use strict";
  const root = document.getElementById("core");
  if (!root) return;
  const PAGE = document.body.dataset.page;
  const QS = new URLSearchParams(location.search);
  const get = f => { try { return f(); } catch (e) { return null; } };
  const RM = get(() => ROADMAP), RS = get(() => RESEARCH), SEA = get(() => SEASON) || {};

  // ---------- language: the hub's saved choice ----------
  const readLang = () => { const q = QS.get("lang"); if (q === "en" || q === "zh") return q; try { return localStorage.getItem("lang") === "zh" ? "zh" : "en"; } catch (e) { return "en"; } };
  const S = { lang: readLang(), pl: "*", hot: false, hit: "", open: "", gx: null, rq: QS.get("rq") || "", who: QS.get("who") || "", wk: "", q: "", n: 40, mo: {} };
  const tx = (zh, en) => (S.lang === "zh" ? zh : en);
  const L = o => (o && typeof o === "object" ? o[S.lang] || o.zh || o.en || "" : o || "");
  const esc = s => String(s == null ? "" : s).replace(/[&<>"']/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
  const DAY = 864e5, utc = d => new Date(d + "T00:00:00Z"), iso = x => x.toISOString().slice(0, 10);
  const add = (d, n) => iso(new Date(utc(d).getTime() + n * DAY)), diff = (a, b) => Math.round((utc(b) - utc(a)) / DAY);
  const isDay = v => typeof v === "string" && /^\d{4}-\d\d-\d\d$/.test(v) && !isNaN(Date.parse(v + "T00:00:00Z")) && new Date(v + "T00:00:00Z").toISOString().slice(0, 10) === v;   // 2027-02-30 is not a day
  const md = d => (isDay(d) ? tx(`${+d.slice(5, 7)}/${+d.slice(8, 10)}`, `${+d.slice(8, 10)} ${MON[+d.slice(5, 7) - 1]}`) : "");
  // a link to another hub page keeps ?lang and ?now when this page was opened with them
  const keep = href => { const p = new URLSearchParams(); ["lang", "now"].forEach(k => { if (QS.get(k)) p.set(k, QS.get(k)); }); const q = p.toString(); if (!q) return href; const [u, h] = href.split("#"); return `${u}${u.includes("?") ? "&" : "?"}${q}${h ? "#" + h : ""}`; };
  const MON = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
  const monL = d => tx(`${+d.slice(5, 7)} 月`, MON[+d.slice(5, 7) - 1]);
  const REAL_TODAY = isDay((QS.get("now") || "").slice(0, 10)) ? QS.get("now").slice(0, 10) : new Date(Date.now() + 8 * 36e5).toISOString().slice(0, 10);

  const PIPES = [["all", "全隊", "Team"], ["wet", "Wet", "Wet"], ["dry", "Dry", "Dry"], ["hp", "HP", "HP"], ["wiki", "Wiki", "Wiki"]]
    .map(([k, zh, en]) => ({ k, zh, en }));
  const pipeName = k => L(PIPES.find(p => p.k === k) || { zh: k, en: k });
  const ST = { done: ["完成", "Done", "var(--done)"], doing: ["進行中", "In progress", "var(--doing)"], stuck: ["卡住", "Stuck", "var(--stuck)"], todo: ["未開始", "Not started", "var(--todo)"] };
  const stName = k => tx(...(ST[k] || ST.todo).slice(0, 2));
  const chip = (k, late) => `<span class="st${late ? " st--late" : ""}" style="--c:${(ST[k] || ST.todo)[2]}"><i></i>${esc(stName(k))}${late ? tx(" · 逾期", " · overdue") : ""}</span>`;

  const asof = d => (d && isDay(d.asof) ? tx(`資料截至 ${md(d.asof)}`, `Data as of ${md(d.asof)}`) : "");
  const hero = (d, h1) => `<div class="c-hero">${asof(d) ? `<p class="eyebrow">${esc(asof(d))}</p>` : ""}<h1 class="h1">${h1}</h1>${d && d.mock ? `<p class="c-mock">${tx("示範資料，人名和進度都是虛構的。", "Sample data. Every name and status is invented.")}</p>` : ""}</div>`;
  const off = what => `<div class="wrap">${hero(null, what)}<p class="c-none">${tx("資料讀不到。", "The data could not be read.")}</p></div>`;
  const plural = (n, a, b) => (n === 1 ? a : b);

  // ---------- tooltip ----------
  let tip = null;
  const showTip = (el, html) => {
    if (!tip) { tip = document.createElement("div"); tip.className = "tip"; tip.setAttribute("role", "tooltip"); root.appendChild(tip); }
    tip.innerHTML = html; tip.classList.add("is-on");
    const r = el.getBoundingClientRect(), w = tip.offsetWidth, h = tip.offsetHeight;
    let x = Math.min(innerWidth - w - 10, Math.max(10, r.left + r.width / 2 - w / 2)), y = r.top - h - 10;
    if (y < 60) y = r.bottom + 10;
    tip.style.left = x + "px"; tip.style.top = y + "px";
  };
  const hideTip = () => tip && tip.classList.remove("is-on");

  // ---------- sub-tasks (data/tasks.js), when the page has them ----------
  // null: not on the page. Otherwise { T0003: { n, open } }. Read on every render, so the load order does not matter.
  const subCounts = () => {
    const hub = get(() => HubTasks), raw = get(() => TASKS);
    let list = hub && typeof hub.list === "function" ? get(() => hub.list()) : null;
    if (!Array.isArray(list)) {
      if (!raw || !Array.isArray(raw.tasks)) return null;
      list = raw.tasks.filter(k => k && typeof k.id === "string" && typeof k.parent === "string").map(k => {
        const who = Array.isArray(k.who) ? k.who.length : 0, seats = Number.isInteger(k.seats) && k.seats > 0 ? k.seats : Math.max(1, who);
        return { parent: k.parent, open: k.st === "done" ? 0 : Math.max(0, seats - who) }; });
    }
    const out = {};
    list.forEach(k => { if (!k || !k.parent) return; const o = out[k.parent] || (out[k.parent] = { n: 0, open: 0 }); o.n++; o.open += k.open > 0 ? k.open : 0; });
    return out;
  };

  // ================= Roadmap =================
  function roadmap() {
    if (!RM || !Array.isArray(RM.tasks)) { root.innerHTML = off("Roadmap"); return; }
    const NOW = RM.mock && isDay(RM.asof) ? RM.asof : REAL_TODAY;
    const tasks = RM.tasks.filter(t => t && t.id && isDay(t.s) && isDay(t.e) && t.s <= t.e);
    const late = t => t.st !== "done" && t.e < NOW;
    const live = t => t.st !== "done" && t.s <= NOW && NOW <= t.e;
    const allNodes = (Array.isArray(SEA.nodes) ? SEA.nodes : []).filter(n => n && n.n && isDay(n.date)).sort((a, b) => a.date.localeCompare(b.date));
    const nodes = allNodes.filter(n => ["gate", "deadline"].includes(n.lane));
    const NODE = Object.fromEntries(allNodes.map(n => [n.n, n]));
    const SUB = subCounts();
    const subLink = t => { const c = SUB && SUB[t.id]; if (!c || !c.n) return "";
      return `<a class="g-sub" href="${esc(keep(`tasks.html?parent=${encodeURIComponent(t.id)}`))}">${tx(`${c.n} 項任務`, `${c.n} ${plural(c.n, "task", "tasks")}`)}${c.open ? tx(` · ${c.open} 個空位`, ` · ${c.open} open ${plural(c.open, "seat", "seats")}`) : ""}</a>`; };
    // deliverables due at a milestone, when assets/deliverables.js is on the page
    const DV = {}; (get(() => window.HubDeliverables.items()) || []).forEach(x => { if (!x || !x.node) return; const o = DV[x.node] || (DV[x.node] = { n: 0, done: 0 }); o.n++; if (x.st === "done") o.done++; });
    const dvLink = n => { const c = DV[n.n]; if (!c) return "";
      return `<a class="g-sub" href="${esc(keep("deliverables.html"))}">${tx(`${c.n} 項交付物`, `${c.n} ${plural(c.n, "deliverable", "deliverables")}`)}${c.done ? tx(` · 完成 ${c.done}`, ` · ${c.done} done`) : ""}</a>`; };
    const calLink = (n, label) => `<a class="g-sub" href="${esc(keep("calendar.html#" + encodeURIComponent(n.n)))}">${label}</a>`;

    // what a bar or a diamond says: the hover card, and with links the row that opens under it
    const taskInfo = (t, links) => { const n = t.n && NODE[t.n];
      return `<b>${esc(L(t.t))}</b>${chip(t.st, late(t))}<span>${md(t.s)} – ${md(t.e)} · ${esc(pipeName(t.pl))} · ${esc(t.id)}</span>${n ? `<span>${links ? `<a class="g-sub" href="#${esc(n.n)}">${esc(L(n.t))}</a>` : esc(L(n.t))} · ${md(n.date)}</span>` : ""}<span>${t.nE ? tx(`${t.nP} 人回報 ${t.nE} 筆${isDay(t.last) ? `，最近 ${md(t.last)}` : ""}`, `${t.nE} ${plural(t.nE, "entry", "entries")} by ${t.nP}${isDay(t.last) ? `, last ${md(t.last)}` : ""}`) : tx("還沒有人回報", "No entries yet")}${t.set ? tx(" · 狀態手動設定", " · status set by hand") : ""}</span>${links ? subLink(t) : ""}`; };
    const nodeInfo = (n, links) => { const ts = tasks.filter(t => t.n === n.n);
      return `<b>${esc(L(n.t))}</b><span>${md(n.date)} · ${esc(n.n)}${n.lane === "deadline" ? tx(" · iGEM 截止", " · iGEM deadline") : ""}</span>${L(n.pass) ? `<span>${esc(L(n.pass))}</span>` : ""}${links ? `<span class="g-links">${calLink(n, tx("行事曆", "Calendar"))}<a class="g-sub" href="#${esc(n.n)}">${tx("里程碑", "Milestone")}</a>${dvLink(n)}${ts.map(t => `<a class="g-sub" href="#${esc(t.id)}">${esc(t.id)}</a>`).join("")}</span>` : ""}`; };
    const det = html => `<div class="g-det"><div>${html}</div></div>`;

    // pipeline health
    const health = PIPES.map(p => {
      const ts = tasks.filter(t => t.pl === p.k).sort((a, b) => a.s.localeCompare(b.s)), c = k => ts.filter(t => (ST[t.st] ? t.st : "todo") === k).length;
      return { p, ts, n: ts.length, done: c("done"), doing: c("doing"), stuck: c("stuck"), todo: c("todo"), late: ts.filter(late).length, now: ts.filter(live), next: ts.find(t => t.st !== "done" && t.s > NOW) };
    }).filter(h => h.n);
    const pipeLine = h => {
      const bad = [h.stuck ? tx(`卡住 ${h.stuck}`, `${h.stuck} stuck`) : "", h.late ? tx(`逾期 ${h.late}`, `${h.late} overdue`) : ""].filter(Boolean).join(" · ");
      const what = h.done === h.n ? tx("都完成了", "All done")
        : h.now.length ? `${tx("現在", "Now")}<b>${esc(L(h.now[0].t))}</b>${h.now.length > 1 ? ` +${h.now.length - 1}` : ""}`
        : h.next ? `${tx(`${md(h.next.s)} 開始`, `From ${md(h.next.s)}`)}<b>${esc(L(h.next.t))}</b>` : "";
      return `${bad ? `<span class="c-bad">${bad}</span>` : ""}${what ? `<span>${what}</span>` : ""}`; };
    const tiles = health.map(h => `<button class="c-pipe" data-pl="${h.p.k}"><h3>${esc(L(h.p))}<span>${h.todo === h.n ? tx(`${h.n} 項`, `${h.n} ${plural(h.n, "task", "tasks")}`) : `${h.done} / ${h.n}`}</span></h3>
      ${h.todo === h.n ? "" : `<div class="c-prog" aria-hidden="true">${["done", "doing", "stuck", "todo"].map(k => { const n = h[k]; return n ? `<i style="flex:${n};--c:${ST[k][2]}"></i>` : ""; }).join("")}</div>`}
      <p>${pipeLine(h)}</p></button>`).join("");

    // gantt geometry
    const all = [...tasks.flatMap(t => [t.s, t.e]), ...nodes.map(n => n.date), NOW].sort();
    const g0 = all[0].slice(0, 8) + "01", gEnd = all[all.length - 1];
    const e0 = new Date(utc(gEnd.slice(0, 8) + "01")); e0.setUTCMonth(e0.getUTCMonth() + 1);
    const g1 = iso(e0), span = diff(g0, g1);
    const x = d => (diff(g0, d) / span) * 100;
    const months = []; for (let m = new Date(utc(g0)); iso(m) < g1; m.setUTCMonth(m.getUTCMonth() + 1)) months.push(iso(m));
    const grid = months.map(m => `<i class="g-grid" style="left:${x(m)}%"></i>`).join("");
    const nowLine = `<i class="g-now" style="left:${x(NOW)}%"></i>`;
    const openNode = S.open.startsWith("node:") ? NODE[S.open.slice(5)] : null, openTask = S.open.startsWith("task:") ? S.open.slice(5) : "";
    const head = `<div class="g-row g-head"><div class="g-lab">${tx("任務", "Task")}</div><div class="g-track">${grid}${months.map(m => `<span class="g-mon" data-m="${m.slice(5, 7)}" style="left:${x(m)}%"><small>${m.slice(0, 4)}</small>${monL(m)}</span>`).join("")}
      ${nodes.map(n => `<button class="g-dia${n.lane === "deadline" ? " is-dl" : ""}${n.date < NOW ? " is-past" : ""}" style="left:${x(n.date)}%" data-node="${esc(n.n)}" aria-expanded="${openNode === n}" aria-label="${esc(`${md(n.date)} ${L(n.t)}`)}"></button>`).join("")}
      <i class="g-now" style="left:${x(NOW)}%"><b>${RM.mock ? md(NOW) : tx("今天", "Today")}</b></i></div></div>${openNode ? det(nodeInfo(openNode, true)) : ""}`;
    const visible = t => (S.pl === "*" || t.pl === S.pl) && (!S.hot || t.st === "stuck" || late(t));
    const rows = health.filter(h => S.pl === "*" || h.p.k === S.pl).map(h => `<div class="g-sec" id="pl-${h.p.k}"><div class="g-lab">${esc(L(h.p))}</div><div></div></div>
      ${h.ts.map(t => {
        const lt = late(t), st = ST[t.st] ? t.st : "todo", tag = st === "stuck" ? `<b class="stuck">${tx("卡住", "Stuck")}</b>` : lt ? `<b class="late">${tx(`逾期 ${diff(t.e, NOW)} 天`, `${diff(t.e, NOW)} d overdue`)}</b>` : st === "done" ? tx("完成", "Done") : "";
        return `<div class="g-row${visible(t) ? "" : " is-dim"}${S.hit === t.id ? " is-hit" : ""}" id="${esc(t.id)}"><div class="g-lab">${esc(L(t.t))}<small>${esc(t.id)}${t.n ? ` · ${esc(t.n)}` : ""}</small>${subLink(t)}</div>
          <div class="g-track">${grid}${nowLine}<button class="g-bar is-${st}${lt ? " is-late" : ""}" style="left:${x(t.s)}%;width:${Math.max(.4, x(add(t.e, 1)) - x(t.s))}%;--c:${ST[st][2]}" data-task="${esc(t.id)}" aria-expanded="${openTask === t.id}" aria-label="${esc(`${L(t.t)}: ${stName(st)}${lt ? tx("，逾期", ", overdue") : ""}, ${md(t.s)} – ${md(t.e)}`)}"></button>
          ${tag ? `<span class="g-tag" style="left:${x(add(t.e, 1))}%">${tag}</span>` : ""}</div></div>${openTask === t.id ? det(taskInfo(t, true)) : ""}`; }).join("")}`).join("");

    // milestones
    const nextN = allNodes.find(n => n.date >= NOW);
    // Months fold under their heading. Open by default: from the month of the next milestone on, until five are showing.
    // S.mo keeps what the reader opened or closed ("2027-03", and "2027-03<" for the part of an open month already past).
    const byMonth = [...new Set(allNodes.map(n => n.date.slice(0, 7)))];
    const item = n => { const ts = tasks.filter(t => t.n === n.n), dv = dvLink(n);
      return `<li id="${esc(n.n)}" class="${n.date < NOW ? "is-past" : ""}${n === nextN ? " is-next" : ""}${S.hit === n.n ? " is-hit" : ""}"><a class="ms-d" href="${esc(keep("calendar.html#" + encodeURIComponent(n.n)))}"><time datetime="${n.date}">${md(n.date)}</time>${n === nextN ? `<small>${tx("下一個", "Next")}</small>` : ""}</a><div><p>${esc(L(n.t))}<code>${esc(n.n)}</code></p>${L(n.pass) ? `<small>${esc(L(n.pass))}</small>` : ""}${ts.length || dv ? `<p class="ms-t">${ts.map(t => `<a href="#${esc(t.id)}" title="${esc(L(t.t))}"><code>${esc(t.id)}</code>${chip(t.st, late(t))}</a>`).join("")}${dv}</p>` : ""}</div></li>`; };
    let shown = 0;
    const ms = byMonth.map(m => {
      const ns = allNodes.filter(n => n.date.slice(0, 7) === m), past = ns.filter(n => n.date < NOW), up = ns.filter(n => n.date >= NOW), dl = ns.filter(n => n.lane === "deadline").length;
      const auto = up.length > 0 && shown < 5; if (auto) shown += up.length;
      const open = m in S.mo ? S.mo[m] : auto, pk = m + "<";
      return `<details data-mo="${m}"${open ? " open" : ""}${up.length ? "" : ' class="is-past"'}><summary><h3>${tx(`${m.slice(0, 4)} 年 ${+m.slice(5, 7)} 月`, `${MON[+m.slice(5, 7) - 1]} ${m.slice(0, 4)}`)}</h3><span>${ns.length}</span>${dl ? `<span class="ms-dl"><i></i>${tx(`iGEM 截止 ${dl}`, `${dl} iGEM ${plural(dl, "deadline", "deadlines")}`)}</span>` : ""}</summary>
        ${past.length && up.length ? `<details data-mo="${pk}"${S.mo[pk] ? " open" : ""} class="ms-was"><summary>${tx(`已過 ${past.length} 個`, `${past.length} past`)}</summary><ol>${past.map(item).join("")}</ol></details><ol>${up.map(item).join("")}</ol>` : `<ol>${ns.map(item).join("")}</ol>`}</details>`; }).join("");

    const nStuck = tasks.filter(t => t.st === "stuck").length, nLate = tasks.filter(late).length, nDone = tasks.filter(t => t.st === "done").length, nNow = tasks.filter(live).length;
    const dNext = nextN ? diff(NOW, nextN.date) : null;
    const stats = !tasks.length ? "" : `<div class="c-stats">
        ${nDone ? `<div class="c-stat"><small>${tx("完成", "Done")}</small><b>${nDone}<span> / ${tasks.length}</span></b></div>` : ""}
        ${nNow ? `<div class="c-stat"><small>${tx("現在排到", "Scheduled now")}</small><b>${nNow}<span> / ${tasks.length}</span></b></div>` : ""}
        ${nStuck ? `<div class="c-stat"><small>${tx("卡住", "Stuck")}</small><b style="color:var(--stuck)">${nStuck}</b></div>` : ""}
        ${nLate ? `<div class="c-stat"><small>${tx("逾期", "Overdue")}</small><b>${nLate}</b></div>` : ""}
        ${nextN ? `<a class="c-stat" href="${esc(keep("calendar.html#" + encodeURIComponent(nextN.n)))}"><small>${tx("下一個里程碑", "Next milestone")}</small><b>${dNext === 0 ? tx("今天", "Today") : `${dNext}<span> ${tx("天後", plural(dNext, "day", "days"))}</span>`}</b><span>${md(nextN.date)} · ${esc(L(nextN.t))}</span></a>` : ""}
      </div>`;
    const present = ["done", "doing", "stuck", "todo"].filter(k => tasks.some(t => (ST[t.st] ? t.st : "todo") === k));
    root.innerHTML = `<div class="wrap">
      ${hero(RM, "Roadmap")}
      ${stats}
      ${tasks.length ? `<div class="c-pipes">${tiles}</div>
      <h2 class="c-h" id="timeline">${tx("時程", "Timeline")}</h2>
      <div class="c-bar"><div class="c-seg">${[["*", tx("全部", "All")], ...health.map(h => [h.p.k, L(h.p)])].map(([k, l]) => `<button data-set-pl="${k}" aria-pressed="${S.pl === k}">${esc(l)}</button>`).join("")}</div>
        ${nStuck || nLate || S.hot ? `<button class="c-tog" data-hot aria-pressed="${S.hot}">${tx("卡住和逾期", "Stuck and overdue")}</button>` : ""}</div>
      <div class="c-leg">${present.map(k => `<span><i style="--c:${ST[k][2]}"${k === "todo" ? ' class="todo"' : ""}></i>${esc(stName(k))}</span>`).join("")}${nLate ? `<span><i class="ring"></i>${tx("逾期", "Overdue")}</span>` : ""}${nodes.some(n => n.lane !== "deadline") ? `<span><i class="dia"></i>${tx("里程碑", "Milestone")}</span>` : ""}${nodes.some(n => n.lane === "deadline") ? `<span><i class="dia is-dl"></i>${tx("iGEM 截止", "iGEM deadline")}</span>` : ""}</div>
      <div class="gantt"><div class="g-in">${head}${rows}</div></div>` : ""}
      ${ms ? `<h2 class="c-h" id="milestones">${tx("里程碑", "Milestones")}<span>${allNodes.length}</span></h2>` : ""}
      <div class="ms">${ms}</div>
    </div>`;
    // keep the chart where the reader left it; the first time, bring "now" into view
    const gw = root.querySelector(".gantt"); if (gw) gw.scrollLeft = S.gx == null ? Math.max(0, (x(NOW) / 100) * gw.scrollWidth - gw.clientWidth * .45) : S.gx;
    root._tip = el => {
      if (el.dataset.task) { const t = tasks.find(z => z.id === el.dataset.task); return t && S.open !== "task:" + t.id ? taskInfo(t, false) : ""; }
      if (el.dataset.node) { const n = NODE[el.dataset.node]; return n && S.open !== "node:" + n.n ? nodeInfo(n, false) : ""; }
      return "";
    };
  }

  // The month labels thin out to what the track has room for (every month, every second, every third…), counted from
  // January so the year always has a label to sit on. The opened detail is as wide as the part of the chart on screen.
  const fit = () => {
    const gw = root.querySelector(".gantt"), tr = gw && gw.querySelector(".g-head .g-track"); if (!tr) return;
    const labs = [...tr.querySelectorAll(".g-mon")]; if (!labs.length) return;
    gw.style.setProperty("--gw", gw.clientWidth + "px");
    labs.forEach(l => { l.hidden = false; l.classList.remove("is-y"); });
    const per = tr.clientWidth / labs.length, need = Math.max(...labs.map(l => l.offsetWidth)) + 10;
    const step = Math.max(1, Math.ceil(need / Math.max(1, per))), jan = labs.findIndex(l => l.dataset.m === "01"), base = jan < 0 ? 0 : jan % step;
    let first = true;
    labs.forEach((l, i) => { l.hidden = (((i - base) % step) + step) % step !== 0; if (!l.hidden && (first || l.dataset.m === "01")) { l.classList.add("is-y"); first = false; } });
  };

  // ================= Research =================
  function research() {
    if (!RS || !Array.isArray(RS.cards) || !Array.isArray(RS.rqs)) { root.innerHTML = off("Research"); return; }
    const P = Object.fromEntries((Array.isArray(RS.people) ? RS.people : []).filter(p => p && p.id).map(p => [p.id, p]));
    // the same three rules as Today's research tile (hub.js): a question has an id and a text, a card has a reader and a week,
    // and a question is open unless it is answered or closed
    const rqs = RS.rqs.filter(q => q && q.id && L(q.q)), RQ = Object.fromEntries(rqs.map(q => [q.id, q]));
    const isOpen = q => q.st !== "answered" && q.st !== "closed";
    const cards = RS.cards.filter(c => c && c.p && isDay(c.wk)).slice().sort((a, b) => b.wk.localeCompare(a.wk) || String(b.id || "").localeCompare(String(a.id || "")));
    const weeks = [...new Set(cards.map(c => c.wk))].sort();
    const last = weeks[weeks.length - 1];
    const by = (k, v) => cards.filter(c => c[k] === v);
    const nm = id => (P[id] && P[id].n ? P[id].n : id);
    const av = id => `<span class="av" aria-hidden="true">${esc(P[id] && P[id].ini ? P[id].ini : "?")}</span>`;
    const link = u => (/^https?:\/\//i.test(u || "") ? u : "");
    const src = n => tx(`${n} 份來源`, `${n} ${plural(n, "source", "sources")}`);
    // project claims that cite a question, when data/project.js is on the page
    const claims = (get(() => PROJECT.claims) || []).filter(c => c && c.id);
    const cites = id => claims.filter(c => [].concat(c.rq || []).includes(id));
    const RQST = { open: ["進行中", "Open"], answered: ["有答案", "Answered"], closed: ["關閉", "Closed"] };

    const rqCard = q => {
      const cs = by("rq", q.id), ppl = new Set(cs.map(c => c.p)).size, latest = cs[0], st = RQST[q.st] ? q.st : "open", cl = cites(q.id);
      return `<article class="rq${S.rq === q.id ? " is-on" : ""}${S.hit === q.id ? " is-hit" : ""}" id="${esc(q.id)}">
        <header><code>${esc(q.id)}</code>${q.pl ? `<span class="chip">${esc(pipeName(q.pl))}</span>` : ""}<span class="chip chip--${st}">${tx(...RQST[st])}</span></header>
        <h3>${esc(L(q.q))}</h3>${L(q.why) ? `<p class="why"><small>${tx("會改變", "Decides")}</small>${esc(L(q.why))}</p>` : ""}
        ${L(q.ans) ? `<p class="ans">${q.ai ? `<em>${tx("AI 草稿", "AI draft")}</em>` : ""}${esc(L(q.ans))}</p>` : ""}
        ${latest && latest.take ? `<p class="why"><small>${tx("最新", "Latest")}</small>${esc(latest.take)}</p>` : ""}
        <footer>${cs.length ? `<button class="rq-n" data-rq="${esc(q.id)}" aria-pressed="${S.rq === q.id}">${src(cs.length)} · ${tx(`${ppl} 人`, `${ppl} ${plural(ppl, "person", "people")}`)}</button>` : `<span>${tx("還沒有來源", "No source yet")}</span>`}${cl.map(c => `<a href="${esc(keep("project.html#" + encodeURIComponent(c.id)))}">${tx("假設", "Assumption")} ${esc(c.id)} →</a>`).join("")}</footer></article>`;
    };
    const counts = {}; cards.forEach(c => { counts[c.p] = (counts[c.p] || 0) + 1; });
    const ranked = Object.keys(counts).sort((a, b) => counts[b] - counts[a] || nm(a).localeCompare(nm(b)));
    const maxC = Math.max(1, ...Object.values(counts));
    const wkN = weeks.map(w => [w, by("wk", w).length]), maxW = Math.max(1, ...wkN.map(x => x[1]));
    if (S.wk && !weeks.includes(S.wk)) S.wk = "";
    const match = c => (!S.rq || c.rq === S.rq) && (!S.who || c.p === S.who) && (!S.wk || c.wk === S.wk) && (!S.q || `${c.src} ${c.take} ${nm(c.p)} ${c.rq}`.toLowerCase().includes(S.q.toLowerCase()));
    const shown = cards.filter(match);
    const open = rqs.filter(isOpen).length;
    const wkText = w => `${md(w)} · ${by("wk", w).length}`;
    const form = `<a href="${esc(keep("links.html#form-reading"))}">${tx("閱讀卡表單", "Reading card form")} →</a>`;

    root.innerHTML = `<div class="wrap">
      ${hero(RS, "Research")}
      ${!cards.length && !rqs.length ? `<p class="c-none c-none--lead">${tx("還沒有研究問題，也還沒有來源。", "No research questions and no sources yet.")}${form}<a href="${esc(keep("project.html"))}">${tx("題目", "Project")} →</a></p>` : ""}
      ${cards.length ? `<div class="c-stats">
        <div class="c-stat"><small>${tx("來源", "Sources")}</small><b>${cards.length}</b></div>
        <div class="c-stat"><small>${tx("最近一週", "Latest week")}</small><b>${by("wk", last).length}</b><span>${md(last)}</span></div>
        <div class="c-stat"><small>${tx("貢獻的人", "Contributors")}</small><b>${ranked.length}</b></div>
        <div class="c-stat"><small>${tx("進行中的問題", "Open questions")}</small><b>${open}<span> / ${rqs.length}</span></b></div>
      </div>` : ""}
      ${RS.digest && L(RS.digest) ? `<div class="digest"><small>${tx("AI 每週摘要", "AI weekly digest")} · ${md(isDay(RS.digest.wk) ? RS.digest.wk : RS.asof)}</small><p>${esc(L(RS.digest))}</p></div>` : ""}
      ${rqs.length ? `<h2 class="c-h" id="questions">${tx("研究問題", "Research questions")}<span>${rqs.length}</span></h2>
      <div class="rqs">${rqs.map(rqCard).join("")}</div>` : ""}
      ${cards.length ? `<div class="c-two">
        <div class="panel"><h3>${tx("每週新增", "Added each week")}<span id="wk-read">${esc(wkText(S.wk || last))}</span></h3>
          <div class="vbars">${wkN.map(([w, n]) => `<button data-wk="${w}" aria-pressed="${S.wk === w}" aria-label="${esc(`${md(w)}: ${src(n)}`)}"><i style="height:${(n / maxW) * 100}%"></i></button>`).join("")}</div>
          <div class="vax"><span>${md(weeks[0])}</span><span>${md(last)}</span></div></div>
        <div class="panel"><h3>${tx("誰貢獻了來源", "Who contributed")}</h3>
          <div class="rank">${ranked.slice(0, 10).map((id, i) => `<a href="${esc(keep(`attributions.html?who=${encodeURIComponent(id)}`))}"><span class="n">${i + 1}</span>${av(id)}<span>${esc(nm(id))}</span><span class="bar"><i style="width:${(counts[id] / maxC) * 100}%"></i></span><span class="v">${counts[id]}</span></a>`).join("")}</div>
          ${ranked.length > 10 ? `<p class="c-note">${tx(`另外 ${ranked.length - 10} 人`, `${ranked.length - 10} more`)}</p>` : ""}</div>
      </div>` : ""}
      ${cards.length || rqs.length ? `<h2 class="c-h" id="cards">${tx("來源", "Sources")}<span>${cards.length || ""}</span></h2>` : ""}
      ${cards.length ? `<div class="c-bar">
        <input class="c-find" type="search" data-q value="${esc(S.q)}" placeholder="${tx("搜尋", "Search")}" aria-label="${tx("搜尋來源", "Search sources")}" autocomplete="off">
        ${S.rq ? `<button class="c-tog" data-rq="" aria-pressed="true">${esc(S.rq)} ✕</button>` : ""}
        ${S.who ? `<button class="c-tog" data-who aria-pressed="true">${esc(nm(S.who))} ✕</button>` : ""}
        ${S.wk ? `<button class="c-tog" data-wk="" aria-pressed="true">${md(S.wk)} ✕</button>` : ""}
        <span class="c-note" style="margin:0">${tx(`${shown.length} 筆`, `${shown.length} shown`)}</span></div>
      <ol class="feed">${shown.slice(0, S.n).map(c => { const q = RQ[c.rq], u = link(c.link);
        return `<li><time datetime="${c.wk}">${md(c.wk)}</time>${av(c.p)}<div><p>${esc(c.take || c.src || "")}</p>
          ${c.take && c.src ? `<p class="src">${u ? `<a class="c-a" href="${esc(u)}" target="_blank" rel="noopener">${esc(c.src)} ↗</a>` : esc(c.src)}</p>` : ""}
          <p class="meta"><a href="${esc(keep(`attributions.html?who=${encodeURIComponent(c.p)}`))}">${esc(nm(c.p))}</a>${q ? ` · <a href="#${esc(q.id)}">${esc(q.id)}</a> ${esc(L(q.q))}` : ""}${c.task ? ` · <a href="${esc(keep("roadmap.html#" + encodeURIComponent(c.task)))}">${esc(c.task)}</a>` : ""}</p></div></li>`; }).join("") || `<li><p class="c-none">${tx("找不到。", "Nothing found.")}</p></li>`}</ol>
      ${shown.length > S.n ? `<button class="more-btn" data-more>${tx(`再 ${Math.min(40, shown.length - S.n)} 筆`, `${Math.min(40, shown.length - S.n)} more`)}</button>` : ""}
      <p class="c-go">${form}</p>` : rqs.length ? `<p class="c-none">${tx("還沒有來源。", "No sources yet.")}${form}</p>` : ""}
    </div>`;
    root._tip = () => "";
    root._wk = w => { const r = document.getElementById("wk-read"); if (r) r.textContent = wkText(weeks.includes(w) ? w : S.wk || last); };
  }

  // ---------- events ----------
  // A redraw replaces the page's HTML, so the control that had the keyboard is found again by what it stands for.
  const KEYS = ["task", "node", "setPl", "pl", "hot", "rq", "who", "wk", "more"];
  const mark = el => { if (!el || !root.contains(el)) return ""; if ("q" in el.dataset) return "[data-q]";
    const k = KEYS.find(z => z in el.dataset); return k ? `${el.tagName.toLowerCase()}[data-${k.replace(/[A-Z]/g, c => "-" + c.toLowerCase())}="${CSS.escape(el.dataset[k])}"]` : ""; };
  const render = () => {
    hideTip();
    const sel = mark(document.activeElement), gw = root.querySelector(".gantt"); if (gw) S.gx = gw.scrollLeft;
    (PAGE === "research" ? research : roadmap)(); fit();
    const f = sel && root.querySelector(sel); if (f) f.focus({ preventScroll: true });
  };
  root.addEventListener("click", e => {
    const b = e.target.closest("[data-task],[data-node],[data-set-pl],[data-pl],[data-hot],[data-rq],[data-who],[data-wk],[data-more]"); if (!b) return;
    const d = b.dataset;
    if (d.task || d.node) { const k = d.task ? "task:" + d.task : "node:" + d.node; S.open = S.open === k ? "" : k; render(); }
    else if (d.setPl) { S.pl = d.setPl; render(); }
    else if (d.pl) { S.pl = d.pl; render(); const t = document.getElementById("pl-" + S.pl); if (t) t.scrollIntoView({ block: "center" }); }
    else if ("hot" in d) { S.hot = !S.hot; render(); }
    else if ("rq" in d) { S.rq = S.rq === d.rq ? "" : d.rq; S.n = 40; render(); const c = S.rq && document.getElementById("cards"); if (c) c.scrollIntoView({ block: "start" }); }
    else if ("who" in d) { S.who = ""; render(); }
    else if ("wk" in d) { S.wk = S.wk === d.wk ? "" : d.wk; S.n = 40; render(); }
    else if ("more" in d) { S.n += 40; render(); }
  });
  root.addEventListener("input", e => { if ("q" in e.target.dataset) { S.q = e.target.value; S.n = 40; const pos = e.target.selectionStart; render(); const i = root.querySelector("[data-q]"); if (i) { i.focus(); try { i.setSelectionRange(pos, pos); } catch (x) {} } } });
  // a month the reader opened or closed stays that way through a redraw
  root.addEventListener("toggle", e => { const d = e.target; if (d.dataset && d.dataset.mo) S.mo[d.dataset.mo] = d.open; }, true);
  const HOV = "[data-task],[data-node],.vbars [data-wk]";
  const tipOn = e => { const el = e.target.closest && e.target.closest(HOV); if (!el) return;
    if (el.dataset.wk) { if (root._wk) root._wk(el.dataset.wk); return; }
    const h = root._tip ? root._tip(el) : ""; if (h) showTip(el, h); else hideTip(); };
  const tipOff = e => { const el = e.target.closest && e.target.closest(HOV); if (!el) return; if (el.dataset.wk) { if (root._wk) root._wk(""); } else hideTip(); };
  root.addEventListener("mouseover", tipOn); root.addEventListener("focusin", tipOn);
  root.addEventListener("mouseout", tipOff); root.addEventListener("focusout", tipOff);
  addEventListener("scroll", hideTip, { passive: true });
  addEventListener("keydown", e => { if (e.key === "Escape" && S.open && root.contains(document.activeElement)) { S.open = ""; render(); } });
  let rz = 0; addEventListener("resize", () => { clearTimeout(rz); rz = setTimeout(fit, 120); });
  document.addEventListener("click", e => { const b = e.target.closest("[data-lang]"); if (b && (b.dataset.lang === "zh" || b.dataset.lang === "en")) { S.lang = b.dataset.lang; render(); } });
  // #T0003 (a task row), #N04 (a milestone) or #RQ01 (a research question): show it, outline it, and on the Roadmap bring
  // the row's bar into the timeline's view. Scrolling follows the page's own scroll-behavior, which hub.css turns off for reduced motion.
  const jump = () => {
    let id = ""; try { id = decodeURIComponent(location.hash.slice(1)); } catch (e) {}
    let t = id && document.getElementById(id);
    if (id && !t && PAGE !== "research" && (S.pl !== "*" || S.hot)) { S.pl = "*"; S.hot = false; render(); t = document.getElementById(id); }   // a pipeline filter takes the other rows off the page
    if (!t || !root.contains(t)) return;
    const row = t.classList.contains("g-row"), hit = row || !!t.closest(".ms") || t.classList.contains("rq");
    if (hit && (S.hit !== id || (row && (S.pl !== "*" || S.hot)))) { S.hit = id; if (row) { S.pl = "*"; S.hot = false; } render(); t = document.getElementById(id); if (!t) return; }
    if (row) { const gw = root.querySelector(".gantt"), bar = t.querySelector(".g-bar"), lab = t.querySelector(".g-lab");
      if (gw && bar && lab) gw.scrollLeft = Math.max(0, bar.offsetLeft - (gw.clientWidth - lab.offsetWidth) * .2); }
    for (let d = t.closest("details"); d; d = d.parentElement.closest("details")) { d.open = true; if (d.dataset.mo) S.mo[d.dataset.mo] = true; }   // a folded month opens for its milestone
    t.scrollIntoView({ block: row ? "center" : "start" });
  };
  render();
  // data files and helpers may come later in the page than this file: draw again once everything has run
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", () => { render(); jump(); });
  addEventListener("hashchange", jump);
  jump();
})();
