// Project page (project.html). Renders into <section id="page">, outside hub.js's #main.
// Data: data/project.js (PROJECT, hand-edited). Optional, all read defensively: SEASON (funnel steps), RESEARCH (question titles),
// TASKS (data/tasks.js, counts per work type), WEEKLY (data/weekly.js, latest decisions). No requests.
// Also exposes window.HubProject = { get(), summary(today), problems() } so other pages (Today) can show a Project card without this page's DOM.
// project.html?demo shows a made-up topic (SAMPLE below) so the filled-in layout can be previewed; ?demo=choosing shows sample candidates.
(() => {
  "use strict";
  const root = document.getElementById("page");
  const ON_PAGE = !!root && document.body.dataset.page === "project";
  const QS = new URLSearchParams(location.search);
  const get = f => { try { const v = f(); return v == null ? null : v; } catch (e) { return null; } };

  const DAY = 864e5, utc = d => new Date(d + "T00:00:00Z"), iso = x => x.toISOString().slice(0, 10);
  const isDay = v => typeof v === "string" && /^\d{4}-\d\d-\d\d$/.test(v) && !isNaN(utc(v)) && iso(utc(v)) === v;
  const add = (d, n) => iso(new Date(utc(d).getTime() + n * DAY)), diff = (a, b) => Math.round((utc(b) - utc(a)) / DAY);
  const today = () => { const q = (QS.get("now") || "").slice(0, 10); return isDay(q) ? q : new Date(Date.now() + 8 * 36e5).toISOString().slice(0, 10); };

  const TYPES = [["all", "var(--navy2)", "全隊任務", "Team-wide"], ["wet", "var(--teal)", "Wet lab", "Wet lab"], ["dry", "var(--blue)", "Dry lab", "Dry lab"], ["hp", "var(--green)", "Human Practices", "Human Practices"], ["wiki", "var(--violet)", "Wiki 與交付物", "Wiki & deliverables"]]
    .map(([k, c, zh, en]) => ({ k, c, zh, en }));
  // short names for chips, tags and filter buttons; headings and legends use the full names in TYPES
  const SHORT = { all: { zh: "全隊", en: "Team" }, wet: { zh: "Wet", en: "Wet" }, dry: { zh: "Dry", en: "Dry" }, hp: { zh: "HP", en: "HP" }, wiki: { zh: "Wiki", en: "Wiki" } };
  const TYPE = Object.fromEntries(TYPES.map(t => [t.k, t]));
  const UST = { open: ["未解", "Open"], testing: ["測試中", "Testing"], answered: ["有答案", "Answered"] };
  const CST = { in: ["評估中", "Considering"], out: ["已排除", "Dropped"], picked: ["選定", "Picked"] };

  // ---------- validated data ----------
  const str = v => (typeof v === "string" ? v.trim() : "");
  const bi = o => (typeof o === "string" ? { zh: o.trim(), en: o.trim() } : o && typeof o === "object" ? { zh: str(o.zh), en: str(o.en) } : { zh: "", en: "" });
  const has = o => !!(o && (o.zh || o.en));
  const arr = v => (Array.isArray(v) ? v.filter(x => x && typeof x === "object") : []);
  const idOk = v => typeof v === "string" && /^[A-Za-z][\w-]*$/.test(v);
  const url = v => (typeof v === "string" && /^https:\/\/[^\s<>"']+$/i.test(v.trim()) ? v.trim() : "");
  // What clean() left out and why, for problems(): { id, field, why: { zh, en } }. Students never see it.
  const kit = P => {
    const say = (id, field, zh, en) => { P.push({ id: String(id), field, why: { zh, en } }); return null; };
    const given = v => v != null && v !== "";
    return { say,
      day: (id, f, v) => (isDay(v) ? v : (given(v) && say(id, f, "不是 YYYY-MM-DD 的日期，沒有顯示。", "is not a YYYY-MM-DD date; it is not shown."), "")),
      ref: (id, f, v) => (idOk(v) ? v : (given(v) && say(id, f, "不是編號，沒有顯示。", "is not an id; it is not shown."), "")),
      web: (id, f, v) => (url(v) ? url(v) : (given(v) && say(id, f, "不是 https:// 開頭的網址，沒有顯示。", "is not an https:// address; it is not shown."), "")),
      one: (id, f, v, map, d) => (map[v] ? v : (given(v) && say(id, f, `不是可用的值，改用 ${d}。`, `is not an allowed value; ${d} is used.`), d)),
      refs: (id, f, v) => (Array.isArray(v) ? v : []).filter((x, i) => idOk(x) || say(id, `${f}[${i}]`, "不是編號，沒有顯示。", "is not an id; it is not shown.")) };
  };
  // rows with an id and a title; a row without either, or with an id already used, is left out
  const rowsWith = (K, seen) => (key, list, f) => (Array.isArray(list) ? list : []).map((x, i) => {
    const at = `${key}[${i}]`;
    if (!x || typeof x !== "object") return K.say(at, "", "不是物件，沒有顯示。", "is not an object; it is not shown.");
    if (!idOk(x.id)) return K.say(at, "id", "編號要用英文字母開頭，只能有英數字、- 和 _；這一筆沒有顯示。", "the id must start with a letter and hold only letters, digits, - and _; the row is not shown.");
    if (seen.has(x.id)) return K.say(x.id, "id", "編號重複，後面這一筆沒有顯示。", "the id is used twice; the later row is not shown.");
    const t = bi(x.t); if (!has(t)) return K.say(x.id, "t", "沒有標題，這一筆沒有顯示。", "has no title; the row is not shown.");
    const more = f(x); if (!more) return null;
    seen.add(x.id); return { id: x.id, t, ...more }; }).filter(Boolean);
  const newest = (...days) => days.filter(isDay).sort().pop() || "";
  function clean(raw, demo) {
    const r = raw && typeof raw === "object" ? raw : {};
    const P = [], K = kit(P), items = rowsWith(K, new Set());
    const sc = r.scope && typeof r.scope === "object" ? r.scope : {};
    const lines = (key, v) => (Array.isArray(v) ? v : []).map((x, i) => { const t = bi(x); return has(t) ? t : K.say(`scope.${key}[${i}]`, "", "沒有文字，沒有顯示。", "has no text; it is not shown."); }).filter(Boolean);
    if (r.status != null && r.status !== "set" && r.status !== "choosing") K.say("status", "", "只能是 choosing 或 set，現在當成 choosing。", "must be choosing or set; choosing is used.");
    const decide = K.day("decide", "", r.decide), status = r.status === "set" ? "set" : "choosing";
    const log = (Array.isArray(r.log) ? r.log : []).map((x, i) => { const o = x && typeof x === "object" ? x : {}, d = K.day(`log[${i}]`, "d", o.d), t = bi(o.t);
      if (!d || !has(t)) return K.say(`log[${i}]`, d ? "t" : "d", "要有日期和文字，這一筆沒有顯示。", "needs a day and a text; the entry is not shown."); return { d, t }; }).filter(Boolean).sort((a, b) => b.d.localeCompare(a.d));
    return {
      status, decide,
      // the day shown as "data as of": the newest day in the log (or the decision day once the topic is set), unless asof is later
      asof: newest(K.day("asof", "", r.asof), log.length ? log[0].d : "", status === "set" ? decide : ""),
      name: bi(r.name), line: bi(r.line), problem: bi(r.problem), approach: bi(r.approach),
      parts: items("parts", r.parts, x => ({ type: K.one(x.id, "type", x.type, TYPE, "all"), d: bi(x.d) })),
      unknowns: items("unknowns", r.unknowns, x => ({ how: bi(x.how), st: K.one(x.id, "st", x.st, UST, "open") })),
      claims: items("claims", r.claims, x => ({ evidence: bi(x.evidence), rq: K.ref(x.id, "rq", x.rq) })),
      scope: { yes: lines("yes", sc.yes), no: lines("no", sc.no) },
      candidates: items("candidates", r.candidates, x => ({ st: K.one(x.id, "st", x.st, CST, "in") })),
      log, problems: P, demo: !!demo
    };
  }

  // A MADE-UP topic, only ever shown with ?demo on project.html. It is not the team's project and no decision is implied.
  const SAMPLE = {
    status: "set", decide: "2027-01-23", asof: "2027-02-06",
    name: { zh: "銅離子感測菌（示範題目）", en: "A copper-sensing bacterium (sample topic)" },
    line: { zh: "讓養殖戶不用送驗，在池邊就能看出水裡的銅有沒有超標。", en: "Lets fish farmers see at the pond whether copper in the water is over the limit, without sending a sample to a lab." },
    problem: { zh: "養殖池常用硫酸銅除藻，銅過量會傷害魚蝦。現在要知道濃度只能送驗，等幾天才有結果，多數人就不驗了。", en: "Copper sulphate is widely used against algae in ponds, and too much of it harms fish and shrimp. Today the only way to know the level is a lab test that takes days, so most farmers do not test." },
    approach: { zh: "用大腸桿菌原有的銅感測系統 CueR，接上肉眼看得到的色素蛋白。水樣加進去，顏色深淺對應銅濃度，再用手機照片換算成數字。", en: "We take CueR, the copper sensor E. coli already has, and connect it to a pigment protein visible to the eye. Add a water sample and the depth of colour tracks the copper level; a phone photo turns it into a number." },
    parts: [
      { id: "A1", type: "wet", t: { zh: "感測元件", en: "Sensor" }, d: { zh: "CueR 與 PcopA 啟動子：銅越多，下游基因表現越強。", en: "CueR with the PcopA promoter: more copper, stronger downstream expression." } },
      { id: "A2", type: "wet", t: { zh: "顏色輸出", en: "Colour output" }, d: { zh: "色素蛋白，不需要儀器就能判讀。", en: "A pigment protein that can be read without an instrument." } },
      { id: "A3", type: "dry", t: { zh: "劑量反應模型", en: "Dose–response model" }, d: { zh: "預測偵測下限和需要等多久。", en: "Predicts the detection limit and how long to wait." } },
      { id: "A4", type: "dry", t: { zh: "手機判讀工具", en: "Phone reader" }, d: { zh: "照片的顏色換算成濃度。", en: "Turns the colour in a photo into a concentration." } },
      { id: "A5", type: "hp", t: { zh: "使用者訪談", en: "User interviews" }, d: { zh: "養殖戶和水質檢驗單位：他們現在怎麼做、需要多準。", en: "Fish farmers and water-testing labs: what they do today and how accurate it must be." } },
      { id: "A6", type: "wiki", t: { zh: "Wiki 與圖", en: "Wiki and figures" }, d: { zh: "設計、數據和訪談整理成可以被評審讀懂的頁面。", en: "Design, data and interviews turned into pages a judge can follow." } },
      { id: "A7", type: "all", t: { zh: "安全與封閉使用", en: "Safety and contained use" }, d: { zh: "菌只在密封管內使用，用完滅菌。", en: "The bacteria stay in a sealed tube and are killed after use." } }
    ],
    unknowns: [
      { id: "U1", st: "testing", t: { zh: "偵測下限夠不夠低？", en: "Is the detection limit low enough?" }, how: { zh: "做 0 到 100 µM 的劑量反應曲線，和養殖用水的建議上限比。", en: "Run a 0–100 µM dose–response curve and compare it with the advised limit for pond water." } },
      { id: "U2", st: "open", t: { zh: "池水裡其他金屬會不會干擾？", en: "Do other metals in pond water interfere?" }, how: { zh: "分別加鋅、鐵、銀測交叉反應，再測真實池水。", en: "Test cross-reaction with zinc, iron and silver, then real pond water." } },
      { id: "U3", st: "open", t: { zh: "養殖戶願意等幾個小時？", en: "How many hours will a farmer wait?" }, how: { zh: "訪談至少五位養殖戶。", en: "Interview at least five farmers." } },
      { id: "U4", st: "answered", t: { zh: "色素蛋白在 30°C 以上還會顯色嗎？", en: "Does the pigment still develop above 30°C?" }, how: { zh: "文獻和一次預試：會，但比較慢。", en: "Literature and one pilot run: yes, but more slowly." } }
    ],
    claims: [
      { id: "H1", rq: "RQ01", t: { zh: "CueR 對銅的專一性夠高。", en: "CueR is specific enough for copper." }, evidence: { zh: "三篇文獻的交叉反應數據；自己還沒測。", en: "Cross-reaction data in three papers; not yet tested by us." } },
      { id: "H2", t: { zh: "肉眼判讀比螢光更符合現場需求。", en: "Reading by eye fits field use better than fluorescence." }, evidence: { zh: "推論，還沒有訪談支持。", en: "An inference; no interview supports it yet." } }
    ],
    scope: {
      yes: [{ zh: "淡水養殖池的水樣", en: "Water from freshwater ponds" }, { zh: "只測銅", en: "Copper only" }, { zh: "實驗室內、密封管內測試", en: "Tests in the lab, in sealed tubes" }],
      no: [{ zh: "把菌放進環境", en: "Releasing bacteria into the environment" }, { zh: "海水和工業廢水", en: "Seawater and industrial effluent" }, { zh: "其他重金屬", en: "Other heavy metals" }]
    },
    candidates: [
      { id: "C1", st: "in", t: { zh: "水中重金屬感測", en: "Sensing heavy metals in water" } },
      { id: "C2", st: "in", t: { zh: "延長切花保鮮的益生菌", en: "A probiotic that keeps cut flowers fresh" } },
      { id: "C3", st: "out", t: { zh: "分解塑膠的酵素", en: "A plastic-degrading enzyme" } }
    ],
    log: [
      { d: "2027-02-06", t: { zh: "輸出從螢光蛋白改成色素蛋白，現場不需要儀器。", en: "Output changed from a fluorescent protein to a pigment, so no instrument is needed in the field." } },
      { d: "2027-01-23", t: { zh: "定題。", en: "Topic fixed." } }
    ]
  };

  const demoMode = () => (ON_PAGE && QS.has("demo") ? (QS.get("demo") === "choosing" ? "choosing" : "set") : "");
  function data() {
    const dm = demoMode();
    if (dm) return clean({ ...SAMPLE, status: dm, decide: dm === "choosing" ? (get(() => PROJECT.decide) || SAMPLE.decide) : SAMPLE.decide }, true);
    return clean(get(() => PROJECT), false);
  }
  function summary(day) {
    const d = data(), now = isDay(day) ? day : today();
    return {
      status: d.status, name: d.name, line: d.line, decide: d.decide, asof: d.asof,
      days: d.decide ? diff(now, d.decide) : null,
      counts: { parts: d.parts.length, unknowns: d.unknowns.length, open: d.unknowns.filter(u => u.st !== "answered").length, claims: d.claims.length,
        candidates: d.candidates.filter(c => c.st !== "out").length, log: d.log.length },
      demo: d.demo, href: "project.html"
    };
  }
  // problems(): what data/project.js holds that the page left out or changed, as [ { id, field, why: { zh, en } } ]
  window.HubProject = { get: data, summary, problems: () => data().problems.slice() };
  if (!ON_PAGE) return;

  // ---------- language: the hub's saved choice ----------
  const readLang = () => { const q = QS.get("lang"); if (q === "en" || q === "zh") return q; try { return localStorage.getItem("lang") === "en" ? "en" : "zh"; } catch (e) { return "zh"; } };
  let lang = readLang();
  const tx = (zh, en) => (lang === "zh" ? zh : en);
  const L = o => (o && typeof o === "object" ? o[lang] || o.zh || o.en || "" : typeof o === "string" ? o : "");
  const esc = s => String(s == null ? "" : s).replace(/[&<>"']/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
  const MON = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
  const WD = [["日", "Sun"], ["一", "Mon"], ["二", "Tue"], ["三", "Wed"], ["四", "Thu"], ["五", "Fri"], ["六", "Sat"]];
  const md = d => tx(`${+d.slice(5, 7)}/${+d.slice(8, 10)}`, `${+d.slice(8, 10)} ${MON[+d.slice(5, 7) - 1]}`);
  const full = d => { const w = WD[utc(d).getUTCDay()]; return tx(`${d.slice(0, 4)}/${+d.slice(5, 7)}/${+d.slice(8, 10)}（${w[0]}）`, `${w[1]} ${+d.slice(8, 10)} ${MON[+d.slice(5, 7) - 1]} ${d.slice(0, 4)}`); };
  // keep ?lang and ?now when moving to another hub page
  const keep = href => { const p = new URLSearchParams(); ["lang", "now"].forEach(k => { if (QS.get(k)) p.set(k, QS.get(k)); }); const s = p.toString(); if (!s) return href; const [u, h] = href.split("#"); return `${u}${u.includes("?") ? "&" : "?"}${s}${h ? "#" + h : ""}`; };
  const tName = k => L(TYPE[k] || TYPE.all);
  const pill = k => `<span class="p-type" style="--c:${(TYPE[k] || TYPE.all).c}"><i></i>${esc(L(SHORT[TYPE[k] ? k : "all"]))}</span>`;
  const ICON = { yes: '<svg viewBox="0 0 16 16" aria-hidden="true"><path d="M3.5 8.5l3 3 6-7"/></svg>', no: '<svg viewBox="0 0 16 16" aria-hidden="true"><path d="M4 4l8 8M12 4l-8 8"/></svg>' };
  const h2 = (t, side) => `<div class="p-h"><h2>${esc(t)}</h2>${side ? `<span>${side}</span>` : ""}</div>`;

  // ---------- optional neighbours ----------
  function taskCounts() {
    const T = get(() => TASKS), list = T && Array.isArray(T.tasks) ? T.tasks.filter(t => t && typeof t === "object") : null;
    if (!list) return null;
    const by = {}, part = {};
    list.forEach(t => {
      const ty = [].concat(t.type != null ? t.type : t.pl != null ? t.pl : t.tags != null ? t.tags : []).filter(k => TYPE[k]);
      ty.forEach(k => { by[k] = (by[k] || 0) + 1; });
      [].concat(t.part != null ? t.part : []).forEach(p => { if (typeof p === "string") part[p] = (part[p] || 0) + 1; });
    });
    return { n: list.length, by, part };
  }
  function decided(max) {
    const W = get(() => WEEKLY), posts = W && Array.isArray(W.posts) ? W.posts : [];
    const out = [];
    posts.filter(p => p && isDay(p.week) && Array.isArray(p.decided)).sort((a, b) => b.week.localeCompare(a.week)).forEach(p => p.decided.forEach(x => {
      const t = L(x && typeof x === "object" && x.t !== undefined ? x.t : x);
      if (t && out.length < max) out.push({ week: p.week, t });
    }));
    return out;
  }
  const decidedBlock = () => { const ds = decided(4); return ds.length ? `<section class="p-sec">${h2(tx("最近的決定", "Latest decisions"), `<a class="more" href="${keep("weekly.html")}">${tx("週報", "Weekly")} →</a>`)}
    <ol class="p-log">${ds.map(x => `<li><time datetime="${x.week}">${md(x.week)}</time><p><a href="${keep("weekly.html#" + x.week)}">${esc(x.t)}</a></p></li>`).join("")}</ol></section>` : ""; };
  const sampleNote = d => (d.demo ? `<p class="p-sample">${tx("示範資料：題目和內容都是虛構的。", "Sample data: the topic and everything about it are invented.")}</p>` : "");

  // ---------- choosing ----------
  function steps(d, NOW) {
    if (!d.decide) return [];
    const S = get(() => SEASON), from = add(d.decide, -56);   // the eight weeks before the decision
    const ns = (S && Array.isArray(S.nodes) ? S.nodes : []).filter(n => n && n.lane === "gate" && isDay(n.date) && n.date >= from && n.date <= d.decide && has(bi(n.t)))
      .map(n => ({ date: n.date, when: L(n.dl) || md(n.date), t: L(n.t), pass: L(n.pass), key: typeof n.n === "string" ? n.n : "" }));
    if (!ns.some(n => n.date === d.decide)) ns.push({ date: d.decide, when: md(d.decide), t: tx("定題", "Topic fixed"), pass: "", key: "", goal: true });
    ns.sort((a, b) => a.date.localeCompare(b.date));
    const next = ns.find(n => n.date >= NOW);
    ns.forEach(n => { n.past = n.date < NOW; n.next = n === next; });
    return ns;
  }
  function choosing(d, NOW) {
    const days = d.decide ? diff(NOW, d.decide) : null;
    const h1 = days == null ? tx("題目還沒定", "No topic yet")
      : days > 0 ? tx(`<b>${days}</b> 天後定題`, `Topic fixed in <b>${days}</b> ${days === 1 ? "day" : "days"}`)
      : days === 0 ? tx("今天定題", "The topic is fixed today") : tx("題目還沒定", "No topic yet");
    const lede = days == null ? "" : days >= 0 ? full(d.decide) : tx(`原定 ${full(d.decide)}，已過 ${-days} 天。`, `Planned for ${full(d.decide)}, ${-days} ${days === -1 ? "day" : "days"} ago.`);
    const st = steps(d, NOW);
    const live = d.candidates.filter(c => c.st !== "out").length;
    const R = get(() => RESEARCH), nSrc = R && Array.isArray(R.cards) ? R.cards.length : 0;
    return `<div class="wrap">
      <div class="p-hero"><p class="eyebrow">${tx("題目 · 選題中", "Project · choosing a topic")}</p><h1 class="h1 tn">${h1}</h1>${lede ? `<p class="lede">${esc(lede)}</p>` : ""}${sampleNote(d)}</div>
      ${st.length > 1 ? `<ol class="p-steps" aria-label="${tx("到定題之前", "Until the decision")}">${st.map(n => { const inner = `<time datetime="${n.date}">${esc(n.when)}</time><h3>${esc(n.t)}</h3>${n.pass ? `<p>${esc(n.pass)}</p>` : ""}`;
        return `<li class="${n.past ? "is-past" : ""}${n.next ? " is-next" : ""}${n.goal ? " is-goal" : ""}"${n.next ? ' aria-current="step"' : ""}>${n.key ? `<a href="${keep("calendar.html#" + encodeURIComponent(n.key))}">${inner}</a>` : `<div>${inner}</div>`}</li>`; }).join("")}</ol>` : ""}
      ${d.candidates.length ? `<section class="p-sec">${h2(tx("候選題目", "Candidate topics"), tx(`${live} 個還在`, `${live} still in`))}
        <ul class="p-cands">${d.candidates.map(c => `<li id="${esc(c.id)}" class="is-${c.st}"><code>${esc(c.id)}</code><h3>${esc(L(c.t))}</h3><span class="p-st p-st--${c.st}">${esc(tx(...CST[c.st]))}</span></li>`).join("")}</ul></section>` : ""}
      ${decidedBlock()}
      <p class="p-go"><a class="btn" href="${keep("research.html")}">${tx("研究看板", "Research board")}${nSrc ? `<span>${nSrc}</span>` : ""}</a><a class="btn btn--ghost" href="${keep("proposal.html")}">${tx("題目提案怎麼寫", "How to write the proposal")}</a><a class="btn btn--ghost" href="${keep("calendar.html")}">${tx("行事曆", "Calendar")}</a></p>
    </div>`;
  }

  // ---------- set ----------
  function project(d) {
    const tc = taskCounts();
    const R = get(() => RESEARCH), RQ = Object.fromEntries((R && Array.isArray(R.rqs) ? R.rqs : []).filter(q => q && q.id).map(q => [q.id, q]));
    const eyebrow = [tx("題目", "Project"), d.decide ? tx(`${md(d.decide)} 定題`, `fixed ${md(d.decide)}`) : "", d.asof ? tx(`資料截至 ${md(d.asof)}`, `Data as of ${md(d.asof)}`) : ""].filter(Boolean).join(" · ");
    const two = [["problem", tx("問題", "Problem")], ["approach", tx("做法", "Approach")]].filter(([k]) => has(d[k]));
    const used = TYPES.filter(t => d.parts.some(p => p.type === t.k));
    const typeLink = (t, inner) => (tc && tc.by[t.k] ? `<a href="${keep("tasks.html?type=" + t.k)}" style="--c:${t.c}">${inner}</a>` : `<span style="--c:${t.c}">${inner}</span>`);
    const nOpen = d.unknowns.filter(u => u.st !== "answered").length, nTest = d.unknowns.filter(u => u.st === "testing").length;
    const scope = [["yes", tx("這一季做", "In scope this season")], ["no", tx("這一季不做", "Out of scope")]].filter(([k]) => d.scope[k].length);
    return `<div class="wrap">
      <div class="p-hero"><p class="eyebrow">${esc(eyebrow)}</p><h1 class="h1">${esc(L(d.name)) || tx("題目", "Project")}</h1>${has(d.line) ? `<p class="lede">${esc(L(d.line))}</p>` : ""}${sampleNote(d)}</div>
      ${two.length ? `<div class="p-two p-two--${two.length}">${two.map(([k, l]) => `<section class="tile" id="${k}"><h2 class="p-k">${esc(l)}</h2><p>${esc(L(d[k]))}</p></section>`).join("")}</div>` : ""}
      ${d.parts.length ? `<section class="p-sec" id="parts">${h2(tx("系統的組成", "Parts of the system"), tc && tc.n ? `<a class="more" href="${keep("tasks.html")}">${tx(`${tc.n} 個任務`, `${tc.n} ${tc.n === 1 ? "task" : "tasks"}`)} →</a>` : tx(`${d.parts.length} 個部分`, `${d.parts.length} parts`))}
        <div class="p-mix" aria-hidden="true">${used.map(t => `<i style="flex:${d.parts.filter(p => p.type === t.k).length};--c:${t.c}"></i>`).join("")}</div>
        <p class="p-leg">${used.map(t => { const n = d.parts.filter(p => p.type === t.k).length, k = tc ? tc.by[t.k] || 0 : 0;
          return typeLink(t, `<i></i>${esc(L(t))} <b>${n}</b>${k ? `<small>${tx(`${k} 個任務`, `${k} ${k === 1 ? "task" : "tasks"}`)}</small>` : ""}`); }).join("")}</p>
        <ul class="p-parts">${d.parts.map(p => { const k = tc ? tc.part[p.id] || 0 : 0;
          return `<li id="${esc(p.id)}" style="--c:${TYPE[p.type].c}"><header>${pill(p.type)}<code>${esc(p.id)}</code></header><h3>${esc(L(p.t))}</h3>${has(p.d) ? `<p>${esc(L(p.d))}</p>` : ""}${k ? `<a class="p-tasks" href="${keep("tasks.html?part=" + encodeURIComponent(p.id))}">${tx(`${k} 個任務`, `${k} ${k === 1 ? "task" : "tasks"}`)} →</a>` : ""}</li>`; }).join("")}</ul></section>` : ""}
      ${d.unknowns.length || d.claims.length ? `<div class="p-two p-two--${(d.unknowns.length ? 1 : 0) + (d.claims.length ? 1 : 0)} p-sec">
        ${d.unknowns.length ? `<section id="unknowns">${h2(tx("還不知道的事", "What we do not know yet"), tx(`${nOpen} 個未解`, `${nOpen} open`) + (nTest ? `<i class="p-testing">${tx(`${nTest} 個測試中`, `${nTest} being tested`)}</i>` : ""))}
          <ol class="p-rows">${d.unknowns.map(u => `<li id="${esc(u.id)}"><header><code>${esc(u.id)}</code><span class="p-st p-st--${u.st}">${esc(tx(...UST[u.st]))}</span></header><h3>${esc(L(u.t))}</h3>${has(u.how) ? `<p><b>${tx("怎麼知道", "How we find out")}</b>${esc(L(u.how))}</p>` : ""}</li>`).join("")}</ol></section>` : ""}
        ${d.claims.length ? `<section id="claims">${h2(tx("目前的假設", "What we assume for now"), `${d.claims.length}`)}
          <ol class="p-rows">${d.claims.map(c => { const q = RQ[c.rq], qt = q ? L(q.q) : "";
            return `<li id="${esc(c.id)}"><header><code>${esc(c.id)}</code>${c.rq ? `<a class="p-rq" href="${keep("research.html?rq=" + encodeURIComponent(c.rq))}"${qt ? ` title="${esc(qt)}"` : ""}>${esc(c.rq)} →</a>` : ""}</header><h3>${esc(L(c.t))}</h3>${has(c.evidence) ? `<p><b>${tx("依據", "Based on")}</b>${esc(L(c.evidence))}</p>` : ""}</li>`; }).join("")}</ol></section>` : ""}
      </div>` : ""}
      ${scope.length ? `<section class="p-sec" id="scope">${h2(tx("範圍", "Scope"))}<div class="p-two p-two--${scope.length}">${scope.map(([k, l]) => `<div class="tile p-scope p-scope--${k}"><h3 class="p-k">${esc(l)}</h3><ul>${d.scope[k].map(x => `<li>${ICON[k]}<span>${esc(L(x))}</span></li>`).join("")}</ul></div>`).join("")}</div></section>` : ""}
      ${decidedBlock()}
      ${d.log.length ? `<section class="p-sec" id="log">${h2(tx("定義怎麼變的", "How the definition changed"))}<ol class="p-log">${d.log.map(x => `<li><time datetime="${x.d}">${md(x.d)}</time><p>${esc(L(x.t))}</p></li>`).join("")}</ol></section>` : ""}
    </div>`;
  }

  // ---------- render ----------
  const jump = () => { let id = ""; try { id = decodeURIComponent(location.hash.slice(1)); } catch (e) {} const t = id && document.getElementById(id); if (!t || !root.contains(t)) return;
    root.querySelectorAll(".is-hit").forEach(x => x.classList.remove("is-hit")); t.classList.add("is-hit"); hit = id; t.scrollIntoView({ block: "center" }); };
  let hit = "";
  const mark = () => { const t = hit && document.getElementById(hit); if (t && root.contains(t)) t.classList.add("is-hit"); };
  // Instructors only (index.html?staff stores gems27.staff on this device): what the page left out of the data file, and why.
  const staffNote = (list, demo) => { let on = false; try { on = localStorage.getItem("gems27.staff") === "1"; } catch (e) {}
    const w = root.querySelector(".wrap"); if (!on || demo || !w || !list.length) return;
    w.insertAdjacentHTML("beforeend", `<details class="staff-note" id="problems"><summary>${tx(`${list.length} 筆資料有問題`, `${list.length} data problem${list.length === 1 ? "" : "s"}`)}</summary><ul>${list.map(p => `<li><b>${esc([p.id, p.field].filter(Boolean).join(" · "))}</b>${esc(L(p.why))}</li>`).join("")}</ul></details>`); };
  const render = () => { draw(); staffNote(get(() => data().problems) || [], !!demoMode()); };
  const draw = () => { try { const d = data(); root.innerHTML = d.status === "set" ? project(d) : choosing(d, today()); }
    catch (e) { root.innerHTML = `<div class="wrap"><div class="p-hero"><h1 class="h1">${tx("題目", "Project")}</h1><p class="lede">${tx("資料讀不到。", "The data could not be read.")}</p></div></div>`; } };
  document.addEventListener("click", e => { const b = e.target.closest && e.target.closest("[data-lang]"); if (b && (b.dataset.lang === "zh" || b.dataset.lang === "en")) { lang = b.dataset.lang; render(); mark(); } });
  addEventListener("hashchange", jump);
  render(); jump();
})();
