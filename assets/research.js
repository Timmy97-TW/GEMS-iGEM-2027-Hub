// The findings wall (research.html). Two parts in one file.
// Part 1 has no DOM: it checks data/findings.js against data/roster.js and exposes
//   HubFindings = { list(), summary(today), forPerson(name), people(), decks(), kinds(), parts(), problems(), validate(raw, roster) }
// so Today, the Growth page and tools/check-findings.js (in node) all read the same checked list.
// Part 2 draws the wall into <section id="page"> and only runs on <body data-page="research">.
// Research questions from data/research.js (RESEARCH.rqs, written by the Core build) are shown above the
// wall when there are any; sources from RESEARCH.cards join the wall.
(function (root) {
  "use strict";
  const DAY = 864e5;
  const isDate = v => typeof v === "string" && /^\d{4}-\d\d-\d\d$/.test(v) && !isNaN(Date.parse(v + "T00:00:00Z")) && new Date(v + "T00:00:00Z").toISOString().slice(0, 10) === v;
  const isStr = v => typeof v === "string" && v.trim() !== "";
  const isText = v => isStr(v) || (!!v && typeof v === "object" && (isStr(v.zh) || isStr(v.en)));
  const arr = v => (Array.isArray(v) ? v : []);
  const taipeiToday = () => new Date(Date.now() + 8 * 36e5).toISOString().slice(0, 10);
  const sat = d => { const x = new Date(Date.parse(d + "T00:00:00Z")); x.setUTCDate(x.getUTCDate() + ((6 - x.getUTCDay()) % 7)); return x.toISOString().slice(0, 10); };

  // ---------- validation ----------
  // Returns the findings that can be shown and every problem found. skip: true means the whole entry was
  // left out; otherwise only the bad field was dropped (an unknown name, an unknown deck, a bad link).
  function validate(raw, roster) {
    const problems = [], out = { asof: null, decks: [], kinds: [], parts: [], items: [], people: [], problems };
    const bad = (where, m, skip, warn) => { const [msg, zh] = Array.isArray(m) ? m : [m, m]; problems.push({ where, msg, zh, skip: !!skip, warn: !!warn }); };
    if (!raw || typeof raw !== "object") { bad("FINDINGS", ["the file defines no FINDINGS object", "這個檔案沒有定義 FINDINGS"], true); return out; }
    arr(roster).forEach(p => { if (p && isStr(p.n) && !out.people.includes(p.n.trim())) out.people.push(p.n.trim()); });
    const NAME = new Set(out.people);

    arr(raw.decks).forEach((d, i) => {
      if (!d || !isStr(d.id) || !isText(d.t)) return bad(`decks[${i}]`, ["a deck needs an id and a title", "方向要有 id 和標題"], true);
      if (out.decks.some(x => x.id === d.id)) return bad(`decks[${i}]`, [`the deck id "${d.id}" is used twice`, `方向 id「${d.id}」重複了`], true);
      if (d.url && !/^https:\/\//.test(d.url)) { bad(`decks[${i}]`, ["the deck link is not https://", "簡報連結不是 https://"]); d = Object.assign({}, d, { url: "" }); }
      out.decks.push({ id: d.id, t: d.t, url: d.url || "", c: isStr(d.c) ? d.c : "var(--ink2)" });
    });
    arr(raw.kinds).forEach((k, i) => { if (!k || !isStr(k.id) || !isText(k.t)) return bad(`kinds[${i}]`, ["a kind needs an id and a title", "類型要有 id 和標題"], true);
      out.kinds.push({ id: k.id, t: k.t, d: k.d || null }); });
    arr(raw.parts).forEach((p, i) => { if (!p || !isStr(p.id) || !isText(p.t)) return bad(`parts[${i}]`, ["a rubric part needs an id and a title", "rubric 區塊要有 id 和標題"], true);
      out.parts.push({ id: p.id, t: p.t, rows: arr(p.rows).filter(isStr) }); });
    const DECK = new Set(out.decks.map(d => d.id)), KIND = new Set(out.kinds.map(k => k.id)), PART = new Set(out.parts.map(p => p.id));

    const ids = new Set();
    arr(raw.items).forEach((it, i) => {
      const w = `items[${i}]${it && isStr(it.id) ? ` (${it.id})` : ""}`;
      if (!it || typeof it !== "object") return bad(w, ["not an entry", "這一筆不是一個項目"], true);
      if (!isStr(it.id) || !/^F\d{3,}$/.test(it.id)) return bad(w, ['the id must look like "F001"', 'id 要長得像「F001」'], true);
      if (ids.has(it.id)) return bad(w, [`the id ${it.id} is used twice`, `id ${it.id} 重複了`], true);
      if (!isDate(it.wk)) return bad(w, ["wk must be a day that exists, the Saturday that ends the week", "wk 要是一個真的日期，也就是那一週的星期六"], true);
      if (!isText(it.head)) return bad(w, ["head is the finding in one sentence; it cannot be empty", "head 是一句話的發現，不能空白"], true);
      ids.add(it.id);
      const o = { id: it.id, wk: it.wk, head: it.head, got: isText(it.got) ? it.got : null, so: isText(it.so) ? it.so : null,
        by: "", with: [], deck: "", kind: "", part: "", src: isStr(it.src) ? it.src.trim() : "", link: "", ok: it.ok === true, example: it.example === true };
      if (isStr(it.by)) { const n = it.by.trim(); if (NAME.size && !NAME.has(n)) bad(w, [`"${n}" is not a name in data/roster.js`, `「${n}」不在 data/roster.js 的名單裡`]); else o.by = n; }
      else if (!o.example) bad(w, ["by is missing: a finding is shown under the name of whoever found it", "缺 by：發現要掛在找到它的人名下"], false, true);
      arr(it.with).forEach(n => { if (!isStr(n)) return; const t = n.trim(); if (NAME.size && !NAME.has(t)) bad(w, [`"${t}" in with is not a name in data/roster.js`, `with 裡的「${t}」不在名單裡`]); else if (t !== o.by) o.with.push(t); });
      if (isStr(it.deck)) { if (!DECK.has(it.deck)) bad(w, [`the deck "${it.deck}" is not one of FINDINGS.decks`, `方向「${it.deck}」不在 FINDINGS.decks 裡`]); else o.deck = it.deck; }
      if (isStr(it.kind)) { if (!KIND.has(it.kind)) bad(w, [`the kind "${it.kind}" is not one of FINDINGS.kinds`, `類型「${it.kind}」不在 FINDINGS.kinds 裡`]); else o.kind = it.kind; }
      if (isStr(it.part)) { if (!PART.has(it.part)) bad(w, [`the rubric part "${it.part}" is not one of FINDINGS.parts`, `rubric 區塊「${it.part}」不在 FINDINGS.parts 裡`]); else o.part = it.part; }
      if (isStr(it.link)) { if (!/^https:\/\//.test(it.link)) bad(w, ["the link is not https://", "連結不是 https://"]); else o.link = it.link; }
      if (!o.so && !o.example) bad(w, ['"so" is missing: say what the team should do about it', "缺「so」：寫出團隊因此可以做什麼"], false, true);
      out.items.push(o);
    });
    // newest first; a worked example always sorts last
    out.items.sort((a, b) => (a.example ? 1 : 0) - (b.example ? 1 : 0) || b.wk.localeCompare(a.wk) || b.id.localeCompare(a.id));
    if (isDate(raw.asof)) out.asof = raw.asof;
    const newest = out.items.filter(x => !x.example).map(x => x.wk).sort().pop();
    if (newest && (!out.asof || newest > out.asof)) out.asof = newest;
    return out;
  }

  // Sources written by the Core build (data/research.js) join the wall as findings.
  function fromResearch(RS, people) {
    const P = Object.fromEntries(arr(RS && RS.people).filter(p => p && p.id).map(p => [p.id, p.n || p.id]));
    return arr(RS && RS.cards).filter(c => c && c.p && isDate(c.wk) && (isStr(c.take) || isStr(c.src))).map((c, i) => ({
      id: isStr(c.id) ? String(c.id) : `C${i}`, wk: c.wk, head: c.take || c.src, got: null, so: null,
      by: P[c.p] && people.includes(P[c.p]) ? P[c.p] : "", with: [], deck: "", kind: "", part: "", rq: c.rq || "",
      src: isStr(c.src) ? c.src : "", link: /^https:\/\//.test(c.link || "") ? c.link : "", ok: false, example: false
    }));
  }

  const data = (() => {
    let cache = null;
    return () => {
      if (cache) return cache;
      const get = f => { try { return f(); } catch (e) { return undefined; } };
      cache = validate(get(() => FINDINGS), get(() => ROSTER));
      const extra = fromResearch(get(() => RESEARCH), cache.people).filter(x => !cache.items.some(i => i.id === x.id));
      if (extra.length) { cache.items = cache.items.concat(extra).sort((a, b) => (a.example ? 1 : 0) - (b.example ? 1 : 0) || b.wk.localeCompare(a.wk) || b.id.localeCompare(a.id)); }
      return cache;
    };
  })();

  // What Today and the Growth page read.
  function summary(today) {
    const d = data(), day = isDate(today) ? today : taipeiToday(), week = sat(day);
    const real = d.items.filter(x => !x.example);
    const people = [...new Set(real.map(x => x.by).filter(Boolean))];
    const weeks = [...new Set(real.map(x => x.wk))].sort();
    const parts = [...new Set(real.map(x => x.part).filter(Boolean))];
    return { total: real.length, examples: d.items.length - real.length, week: real.filter(x => x.wk === week).length,
      lastWeek: weeks.length ? real.filter(x => x.wk === weeks[weeks.length - 1]).length : 0, latest: weeks[weeks.length - 1] || "",
      people: people.length, roster: d.people.length, weeks, parts: parts.length, ofParts: d.parts.length,
      byDeck: d.decks.map(k => ({ id: k.id, t: k.t, c: k.c, url: k.url, n: real.filter(x => x.deck === k.id).length })),
      top: people.map(n => ({ n, c: real.filter(x => x.by === n).length })).sort((a, b) => b.c - a.c || a.n.localeCompare(b.n)),
      asof: d.asof, empty: real.length === 0 };
  }

  const api = { list: () => data().items.slice(), summary, people: () => data().people.slice(),
    forPerson: n => data().items.filter(x => x.by === n || x.with.indexOf(n) >= 0),
    decks: () => data().decks.slice(), kinds: () => data().kinds.slice(), parts: () => data().parts.slice(),
    problems: () => data().problems.slice(), validate };
  root.HubFindings = api;
  if (typeof module !== "undefined" && module.exports) module.exports = api;

  // ================= Part 2: the page =================
  if (typeof document === "undefined") return;
  const page = document.getElementById("page");
  if (!page || document.body.dataset.page !== "research") return;

  const QS = new URLSearchParams(location.search);
  const readLang = () => { const q = QS.get("lang"); if (q === "en" || q === "zh") return q; try { return localStorage.getItem("lang") === "zh" ? "zh" : "en"; } catch (e) { return "en"; } };
  const S = { lang: readLang(), deck: QS.get("deck") || "*", kind: "*", who: QS.get("who") || "", q: "", n: 24, open: "" };
  const tx = (zh, en) => (S.lang === "zh" ? zh : en);
  const L = o => (o && typeof o === "object" ? o[S.lang] || o.zh || o.en || "" : o || "");
  const esc = s => String(s == null ? "" : s).replace(/[&<>"']/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
  const MON = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
  const md = d => (isDate(d) ? tx(`${+d.slice(5, 7)}/${+d.slice(8, 10)}`, `${+d.slice(8, 10)} ${MON[+d.slice(5, 7) - 1]}`) : "");
  const TODAY = isDate((QS.get("now") || "").slice(0, 10)) ? QS.get("now").slice(0, 10) : taipeiToday();
  const plural = (n, a, b) => (n === 1 ? a : b);
  const EXT = ' target="_blank" rel="noopener"';
  const keep = href => { const p = new URLSearchParams(); ["lang", "now"].forEach(k => { if (QS.get(k)) p.set(k, QS.get(k)); }); const q = p.toString(); if (!q) return href;
    const [u, h] = href.split("#"); return `${u}${u.includes("?") ? "&" : "?"}${q}${h ? "#" + h : ""}`; };
  const ini = n => { const parts = String(n).trim().split(/\s+/); return (parts[0][0] || "?") + (parts[1] ? parts[1][0] : ""); };
  const av = n => `<span class="f-av" aria-hidden="true">${esc(ini(n))}</span>`;

  const D = data();
  const DECK = Object.fromEntries(D.decks.map(d => [d.id, d]));
  const KIND = Object.fromEntries(D.kinds.map(k => [k.id, k]));
  const PART = Object.fromEntries(D.parts.map(p => [p.id, p]));
  const RQS = (() => { try { return arr(RESEARCH.rqs).filter(q => q && q.id && (isStr(q.q) || isText(q.q))); } catch (e) { return []; } })();

  const stat = (label, big, unit, sub) => `<div class="f-stat"><small>${esc(label)}</small><b>${esc(String(big))}${unit ? `<span>${esc(unit)}</span>` : ""}</b>${sub ? `<span>${esc(sub)}</span>` : ""}</div>`;

  function hero(sm) {
    const n = sm.total;
    const lede = n
      ? tx(`${sm.people} 個人已經放上 ${n} 個發現。每一個都是別人不用再讀一次的東西。`,
           `${sm.people} ${plural(sm.people, "person has", "people have")} put up ${n} ${plural(n, "finding", "findings")}. Every one of them is something nobody else has to read again.`)
      : tx("單位不是「我讀了一篇」，是「我弄懂了什麼、團隊因此可以做什麼」。第一張卡還沒有人貼。",
           "The unit is not “I read a paper”. It is “here is what I figured out, and here is what the team can do now”. Nobody has posted the first one yet.");
    const folder = "https://drive.google.com/drive/folders/1oh19UyE4Z8hCrMJJT5z0gYEUjN5zQCrX";
    return `<section class="f-hero"><div class="wrap">
      <p class="eyebrow">${esc([sm.asof ? tx(`資料截至 ${md(sm.asof)}`, `Data as of ${md(sm.asof)}`) : "", tx("研究", "Research")].filter(Boolean).join("\u00A0· "))}</p>
      <h1 class="h1">${tx("研究發現", "Findings")}</h1>
      <p class="lede">${esc(lede)}</p>
      <p class="f-cta"><a class="btn btn--go" href="${esc(folder)}"${EXT}>${tx("加一張發現", "Add a finding")} ↗</a><a class="btn" href="#how">${tx("怎麼寫一張好的卡", "What a good card looks like")}</a></p>
      <div class="f-stats">
        ${stat(tx("本週", "This week"), sm.week, "", sm.latest && sm.week === 0 ? tx(`最近一次 ${md(sm.latest)}`, `Last on ${md(sm.latest)}`) : "")}
        ${stat(tx("累計發現", "Findings so far"), sm.total, "", sm.examples ? tx(`另有 ${sm.examples} 個範例`, `${sm.examples} worked ${plural(sm.examples, "example", "examples")}`) : "")}
        ${stat(tx("貢獻的人", "Contributors"), sm.people, sm.roster ? ` / ${sm.roster}` : "", "")}
        ${stat(tx("rubric 覆蓋", "Rubric covered"), sm.parts, sm.ofParts ? ` / ${sm.ofParts}` : "", tx("四大區塊", "of four parts"))}
      </div></div></section>`;
  }

  // The three directions. Each tile leads to that direction's own page (d-<id>.html), which holds the key
  // points, the assigned review and the worked examples; the deck itself is the small link underneath.
  // Read by name, not off window: a top-level const is a lexical binding and never a property of window.
  // Figures come from assets/fig.js and are drawn in S.lang. A missing library draws nothing.
  const FIG = () => (typeof HubFig === "object" && HubFig ? HubFig : null);
  let FIGN = 0;
  function fig(name, data) {
    const F = FIG(); if (!F || !F.has(name) || !F.figure) return "";
    const f = F.figure(name, S.lang, data); if (!f || !f.svg) return "";
    FIGN += 1;
    return `<figure class="f-fig">
      <div class="f-fig__s">${f.svg}</div>
      <p class="f-fig__swipe">${tx("← 左右滑動看完整張圖", "Swipe sideways for the whole figure")}</p>
      <figcaption class="f-fig__cap"><b>${tx("圖", "Fig.")} ${FIGN} |</b> ${esc(f.title)}${/[.。！？!?]$/.test(f.title) ? "" : tx("。", ".")}${f.caption ? `${tx("", " ")}${esc(f.caption)}` : ""}</figcaption>
    </figure>`;
  }
  const glyph = (kind, c) => { const F = FIG(); return F && F.glyph ? F.glyph(kind, c) : ""; };

  const DIRS = () => { const g = f => { try { return f(); } catch (e) { return null; } };
    return { denovo: g(() => DIR_DENOVO), opto: g(() => DIR_OPTO), ideas: g(() => DIR_IDEAS) }; };
  function decks(sm) {
    if (!D.decks.length) return "";
    const dir = DIRS();
    return `<section class="sec" id="directions"><div class="wrap">
      <div class="h2row"><h2 class="h2">${tx("三個方向", "Three directions")}</h2><span class="f-note">${tx("點進去看那個方向在做什麼", "Open one to see what it is")}</span></div>
      <div class="f-decks">${sm.byDeck.map(k => { const d = dir[k.id];
        return `<article class="f-deck"><a class="f-deck__go" href="${esc(keep(`d-${k.id}.html`))}">
          <span class="f-deck__g">${glyph(k.id, k.c)}</span>
          <i style="--c:${esc(k.c)}" aria-hidden="true"></i><h3>${esc(L(k.t))}</h3>
          ${d && L(d.line) ? `<p>${esc(L(d.line))}</p>` : ""}
          <b>${k.n}</b><span>${k.n ? tx("個發現", plural(k.n, "finding", "findings")) : tx("還沒有人貼", "nothing yet")}</span>
          <u>${tx("看這個方向", "Open it")} →</u></a>
          ${k.url ? `<a class="f-deck__deck" href="${esc(k.url)}"${EXT}>${tx("加一張發現", "Add a finding")} ↗</a>` : ""}</article>`; }).join("")}</div></div></section>`;
  }

  function how(sm) {
    const steps = [
      [tx("複製第 3 張投影片", "Duplicate slide 3"), tx("三份簡報裡都有一張空白卡，複製它。", "Every deck has a blank card on slide 3. Copy it.")],
      [tx("寫一個發現", "Write one finding"), tx("一句話講你弄懂了什麼，再寫團隊因此可以做什麼。給數字。", "One sentence on what you figured out, then what the team can do about it. Give the numbers.")],
      [tx("貼進每週貢獻紀錄", "Link it in your Weekly Attribution"), tx("把投影片連結貼進你那一週的 Weekly Attribution，這樣它才算進你的貢獻。", "Paste the slide link into that week's Weekly Attribution, so it counts as yours.")]
    ];
    return `<section class="sec" id="how"><div class="wrap">
      <h2 class="h2">${tx("怎麼加一張", "How to add one")}</h2>
      <p class="sub">${tx("「我讀了一篇論文」不算。要講出你想通了什麼，以及我們現在可以做什麼。", "“I read a paper” is not enough. Say what you figured out and what the team can do now.")}</p>
      <ol class="f-steps">${steps.map(([t, d], i) => `<li><b>${i + 1}</b><h3>${esc(t)}</h3><p>${esc(d)}</p></li>`).join("")}</ol>
      ${fig("findings", { kinds: D.kinds.map(k => ({ t: L(k.t), d: L(k.d) })) })}
      </div></section>`;
  }

  function questions() {
    if (!RQS.length) return "";
    const items = D.items;
    return `<section class="sec"><div class="wrap"><div class="h2row"><h2 class="h2">${tx("研究問題", "Research questions")}</h2><span class="f-note">${RQS.length}</span></div>
      <ul class="f-rqs">${RQS.map(q => { const n = items.filter(x => x.rq === q.id).length;
        return `<li id="${esc(q.id)}"><code>${esc(q.id)}</code><p>${esc(L(q.q))}</p><small>${n ? tx(`${n} 個發現`, `${n} ${plural(n, "finding", "findings")}`) : tx("還沒有發現", "nothing yet")}</small></li>`; }).join("")}</ul></div></section>`;
  }

  function people(sm) {
    if (!sm.top.length) return "";
    const max = Math.max(1, ...sm.top.map(p => p.c));
    return `<section class="sec"><div class="wrap"><h2 class="h2">${tx("誰放上來的", "Who put them up")}</h2>
      <p class="sub">${tx("只列有貢獻的人。沒有人會因為還沒貼而出現在這裡。", "Only people with findings are listed. Nobody appears here for not having posted.")}</p>
      <ul class="f-rank">${sm.top.map(p => `<li><button data-who="${esc(p.n)}" aria-pressed="${S.who === p.n}">${av(p.n)}<span>${esc(p.n)}</span><i><u style="width:${(p.c / max) * 100}%"></u></i><b>${p.c}</b></button></li>`).join("")}</ul></div></section>`;
  }

  function card(it) {
    const dk = DECK[it.deck], kd = KIND[it.kind], pt = PART[it.part], open = S.open === it.id;
    const rows = pt && pt.rows.length ? pt.rows : [];
    return `<article class="f-card${it.example ? " is-eg" : ""}" id="${esc(it.id)}">
      <header>${it.example ? `<span class="f-tag f-tag--eg">${tx("範例", "Example")}</span>` : `<time datetime="${it.wk}">${esc(md(it.wk))}</time>`}
        ${dk ? `<span class="f-tag"><i style="--c:${esc(dk.c)}"></i>${esc(L(dk.t))}</span>` : ""}
        ${kd ? `<span class="f-tag">${esc(L(kd.t))}</span>` : ""}
        ${it.ok ? `<span class="f-tag f-tag--ok">${tx("老師確認", "Checked")}</span>` : ""}</header>
      <h3>${esc(L(it.head))}</h3>
      ${it.got ? `<p class="f-got${open ? " is-open" : ""}">${esc(L(it.got))}</p>` : ""}
      ${it.so ? `<p class="f-so"><small>${tx("所以我們可以", "So our team can")}</small>${esc(L(it.so))}</p>` : ""}
      <footer>
        ${it.by ? `<a class="f-by" href="${esc(keep(`attributions.html?who=${encodeURIComponent(it.by)}`))}">${av(it.by)}${esc(it.by)}</a>` : ""}
        ${it.with.length ? `<span class="f-with">${tx("和", "with")} ${esc(it.with.join(tx("、", ", ")))}</span>` : ""}
        ${it.src ? (it.link ? `<a class="f-src" href="${esc(it.link)}"${EXT}>${esc(it.src)} ↗</a>` : `<span class="f-src">${esc(it.src)}</span>`) : ""}
        ${pt ? `<a class="f-part" href="${esc(keep("proposal.html" + (rows[0] ? "#" + rows[0] : "")))}">${esc(L(pt.t))}${rows.length ? ` · ${rows[0]}–${rows[rows.length - 1]}` : ""} →</a>` : ""}
      </footer></article>`;
  }

  function wall(sm) {
    const items = D.items;
    const match = x => (S.deck === "*" || x.deck === S.deck) && (S.kind === "*" || x.kind === S.kind) && (!S.who || x.by === S.who || x.with.indexOf(S.who) >= 0)
      && (!S.q || `${L(x.head)} ${L(x.got)} ${L(x.so)} ${x.src} ${x.by}`.toLowerCase().includes(S.q.toLowerCase()));
    const shown = items.filter(match);
    const segs = (key, opts) => `<div class="f-seg">${opts.map(([v, label]) => `<button data-set="${key}:${esc(v)}" aria-pressed="${S[key] === v}">${esc(label)}</button>`).join("")}</div>`;
    const bar = items.length > 2 ? `<div class="f-bar">
      ${segs("deck", [["*", tx("全部", "All")], ...D.decks.filter(d => items.some(x => x.deck === d.id)).map(d => [d.id, L(d.t)])])}
      ${D.kinds.some(k => items.some(x => x.kind === k.id)) ? segs("kind", [["*", tx("各種類型", "Any kind")], ...D.kinds.filter(k => items.some(x => x.kind === k.id)).map(k => [k.id, L(k.t)])]) : ""}
      <input class="f-find" type="search" data-q value="${esc(S.q)}" placeholder="${tx("搜尋", "Search")}" aria-label="${tx("搜尋發現", "Search findings")}" autocomplete="off">
      ${S.who ? `<button class="f-chip" data-who="${esc(S.who)}" aria-pressed="true">${esc(S.who)} ✕</button>` : ""}
      <span class="f-note">${tx(`${shown.length} 個`, `${shown.length} shown`)}</span></div>` : "";
    const none = `<p class="f-none">${tx("找不到。", "Nothing found.")}</p>`;
    return `<section class="sec" id="wall"><div class="wrap">
      <div class="h2row"><h2 class="h2">${tx("發現牆", "The wall")}</h2>${sm.total ? `<span class="f-note">${tx(`${sm.total} 個發現`, `${sm.total} ${plural(sm.total, "finding", "findings")}`)}</span>` : ""}</div>
      ${!sm.total ? `<p class="sub">${tx("下面兩張是簡報裡的範例，讓你看一張好的卡長什麼樣。第一張真的發現貼上來，它們就會被擠下去。", "The two cards below are the worked examples from the decks, so you can see what a good one looks like. The first real finding pushes them down.")}</p>` : ""}
      ${bar}<div class="f-wall">${shown.slice(0, S.n).map(card).join("") || none}</div>
      ${shown.length > S.n ? `<button class="btn btn--more" data-more>${tx(`再 ${Math.min(24, shown.length - S.n)} 個`, `${Math.min(24, shown.length - S.n)} more`)}</button>` : ""}
      </div></section>`;
  }

  function render() {
    const sm = summary(TODAY);
    FIGN = 0;
    page.innerHTML = hero(sm) + decks(sm) + (sm.total ? "" : how(sm)) + questions() + wall(sm) + people(sm) + (sm.total ? how(sm) : "");
  }
  page.addEventListener("click", e => {
    const b = e.target.closest("[data-set],[data-who],[data-more],.f-got");
    if (!b) return;
    if (b.classList.contains("f-got")) { const c = b.closest(".f-card"); S.open = S.open === c.id ? "" : c.id; return render(); }
    if (b.dataset.set) { const [k, v] = b.dataset.set.split(":"); S[k] = v; S.n = 24; return render(); }
    if ("who" in b.dataset) { S.who = S.who === b.dataset.who ? "" : b.dataset.who; S.n = 24; render(); const w = document.getElementById("wall"); if (w) w.scrollIntoView({ block: "start" }); return; }
    if ("more" in b.dataset) { S.n += 24; return render(); }
  });
  page.addEventListener("input", e => { if ("q" in e.target.dataset) { S.q = e.target.value; S.n = 24; const pos = e.target.selectionStart; render();
    const i = page.querySelector("[data-q]"); if (i) { i.focus(); try { i.setSelectionRange(pos, pos); } catch (x) {} } } });
  document.addEventListener("click", e => { const b = e.target.closest("[data-lang]"); if (b && (b.dataset.lang === "zh" || b.dataset.lang === "en")) { S.lang = b.dataset.lang; render(); } });
  render();
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", render);
})(typeof window !== "undefined" ? window : globalThis);
