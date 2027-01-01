// Topic proposal page (proposal.html). Renders into <section id="page">, outside hub.js's #main.
// Data: data/proposal.js (PROPOSAL, hand-edited). The two dates are read from data/season.js (SEASON.nodes) through the
// milestone IDs in PROPOSAL.due and PROPOSAL.announce; no date is written on this page or in its data file. No requests.
// Also exposes window.HubProposal = { get(), summary(today), problems() } so Today can point here until the hand-in day.
// The page stays readable after both days have passed: the countdown tiles turn into plain statements.
(() => {
  "use strict";
  const root = document.getElementById("page");
  const ON_PAGE = !!root && document.body.dataset.page === "proposal";
  const QS = new URLSearchParams(location.search);
  const get = f => { try { const v = f(); return v == null ? null : v; } catch (e) { return null; } };

  // the same day arithmetic as Today (assets/hub.js): Taipei time, ?now=YYYY-MM-DD previews another day
  const DAY = 864e5, utc = d => new Date(d + "T00:00:00Z"), iso = x => x.toISOString().slice(0, 10);
  const isDay = v => typeof v === "string" && /^\d{4}-\d\d-\d\d$/.test(v) && !isNaN(utc(v)) && iso(utc(v)) === v;
  const diff = (a, b) => Math.round((utc(b) - utc(a)) / DAY);
  const today = () => { const q = (QS.get("now") || "").slice(0, 10); return isDay(q) ? q : new Date(Date.now() + 8 * 36e5).toISOString().slice(0, 10); };

  // ---------- validated data ----------
  const str = v => (typeof v === "string" ? v.trim() : "");
  const bi = o => (typeof o === "string" ? { zh: o.trim(), en: o.trim() } : o && typeof o === "object" ? { zh: str(o.zh), en: str(o.en) } : { zh: "", en: "" });
  const has = o => !!(o && (o.zh || o.en));
  const idOk = v => typeof v === "string" && /^[A-Za-z][\w-]*$/.test(v);
  const url = v => (typeof v === "string" && /^https:\/\/[^\s<>"']+$/i.test(v.trim()) ? v.trim() : "");

  function clean(raw) {
    const r = raw && typeof raw === "object" ? raw : {};
    // What was left out and why, for problems(): { id, field, why: { zh, en } }. Students never see it.
    const P = [], say = (id, field, zh, en) => { P.push({ id: String(id), field, why: { zh, en } }); return null; };
    if (!raw) say("PROPOSAL", "", "data/proposal.js 讀不到。", "data/proposal.js could not be read.");
    const nodes = get(() => SEASON.nodes) || [];
    const node = key => { const id = r[key]; if (id == null || id === "") return (raw && say(key, "", "沒有填里程碑編號，這個日期沒有顯示。", "has no milestone ID; this date is not shown."), null);
      const n = Array.isArray(nodes) ? nodes.find(x => x && x.n === id) : null;
      if (!n || !isDay(n.date)) return say(key, "", `data/season.js 裡沒有里程碑 ${id}，這個日期沒有顯示。`, `milestone ${id} is not in data/season.js; this date is not shown.`);
      return { id: n.n, date: n.date, t: bi(n.t) }; };
    const seen = new Set();
    const items = (key, f) => (Array.isArray(r[key]) ? r[key] : []).map((x, i) => {
      const at = `${key}[${i}]`;
      if (!x || typeof x !== "object") return say(at, "", "不是物件，沒有顯示。", "is not an object; it is not shown.");
      if (!idOk(x.id)) return say(at, "id", "編號要用英文字母開頭，只能有英數字、- 和 _；這一筆沒有顯示。", "the id must start with a letter and hold only letters, digits, - and _; the row is not shown.");
      if (seen.has(x.id)) return say(x.id, "id", "編號重複，後面這一筆沒有顯示。", "the id is used twice; the later row is not shown.");
      const more = f(x); if (!more) return null;
      seen.add(x.id); return { id: x.id, ...more }; }).filter(Boolean);
    const titled = (x, more) => { const t = bi(x.t); return has(t) ? { t, ...more } : say(x.id, "t", "沒有標題，這一筆沒有顯示。", "has no title; the row is not shown."); };
    const sections = items("sections", x => titled(x, { d: bi(x.d) }));
    // t is the label on the rubric sheet: one string, shown as written in both languages
    const rows = items("rows", x => (str(x.t) ? { t: str(x.t), zh: str(x.zh), ask: bi(x.ask) } : say(x.id, "t", "沒有英文標題，這一列沒有顯示。", "has no English label; the row is not shown.")));
    const directions = items("directions", x => titled(x, { note: bi(x.note),
      figure: str(x.figure),
      ref: url(x.ref) || (x.ref != null && x.ref !== "" && say(x.id, "ref", "不是 https:// 開頭的網址，沒有顯示。", "is not an https:// address; it is not shown."), "") }));
    const ex = r.example && typeof r.example === "object" ? r.example : {}, cells = {};
    (Array.isArray(ex.cells) ? ex.cells : []).forEach((c, i) => { const at = `example.cells[${i}]`, o = c && typeof c === "object" ? c : {}, v = bi(o.v);
      if (!rows.some(x => x.id === o.row)) return say(at, "row", `rubric 沒有 ${o.row == null ? "這一列" : o.row}，這一格沒有顯示。`, `${o.row == null ? "that row" : o.row} is not a row of the rubric; the cell is not shown.`);
      if (cells[o.row]) return say(at, "row", `${o.row} 已經有一格了，後面這一格沒有顯示。`, `${o.row} already has a cell; the later one is not shown.`);
      if (!has(v)) return say(at, "v", "沒有內容，這一格沒有顯示。", "is empty; the cell is not shown.");
      cells[o.row] = v; });
    if (Object.keys(cells).length) rows.forEach(x => { if (!cells[x.id]) say(x.id, "example", "範例裡沒有這一列的格子。", "the example has no cell for this row."); });
    return { due: node("due"), announce: node("announce"), intro: bi(r.intro), dirNote: bi(r.dirNote), sections, rows, directions,
      example: { note: bi(ex.note), link: url(ex.link) || (ex.link != null && ex.link !== "" && say("example", "link", "不是 https:// 開頭的網址，沒有顯示。", "is not an https:// address; it is not shown."), ""), linkText: bi(ex.linkText), cells },
      problems: P };
  }
  const data = () => clean(get(() => PROPOSAL));
  // days: until the hand-in day (0 on the day, negative after it). daysAnnounce: the same for the announcement.
  function summary(day) {
    const d = data(), now = isDay(day) ? day : today();
    return { due: d.due ? d.due.date : "", announce: d.announce ? d.announce.date : "",
      days: d.due ? diff(now, d.due.date) : null, daysAnnounce: d.announce ? diff(now, d.announce.date) : null,
      counts: { sections: d.sections.length, rows: d.rows.length, directions: d.directions.length, cells: Object.keys(d.example.cells).length },
      href: "proposal.html" };
  }
  // problems(): what data/proposal.js holds that the page left out or changed, as [ { id, field, why: { zh, en } } ]
  window.HubProposal = { get: data, summary, problems: () => data().problems.slice() };
  if (!ON_PAGE) return;

  // ---------- language and small helpers ----------
  const saved = get(() => localStorage.getItem("lang"));
  let lang = (/^(en|zh)$/.test(QS.get("lang") || "") ? QS.get("lang") : saved) === "zh" ? "zh" : "en";
  const tx = (zh, en) => (lang === "zh" ? zh : en);
  const L = o => (o && typeof o === "object" ? o[lang] || o.zh || o.en : o) || "";
  const esc = s => String(s == null ? "" : s).replace(/[&<>"]/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));
  const MON = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"], WD = [["日", "Sun"], ["一", "Mon"], ["二", "Tue"], ["三", "Wed"], ["四", "Thu"], ["五", "Fri"], ["六", "Sat"]];
  const mdw = d => { const w = WD[utc(d).getUTCDay()]; return tx(`${+d.slice(5, 7)}/${+d.slice(8, 10)}（${w[0]}）`, `${w[1]} ${+d.slice(8, 10)} ${MON[+d.slice(5, 7) - 1]}`); };
  const keep = href => { const p = new URLSearchParams(); ["lang", "now"].forEach(k => { if (QS.get(k)) p.set(k, QS.get(k)); }); const s = p.toString(); if (!s) return href; const [u, h] = href.split("#"); return `${u}${u.includes("?") ? "&" : "?"}${s}${h ? "#" + h : ""}`; };
  const EXT = ' target="_blank" rel="noopener"';
  const host = u => get(() => new URL(u).hostname.replace(/^www\./, "")) || u;
  // a cell is plain text: one paragraph per line, and an https address on its own becomes a link
  const lines = s => String(s).split(/\n+/).map(x => x.trim()).filter(Boolean)
    .map(x => `<p>${x.split(/(https:\/\/[^\s<>"']+)/).map((part, i) => (i % 2 ? `<a href="${esc(part)}"${EXT}>${esc(part.replace(/^https:\/\//, ""))}</a>` : esc(part))).join("")}</p>`).join("");
  const num = i => String(i + 1).padStart(2, "0");
  const h2 = (t, side) => `<div class="pp-h"><h2>${esc(t)}</h2>${side ? `<span>${esc(side)}</span>` : ""}</div>`;
  const plural = (n, one, many) => `${n} ${n === 1 ? one : many}`;

  // Where the proposal goes: the link with id "form-proposal" in data/links.js. While it has no URL the page
  // says so rather than hiding the line, so nobody hunts for a form that is not open yet.
  function handIn(days) {
    if (days != null && days < 0) return "";
    const ls = get(() => LINKS); const l = (Array.isArray(ls) ? ls : []).find(x => x && x.id === "form-proposal");
    const u = l ? url(l.url) : "";
    return u ? `<a class="more" href="${esc(u)}" target="_blank" rel="noopener">${tx("交到這裡", "Hand it in here")} ↗</a>`
      : `<p class="pp-soon">${tx("表單還沒開放。", "The form is not open yet.")}</p>`;
  }

  // ---------- the two days ----------
  // Before the day: a count. On the day: "today". After it: a plain statement, so the page never reads as broken.
  function whenTile(n, days, k, lead) {
    if (!n) return "";
    const label = k === "due" ? tx("交提案", "Hand-in") : tx("公布最終題目", "Final topic announced");
    const big = days > 0 ? `<b class="tn">${days}</b><span>${tx("天後", days === 1 ? "day to go" : "days to go")}</span>`
      : days === 0 ? `<b>${tx("今天", "Today")}</b>` : `<b class="pp-done">${k === "due" ? tx("已截止", "Closed") : tx("已公布", "Announced")}</b>`;
    const foot = k === "announce" ? `<a class="more" href="${keep("project.html")}">${tx("題目", "Project")} →</a>` : handIn(days);
    return `<article class="tile pp-when${lead ? " tile--dark" : ""}"><h2 class="pp-k">${esc(label)}</h2><p class="pp-n">${big}</p>
      <p class="pp-d"><time datetime="${n.date}">${esc(mdw(n.date))}</time>${has(n.t) ? ` · ${esc(L(n.t))}` : ""}</p>${foot}</article>`;
  }

  // Figures come from assets/fig.js, drawn in the reader's language. A name that is not a figure draws
  // nothing, so the prose and the rows around it are always the page's real content.
  let PFIGN = 0;
  function pfigData(name, data) {
    const F = (typeof HubFig === "object" && HubFig) ? HubFig : null;
    if (!F || !name || !F.has(name) || !F.figure) return "";
    const f = F.figure(name, lang, data); if (!f || !f.svg) return "";
    PFIGN += 1;
    return `<figure class="pp-fig">
      <div class="pp-fig__s">${f.svg}</div>
      <p class="pp-fig__swipe">${tx("← 左右滑動看完整張圖", "Swipe sideways for the whole figure")}</p>
      <figcaption class="pp-fig__cap"><b>${tx("圖", "Fig.")} ${PFIGN} |</b> ${esc(f.title)}${f.caption ? `<details class="figmore"><summary>${tx("圖說", "Legend")}</summary><p>${esc(f.caption)}</p></details>` : ""}</figcaption>
    </figure>`;
  }
  const pfig = name => pfigData(name, undefined);

  // From everyone's ideas to one topic, as a picture: the funnel narrows at the two dates the page counts down to.
  // Only the shape and the dates; what each stage asks for is the rest of the page.
  function funnel(d, NOW) {
    if (!d.due || !d.announce) return "";
    const at = NOW < d.due.date ? 0 : NOW < d.announce.date ? 1 : 2;
    const dots = (n, x0, w, y0, h, cols) => Array.from({ length: n }, (_, i) => `<circle cx="${x0 + (cols > 1 ? ((i % cols) / (cols - 1)) * w : w / 2) + (Math.floor(i / cols) % 2) * 7}" cy="${y0 + (n > cols ? (Math.floor(i / cols) / (Math.ceil(n / cols) - 1)) * h : h / 2)}" r="${n === 1 ? 11 : 5.5}" fill="var(--blue)" opacity="${n === 1 ? 1 : 0.28 + ((i * 5) % 4) * 0.14}"/>`).join("");
    const st = [[tx("每個人的想法", "Everyone’s ideas"), tx("現在", "Now")], [tx("每組一份提案", "One proposal per group"), mdw(d.due.date)], [tx("一個題目", "One topic"), mdw(d.announce.date)]];
    return `<figure class="pp-fun" aria-label="${tx("從想法到題目", "From ideas to one topic")}">
      <svg viewBox="0 0 900 150" aria-hidden="true"><path d="M10 12 H300 L400 40 H560 L660 62 H890 V88 H660 L560 110 H400 L300 138 H10 Z" fill="var(--tile)"/>
        <path d="M350 26 V124 M610 51 V99" stroke="var(--ink4)" stroke-width="1.5" stroke-dasharray="3 5"/>
        ${dots(24, 40, 220, 38, 74, 8)}${dots(6, 430, 100, 62, 26, 3)}${dots(1, 700, 140, 50, 50, 1)}</svg>
      <ol>${st.map(([t, w], i) => `<li${i === at ? ' class="is-now"' : ""}><b>${esc(t)}</b><span class="tn">${esc(w)}</span></li>`).join("")}</ol></figure>`;
  }
  let exOpen = false;   // the example stays open across a language switch once someone has opened it
  function page(d, NOW) {
    const dDue = d.due ? diff(NOW, d.due.date) : null, dAnn = d.announce ? diff(NOW, d.announce.date) : null;
    const eyebrow = dDue == null ? tx("定題前要交", "To hand in before the topic is fixed")
      : dDue > 0 ? tx(`${mdw(d.due.date)}截止 · 還有 ${dDue} 天`, `Due ${mdw(d.due.date)} · ${plural(dDue, "day", "days")} left`)
      : dDue === 0 ? tx("今天截止", "Due today") : tx(`${mdw(d.due.date)}已截止`, `Closed on ${mdw(d.due.date)}`);
    // the dark tile is the day still ahead: the hand-in until it passes, then the announcement
    const lead = dDue != null && dDue >= 0 ? "due" : dAnn != null && dAnn >= 0 ? "announce" : "";
    const nCells = Object.keys(d.example.cells).length;
    const jump = [["written", tx("說明", "Written case"), d.sections.length], ["rubric", "Rubric", d.rows.length], ["directions", tx("方向", "Directions"), d.directions.length], ["example", tx("範例", "Example"), nCells]].filter(x => x[2]);
    const what = [d.sections.length ? [`#written`, tx("一份寫出來的說明", "A written case"), tx(`${d.sections.length} 個部分`, plural(d.sections.length, "part", "parts"))] : null,
      d.rows.length ? [`#rubric`, tx("一張填好的 rubric 表格", "A filled-in rubric"), tx(`${d.rows.length} 列`, plural(d.rows.length, "row", "rows"))] : null].filter(Boolean);
    const empty = !d.sections.length && !d.rows.length;
    return `<div class="wrap">
      <div class="pp-hero"><p class="eyebrow tn">${esc(eyebrow)}</p><h1 class="h1">${tx("題目提案", "Topic proposal")}</h1>${has(d.intro) ? `<p class="lede">${esc(L(d.intro))}</p>` : ""}
        ${empty ? `<p class="lede">${tx("內容還沒放上來。", "Nothing has been posted here yet.")}</p>` : ""}</div>
      ${d.due || d.announce ? `<div class="pp-two">${whenTile(d.due, dDue, "due", lead === "due")}${whenTile(d.announce, dAnn, "announce", lead === "announce")}</div>` : ""}
      ${funnel(d, NOW)}
      ${what.length ? `<section class="pp-what" aria-label="${tx("每一組要交什麼", "What each group hands in")}"><h2 class="pp-k">${tx("每一組要交什麼", "What each group hands in")}</h2>
        <ul>${what.map(([href, t, n], i) => `<li><a href="${href}"><i class="tn">${i + 1}</i><b>${esc(t)}</b><span>${esc(n)} ↓</span></a></li>`).join("")}</ul></section>` : ""}
    </div>
    ${jump.length > 1 ? `<div class="subnav"><div>${jump.map(([id, t]) => `<a href="#${id}">${esc(t)}</a>`).join("")}</div></div>` : ""}
    <div class="wrap">
      ${d.sections.length ? `<section class="pp-sec" id="written">${h2(tx("寫出來的說明", "The written case"), tx(`${d.sections.length} 個部分，照這個順序`, `${plural(d.sections.length, "part", "parts")}, in this order`))}
        <ol class="pp-parts">${d.sections.map((s, i) => `<li id="${esc(s.id)}"><i class="tn">${i + 1}</i><div><h3>${esc(L(s.t))}</h3>${has(s.d) ? `<p>${esc(L(s.d))}</p>` : ""}</div></li>`).join("")}</ol></section>` : ""}
      ${d.rows.length ? `<section class="pp-sec" id="rubric">${h2(tx("Rubric 表格", "The rubric"), tx(`${d.rows.length} 列`, plural(d.rows.length, "row", "rows")))}
        <ol class="pp-rows">${d.rows.map((x, i) => `<li id="${esc(x.id)}"><code>${num(i)}</code><div><h3>${esc(x.t)}${x.zh && lang === "zh" ? `<span lang="zh-Hant">${esc(x.zh)}</span>` : ""}</h3>${has(x.ask) ? `<p>${esc(L(x.ask))}</p>` : ""}
          ${d.example.cells[x.id] ? `<a class="pp-to" href="#ex-${esc(x.id)}">${tx("看範例這一格", "See this row in the example")} ↓</a>` : ""}</div></li>`).join("")}</ol></section>` : ""}
      ${d.directions.length ? `<section class="pp-sec" id="directions">${h2(tx("題目方向", "Topic directions"), tx(`${d.directions.length} 個`, `${d.directions.length}`))}
        ${has(d.dirNote) ? `<p class="pp-note">${esc(L(d.dirNote))}</p>` : ""}
        <ul class="pp-dirs">${d.directions.map(x => `<li id="${esc(x.id)}"${x.figure ? ' class="has-fig"' : ""}><code>${esc(x.id)}</code><h3>${esc(L(x.t))}</h3>${has(x.note) ? `<p>${esc(L(x.note))}</p>` : ""}
          ${pfig(x.figure)}
          ${x.ref ? `<a class="pp-ref" href="${esc(x.ref)}"${EXT}>${tx("參考文獻", "Reference")} · ${esc(host(x.ref))} ↗</a>` : ""}</li>`).join("")}</ul></section>` : ""}
      ${nCells ? `<section class="pp-sec pp-sec--fold" id="example"><details class="pp-fold"${exOpen ? " open" : ""}><summary>${h2(tx("一份填好的範例", "One filled-in example"), tx(`${nCells} 格`, plural(nCells, "cell", "cells")))}</summary>
        ${has(d.example.note) ? `<p class="pp-note"><b>${tx("只是範例", "Example only")}</b>${esc(L(d.example.note))}</p>` : ""}
        ${d.example.link ? `<p class="pp-link"><a class="more" href="${esc(d.example.link)}"${EXT}>${esc(L(d.example.linkText) || host(d.example.link))} ↗</a></p>` : ""}
        <ol class="pp-cells">${d.rows.map((x, i) => (d.example.cells[x.id] ? `<li id="ex-${esc(x.id)}"><a class="pp-q" href="#${esc(x.id)}" title="${tx("回到 rubric 的這一列", "Back to this row of the rubric")}"><code>${num(i)}</code><span><b>${esc(x.t)}</b>${x.zh && lang === "zh" ? `<em lang="zh-Hant">${esc(x.zh)}</em>` : ""}${has(x.ask) ? `<small>${esc(L(x.ask))}</small>` : ""}</span></a>
          <div class="pp-v"><span class="pp-tag">${tx("範例", "Example")}</span>${lines(L(d.example.cells[x.id]))}</div></li>` : "")).join("")}</ol></details></section>` : ""}
    </div>`;
  }

  // ---------- render ----------
  let hit = "";
  const jump = () => { let id = ""; try { id = decodeURIComponent(location.hash.slice(1)); } catch (e) {} const t = id && document.getElementById(id); if (!t || !root.contains(t)) return;
    const f = t.closest("details.pp-fold") || t.querySelector("details.pp-fold"); if (f && !f.open) { f.open = true; exOpen = true; }
    root.querySelectorAll(".is-hit").forEach(x => x.classList.remove("is-hit")); if (t.tagName === "LI") { t.classList.add("is-hit"); hit = id; } t.scrollIntoView({ block: t.tagName === "LI" ? "center" : "start" }); };
  const mark = () => { const t = hit && document.getElementById(hit); if (t && root.contains(t)) t.classList.add("is-hit"); };
  // Instructors only (index.html?staff stores gems27.staff on this device): what the page left out of the data file, and why.
  const staffNote = list => { let on = false; try { on = localStorage.getItem("gems27.staff") === "1"; } catch (e) {}
    const w = [...root.querySelectorAll(".wrap")].pop(); if (!on || !w || !list.length) return;
    w.insertAdjacentHTML("beforeend", `<details class="staff-note" id="problems"><summary>${tx(`${list.length} 筆資料有問題`, `${list.length} data problem${list.length === 1 ? "" : "s"}`)}</summary><ul>${list.map(p => `<li><b>${esc([p.id, p.field].filter(Boolean).join(" · "))}</b>${esc(L(p.why))}</li>`).join("")}</ul></details>`); };
  const draw = () => { try { PFIGN = 0; root.innerHTML = page(data(), today()); }
    catch (e) { root.innerHTML = `<div class="wrap"><div class="pp-hero"><h1 class="h1">${tx("題目提案", "Topic proposal")}</h1><p class="lede">${tx("資料讀不到。", "The data could not be read.")}</p></div></div>`; } };
  const render = () => { draw(); staffNote(get(() => data().problems) || []); };
  document.addEventListener("click", e => { const b = e.target.closest && e.target.closest("[data-lang]"); if (b && (b.dataset.lang === "zh" || b.dataset.lang === "en")) { lang = b.dataset.lang; render(); mark(); } });
  addEventListener("hashchange", jump);
  render(); jump();
})();
