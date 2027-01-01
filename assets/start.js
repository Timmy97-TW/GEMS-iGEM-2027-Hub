// Start here (start.html): the first-day checklist with its ring, the year as one strip, the weekly cycle,
// where to find things (folded) and who to ask. Renders into <section id="page">, outside hub.js's #main.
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

  const readLang = () => { const q = QS.get("lang"); if (q === "en" || q === "zh") return q; try { return localStorage.getItem("lang") === "zh" ? "zh" : "en"; } catch (e) { return "en"; } };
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

  // ---------- the year: one picture ----------
  // Wide screens get a strip: one column per phase, as wide as the phase is long but never narrower than its name,
  // with the fixed dates flagged above it and today marked. Narrow screens get the same items down a rail.
  // Plan entries with no date cannot sit on the strip, so they follow it as a short list.
  const phases = arr((get(() => SEASON) || {}).bands).filter(b => b && ["phase", "crunch", "trip"].includes(b.kind) && isDay(b.s) && isDay(b.e) && b.e >= b.s && b.n).sort((a, b) => a.s.localeCompare(b.s));
  const here = () => phases.find(p => TODAY >= p.s && TODAY <= p.e) || null;
  const year = () => {
    if (!phases.length && !D.plan.length) return "";
    const cur = here(), dated = D.plan.filter(p => p.d).sort((a, b) => a.d.localeCompare(b.d)), loose = D.plan.filter(p => !p.d);
    const state = p => (p === cur ? " is-here" : p.e < TODAY ? " is-past" : "");
    let pic = "";
    if (phases.length) {
      const y0 = phases[0].s, y1 = phases[phases.length - 1].e, inYear = TODAY >= y0 && TODAY <= y1, on = dated.filter(p => p.d >= y0 && p.d <= y1);
      const cols = [], cells = [];
      phases.forEach((p, i) => { const gap = i ? diff(phases[i - 1].e, p.s) - 1 : 0; if (gap > 0) cols.push(`minmax(0,${gap}fr)`); cols.push(`minmax(min-content,${diff(p.s, p.e) + 1}fr)`);
        cells.push(`<li class="${state(p).trim()}" data-s="${p.s}" data-e="${p.e}" style="grid-column:${cols.length}"><i></i><b>${esc(L(p.n))}</b><time>${esc(md(p.s))} – ${esc(md(p.e))}</time></li>`); });
      const top = [...on.map(p => `<div class="s-fl${p.d < TODAY ? " is-past" : ""}" data-d="${p.d}"><span><time datetime="${p.d}">${esc(md(p.d))}</time>${esc(L(p.t))}</span></div>`),
        inYear ? `<div class="s-fl is-today" data-d="${TODAY}"><span>${tx("今天", "Today")}</span></div>` : ""].join("");
      const wide = `<div class="s-yr">${top ? `<div class="s-yr__top">${top}</div>` : ""}<ol class="s-yr__g" style="grid-template-columns:${cols.join(" ")}">${cells.join("")}</ol></div>`;
      const rows = [...phases.map(p => ({ at: p.s, k: 1, h: `<li class="is-ph${state(p)}"><i></i><p>${esc(L(p.n))}</p><time>${esc(md(p.s))} – ${esc(md(p.e))}</time></li>` })),
        ...on.map(p => ({ at: p.d, k: 0, h: `<li class="is-fl${p.d < TODAY ? " is-past" : ""}"><i></i><p>${esc(L(p.t))}</p><time datetime="${p.d}">${esc(md(p.d))}</time></li>` })),
        ...(inYear ? [{ at: TODAY, k: 2, h: `<li class="is-today"><i></i><p><span>${tx("今天", "Today")}</span></p><time>${esc(md(TODAY))}</time></li>` }] : [])]
        .sort((a, b) => a.at.localeCompare(b.at) || a.k - b.k);
      pic = `${wide}<ol class="s-yv">${rows.map(r => r.h).join("")}</ol>`;
      loose.unshift(...dated.filter(p => !on.includes(p)));
    } else loose.unshift(...dated);
    const rest = loose.length ? `<ul class="s-soon">${loose.map(p => `<li><time${p.d ? ` datetime="${p.d}"` : ""}>${esc(p.d ? md(p.d) : L(p.when))}</time><p>${esc(L(p.t))}</p></li>`).join("")}</ul>` : "";
    return `<section class="s-sec" id="year"><h2>${tx("這一年", "The year")}</h2>${pic}${rest}</section>`;
  };
  // Puts the flags and today on the strip once it has been laid out. A flag hangs from a hairline at its date, to the
  // right or, flipped, to the left. Every way of flipping is tried; the one that keeps the labels closest to the bar
  // wins. A label never sits across another label or another flag's hairline.
  const place = () => {
    const yr = root.querySelector(".s-yr"), box = yr && yr.querySelector(".s-yr__top"); if (!box || !yr.offsetWidth) return;
    const W = yr.clientWidth, GAP = 12, x0 = yr.getBoundingClientRect().left;
    const segs = [...yr.querySelectorAll(".s-yr__g > li")].map(li => { const r = li.getBoundingClientRect(); return { s: li.dataset.s, e: li.dataset.e, l: r.left - x0, r: r.right - x0 }; });
    const at = d => { for (let i = 0; i < segs.length; i++) { const g = segs[i], n = segs[i + 1];
        if (d < g.s) return g.l;
        if (d <= g.e) return g.l + (g.r - g.l) * (diff(g.s, d) + .5) / (diff(g.s, g.e) + 1);
        if (n && d < n.s) return g.r + (n.l - g.r) * diff(g.e, d) / diff(g.e, n.s); }
      return segs.length ? segs[segs.length - 1].r : 0; };
    const els = [...box.querySelectorAll(".s-fl")], fixed = [], it = [];
    els.forEach(el => {
      const lab = el.firstElementChild, x = at(el.dataset.d), w = lab.offsetWidth, h = lab.offsetHeight;
      el.classList.remove("is-r"); lab.style.marginLeft = ""; el.style.left = `${x.toFixed(1)}px`;
      if (el.classList.contains("is-today")) { const l = Math.max(0, Math.min(W - w, x - w / 2)); lab.style.marginLeft = `${(l - x).toFixed(1)}px`; el.style.setProperty("--y", "7px"); fixed.push({ x, l, r: l + w, y: 7, b: 7 + h }); return; }
      it.push({ el, x, o: [{ l: x, r: x + w, h, ok: x + w <= W }, { l: x - w, r: x, h, ok: x - w >= 0 }] });
    });
    const hit = (a, c) => a.l < c.r + GAP && c.l < a.r + GAP, under = (st, c) => st > c.l - 3 && st < c.r + 3;
    // one way of flipping (bit i set = flag i flipped): each label's distance from the bar, or null if it cannot be drawn
    const lay = mask => {
      const c = it.map((t, i) => ({ ...t.o[mask >> i & 1], x: t.x, f: mask >> i & 1, y: -1 })), left = new Set(c.keys());
      if (c.some(k => !k.ok)) return null;
      while (left.size) {
        // next: a label with no unplaced hairline running through it
        const i = [...left].find(a => ![...left].some(o => o !== a && under(c[o].x, c[a]))); if (i == null) return null;
        const k = c[i]; let y = 12, moved = true;
        while (moved) { moved = false;
          for (const r of [...fixed, ...c.filter(o => o.y >= 0)]) if ((hit(k, r) && y < r.b + 6 && r.y < y + k.h + 6) || (under(r.x, k) && y < r.b + 6)) { y = r.b + 6; moved = true; } }
        if (c.some(o => o.y >= 0 && under(k.x, o) && o.y < y)) return null;   // this hairline would run through a placed label
        k.y = y; k.b = y + k.h; left.delete(i);
      }
      return c;
    };
    let best = null, cost = 1e9;
    for (let m = 0; m < 1 << Math.min(it.length, 10); m++) { const c = lay(m); if (!c) continue; const v = Math.max(0, ...c.map(k => k.b)) * 100 + c.reduce((n, k) => n + k.y / 10 + k.f, 0); if (v < cost) { cost = v; best = c; } }
    if (!best) { let y = 12; best = it.map(t => { const k = { ...t.o[0], f: 0, y, b: y + t.o[0].h }; y = k.b + 6; return k; }); }   // nothing fits: stack them
    best.forEach((k, i) => { it[i].el.classList.toggle("is-r", !!k.f); it[i].el.style.setProperty("--y", `${k.y}px`); });
    box.style.height = `${Math.max(0, ...fixed.map(f => f.b), ...best.map(k => k.b))}px`;
  };

  // ---------- render ----------
  const CHEV = '<svg class="s-chev" viewBox="0 0 12 12" aria-hidden="true"><path d="m3 4.5 3 3 3-3"/></svg>';
  const open = new Set();   // which folds are open, so a tick (which redraws) does not close them
  const fold = k => `data-k="${esc(k)}"${open.has(k) ? " open" : ""}`;
  const stepLink = s => {
    const k = s.link;
    if (k.kind === "page") return `<a class="s-go" href="${esc(keep(k.href))}">${esc(pageName(k.href))} →</a>`;
    if (k.kind === "web") return `<a class="s-go" href="${esc(k.href)}"${EXT}>${esc(k.label ? L(k.label) : tx("打開", "Open"))} ↗</a>`;
    if (k.kind === "closed") return `<span class="s-go is-closed">${esc(k.label ? L(k.label) : "")}${tx("（尚未開放）", " (not open yet)")}</span>`;
    return "";
  };
  const ring = P => { const R = 52, C = 2 * Math.PI * R, f = P.total ? P.done / P.total : 0;
    return `<div class="s-ring${P.total && P.done === P.total ? " is-full" : ""}" role="img" aria-label="${tx(`完成 ${P.done} / ${P.total}`, `${P.done} of ${P.total} done`)}"><svg viewBox="0 0 120 120" aria-hidden="true"><circle cx="60" cy="60" r="${R}"/>${P.done ? `<circle class="s-ring__on" cx="60" cy="60" r="${R}" stroke-dasharray="${(C * f).toFixed(2)} ${C.toFixed(2)}" transform="rotate(-90 60 60)"/>` : ""}</svg><p><b>${P.done}</b><span>/ ${P.total}</span></p></div>`; };
  // Instructors only (index.html?staff stores gems27.staff on this device): what the page left out of the data file, and why.
  const staffNote = (list, demo) => { let on = false; try { on = localStorage.getItem("gems27.staff") === "1"; } catch (e) {}
    const w = root.querySelector(".wrap"); if (!on || demo || !w || !list.length) return;
    w.insertAdjacentHTML("beforeend", `<details class="staff-note" id="problems"><summary>${tx(`${list.length} 筆資料有問題`, `${list.length} data problem${list.length === 1 ? "" : "s"}`)}</summary><ul>${list.map(p => `<li><b>${esc([p.id, p.field].filter(Boolean).join(" · "))}</b>${esc(L(p.why))}</li>`).join("")}</ul></details>`); };
  const render = () => { draw(); staffNote(D.problems, false); place(); };
  const draw = () => {
    const P = progress(), have = new Set(P.ids), cur = here(), nextP = phases.find(p => p.s > TODAY), nextPlan = D.plan.find(p => p.d && p.d >= TODAY);
    const lede = [cur ? tx(`現在是 ${L(cur.n)}，到 ${md(cur.e)}。`, `Now: ${L(cur.n)}, until ${md(cur.e)}.`) : nextP ? tx(`下一個階段是 ${L(nextP.n)}，${md(nextP.s)} 開始。`, `Next phase: ${L(nextP.n)}, from ${md(nextP.s)}.`) : "",
      nextPlan ? tx(`接下來：${md(nextPlan.d)} ${L(nextPlan.t)}。`, `Coming up: ${md(nextPlan.d)}, ${L(nextPlan.t).replace(/^./, c => c.toLowerCase())}.`) : ""].filter(Boolean).join(tx("", " "));
    const empty = !D.steps.length && !D.rhythm.length && !D.where.length && !D.ask.length && !phases.length && !D.plan.length;
    if (empty) { root.innerHTML = `<div class="wrap"><header class="s-hero"><h1 class="h1">${tx("從這裡開始", "Start here")}</h1><p class="lede">${tx("還沒有內容。", "No content yet.")}</p></header></div>`; return; }

    // A step with a description: the circle ticks it, the title unfolds the description. Without one, the whole row ticks.
    const steps = D.steps.length ? `<section class="s-first tile" id="day-one"><header><h2>${tx("第一天", "Day one")}</h2>${ring(P)}
        <p class="s-fine">${tx("勾選只存在這台裝置。", "Ticks are saved on this device only.")}${P.done ? `<button class="s-reset" data-reset>${tx("重設", "Reset")}</button>` : ""}</p></header>
      <ol class="s-steps">${D.steps.map(s => { const on = have.has(s.id), t = esc(L(s.t));
        return `<li class="${on ? "is-done" : ""}">${s.d
          ? `<button role="checkbox" aria-checked="${on}" aria-label="${t}" data-step="${esc(s.id)}">${CHECK(on)}</button><details ${fold("step-" + s.id)}><summary><b>${t}${CHEV}</b></summary><p>${esc(L(s.d))}</p></details>`
          : `<button class="is-wide" role="checkbox" aria-checked="${on}" data-step="${esc(s.id)}">${CHECK(on)}<b>${t}</b></button>`}${stepLink(s)}</li>`; }).join("")}</ol></section>` : "";
    const rhythm = D.rhythm.length ? `<section class="s-sec" id="week"><h2>${tx("每一週", "Every week")}</h2><div class="s-cyc" style="--n:${D.rhythm.length}">${D.rhythm.length > 1 ? '<span class="s-loop" aria-hidden="true"></span>' : ""}<ol>${D.rhythm.map((r, i) =>
      `<li><i>${i + 1}</i><div>${r.d ? `<details ${fold("week-" + i)}><summary><h3>${esc(L(r.t))}${CHEV}</h3></summary><p>${esc(L(r.d))}</p></details>` : `<h3>${esc(L(r.t))}</h3>`}${r.to ? `<a href="${esc(keep(r.to))}">${esc(pageName(r.to))} →</a>` : ""}</div></li>`).join("")}</ol></div></section>` : "";
    const where = D.where.length ? `<details class="s-sec s-fold" id="where" ${fold("where")}><summary><h2>${tx("要找的東西在哪", "Where to find it")}</h2><span>${D.where.length}</span>${CHEV}</summary><ul class="s-map">${D.where.map(w => `<li><a href="${esc(keep(w.to))}"><span>${esc(L(w.q))}</span><b>${esc(pageName(w.to))} →</b></a></li>`).join("")}</ul></details>` : "";
    const ask = D.ask.length ? `<section class="s-sec" id="ask"><h2>${tx("該問誰", "Who to ask")}</h2><dl class="s-ask">${D.ask.map(a => `<div><dt>${esc(L(a.q))}</dt><dd>${esc(L(a.a))}</dd></div>`).join("")}</dl></section>` : "";

    root.innerHTML = `<div class="wrap">
      <header class="s-hero">${D.asof ? `<p class="eyebrow">${tx(`資料截至 ${md(D.asof)}`, `Data as of ${md(D.asof)}`)}</p>` : ""}
        <h1 class="h1">${tx("從這裡開始", "Start here")}</h1>${lede ? `<p class="lede">${esc(lede)}</p>` : ""}</header>
      ${steps}${year()}${rhythm}${where}${ask}
    </div>`;
  };

  root.addEventListener("toggle", e => { const k = e.target && e.target.dataset && e.target.dataset.k; if (k) { if (e.target.open) open.add(k); else open.delete(k); } }, true);
  if (location.hash === "#where") open.add("where");
  addEventListener("resize", place);
  addEventListener("hashchange", () => { if (location.hash === "#where") { const d = document.getElementById("where"); if (d) d.open = true; } });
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
