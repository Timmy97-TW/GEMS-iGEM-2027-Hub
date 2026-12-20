// Start here (start.html): the first-day checklist, the year in one strip, the weekly rhythm, where to find
// things and who to ask. Renders into <section id="page">, outside hub.js's #main.
// Data: data/start.js (START). Also read when present: SEASON (phases), LINKS (link ids). No requests.
// The first half is DOM-free and ends in window.HubStart, so other pages can load this file for the data alone.
(() => {
  "use strict";
  const get = f => { try { return f(); } catch (e) { return null; } };
  const DAY = 864e5, utc = d => new Date(d + "T00:00:00Z"), iso = x => x.toISOString().slice(0, 10);
  const isDay = v => typeof v === "string" && /^\d{4}-\d\d-\d\d$/.test(v) && !isNaN(utc(v)) && iso(utc(v)) === v;
  const diff = (a, b) => Math.round((utc(b) - utc(a)) / DAY);
  const todayISO = () => new Date(Date.now() + 8 * 36e5).toISOString().slice(0, 10);   // Taipei

  // ---------- validation: anything malformed is dropped, never thrown ----------
  const PRIVATE = /meet\.google\.|zoom\.us|zoom\.com|teams\.microsoft\.|teams\.live\.|webex\.|whereby\.com|discord\.gg|discord\.com\/invite|line\.me/i;
  const str = v => (typeof v === "string" ? v.trim() : "");
  const arr = v => (Array.isArray(v) ? v : []);
  const txt = v => {
    if (typeof v === "string") return v.trim() ? { zh: v.trim(), en: v.trim() } : null;
    if (!v || typeof v !== "object") return null;
    const zh = str(v.zh), en = str(v.en);
    return zh || en ? { zh: zh || en, en: en || zh } : null;
  };
  const web = u => (/^https:\/\/[^\s"'<>]+$/i.test(str(u)) && !PRIVATE.test(u) ? str(u) : "");
  const page = u => (/^[\w-]+\.html([?#][\w\-=&.%@:]*)?$/.test(str(u)) ? str(u) : "");

  // A step's link is an id in data/links.js, a page in this hub or a full address.
  // kind: "page" | "web" | "closed" (a links.js entry with no url yet) | "" (no link).
  const resolve = link => {
    const s = str(link);
    if (!s) return { kind: "", href: "", label: null };
    if (page(s)) return { kind: "page", href: s, label: null };
    if (/^https?:/i.test(s)) return web(s) ? { kind: "web", href: web(s), label: null } : { kind: "", href: "", label: null };
    const l = arr(get(() => LINKS)).find(x => x && x.id === s);
    if (!l) return { kind: "", href: "", label: null };
    return web(l.url) ? { kind: "web", href: web(l.url), label: txt(l.t) } : { kind: "closed", href: "", label: txt(l.t) };
  };

  // problems: what the file holds that the page left out, and why: [ { id, field, why: { zh, en } } ]. Students never see it.
  const build = raw => {
    const o = raw && typeof raw === "object" ? raw : {}, seen = new Set(), problems = [];
    const say = (id, field, zh, en) => { problems.push({ id: String(id), field, why: { zh, en } }); return null; };
    const given = v => v != null && v !== "";
    const NOTEXT = ["沒有文字，這一列沒有顯示。", "has no text; the row is not shown."];
    const steps = arr(o.steps).map((s, i) => {
      const t = txt(s && s.t), id = str(s && s.id), at = id || `steps[${i}]`;
      if (!/^[A-Za-z0-9_-]{1,20}$/.test(id)) return say(`steps[${i}]`, "id", "編號要是 1 到 20 個英數字、- 或 _；這一步沒有顯示。", "the id must be 1 to 20 letters, digits, - or _; the step is not shown.");
      if (seen.has(id)) return say(id, "id", "編號重複，後面這一步沒有顯示。", "the id is used twice; the later step is not shown.");
      if (!t) return say(at, "t", ...NOTEXT);
      seen.add(id);
      const link = resolve(s.link);
      if (given(s.link) && !link.kind) say(id, "link", "不是 data/links.js 的編號、站內頁面或 https:// 網址（會議連結不行）；沒有顯示。", "is not an id in data/links.js, a page of this hub or an https:// address (never a meeting link); it is not shown.");
      return { id, t, d: txt(s.d), link };
    }).filter(Boolean);
    const rows = (key, f) => arr(o[key]).map((x, i) => f(x && typeof x === "object" ? x : {}, `${key}[${i}]`)).filter(Boolean);
    const to = (x, at, need) => { const p = page(x.to); if (!p && (need || given(x.to))) say(at, "to", need ? "to 要是站內頁面（例如 tasks.html）；這一列沒有顯示。" : "to 要是站內頁面（例如 tasks.html）；沒有顯示。", need ? "to must be a page of this hub (tasks.html); the row is not shown." : "to must be a page of this hub (tasks.html); it is not shown."); return p; };
    const asof = isDay(o.asof) ? o.asof : "";
    if (given(o.asof) && !asof) say("asof", "", "不是 YYYY-MM-DD 的日期，沒有顯示。", "is not a YYYY-MM-DD date; it is not shown.");
    return {
      asof, problems,
      steps,
      plan: rows("plan", (x, at) => { const t = txt(x.t); if (!t) return say(at, "t", ...NOTEXT); if (given(x.d) && !isDay(x.d)) say(at, "d", "不是 YYYY-MM-DD 的日期，沒有顯示。", "is not a YYYY-MM-DD date; it is not shown."); return { t, d: isDay(x.d) ? x.d : "", when: txt(x.when) }; }),
      rhythm: rows("rhythm", (x, at) => { const t = txt(x.t); return t ? { t, d: txt(x.d), to: to(x, at, false) } : say(at, "t", ...NOTEXT); }),
      where: rows("where", (x, at) => { const q = txt(x.q); if (!q) return say(at, "q", ...NOTEXT); const p = to(x, at, true); return p ? { q, to: p } : null; }),
      ask: rows("ask", (x, at) => { const q = txt(x.q), a = txt(x.a); return q && a ? { q, a } : say(at, q ? "a" : "q", ...NOTEXT); })
    };
  };

  // Ticks live on this device only.
  const KEY = "gems27.start";
  const readTicks = () => { try { const v = JSON.parse(localStorage.getItem(KEY)); return Array.isArray(v) ? v.filter(x => typeof x === "string") : []; } catch (e) { return []; } };
  const writeTicks = ids => { try { if (ids.length) localStorage.setItem(KEY, JSON.stringify(ids)); else localStorage.removeItem(KEY); } catch (e) {} };

  const D = build(get(() => START));
  const progress = () => {
    const have = new Set(readTicks()), ids = D.steps.filter(s => have.has(s.id)).map(s => s.id);
    return { done: ids.length, total: D.steps.length, ids, next: D.steps.find(s => !have.has(s.id)) || null };
  };
  window.HubStart = { steps: () => D.steps, progress, plan: () => D.plan, rhythm: () => D.rhythm, where: () => D.where, ask: () => D.ask, asof: () => D.asof, problems: () => D.problems.slice() };

  // ================= the page =================
  if (typeof document === "undefined") return;
  const root = document.getElementById("page");
  if (!root || document.body.dataset.page !== "start") return;
  const QS = new URLSearchParams(location.search);
  const now = (QS.get("now") || "").slice(0, 10), TODAY = isDay(now) ? now : todayISO();

  const readLang = () => { const q = QS.get("lang"); if (q === "en" || q === "zh") return q; try { return localStorage.getItem("lang") === "en" ? "en" : "zh"; } catch (e) { return "zh"; } };
  const S = { lang: readLang() };
  const tx = (zh, en) => (S.lang === "zh" ? zh : en);
  const L = o => (o && typeof o === "object" ? o[S.lang] || o.zh || o.en || "" : o || "");
  // keep ?lang and ?now when moving to another hub page; other addresses are left alone
  const keep = href => { if (typeof href !== "string" || !/^[\w-]+\.html([?#]|$)/.test(href)) return href; const p = new URLSearchParams(); ["lang", "now"].forEach(k => { if (QS.get(k)) p.set(k, QS.get(k)); }); const q = p.toString(); if (!q) return href; const [u, h] = href.split("#"); return `${u}${u.includes("?") ? "&" : "?"}${q}${h ? "#" + h : ""}`; };
  const esc = s => String(s == null ? "" : s).replace(/[&<>"']/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
  const MON = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
  const md = d => tx(`${+d.slice(5, 7)}/${+d.slice(8, 10)}`, `${+d.slice(8, 10)} ${MON[+d.slice(5, 7) - 1]}`);
  const EXT = ' target="_blank" rel="noopener"';
  const CHECK = on => `<svg class="s-ck${on ? " is-on" : ""}" viewBox="0 0 20 20" aria-hidden="true"><circle cx="10" cy="10" r="8.75"/>${on ? '<path d="m6.2 10.4 2.6 2.6 5-5.6"/>' : ""}</svg>`;
  const PAGES = { weekly: ["週報", "Weekly"], calendar: ["行事曆", "Calendar"], tasks: ["任務", "Tasks"], project: ["題目", "Project"], proposal: ["題目提案", "Proposal"], roadmap: ["Roadmap", "Roadmap"], research: ["Research", "Research"],
    attributions: ["貢獻與成長", "Growth"], homework: ["作業", "Homework"], links: ["連結", "Links"], team: ["團隊", "Team"], index: ["今天", "Today"], lab: ["Lab", "Lab"], training: ["訓練", "Training"] };
  const pageName = href => { const k = href.split(/[.?#]/)[0]; return PAGES[k] ? tx(...PAGES[k]) : k; };

  // ---------- the year ----------
  const phases = arr((get(() => SEASON) || {}).bands).filter(b => b && ["phase", "crunch", "trip"].includes(b.kind) && isDay(b.s) && isDay(b.e) && b.e >= b.s && b.n).sort((a, b) => a.s.localeCompare(b.s));
  const here = () => phases.find(p => TODAY >= p.s && TODAY <= p.e) || null;
  const year = () => {
    if (!phases.length && !D.plan.length) return "";
    const y0 = phases.length ? phases[0].s : "", y1 = phases.length ? phases[phases.length - 1].e : "", span = phases.length ? diff(y0, y1) + 1 : 1;
    const x = d => Math.max(0, Math.min(100, (diff(y0, d) / span) * 100)), cur = here(), inYear = phases.length && TODAY >= y0 && TODAY <= y1;
    const bar = phases.length ? `<div class="s-bar" aria-hidden="true">${phases.map(p => `<i class="${p === cur ? "is-here" : p.e < TODAY ? "is-past" : ""}" style="left:${x(p.s).toFixed(2)}%;width:${Math.max(.8, x(p.e) - x(p.s) + 100 / span).toFixed(2)}%"></i>`).join("")}${inYear ? `<b class="${x(TODAY) < 8 ? "is-l" : x(TODAY) > 92 ? "is-r" : ""}" style="left:${x(TODAY).toFixed(2)}%"><span>${tx("今天", "Today")}</span></b>` : ""}</div>` : "";
    const list = phases.length ? `<ol class="s-ph">${phases.map(p => `<li class="${p === cur ? "is-here" : p.e < TODAY ? "is-past" : ""}"><time>${esc(md(p.s))} – ${esc(md(p.e))}</time><p>${esc(L(p.n))}${p === cur ? `<b>${tx("你在這裡", "You are here")}</b>` : ""}</p></li>`).join("")}</ol>` : "";
    const plan = D.plan.length ? `<ol class="s-ph s-plan">${D.plan.map(p => `<li class="${p.d && p.d < TODAY ? "is-past" : ""}"><time${p.d ? ` datetime="${p.d}"` : ""}>${esc(p.d ? md(p.d) : L(p.when))}</time><p>${esc(L(p.t))}</p></li>`).join("")}</ol>` : "";
    return `<section class="s-sec"><h2>${tx("這一年", "The year")}</h2>${bar}
      <div class="s-two">${list ? `<div><h3>${tx("階段", "Phases")}</h3>${list}</div>` : ""}${plan ? `<div><h3>${tx("已經定下來的事", "What is already set")}</h3>${plan}</div>` : ""}</div></section>`;
  };

  // ---------- render ----------
  const stepLink = s => {
    const k = s.link;
    if (k.kind === "page") return `<a class="s-go" href="${esc(keep(k.href))}">${esc(pageName(k.href))} →</a>`;
    if (k.kind === "web") return `<a class="s-go" href="${esc(k.href)}"${EXT}>${esc(k.label ? L(k.label) : tx("打開", "Open"))} ↗</a>`;
    if (k.kind === "closed") return `<span class="s-go is-closed">${esc(k.label ? L(k.label) : "")}${tx("（尚未開放）", " (not open yet)")}</span>`;
    return "";
  };
  // Instructors only (index.html?staff stores gems27.staff on this device): what the page left out of the data file, and why.
  const staffNote = (list, demo) => { let on = false; try { on = localStorage.getItem("gems27.staff") === "1"; } catch (e) {}
    const w = root.querySelector(".wrap"); if (!on || demo || !w || !list.length) return;
    w.insertAdjacentHTML("beforeend", `<details class="staff-note" id="problems"><summary>${tx(`${list.length} 筆資料有問題`, `${list.length} data problem${list.length === 1 ? "" : "s"}`)}</summary><ul>${list.map(p => `<li><b>${esc([p.id, p.field].filter(Boolean).join(" · "))}</b>${esc(L(p.why))}</li>`).join("")}</ul></details>`); };
  const render = () => { draw(); staffNote(D.problems, false); };
  const draw = () => {
    const P = progress(), have = new Set(P.ids), cur = here(), nextP = phases.find(p => p.s > TODAY), nextPlan = D.plan.find(p => p.d && p.d >= TODAY);
    const lede = [cur ? tx(`現在是 ${L(cur.n)}，到 ${md(cur.e)}。`, `Now: ${L(cur.n)}, until ${md(cur.e)}.`) : nextP ? tx(`下一個階段是 ${L(nextP.n)}，${md(nextP.s)} 開始。`, `Next phase: ${L(nextP.n)}, from ${md(nextP.s)}.`) : "",
      nextPlan ? tx(`接下來：${md(nextPlan.d)} ${L(nextPlan.t)}。`, `Coming up: ${md(nextPlan.d)}, ${L(nextPlan.t).replace(/^./, c => c.toLowerCase())}.`) : ""].filter(Boolean).join(tx("", " "));
    const empty = !D.steps.length && !D.rhythm.length && !D.where.length && !D.ask.length && !phases.length && !D.plan.length;
    if (empty) { root.innerHTML = `<div class="wrap"><header class="s-hero"><h1 class="h1">${tx("從這裡開始", "Start here")}</h1><p class="lede">${tx("還沒有內容。", "No content yet.")}</p></header></div>`; return; }

    const steps = D.steps.length ? `<section class="s-first tile"><header><h2>${tx("第一天", "Day one")}</h2><span><b>${P.done}</b> / ${P.total}${P.done ? `<button class="s-reset" data-reset>${tx("重設", "Reset")}</button>` : ""}</span></header>
      <ol class="s-steps">${D.steps.map(s => { const on = have.has(s.id);
        return `<li class="${on ? "is-done" : ""}"><button role="checkbox" aria-checked="${on}" data-step="${esc(s.id)}">${CHECK(on)}<span><b>${esc(L(s.t))}</b>${s.d ? `<small>${esc(L(s.d))}</small>` : ""}</span></button>${stepLink(s)}</li>`; }).join("")}</ol>
      <p class="s-fine">${tx("勾選只存在這台裝置。", "Ticks are saved on this device only.")}</p></section>` : "";
    const rhythm = D.rhythm.length ? `<section class="s-sec"><h2>${tx("每一週", "Every week")}</h2><div class="s-rhy">${D.rhythm.map((r, i) => { const body = `<i>${i + 1}</i><h3>${esc(L(r.t))}</h3>${r.d ? `<p>${esc(L(r.d))}</p>` : ""}${r.to ? `<span>${esc(pageName(r.to))} →</span>` : ""}`;
      return r.to ? `<a class="tile" href="${esc(keep(r.to))}">${body}</a>` : `<div class="tile">${body}</div>`; }).join("")}</div></section>` : "";
    const where = D.where.length ? `<section class="s-sec"><h2>${tx("要找的東西在哪", "Where to find it")}</h2><ul class="s-map">${D.where.map(w => `<li><a href="${esc(keep(w.to))}"><span>${esc(L(w.q))}</span><b>${esc(pageName(w.to))} →</b></a></li>`).join("")}</ul></section>` : "";
    const ask = D.ask.length ? `<section class="s-sec"><h2>${tx("該問誰", "Who to ask")}</h2><dl class="s-ask">${D.ask.map(a => `<div><dt>${esc(L(a.q))}</dt><dd>${esc(L(a.a))}</dd></div>`).join("")}</dl></section>` : "";

    root.innerHTML = `<div class="wrap">
      <header class="s-hero">${D.asof ? `<p class="eyebrow">${tx(`資料截至 ${md(D.asof)}`, `Data as of ${md(D.asof)}`)}</p>` : ""}
        <h1 class="h1">${tx("從這裡開始", "Start here")}</h1>${lede ? `<p class="lede">${esc(lede)}</p>` : ""}</header>
      ${steps}${year()}${rhythm}${where}${ask}
    </div>`;
  };

  root.addEventListener("click", e => {
    const b = e.target.closest("[data-step],[data-reset]"); if (!b) return;
    if ("reset" in b.dataset) { writeTicks([]); render(); const f = root.querySelector("[data-step]"); if (f) f.focus(); return; }
    const id = b.dataset.step, ids = readTicks().filter(x => D.steps.some(s => s.id === x));
    writeTicks(ids.includes(id) ? ids.filter(x => x !== id) : [...ids, id]);
    render();
    const again = [...root.querySelectorAll("[data-step]")].find(x => x.dataset.step === id); if (again) again.focus();
  });
  document.addEventListener("click", e => { const b = e.target.closest && e.target.closest("[data-lang]"); if (b && (b.dataset.lang === "zh" || b.dataset.lang === "en")) { S.lang = b.dataset.lang; render(); } });
  addEventListener("storage", e => { if (e.key === KEY) render(); });
  render();
  if (location.hash) { const t = get(() => document.getElementById(decodeURIComponent(location.hash.slice(1)))); if (t) t.scrollIntoView({ block: "start" }); }
})();
