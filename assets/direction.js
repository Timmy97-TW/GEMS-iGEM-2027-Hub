// A research direction (d-denovo.html, d-opto.html, d-ideas.html). Renders into <section id="page">.
// The page says which direction it is with <body data-page="direction" data-dir="denovo">, and this file
// reads the matching const from data/dir-<id>.js: DIR_DENOVO, DIR_OPTO or DIR_IDEAS.
//
// Two shapes are handled. A technology direction (de novo, optogenetics) has points, how, examples, us, open
// and the assigned review in `paper`. The own-problem direction has test, worked, done, fits, traps, week and
// rubric instead. Every section is optional: one that has no data is not drawn, so a half-written file still
// makes a page. Nothing here is hover-only and nothing needs a mouse.
//
// Progress comes from the findings wall: HubFindings (assets/research.js), filtered to this direction's deck id.
(function () {
  "use strict";
  const page = document.getElementById("page");
  if (!page || document.body.dataset.page !== "direction") return;

  const ID = document.body.dataset.dir || "";
  const get = f => { try { return f(); } catch (e) { return null; } };
  // A data file declares its const at the top level, which is a lexical binding and never a property of window,
  // so each one is read by name. A new direction needs its name added here as well as a d-<id>.html of its own.
  const D = ID === "denovo" ? get(() => DIR_DENOVO) : ID === "opto" ? get(() => DIR_OPTO) : ID === "ideas" ? get(() => DIR_IDEAS) : null;
  const QS = new URLSearchParams(location.search);
  const readLang = () => { const q = QS.get("lang"); if (q === "en" || q === "zh") return q; try { return localStorage.getItem("lang") === "zh" ? "zh" : "en"; } catch (e) { return "en"; } };
  const S = { lang: readLang(), open: "" };
  const tx = (zh, en) => (S.lang === "zh" ? zh : en);
  const L = o => (o && typeof o === "object" ? o[S.lang] || o.zh || o.en || "" : o || "");
  const esc = s => String(s == null ? "" : s).replace(/[&<>"']/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
  const arr = v => (Array.isArray(v) ? v : []);
  const isStr = v => typeof v === "string" && v.trim() !== "";
  const has = v => arr(v).length > 0;
  const EXT = ' target="_blank" rel="noopener"';
  const url = u => (/^https:\/\//i.test(u || "") ? u : "");
  const isDate = v => typeof v === "string" && /^\d{4}-\d\d-\d\d$/.test(v) && !isNaN(Date.parse(v + "T00:00:00Z"));
  const MON = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
  const md = d => (isDate(d) ? tx(`${+d.slice(5, 7)}/${+d.slice(8, 10)}`, `${+d.slice(8, 10)} ${MON[+d.slice(5, 7) - 1]}`) : "");
  const TODAY = isDate((QS.get("now") || "").slice(0, 10)) ? QS.get("now").slice(0, 10) : new Date(Date.now() + 8 * 36e5).toISOString().slice(0, 10);
  const days = (a, b) => Math.round((Date.parse(b + "T00:00:00Z") - Date.parse(a + "T00:00:00Z")) / 864e5);
  const plural = (n, a, b) => (n === 1 ? a : b);
  const keep = href => { const p = new URLSearchParams(); ["lang", "now"].forEach(k => { if (QS.get(k)) p.set(k, QS.get(k)); }); const q = p.toString(); if (!q) return href;
    const [u, h] = href.split("#"); return `${u}${u.includes("?") ? "&" : "?"}${q}${h ? "#" + h : ""}`; };
  const ini = n => { const p = String(n).trim().split(/\s+/); return (p[0][0] || "?") + (p[1] ? p[1][0] : ""); };

  // the colour and the title this direction has on the findings wall, so the two pages agree
  const DECK = (get(() => window.HubFindings.decks()) || []).find(d => d.id === ID) || null;
  const C = (D && isStr(D.colour)) ? D.colour : DECK ? DECK.c : "var(--ink2)";
  const TITLE = () => L(D && D.t) || (DECK ? L(DECK.t) : ID);

  const h2 = (t, note) => `<div class="h2row"><h2 class="h2">${esc(t)}</h2>${note ? `<span class="d-note">${esc(note)}</span>` : ""}</div>`;
  // A direction page used to be fifteen screens. Three sections stay open: what matters, how it works, and what it
  // means for this team (plus the White List, which is a hard edge). Every other section keeps all of its text and
  // its sources but waits folded under its own title, so the page reads as a short page with a table of contents.
  const OPEN = new Set(["points", "how", "us", "whitelist", "test"]);
  const sec = (id, body) => {
    if (!body) return "";
    const m = id && !OPEN.has(id) ? /^<div class="h2row">([\s\S]*?)<\/div>/.exec(body) : null;
    return m ? `<section class="sec sec--fold" id="${id}"><div class="wrap"><details class="d-fold"><summary>${m[1]}</summary><div class="d-fold__b">${body.slice(m[0].length)}</div></details></div></section>`
      : `<section class="sec"${id ? ` id="${id}"` : ""}><div class="wrap">${body}</div></section>`;
  };
  const rest = (label, body) => `<details class="d-rest"><summary>${esc(label)}</summary>${body}</details>`;
  const cite = (c, u) => (isStr(c) ? (url(u) ? `<a class="d-cite" href="${esc(url(u))}"${EXT}>${esc(c)} \u2197</a>` : `<span class="d-cite">${esc(c)}</span>`) : "");
  // Figures come from assets/fig.js, which draws them in S.lang. A name that is not a figure draws nothing,
  // so the prose around it is always the page's real content and a figure is always an addition to it.
  const FIG = () => (typeof HubFig === "object" && HubFig ? HubFig : null);
  const figs = () => (D && D.figures && typeof D.figures === "object" ? D.figures : {});
  // The title and the caption are HTML beside the figure, never inside the SVG: that way they are selectable,
  // searchable and read aloud properly, and the picture carries only marks. Numbering restarts per render.
  let FIGN = 0;
  function fig(name, data) {
    const F = FIG(); if (!F || !isStr(name) || !F.has(name) || !F.figure) return "";
    const f = F.figure(name, S.lang, data); if (!f || !f.svg) return "";
    FIGN += 1;
    return `<figure class="d-fig">
      <div class="d-fig__s">${f.svg}</div>
      <p class="d-fig__swipe">${tx("← 左右滑動看完整張圖", "Swipe sideways for the whole figure")}</p>
      <figcaption class="d-fig__cap"><b>${tx("圖", "Fig.")} ${FIGN} |</b> ${esc(f.title)}${f.caption ? `<details class="figmore"><summary>${tx("圖說", "Legend")}</summary><p>${esc(f.caption)}</p></details>` : ""}</figcaption>
    </figure>`;
  }
  const figAt = (slot, data) => fig(figs()[slot], data);

  // ---------- hero ----------
  function hero() {
    const sm = get(() => window.HubFindings.summary(TODAY));
    const mine = sm ? (sm.byDeck.find(k => k.id === ID) || { n: 0 }) : { n: 0 };
    const people = (get(() => window.HubFindings.list()) || []).filter(x => x.deck === ID && !x.example && x.by);
    const nP = new Set(people.map(x => x.by)).size;
    const node = (get(() => (SEASON.nodes || []).find(n => n.n === "N04"))) || null;
    const left = node && isDate(node.date) ? days(TODAY, node.date) : null;
    const paper = D.paper && url(D.paper.url) ? D.paper : null;
    const stats = [
      mine.n ? [tx("這個方向的發現", "Findings here"), String(mine.n), "", tx(`${nP} 個人`, `${nP} ${plural(nP, "person", "people")}`)] : null
    ].filter(Boolean);
    return `<section class="d-hero"><div class="wrap">
      <p class="eyebrow"><a href="${esc(keep("research.html"))}">${tx("研究", "Research")}</a>${"\u00A0· "}${tx("方向", "Direction")}</p>
      ${FIG() && FIG().cover ? `<div class="d-cover">${FIG().cover(ID, C)}</div>` : ""}
      <h1 class="h1"><i class="d-dot" style="--c:${esc(C)}" aria-hidden="true"></i>${esc(TITLE())}</h1>
      ${L(D.line) ? `<p class="lede">${esc(L(D.line))}</p>` : ""}
      ${L(D.lede) ? `<p class="d-lede2">${esc(L(D.lede))}</p>` : ""}
      <p class="d-cta">${paper ? `<a class="btn btn--go" href="${esc(url(paper.url))}"${EXT}>${tx("讀那篇 review", "Read the review")} ↗</a>` : ""}
        ${url(D.deck) ? `<a class="btn" href="${esc(url(D.deck))}"${EXT}>${tx("加一張發現", "Add a finding")} ↗</a>` : ""}
        <a class="btn" href="${esc(keep("proposal.html"))}">${tx("題目提案", "The proposal")}</a></p>
      ${stats.length ? `<div class="d-stats">${stats.map(([k, b, u, s]) => `<div class="d-stat"><small>${esc(k)}</small><b>${esc(b)}${u ? `<span>${esc(u)}</span>` : ""}</b>${s ? `<span>${esc(s)}</span>` : ""}</div>`).join("")}</div>` : ""}
      </div></section>`;
  }

  // ---------- key points ----------
  const points = () => !has(D.points) ? "" : (() => {
    const row = p => `<li>${isStr(p.n) ? `<b class="d-n">${esc(p.n)}</b>` : ""}
      <div><h3>${esc(L(p.t))}</h3>${L(p.d) ? `<p>${esc(L(p.d))}</p>` : ""}${cite(p.src, p.url)}</div></li>`;
    // The three that carry a number lead; a point without one is an argument, and reads better after them.
    const all = arr(D.points), top = all.filter(p => isStr(p.n)).slice(0, 3), lead = top.length === 3 ? top : all.slice(0, 3), more = all.filter(p => !lead.includes(p));
    return sec("points", h2(tx("重點", "Key points")) + `<ol class="d-points">${lead.map(row).join("")}</ol>`
      + (more.length ? rest(tx(`另外 ${more.length} 條`, `${more.length} more`), `<ol class="d-points">${more.map(row).join("")}</ol>`) : "")
      + figAt("points")); })();

  // ---------- how it works ----------
  function how() {
    const H = D.how; if (!H || !has(H.steps)) return "";
    // The steps below say the same thing in words, so a figure that does not draw costs the page nothing.
    const f = figAt("how", { steps: arr(H.steps).map(x => L(x.t)),
          systems: arr(D.systems).map(x => ({ name: x.name, on: x.on, off: x.off, n: x.n })) });
    const steps = `<ol class="d-steps">${arr(H.steps).map((s, i) => `<li><b>${i + 1}</b><h3>${esc(L(s.t))}</h3>${L(s.d) ? `<p>${esc(L(s.d))}</p>` : ""}</li>`).join("")}</ol>`;
    return sec("how", h2(tx("怎麼做", "How it works")) + f + (f ? rest(tx("每一步在做什麼", "What each step does"), steps) : steps));
  }

  // ---------- light systems (optogenetics) ----------
  const systems = () => !has(D.systems) ? "" : sec("systems", h2(tx("可以用的系統", "Systems you could use"), tx("每一個都有一個會壞的地方", "Each one has something that breaks it"))
    + figAt("systems") + `<div class="d-grid">${arr(D.systems).map(s => `<article class="d-card">
      <header><h3>${esc(s.name || L(s.t))}</h3>${L(s.light) ? `<span class="d-pill">${esc(L(s.light))}</span>` : ""}</header>
      ${isStr(s.n) ? `<b class="d-n">${esc(s.n)}</b>` : ""}
      ${L(s.does) ? `<p>${esc(L(s.does))}</p>` : ""}
      ${L(s.watch) ? `<p class="d-watch"><small>${tx("要小心", "Watch out")}</small>${esc(L(s.watch))}</p>` : ""}
      ${cite(s.cite, s.url)}</article>`).join("")}</div>`);

  // ---------- what has been built ----------
  const examples = () => !has(D.examples) ? "" : sec("examples", h2(tx("已經做出來的", "What has been built"), tx("都是發表過的結果", "All published results"))
    + `<div class="d-grid">${arr(D.examples).map(x => `<article class="d-card">
      <header><h3>${esc(L(x.t))}</h3>${L(x.stage) ? `<span class="d-pill">${esc(L(x.stage))}</span>` : ""}</header>
      ${isStr(x.n) ? `<b class="d-n">${esc(x.n)}</b>` : ""}
      ${L(x.d) ? `<p>${esc(L(x.d))}</p>` : ""}${cite(x.cite, x.url)}</article>`).join("")}</div>`);

  // ---------- past iGEM teams ----------
  const igem = () => !has(D.igem) ? "" : sec("igem", h2(tx("iGEM 隊伍做過的", "What iGEM teams have done"), tx("查過的才列", "Only teams we could verify"))
    + `<ul class="d-rows">${arr(D.igem).map(t => `<li>${url(t.url) ? `<a href="${esc(url(t.url))}"${EXT}>` : "<span>"}
      <b>${esc(t.team || "")}${t.year ? ` ${esc(String(t.year))}` : ""}</b><p>${esc(L(t.t))}</p>${L(t.d) ? `<small>${esc(L(t.d))}</small>` : ""}
      ${url(t.url) ? "</a>" : "</span>"}</li>`).join("")}</ul>`);

  // ---------- what it would take for us ----------
  function us() {
    const U = D.us || D.fits; if (!U) return "";
    const cols = [
      [tx("我們做得到", "We could do"), arr(U.can), "ok"],
      [tx("我們做不到", "We could not"), arr(U.cant), "no"],
      [D.fits ? tx("便宜又有說服力的量測", "Cheap and convincing to measure") : tx("需要先有的東西", "What we would need"), arr(U.need || U.cheap), "need"]
    ].filter(c => c[1].length);
    if (!cols.length) return "";
    return sec("us", h2(tx("對我們來說", "For this team"), tx("高中、八個月、學校的實驗室", "High school, eight months, a school lab"))
      + `<div class="d-cols">${cols.map(([t, list, k]) => `<div class="d-col d-col--${k}"><h3>${esc(t)}</h3>
        <ul>${list.map(x => `<li>${esc(L(x))}</li>`).join("")}</ul></div>`).join("")}</div>`);
  }

  // ---------- still open ----------
  const open = () => !has(D.open) ? "" : sec("open", h2(tx("還沒有答案的", "Still open"))
    + `<ul class="d-rows d-rows--plain">${arr(D.open).map(x => `<li><p>${esc(L(x))}</p></li>`).join("")}</ul>`);

  // ---------- the assigned review ----------
  function paper() {
    const P = D.paper; if (!P || (!isStr(P.cite) && !L(P.t))) return "";
    return sec("paper", h2(tx("那篇 review 怎麼讀", "How to read the review"))
      + `<div class="d-paper">
        <h3>${esc(L(P.t) || P.cite)}</h3>
        ${isStr(P.cite) && L(P.t) ? `<p class="d-cite2">${esc(P.cite)}</p>` : ""}
        ${L(P.why) ? `<p class="d-why">${esc(L(P.why))}</p>` : ""}
        <p class="d-plinks">${url(P.url) ? `<a class="btn btn--go" href="${esc(url(P.url))}"${EXT}>${tx("打開論文", "Open the paper")} ↗</a>` : ""}
          ${L(P.where) ? `<span class="d-note">${esc(L(P.where))}</span>` : ""}</p>
        ${has(P.read) ? `<ol class="d-read">${arr(P.read).map((r, i) => `<li><b>${i + 1}</b><div><h4>${esc(L(r.t))}</h4>${L(r.d) ? `<p>${esc(L(r.d))}</p>` : ""}</div></li>`).join("")}</ol>` : ""}
        ${has(P.hard) ? `<h4 class="d-k">${tx("會卡住你的字", "Words that will stop you")}</h4>
          <dl class="d-words">${arr(P.hard).map(w => `<div><dt>${esc(w.w || "")}</dt><dd>${esc(L(w))}</dd></div>`).join("")}</dl>` : ""}
      </div>`);
  }

  // ---------- own-problem route: is this a project yet? ----------
  const test = () => !has(D.test) ? "" : sec("test", h2(tx("這還只是一個念頭，還是一個題目？", "Is it an idea yet, or a project?"), tx("四個問題，自己答", "Answer these yourself"))
    + `<ol class="d-test">${arr(D.test).map((t, i) => `<li><b>${i + 1}</b><div><h3>${esc(L(t.t))}</h3>${L(t.d) ? `<p>${esc(L(t.d))}</p>` : ""}
      ${L(t.bad) || L(t.good) ? `<div class="d-ba">${L(t.bad) ? `<p class="d-bad"><small>${tx("太弱", "Too weak")}</small>${esc(L(t.bad))}</p>` : ""}${L(t.good) ? `<p class="d-good"><small>${tx("改成這樣", "Fixed")}</small>${esc(L(t.good))}</p>` : ""}</div>` : ""}
      </div></li>`).join("")}</ol>`);

  // ---------- own-problem route: the narrowing, stopped before the answer ----------
  // These deliberately stop before "build this, measure that". Handing a student a finished project this early
  // decides their topic for them; the point is the questions, so the last cut is left for them to make.
  const worked = () => !has(D.worked) ? "" : sec("worked", h2(tx("看它怎麼一層一層問下去", "Watch the questions bite"), tx("兩個問題，各問五次", "Two problems, five questions each"))
    + arr(D.worked).map((w, wi) => `<article class="d-work">
      <h3><span>${tx("例", "Example")} ${wi + 1}</span>${esc(L(w.t))}</h3>
      <ol class="d-wsteps">${arr(w.steps).map((s, i) => `<li><b>${i + 1}</b><div><h4>${esc(L(s.t))}</h4>${L(s.d) ? `<p>${esc(L(s.d))}</p>` : ""}${cite(s.cite, s.url)}</div></li>`).join("")}</ol>
      ${L(w.stop) ? `<p class="d-stop"><small>${tx("剩下的是你的", "The rest is yours")}</small>${esc(L(w.stop))}</p>` : ""}
      ${L(w.end) ? `<p class="d-end"><small>${tx("落腳在這裡", "Where it lands")}</small>${esc(L(w.end))}</p>` : ""}
      ${L(w.why) ? `<p class="d-wwhy">${esc(L(w.why))}</p>` : ""}</article>`).join(""));

  // ---------- own-problem route: has it been done ----------
  const done = () => !has(D.done) ? "" : sec("done", h2(tx("查查看有沒有人做過", "Find out whether it has been done"))
    + `<ul class="d-rows">${arr(D.done).map(x => `<li>${url(x.url) ? `<a href="${esc(url(x.url))}"${EXT}>` : "<span>"}
      <b>${esc(L(x.t))}</b>${L(x.d) ? `<p>${esc(L(x.d))}</p>` : ""}${L(x.read) ? `<small>${esc(L(x.read))}</small>` : ""}
      ${url(x.url) ? "</a>" : "</span>"}</li>`).join("")}</ul>`);

  // ---------- own-problem route: traps ----------
  const traps = () => !has(D.traps) ? "" : sec("traps", h2(tx("最常見的失敗", "How these go wrong"))
    + `<ul class="d-traps">${arr(D.traps).map(t => `<li><h3>${esc(L(t.t))}</h3>${L(t.d) ? `<p>${esc(L(t.d))}</p>` : ""}${L(t.fix) ? `<p class="d-fix"><small>${tx("怎麼修", "The fix")}</small>${esc(L(t.fix))}</p>` : ""}</li>`).join("")}</ul>`);

  // ---------- own-problem route: this week + rubric ----------
  const week = () => !has(D.week) ? "" : sec("week", h2(tx("這週就可以做的", "What to do this week"))
    + `<ol class="d-week">${arr(D.week).map(x => `<li>${esc(L(x))}</li>`).join("")}</ol>`);
  const rubric = () => !has(D.rubric) ? "" : sec("rubric", h2(tx("這些會填進 rubric 哪幾格", "Which rubric rows this fills"))
    + figAt("rubric", { rows: arr(D.rubric).map(r => ({ row: r.row, short: L(r.short) })) })
    + `<ul class="d-rub">${arr(D.rubric).map(r => `<li><a href="${esc(keep("proposal.html#" + encodeURIComponent(r.row || "")))}"><code>${esc(r.row || "")}</code><span>${esc(L(r.d))}</span></a></li>`).join("")}</ul>`);

  // ---------- findings on this direction ----------
  function findings() {
    const all = get(() => window.HubFindings.list()) || [];
    const mine = all.filter(x => x.deck === ID);
    const real = mine.filter(x => !x.example);
    if (!real.length) return "";
    const body = real.length
      ? `<ul class="d-finds">${real.slice(0, 6).map(f => `<li><a href="${esc(keep("research.html#" + f.id))}">
          <p>${esc(L(f.head))}</p><small>${f.by ? `<span class="d-av">${esc(ini(f.by))}</span>${esc(f.by)} · ` : ""}${esc(md(f.wk))}</small></a></li>`).join("")}</ul>
        ${real.length > 6 ? `<p class="d-more"><a href="${esc(keep("research.html?deck=" + ID))}">${tx(`看全部 ${real.length} 個`, `All ${real.length}`)} →</a></p>` : ""}`
      : `<p class="d-empty">${tx("這個方向還沒有人貼上發現。你讀完的第一篇就可以是第一張。", "Nobody has posted a finding on this direction yet. The first thing you read could be the first one.")}</p>
         ${url(D.deck) ? `<p class="d-more"><a href="${esc(url(D.deck))}"${EXT}>${tx("加一張發現", "Add a finding")} ↗</a></p>` : ""}`;
    return sec("findings", h2(tx("這個方向的發現", "Findings on this direction"), real.length ? tx(`${real.length} 個`, `${real.length}`) : "") + body);
  }

  // ---------- one team's whole season ----------
  // The arc, not the result: a student can read what a year of this actually costs, including the round that
  // returned nothing. The numbers and the closing caveat are the team's own, from their wiki.
  function year() {
    const Y = D.year; if (!Y || !has(Y.steps)) return "";
    const who = [Y.team, Y.season].filter(Boolean).join(" ");
    return sec("year", h2(tx("一支隊伍的一整年", "One team's whole year"), who)
      + figAt("year", { rounds: arr(Y.rounds).map(x => ({ t: L(x.t), made: x.made, bound: x.bound })),
          tally: Y.tally ? { total: Y.tally.total, parts: arr(Y.tally.parts).map(x => ({ n: x.n, t: L(x.t) })) } : null })
      + `<div class="d-year">
        ${L(Y.t) ? `<h3>${esc(L(Y.t))}</h3>` : ""}
        ${L(Y.why) ? `<p class="d-ywhy">${esc(L(Y.why))}</p>` : ""}
        ${has(Y.results) ? `<div class="d-res">${arr(Y.results).map(r => `<div><b>${esc(r.n || "")}</b><span>${esc(L(r.t))}</span>${L(r.d) ? `<small>${esc(L(r.d))}</small>` : ""}</div>`).join("")}</div>` : ""}
        <ol class="d-tl">${arr(Y.steps).map((s, i) => `<li><b>${i + 1}</b><div><h4>${esc(L(s.t))}</h4>${L(s.d) ? `<p>${esc(L(s.d))}</p>` : ""}${cite(s.cite, s.url)}</div></li>`).join("")}</ol>
        ${L(Y.note) ? `<p class="d-ynote"><small>${tx("他們自己劃的界線", "The line they drew themselves")}</small>${esc(L(Y.note))}</p>` : ""}
        ${url(Y.url) ? `<p class="d-more"><a href="${esc(url(Y.url))}"${EXT}>${esc(tx(`看 ${who} 的 wiki`, `${who}'s wiki`))} ↗</a></p>` : ""}
      </div>`);
  }

  // ---------- the White List ----------
  // Shared across the three directions (data/whitelist.js), because it bounds every topic equally. The dark
  // panel carries the one fact that changes what this team may propose: a high-school team cannot file a Check-In.
  function whitelist() {
    const W = get(() => WHITELIST); if (!W || (!has(W.ok) && !has(W.no))) return "";
    const col = (title, list, k) => !has(list) ? "" : `<div class="d-wl__c d-wl__c--${k}">${title ? `<h4>${esc(title)}</h4>` : ""}
      <ul>${arr(list).map(x => `<li><b>${esc(L(x.t))}</b>${L(x.d) ? `<span>${esc(L(x.d))}</span>` : ""}</li>`).join("")}</ul></div>`;
    return sec("whitelist", h2(L(W.t) || tx("White List", "The White List"), isDate(W.asof) ? tx(`查於 ${md(W.asof)}`, `Checked ${md(W.asof)}`) : "")
      + fig("whitelist-gate")
      + `${L(W.d) ? `<p class="sub">${esc(L(W.d))}</p>` : ""}
      ${L(W.hs) ? `<div class="d-hard"><small>${tx("對高中隊伍來說", "For a high-school team")}</small><p>${esc(L(W.hs))}</p></div>` : ""}
      <details class="d-rest"><summary>${tx("看清單", "See the list")}</summary>
      ${L(W.how) ? `<p class="d-wlhow"><small>${tx("這兩欄怎麼讀", "How to read the two columns")}</small>${esc(L(W.how))}</p>` : ""}
      <div class="d-wl">${col(tx("可以直接用", "Free to use"), W.ok, "ok")}${col(tx("清單外：我們不能用", "Off the list: not for us"), W.no, "no")}</div>
      ${has(W.acts) ? `<h4 class="d-k">${tx("活動：其他都可以，只有這幾種要送審", "Activities: everything is allowed except these")}</h4>
        <div class="d-wl d-wl--one">${col("", W.acts, "no")}</div>` : ""}
      ${has(W.never) ? `<p class="d-never"><small>${tx("連送審都不行", "Not even with a Check In")}</small>${arr(W.never).map(x => esc(L(x))).join(tx("、", " · "))}</p>` : ""}
      ${L(W.end) ? `<p class="d-wend">${esc(L(W.end))}</p>` : ""}</details>
      <p class="d-more">${url(W.url) ? `<a href="${esc(url(W.url))}"${EXT}>${tx("完整 White List", "The full White List")} ↗</a>` : ""}${url(W.policy) ? ` <a href="${esc(url(W.policy))}"${EXT}>${tx("政策原文", "The policy")} ↗</a>` : ""}</p>`);
  }

  const more = () => !has(D.more) ? "" : sec("more", h2(tx("再讀下去", "Read on"))
    + `<ul class="d-rows">${arr(D.more).map(m => `<li>${url(m.url) ? `<a href="${esc(url(m.url))}"${EXT}>` : "<span>"}
      <b>${esc(L(m.t))}</b>${L(m.d) ? `<p>${esc(L(m.d))}</p>` : ""}${url(m.url) ? "</a>" : "</span>"}</li>`).join("")}</ul>`);

  const foot = () => sec("", `<div class="d-foot">
    <a class="btn" href="${esc(keep("research.html"))}">← ${tx("回研究發現", "Back to findings")}</a>
    ${url(D.deck) ? `<a class="btn btn--go" href="${esc(url(D.deck))}"${EXT}>${tx("加一張發現", "Add a finding")} ↗</a>` : ""}</div>`);

  function render() {
    if (!D) { page.innerHTML = `<div class="wrap"><p class="warn">${tx("這個方向的資料還沒寫。", "This direction has no data yet.")}</p></div>`; return; }
    FIGN = 0;
    page.innerHTML = hero() + points() + how() + systems() + test() + worked() + examples() + igem() + year()
      + us() + whitelist() + done() + traps() + open() + paper() + week() + rubric() + findings() + more() + foot();
    document.title = `${TITLE()} · ${tx("GEMS 2027 專案中心", "GEMS 2027 Project Hub")}`;
  }
  document.addEventListener("click", e => { const b = e.target.closest("[data-lang]"); if (b && (b.dataset.lang === "zh" || b.dataset.lang === "en")) { S.lang = b.dataset.lang; render(); } });
  // A link to a folded section (from the search, another page or this one) opens it before scrolling there.
  const openHash = () => { const el = location.hash.length > 1 && document.getElementById(location.hash.slice(1)); const d = el && (el.matches("details") ? el : el.querySelector("details.d-fold")); if (d) { d.open = true; el.scrollIntoView(); } };
  addEventListener("hashchange", openHash);
  render(); openHash();
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", render);
})();
