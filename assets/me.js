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

  const QS = new URLSearchParams(location.search);
  const DAY = 864e5;
  const isDate = v => typeof v === "string" && /^\d{4}-\d\d-\d\d$/.test(v) && !isNaN(Date.parse(v + "T00:00:00Z")) && new Date(v + "T00:00:00Z").toISOString().slice(0, 10) === v;
  const isText = v => isStr(v) || (!!v && typeof v === "object" && (isStr(v.zh) || isStr(v.en)));
  const utc = d => new Date(d + "T00:00:00Z");
  const addDays = (d, n) => new Date(utc(d).getTime() + n * DAY).toISOString().slice(0, 10);
  const diff = (a, b) => Math.round((utc(b) - utc(a)) / DAY);
  const qNow = (QS.get("now") || "").slice(0, 10);
  const NOW = isDate(qNow) ? qNow : new Date(Date.now() + 8 * 36e5).toISOString().slice(0, 10);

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
  const rel = d => { const n = diff(NOW, d); return n === 0 ? tx("今天", "Today") : n === 1 ? tx("明天", "Tomorrow") : n > 1 ? tx(`${n} 天後`, `in ${n} days`) : tx(`${-n} 天前`, `${-n} d ago`); };

  // A helper that another page's script exposes, or null. Every call into one goes through safe().
  const H = k => { const v = root[k]; return v && typeof v === "object" ? v : null; };
  const ST = { todo: ["未開始", "Not started", "var(--todo)"], doing: ["進行中", "In progress", "var(--doing)"], stuck: ["卡住", "Stuck", "var(--stuck)"], done: ["完成", "Done", "var(--done)"] };

  // ---------- state ----------
  const S = { who: api.who(), pick: false, q: "" };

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

  // ---------- pieces ----------
  const card = (title, more, body, id) => `<section class="me-card"${id ? ` id="${id}"` : ""}><header><h2>${title}</h2>${more ? `<a href="${more[0]}">${more[1]} →</a>` : ""}</header>${body}</section>`;
  const chip = (st, late) => { const s = ST[st] || ST.todo; return `<span class="me-st${late ? " is-late" : ""}" style="--c:${s[2]}"><i></i>${tx(s[0], s[1])}${late ? tx("・逾期", " · overdue") : ""}</span>`; };

  function tasksCard(ts) {
    if (!ts.length) return "";
    const row = t => { const late = t.st !== "done" && isDate(t.due) && t.due < NOW;
      return `<li><a href="tasks.html#${esc(t.id)}"><span class="me-t">${esc(L(t.t))}${t.lead === S.who ? `<small>${tx("負責", "lead")}</small>` : ""}</span>
        <span class="me-m">${chip(t.st, late)}${isDate(t.due) && t.st !== "done" ? `<time datetime="${t.due}">${tx(`${md(t.due)} 截止`, `Due ${md(t.due)}`)}${left(t.due)}</time>` : ""}</span></a></li>`; };
    const open = ts.filter(t => t.st !== "done"), done = ts.filter(t => t.st === "done");
    return card(tx("我的任務", "My tasks"), [`tasks.html?who=${encodeURIComponent(S.who)}`, tx("任務板", "Board")],
      `${open.length ? `<ul class="me-list">${open.map(row).join("")}</ul>` : ""}
       ${done.length ? `<details class="me-done"><summary>${tx(`完成 ${done.length} 項`, `${done.length} done`)}</summary><ul class="me-list">${done.map(row).join("")}</ul></details>` : ""}`, "tasks");
  }

  // The next six weeks. Everyone's dates, plus lab shifts that name this member and entries for a task they hold.
  // A repeating entry shows its next date only. Homework has its own card; breaks are left out.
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
  // The first of them, large: the next thing on this member's calendar.
  function nextCard(x) {
    if (!x) return "";
    const e = x.e, meta = [evTime(e), L(e.where), mineTag(x), e.tentative ? tx("暫定", "provisional") : ""].filter(Boolean).map(esc).join(" · ");
    return `<a class="me-next" href="${esc(evHref(e))}"><small>${tx("下一個", "Next")} · ${esc(rel(x.d))}</small><b>${esc(mdw(x.d))}</b><span>${esc(evTitle(e))}${meta ? ` · ${meta}` : ""}</span></a>`;
  }
  function calendarCard(rows) {
    if (!rows.length) return "";
    return card(tx("接下來", "Coming up"), ["calendar.html", tx("行事曆", "Calendar")], `<ul class="me-list me-list--date">${rows.map(x => { const e = x.e, d = x.d;
      const meta = [evTime(e), L(e.where), e.tentative ? tx("暫定", "provisional") : ""].filter(Boolean).map(esc).join(" · ");
      return `<li><a href="${esc(evHref(e))}"><time datetime="${d}"><b>${esc(md(d))}</b>${esc(wd(d))}</time>
        <span class="me-t"><i class="me-dot" style="--c:${esc(evKind(e).c || "var(--ink3)")}"></i>${esc(evTitle(e))}${x.mine ? `<small class="me-mine">${mineTag(x)}</small>` : ""}</span>
        ${meta ? `<span class="me-m">${meta}</span>` : ""}</a></li>`; }).join("")}</ul>`, "calendar");
  }

  // This week's to-dos from the weekly post: the ones for everyone, and the ones tied to a task this member holds.
  function weekCard(ts) {
    const W = H("HubWeekly"); if (!W) return "";
    if (safe(() => W.stale(NOW))) return "";
    const post = safe(() => W.current(NOW)); if (!post) return "";
    const mine = new Set(ts.map(t => t.id));
    const items = arr(post.next).filter(n => n && isText(n.t) && (n.task && mine.has(n.task) ? true : n.owner === "all" || (!n.owner && !n.task)));
    if (!items.length) return "";
    const links = arr(safe(() => LINKS));
    return card(tx("本週要做的", "To do this week"), [`weekly.html#${esc(post.week)}`, tx("週報", "Weekly")], `<ul class="me-list">${items.map(n => { const done = !!safe(() => W.isDone(n)), own = n.task && mine.has(n.task);
      const lk = !own && !done && n.link ? links.find(l => l && l.id === n.link && isText(l.t) && /^https:\/\/[^\s"'<>]+$/.test(l.url || "")) : null;
      if (lk) return `<li class="me-check"><a href="${esc(lk.url)}" target="_blank" rel="noopener"><i class="me-tick" role="img" aria-label="${tx("還沒完成", "Not done")}"></i><span class="me-t">${esc(L(n.t))}</span><span class="me-m me-open">${esc(L(lk.t))} ↗</span></a></li>`;
      const body = `<i class="me-tick${done ? " is-on" : ""}" role="img" aria-label="${done ? tx("完成", "Done") : tx("還沒完成", "Not done")}"></i><span class="me-t${done ? " is-done" : ""}">${esc(L(n.t))}${own ? `<small class="me-mine">${tx("你的任務", "your task")}</small>` : ""}</span>${isDate(n.due) && !done ? `<span class="me-m"><time datetime="${n.due}">${(d => d === 0 ? tx("今天截止", "Due today") : tx(`${md(n.due)} 截止`, `Due ${md(n.due)}`) + (d < 0 ? tx(` · 逾期 ${-d} 天`, ` · ${-d} ${d === -1 ? "day" : "days"} overdue`) : ""))(diff(NOW, n.due))}</time></span>` : ""}`;
      return `<li class="me-check">${own ? `<a href="tasks.html#${esc(n.task)}">${body}</a>` : `<div>${body}</div>`}</li>`; }).join("")}</ul>`, "week");
  }

  // Homework not past due. The tick is the one homework.html keeps: localStorage["gems27.hw"] = { HW01: true }.
  const HW_KEY = "gems27.hw";
  const hwTicks = () => readObj(HW_KEY);
  function homeworkCard() {
    const hw = arr(safe(() => HOMEWORK)).filter(h => h && isStr(h.id) && /^[A-Za-z0-9_-]+$/.test(h.id) && isDate(h.due) && h.due >= NOW && isText(h.t)).sort((a, b) => a.due.localeCompare(b.due));
    if (!hw.length) return "";
    const ticks = hwTicks();
    return card(tx("作業", "Homework"), ["homework.html", tx("全部作業", "All homework")], `<ul class="me-list">${hw.map(h => `<li class="me-hw${ticks[h.id] ? " is-ticked" : ""}">
      <label><input type="checkbox" data-me-hw="${esc(h.id)}"${ticks[h.id] ? " checked" : ""}><span>${tx("我交了", "Handed in")}</span></label>
      <a href="homework.html#${esc(h.id)}"><span class="me-t">${esc(L(h.t))}${h.optional ? `<small>${tx("選做", "optional")}</small>` : ""}</span><span class="me-m"><time datetime="${h.due}">${tx(`${md(h.due)} 截止`, `Due ${md(h.due)}`)}${left(h.due)}</time></span></a></li>`).join("")}</ul>`, "homework");
  }

  // Training. A member's own passes only when the Training page itself shows names (hasPassed is then not null).
  function trainingCard() {
    const T = H("HubTraining"); if (!T) return "";
    const ms = arr(safe(() => T.modules())).filter(m => m && isStr(m.id) && isText(m.t)); if (!ms.length) return "";
    const known = safe(() => T.hasPassed(S.who, ms[0].id)) != null;
    const when = m => (isDate(m.day) ? `${tx("上課", "Class")} ${md(m.day)}` : "") + (isDate(m.assess) ? `${isDate(m.day) ? " · " : ""}${tx("評量", "Assessed")} ${md(m.assess)}` : "");
    const row = (m, label) => `<li><a href="training.html#${esc(m.id)}"><span class="me-t"><small class="me-lab">${label}</small>${esc(L(m.t))}</span>${when(m) ? `<span class="me-m">${esc(when(m))}</span>` : ""}</a></li>`;
    if (known) {
      const got = ms.filter(m => safe(() => T.hasPassed(S.who, m.id)) === true), next = ms.find(m => !got.includes(m));
      return card(tx("訓練", "Training"), ["training.html", tx("訓練", "Training")], `<div class="me-prog"><span class="me-pips" role="img" aria-label="${esc(tx(`${ms.length} 個模組，通過 ${got.length} 個`, `${got.length} of ${ms.length} modules passed`))}">${ms.map(m => `<i${got.includes(m) ? ' class="on"' : ""}></i>`).join("")}</span><b>${got.length} / ${ms.length}</b><span>${tx("通過", "passed")}</span></div>
        ${next ? `<ul class="me-list">${row(next, tx("下一個", "Next"))}</ul>` : ""}`, "training");
    }
    const next = ms.filter(m => (isDate(m.assess) ? m.assess : m.day) >= NOW && (isDate(m.day) || isDate(m.assess))).sort((a, b) => (a.day || a.assess).localeCompare(b.day || b.assess))[0];
    return next ? card(tx("訓練", "Training"), ["training.html", tx("訓練", "Training")], `<ul class="me-list">${row(next, tx("下一個", "Next"))}</ul>`, "training") : "";
  }

  // The first-day checklist, until it is finished. Its ticks are on this device (HubStart reads them).
  function startCard() {
    const P = H("HubStart"), p = P && safe(() => P.progress());
    if (!p || !(p.total > 0) || p.done >= p.total) return "";
    return `<a class="me-start" href="start.html"><span><small>${tx("第一天清單", "First-day checklist")}</small><b>${p.done} / ${p.total}</b></span>
      <i class="me-bar" aria-hidden="true"><i style="width:${(p.done / p.total) * 100}%"></i></i>
      ${p.next && isText(p.next.t) ? `<span class="me-m">${tx("下一步：", "Next: ")}${esc(L(p.next.t))}</span>` : ""}</a>`;
  }

  // ---------- name picker ----------
  function picker() {
    const all = names(), cur = S.who;
    if (!all.length) return `<div class="wrap"><div class="me-hero"><h1 class="h1">${tx("我的", "Mine")}</h1><p class="me-quiet">${tx("名單讀不到。", "The roster could not be read.")}</p></div></div>`;
    return `<div class="wrap"><div class="me-hero"><h1 class="h1">${tx("你是誰？", "Who are you?")}</h1><p class="me-quiet">${tx("只記在這台裝置上。", "Kept on this device only.")}</p></div>
      <input class="me-find" type="search" data-q value="${esc(S.q)}" placeholder="${tx("找名字", "Find a name")}" aria-label="${tx("找名字", "Find a name")}" autocomplete="off" autocapitalize="off" spellcheck="false">
      <ul class="me-names">${all.map(n => `<li><button data-pick="${esc(n)}" aria-pressed="${n === cur}">${esc(n)}</button></li>`).join("")}</ul>
      <p class="me-none" hidden>${tx("沒有這個名字。", "No such name.")}</p>
      ${cur ? `<p class="me-acts"><button data-cancel>${tx("取消", "Cancel")}</button><button data-clear>${tx("清除這台裝置上的名字", "Clear the name on this device")}</button></p>` : ""}</div>`;
  }
  function filterNames() {
    const k = S.q.trim().toLowerCase(); let n = 0;
    el.querySelectorAll("[data-pick]").forEach(b => { const on = !k || b.dataset.pick.toLowerCase().includes(k); b.parentNode.hidden = !on; if (on) n++; });
    const none = el.querySelector(".me-none"); if (none) none.hidden = n > 0;
  }

  // ---------- page ----------
  // Same words as the Tasks board: "還有 11 天", "今天截止", "逾期 1 天"; nothing past two weeks out.
  const left = due => { const n = diff(NOW, due); return n < 0 ? tx(` · 逾期 ${-n} 天`, ` · ${-n} ${n === -1 ? "day" : "days"} overdue`) : n === 0 ? tx(" · 今天截止", " · due today") : n <= 14 ? tx(` · 還有 ${n} 天`, ` · ${n} ${n === 1 ? "day" : "days"} left`) : ""; };
  // Links keep ?lang and ?now, as on the Project, Lab and Deliverables pages.
  const keep = href => { const p = new URLSearchParams(); ["lang", "now"].forEach(k => { if (QS.get(k)) p.set(k, QS.get(k)); }); const q = p.toString(); if (!q) return href; const [u, h] = href.split("#"); return `${u}${u.includes("?") ? "&" : "?"}${q}${h ? "#" + h : ""}`; };
  const carry = () => el.querySelectorAll("a[href]").forEach(a => { const h = a.getAttribute("href"); if (/^[\w-]+\.html/.test(h)) a.setAttribute("href", keep(h)); });
  const part = f => safe(f) || "";   // one broken helper never blanks the page
  function render() {
    if (!S.who || S.pick) { el.innerHTML = picker(); filterNames(); return; }
    const ts = part(myTasks) || [], up = part(() => upcoming(part(events) || [], ts)) || [];
    // What the member can act on comes first: to-dos, tasks, homework, the checklist. Dates and training follow.
    const body = [part(() => nextCard(up[0])), part(() => weekCard(ts)), part(() => tasksCard(ts)), part(homeworkCard), part(startCard), part(() => calendarCard(up.slice(1))), part(trainingCard)].join("");
    el.innerHTML = `<div class="wrap"><div class="me-hero"><p class="eyebrow">${esc(mdw(NOW))}</p>
        <div class="me-id"><h1 class="h1">${esc(S.who)}</h1><button class="me-swap" data-swap>${tx("換人", "Change")}</button></div></div>
      <div class="me-grid">${body}</div></div>`;
    carry();
  }

  el.addEventListener("click", e => {
    const b = e.target.closest("[data-pick],[data-swap],[data-cancel],[data-clear]"); if (!b) return;
    const d = b.dataset;
    if (d.pick) { const n = api.set(d.pick); if (!n) return; S.who = n; S.pick = false; S.q = "";
      if (QS.has("who")) { QS.delete("who"); const q = QS.toString(); safe(() => history.replaceState(null, "", location.pathname + (q ? "?" + q : "") + location.hash)); } }   // a saved choice replaces ?who=
    else if ("swap" in d) S.pick = true;
    else if ("cancel" in d) { S.pick = false; S.q = ""; }
    else if ("clear" in d) { api.clear(); S.who = ""; S.pick = false; S.q = ""; }
    render(); scrollTo(0, 0);
    const f = el.querySelector(S.who && !S.pick ? "[data-swap]" : "[data-q]"); if (f && (S.pick || !S.who) && matchMedia("(pointer: fine)").matches) f.focus();
  });
  el.addEventListener("input", e => { if ("q" in e.target.dataset) { S.q = e.target.value; filterNames(); } });
  el.addEventListener("change", e => {
    const id = e.target.dataset && e.target.dataset.meHw; if (!id) return;
    safe(() => { const o = hwTicks(); o[id] = e.target.checked; localStorage.setItem(HW_KEY, JSON.stringify(o)); });
    const li = e.target.closest(".me-hw"); if (li) li.classList.toggle("is-ticked", e.target.checked);
  });
  // Another tab changed the name, a tick or the checklist: show it here too.
  addEventListener("storage", e => { if (![KEY, HW_KEY, "gems27.start"].includes(e.key)) return; if (e.key === KEY && !asked()) S.who = saved(); if (!S.pick) render(); });
  // hub.js saves the language on the same click, before this runs.
  document.addEventListener("click", e => {
    const b = e.target.closest("[data-lang]");
    if (!b || (b.dataset.lang !== "zh" && b.dataset.lang !== "en") || b.dataset.lang === lang) return;
    lang = b.dataset.lang; render();
  });

  render();
})(typeof globalThis !== "undefined" ? globalThis : this);
