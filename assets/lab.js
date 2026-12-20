// Lab page (lab.html). Renders into <section id="page">, outside hub.js's #main.
// Data: data/lab.js (LAB, hand-edited). Optional, all read defensively: LINKS (checklist links), TRAINING (module names),
// TASKS (task titles), GEMSCal + CAL_* (the next lab entries on the calendar). No requests. No person's name is ever shown here.
// Also exposes window.HubLab = { protocols(), summary(today) } for other pages (Today card, search).
// lab.html?demo shows made-up content (SAMPLE below) so the filled-in layout can be previewed.
(() => {
  "use strict";
  const root = document.getElementById("page");
  const ON_PAGE = !!root && document.body.dataset.page === "lab";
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
  const STAGES = [["asked", "已提出", "Asked"], ["ordered", "已下單", "Ordered"], ["shipped", "運送中", "Shipped"], ["arrived", "已到貨", "Arrived"]].map(([k, zh, en]) => ({ k, zh, en }));
  const STAGE = Object.fromEntries(STAGES.map(s => [s.k, s]));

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
    const plain = (key, list, f) => (Array.isArray(list) ? list : []).map((x, i) => { const o = x && typeof x === "object" ? x : {}, t = bi(o.t);
      return has(t) ? { t, ...f(o, `${key}[${i}]`) } : K.say(`${key}[${i}]`, "t", "沒有文字，這一列沒有顯示。", "has no text; the row is not shown."); }).filter(Boolean);
    const protocols = items("protocols", r.protocols, x => ({ type: K.one(x.id, "type", x.type, TYPE, "all"), use: bi(x.use), v: typeof x.v === "number" ? String(x.v) : str(x.v).slice(0, 12), updated: K.day(x.id, "updated", x.updated),
      checked: x.checked === true, time: bi(x.time), link: K.web(x.id, "link", x.link), train: K.ref(x.id, "train", x.train), tasks: K.refs(x.id, "tasks", x.tasks) }));
    return {
      // asof, or a protocol's `updated` when that is later
      asof: newest(K.day("asof", "", r.asof), ...protocols.map(p => p.updated)),
      rules: plain("rules", r.rules, x => ({ why: bi(x.why) })),
      before: plain("before", r.before, (x, at) => ({ link: url(x.link) || K.ref(at, "link", x.link), train: K.ref(at, "train", x.train) })),
      protocols,
      gear: items("gear", r.gear, x => ({ where: bi(x.where), book: bi(x.book), note: bi(x.note) })),
      orders: items("orders", r.orders, x => ({ st: K.one(x.id, "st", x.st, STAGE, "asked"), need: K.day(x.id, "need", x.need), eta: K.day(x.id, "eta", x.eta), for: K.ref(x.id, "for", x.for) })),
      problems: P, demo: !!demo
    };
  }

  // MADE-UP content, only ever shown with ?demo on lab.html. These are not the lab's real rules, protocols, equipment or orders.
  const sample = now => ({
    asof: now,
    rules: [
      { t: { zh: "通過安全考才能進實驗室。", en: "Pass the safety exam before you enter the lab." }, why: { zh: "沒有例外，包含只是來看的人。", en: "No exceptions, including people who only come to watch." } },
      { t: { zh: "實驗衣、長褲、包鞋，長髮綁起來。", en: "Lab coat, long trousers, closed shoes, long hair tied back." }, why: { zh: "潑濺最常碰到的是腳和小腿。", en: "Spills most often reach feet and lower legs." } },
      { t: { zh: "實驗室裡不吃不喝。", en: "No food or drink in the lab." }, why: { zh: "", en: "" } },
      { t: { zh: "做之前先讀完 protocol，不確定就問。", en: "Read the whole protocol first; ask when unsure." }, why: { zh: "多數失敗來自跳過一行。", en: "Most failed runs come from one skipped line." } },
      { t: { zh: "離開前：桌面清空、廢棄物分類、洗手。", en: "Before you leave: clear the bench, sort the waste, wash your hands." }, why: { zh: "", en: "" } }
    ],
    before: [
      { t: { zh: "讀完實驗室安全手冊", en: "Read the lab safety handbook" }, link: "handbook" },
      { t: { zh: "通過安全考", en: "Pass the safety exam" }, train: "safety" },
      { t: { zh: "練過一次微量吸管", en: "Practise pipetting once" }, train: "pipette" },
      { t: { zh: "讀完第一次值班要用的 protocol", en: "Read the protocol for your first shift" } },
      { t: { zh: "在行事曆上確認自己的時段", en: "Check your slot on the calendar" } }
    ],
    protocols: [
      { id: "P01", type: "wet", t: { zh: "熱休克轉形", en: "Heat-shock transformation" }, use: { zh: "把質體送進勝任細胞", en: "Getting a plasmid into competent cells" }, v: "1.2", updated: add(now, -9), checked: true, time: { zh: "約 2 小時，隔天看菌落", en: "About 2 h, colonies next day" }, link: "https://example.org/sample-protocol", train: "safety", tasks: ["K001"] },
      { id: "P02", type: "wet", t: { zh: "質體小量抽取", en: "Plasmid miniprep" }, use: { zh: "從過夜菌液取出質體", en: "Taking plasmid out of an overnight culture" }, v: "1.0", updated: add(now, -30), checked: true, time: { zh: "約 1 小時", en: "About 1 h" }, link: "https://example.org/sample-protocol" },
      { id: "P03", type: "wet", t: { zh: "菌落 PCR", en: "Colony PCR" }, use: { zh: "確認菌落帶有正確的插入片段", en: "Checking a colony carries the right insert" }, v: "0.3", updated: add(now, -3), time: { zh: "約 3 小時", en: "About 3 h" }, link: "https://example.org/sample-protocol", train: "pcr" },
      { id: "P04", type: "wet", t: { zh: "洋菜膠電泳", en: "Agarose gel electrophoresis" }, use: { zh: "看 DNA 片段的大小", en: "Seeing the size of DNA fragments" }, v: "1.1", updated: add(now, -21), checked: true, time: { zh: "約 1.5 小時", en: "About 1.5 h" }, link: "https://example.org/sample-protocol" },
      { id: "P05", type: "dry", t: { zh: "盤式判讀儀數據整理", en: "Plate-reader data clean-up" }, use: { zh: "把原始讀值整理成可以畫圖的表", en: "Turning raw readings into a table you can plot" }, v: "0.1", updated: add(now, -2) },
      { id: "P06", type: "all", t: { zh: "實驗紀錄怎麼寫", en: "How to write a lab record" }, use: { zh: "每次值班結束前", en: "At the end of every shift" }, v: "1.0", updated: add(now, -40), checked: true, link: "https://example.org/sample-protocol" }
    ],
    gear: [
      { id: "G01", t: { zh: "PCR 機", en: "Thermocycler" }, where: { zh: "A 桌", en: "Bench A" }, book: { zh: "在行事曆的實驗室時段註明", en: "Say so in your lab slot on the calendar" }, note: { zh: "跑完把樣品取走，不要留過夜。", en: "Take your samples out when the run ends; do not leave them overnight." } },
      { id: "G02", t: { zh: "桌上型離心機", en: "Benchtop centrifuge" }, where: { zh: "B 桌", en: "Bench B" }, book: null, note: { zh: "管子一定要對稱放。", en: "Always balance the tubes." } },
      { id: "G03", t: { zh: "37°C 培養箱", en: "37°C incubator" }, where: { zh: "水槽旁", en: "Next to the sink" }, book: null, note: { zh: "培養皿標上日期和代號。", en: "Label plates with the date and a code." } },
      { id: "G04", t: { zh: "盤式判讀儀", en: "Plate reader" }, where: { zh: "儀器室", en: "Instrument room" }, book: { zh: "三天前提出", en: "Ask three days ahead" }, note: { zh: "", en: "" } }
    ],
    orders: [
      { id: "O01", t: { zh: "引子（第一批）", en: "Primers (first batch)" }, st: "arrived", need: add(now, -6), eta: add(now, -8), for: "K001" },
      { id: "O02", t: { zh: "合成基因片段", en: "Synthesised gene fragments" }, st: "shipped", need: add(now, 5), eta: add(now, 3) },
      { id: "O03", t: { zh: "勝任細胞", en: "Competent cells" }, st: "ordered", need: add(now, -2), eta: add(now, 4) },
      { id: "O04", t: { zh: "限制酶", en: "Restriction enzymes" }, st: "ordered", need: add(now, 9), eta: add(now, 12) },
      { id: "O05", t: { zh: "96 孔盤", en: "96-well plates" }, st: "asked", need: add(now, 14) }
    ],
    shifts: [
      { date: add(now, 2), start: "09:00", end: "12:00", group: "wet", where: "GEMS Lab" },
      { date: add(now, 4), start: "13:00", end: "17:00", group: "wet", where: "GEMS Lab" }
    ]
  });

  const DEMO = ON_PAGE && QS.has("demo");
  const data = () => (DEMO ? clean(sample(today()), true) : clean(get(() => LAB), false));
  const orderLate = (o, now) => (o.st !== "arrived" && o.need && o.need < now ? diff(o.need, now) : 0);
  function summary(day) {
    const d = data(), now = isDay(day) ? day : today();
    const orders = Object.fromEntries(STAGES.map(s => [s.k, d.orders.filter(o => o.st === s.k).length]));
    return { asof: d.asof, protocols: d.protocols.length, checked: d.protocols.filter(p => p.checked).length, gear: d.gear.length, rules: d.rules.length, before: d.before.length,
      orders, waiting: d.orders.length - orders.arrived, late: d.orders.filter(o => orderLate(o, now)).length,
      empty: !(d.rules.length || d.before.length || d.protocols.length || d.gear.length || d.orders.length), demo: d.demo, href: "lab.html" };
  }
  // problems(): what data/lab.js holds that the page left out or changed, as [ { id, field, why: { zh, en } } ]
  window.HubLab = { protocols: () => data().protocols, summary, problems: () => data().problems.slice() };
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
  const mdw = d => { const w = WD[utc(d).getUTCDay()]; return tx(`${md(d)}（${w[0]}）`, `${w[1]} ${md(d)}`); };
  const keep = href => { const p = new URLSearchParams(); ["lang", "now"].forEach(k => { if (QS.get(k)) p.set(k, QS.get(k)); }); const s = p.toString(); if (!s) return href; const [u, h] = href.split("#"); return `${u}${u.includes("?") ? "&" : "?"}${s}${h ? "#" + h : ""}`; };
  const pill = k => `<span class="l-type" style="--c:${(TYPE[k] || TYPE.all).c}"><i></i>${esc(L(SHORT[TYPE[k] ? k : "all"]))}</span>`;
  const h2 = (t, side) => `<div class="l-h"><h2>${esc(t)}</h2>${side ? `<span>${side}</span>` : ""}</div>`;
  const TICK = '<svg viewBox="0 0 16 16" aria-hidden="true"><path d="M3.5 8.5l3 3 6-7"/></svg>';

  // ---------- optional neighbours ----------
  const linkOf = v => { if (!v) return null; if (/^https:/i.test(v)) return { href: v, ext: true };
    const Ls = get(() => LINKS), x = (Array.isArray(Ls) ? Ls : []).find(k => k && k.id === v), u = x && url(x.url);
    return u ? { href: u, ext: true, t: L(bi(x.t)) } : { href: keep("links.html"), ext: false, t: x ? L(bi(x.t)) : "" }; };
  const mods = () => { const T = get(() => TRAINING), list = T && (Array.isArray(T) ? T : Array.isArray(T.modules) ? T.modules : Array.isArray(T.items) ? T.items : null);
    return list ? Object.fromEntries(list.filter(m => m && idOk(m.id)).map(m => [m.id, L(bi(m.t || m.name)) || m.id])) : null; };
  const trainChip = (id, M) => (id ? (M ? `<a class="l-chip" href="${keep("training.html#" + encodeURIComponent(id))}">${tx("訓練", "Training")} · ${esc(M[id] || id)}</a>` : `<span class="l-chip">${tx("訓練", "Training")} · ${esc(id)}</span>`) : "");
  const taskMap = () => { let list = null; try { const H = window.HubTasks; list = H && typeof H.list === "function" ? H.list() : null; } catch (e) {}   // the checked list when assets/tasks.js is loaded, else the raw file
    if (!list || !list.length) { const T = get(() => TASKS); list = T && Array.isArray(T.tasks) ? T.tasks : null; }
    return list ? Object.fromEntries(list.filter(t => t && idOk(t.id)).map(t => [t.id, L(bi(t.t))])) : null; };
  const taskChip = (id, K) => (id ? (K ? `<a class="l-chip" href="${keep("tasks.html#" + encodeURIComponent(id))}"${K[id] ? ` title="${esc(id)}"` : ""}>${esc(K[id] || id)}</a>` : `<span class="l-chip">${esc(id)}</span>`) : "");
  // the next lab entries on the calendar: time, title and place only, never who
  function nextLab(now, d) {
    const C = get(() => GEMSCal); if (!C || typeof C.build !== "function") return [];
    try {
      const R = get(() => ROADMAP);
      const src = d.demo ? { shifts: sample(now).shifts } : { events: get(() => CAL_EVENTS) || [], repeats: get(() => CAL_REPEATS) || [], shifts: get(() => CAL_SHIFTS) || [] };
      const evs = (C.build({ ...src, tasks: R && Array.isArray(R.tasks) ? R.tasks : [] }).events || []).filter(e => e && e.kind === "lab" && isDay(e.d) && e.e >= now).slice(0, 3);
      return evs.map(e => ({ d: e.d < now ? now : e.d, s: e.s || "", f: e.f || "", t: typeof C.title === "function" ? C.title(e, lang) : L(bi(e.t)), where: L(bi(e.where)), href: d.demo ? keep("calendar.html") : keep("calendar.html#" + encodeURIComponent(e.key)), tentative: !!e.tentative }));
    } catch (e) { return []; }
  }

  // ---------- state ----------
  const S = { q: "", type: "*", checked: false, hit: "" };
  const KEY = "gems27.lab";
  let ticks = new Set();
  if (!DEMO) try { const v = JSON.parse(localStorage.getItem(KEY)); if (v && Array.isArray(v.done)) ticks = new Set(v.done.filter(x => typeof x === "string")); } catch (e) {}
  const saveTicks = () => { if (!DEMO) try { localStorage.setItem(KEY, JSON.stringify({ done: [...ticks] })); } catch (e) {} };
  const tickKey = b => b.t.zh || b.t.en;

  // ---------- pieces ----------
  const norm = s => String(s).toLowerCase();
  const shown = d => { const q = norm(S.q.trim()); return d.protocols.filter(p => (S.type === "*" || p.type === S.type) && (!S.checked || p.checked)
    && (!q || [p.id, p.t.zh, p.t.en, p.use.zh, p.use.en, p.train, ...p.tasks].some(x => norm(x).includes(q)))); };
  function protoRows(d) {
    const M = mods(), K = taskMap(), list = shown(d);
    if (!list.length) return `<li class="l-none">${tx("沒有符合的 protocol。", "No protocol matches.")}</li>`;
    return list.map(p => `<li id="${esc(p.id)}"${S.hit === p.id ? ' class="is-hit"' : ""}><code>${esc(p.id)}</code>
      <div><h3>${p.link ? `<a href="${esc(p.link)}" target="_blank" rel="noopener">${esc(L(p.t))}</a>` : esc(L(p.t))}${has(p.use) ? `<span>${esc(L(p.use))}</span>` : ""}</h3>
        <p>${pill(p.type)}${p.v ? `<span class="tn">v${esc(p.v)}</span>` : ""}${p.updated ? `<span class="tn">${tx(`${md(p.updated)} 更新`, `updated ${md(p.updated)}`)}</span>` : ""}${has(p.time) ? `<span>${esc(L(p.time))}</span>` : ""}${trainChip(p.train, M)}${p.tasks.map(t => taskChip(t, K)).join("")}</p></div>
      <div class="l-side">${p.checked ? `<span class="l-ok">${TICK}${tx("跑成功過", "Run successfully")}</span>` : `<span class="l-draft">${tx("還沒驗證", "Not yet run")}</span>`}${p.link ? `<a class="l-open" href="${esc(p.link)}" target="_blank" rel="noopener" aria-label="${esc(tx("打開", "Open") + " " + L(p.t))}">${tx("打開", "Open")} ↗</a>` : `<span class="l-nolink">${tx("文件還沒寫", "Not written yet")}</span>`}</div></li>`).join("");
  }
  const count = d => { const n = shown(d).length; return n === d.protocols.length ? tx(`${n} 份`, `${n}`) : tx(`${n} / ${d.protocols.length} 份`, `${n} of ${d.protocols.length}`); };

  function page(d, NOW) {
    const empty = !(d.rules.length || d.before.length || d.protocols.length || d.gear.length || d.orders.length);
    const eyebrow = d.asof ? tx(`資料截至 ${md(d.asof)}`, `Data as of ${md(d.asof)}`) : "";
    const sampleNote = d.demo ? `<p class="l-sample">${tx("示範資料：規則、protocol、設備和訂單都是虛構的。", "Sample data: every rule, protocol, piece of equipment and order is invented.")}</p>` : "";
    const lab = nextLab(NOW, d);
    const nextBlock = lab.length ? `<section class="l-sec" id="next">${h2(tx("接下來的實驗室時段", "Next lab sessions"), `<a class="more" href="${keep("calendar.html")}">${tx("行事曆", "Calendar")} →</a>`)}
      <ol class="l-next">${lab.map(e => `<li><a href="${e.href}"><time datetime="${e.d}">${esc(mdw(e.d))}</time><b class="tn">${e.s ? esc(e.s + (e.f ? "–" + e.f : "")) : tx("整天", "All day")}</b><span>${esc(e.t)}${e.where ? ` · ${esc(e.where)}` : ""}${e.tentative ? ` · ${tx("暫定", "tentative")}` : ""}</span></a></li>`).join("")}</ol></section>` : "";
    if (empty) return `<div class="wrap"><div class="l-hero">${eyebrow ? `<p class="eyebrow">${esc(eyebrow)}</p>` : ""}<h1 class="h1">Lab</h1>
      <p class="lede">${tx("規則、protocol 和設備還沒放上來。", "The rules, protocols and equipment are not up yet.")}</p>${sampleNote}</div>
      ${nextBlock}<p class="l-go"><a class="btn btn--ghost" href="${keep("calendar.html")}">${tx("行事曆", "Calendar")}</a></p></div>`;

    const M = mods();
    const nDone = d.before.filter(b => ticks.has(tickKey(b))).length;
    const before = d.before.length ? `<section class="tile" id="before">${h2(tx("第一次值班前", "Before your first shift"), `<span class="tn" data-n>${nDone} / ${d.before.length}</span>`)}
      <ol class="l-check">${d.before.map((b, i) => { const lk = linkOf(b.link), on = ticks.has(tickKey(b));
        return `<li><button data-tick="${i}" aria-pressed="${on}" aria-label="${esc(L(b.t))}">${TICK}</button><div><p>${esc(L(b.t))}</p>${lk || b.train ? `<small>${lk ? `<a class="l-chip" href="${esc(lk.href)}"${lk.ext ? ' target="_blank" rel="noopener"' : ""}>${esc(lk.t || tx("連結", "Link"))} ${lk.ext ? "↗" : "→"}</a>` : ""}${trainChip(b.train, M)}</small>` : ""}</div></li>`; }).join("")}</ol></section>` : "";
    const rules = d.rules.length ? `<section class="tile" id="rules">${h2(tx("規則", "Rules"))}<ol class="l-rules">${d.rules.map((r, i) => `<li><b class="tn">${i + 1}</b><div><p>${esc(L(r.t))}</p>${has(r.why) ? `<small>${esc(L(r.why))}</small>` : ""}</div></li>`).join("")}</ol></section>` : "";

    const types = TYPES.filter(t => d.protocols.some(p => p.type === t.k)), nChecked = d.protocols.filter(p => p.checked).length;
    const protocols = d.protocols.length ? `<section class="l-sec" id="protocols">${h2("Protocols", `<span data-count>${count(d)}</span>`)}
      <div class="l-bar"><input class="l-find" type="search" data-q value="${esc(S.q)}" placeholder="${tx("搜尋：名稱、用途、編號", "Search: name, use, ID")}" aria-label="${tx("搜尋 protocol", "Search protocols")}" autocomplete="off">
        ${types.length > 1 ? `<div class="l-seg" role="group" aria-label="${tx("工作類型", "Type of work")}">${[["*", tx("全部", "All")], ...types.map(t => [t.k, L(SHORT[t.k])])].map(([k, l]) => `<button data-type="${k}" aria-pressed="${S.type === k}">${esc(l)}</button>`).join("")}</div>` : ""}
        ${nChecked && nChecked < d.protocols.length ? `<button class="l-tog" data-checked aria-pressed="${S.checked}">${tx("只看跑成功過的", "Only run successfully")}</button>` : ""}</div>
      <ul class="l-protos" data-list>${protoRows(d)}</ul></section>` : "";

    const gear = d.gear.length ? `<section class="l-sec" id="gear">${h2(tx("設備", "Equipment"), `${d.gear.length}`)}
      <ul class="l-gear">${d.gear.map(g => `<li id="${esc(g.id)}"><header><h3>${esc(L(g.t))}</h3><code>${esc(g.id)}</code></header>
        <dl>${has(g.where) ? `<div><dt>${tx("位置", "Where")}</dt><dd>${esc(L(g.where))}</dd></div>` : ""}<div><dt>${tx("預約", "Booking")}</dt><dd>${has(g.book) ? esc(L(g.book)) : tx("不用預約", "No booking needed")}</dd></div></dl>
        ${has(g.note) ? `<p>${esc(L(g.note))}</p>` : ""}</li>`).join("")}</ul></section>` : "";

    const K = taskMap(), nLate = d.orders.filter(o => orderLate(o, NOW)).length;
    const orders = d.orders.length ? `<section class="l-sec" id="orders">${h2(tx("訂單", "Orders"), nLate ? `<span class="l-late">${tx(`${nLate} 項已過需要日`, `${nLate} past the day needed`)}</span>` : tx("都在時間內", "All on time"))}
      <ol class="l-pipe">${STAGES.map((s, i) => { const os = d.orders.filter(o => o.st === s.k).sort((a, b) => (a.need || "9").localeCompare(b.need || "9"));
        return `<li class="${os.length ? "" : "is-empty"}"><h3><i>${i + 1}</i>${esc(L(s))}<span class="tn">${os.length}</span></h3>
          <ul>${os.map(o => { const late = orderLate(o, NOW), slip = !late && o.st !== "arrived" && o.need && o.eta && o.eta > o.need ? diff(o.need, o.eta) : 0;
            return `<li id="${esc(o.id)}"${late ? ' class="is-late"' : ""}><p>${esc(L(o.t))}</p>
              <small>${[o.st === "arrived" ? "" : o.need ? tx(`${md(o.need)} 要用`, `needed ${md(o.need)}`) : "", o.st !== "arrived" && o.eta ? tx(`預計 ${md(o.eta)} 到`, `due ${md(o.eta)}`) : ""].filter(Boolean).join(" · ")}${taskChip(o.for, K)}</small>
              ${late ? `<b class="l-late">${tx(`晚了 ${late} 天`, `${late} ${late === 1 ? "day" : "days"} late`)}</b>` : slip ? `<b class="l-slip">${tx(`會晚 ${slip} 天到`, `will arrive ${slip} ${slip === 1 ? "day" : "days"} late`)}</b>` : ""}</li>`; }).join("")}</ul></li>`; }).join("")}</ol></section>` : "";

    return `<div class="wrap">
      <div class="l-hero">${eyebrow ? `<p class="eyebrow">${esc(eyebrow)}</p>` : ""}<h1 class="h1">Lab</h1>${sampleNote}</div>
      ${before || rules ? `<div class="l-two l-two--${(before ? 1 : 0) + (rules ? 1 : 0)}">${before}${rules}</div>` : ""}
      ${nextBlock}${protocols}${gear}${orders}
    </div>`;
  }

  // ---------- render and events ----------
  let D = null;
  // Instructors only (index.html?staff stores gems27.staff on this device): what the page left out of the data file, and why.
  const staffNote = (list, demo) => { let on = false; try { on = localStorage.getItem("gems27.staff") === "1"; } catch (e) {}
    const w = root.querySelector(".wrap"); if (!on || demo || !w || !list.length) return;
    w.insertAdjacentHTML("beforeend", `<details class="staff-note" id="problems"><summary>${tx(`${list.length} 筆資料有問題`, `${list.length} data problem${list.length === 1 ? "" : "s"}`)}</summary><ul>${list.map(p => `<li><b>${esc([p.id, p.field].filter(Boolean).join(" · "))}</b>${esc(L(p.why))}</li>`).join("")}</ul></details>`); };
  const render = () => { draw(); staffNote(D ? D.problems : [], DEMO); };
  const draw = () => { try { D = data(); root.innerHTML = page(D, today()); }
    catch (e) { D = null; root.innerHTML = `<div class="wrap"><div class="l-hero"><h1 class="h1">Lab</h1><p class="lede">${tx("資料讀不到。", "The data could not be read.")}</p></div></div>`; } };
  const relist = () => { const l = root.querySelector("[data-list]"), c = root.querySelector("[data-count]"); if (l && D) l.innerHTML = protoRows(D); if (c && D) c.textContent = count(D); };
  const jump = () => { let id = ""; try { id = decodeURIComponent(location.hash.slice(1)); } catch (e) {} if (!id || !D) return;
    if (D.protocols.some(p => p.id === id)) { S.q = ""; S.type = "*"; S.checked = false; S.hit = id; render(); } else S.hit = "";
    const t = document.getElementById(id); if (!t || !root.contains(t)) return;
    root.querySelectorAll(".is-hit").forEach(x => x.classList.remove("is-hit")); if (t.tagName === "LI") { t.classList.add("is-hit"); hit = id; } t.scrollIntoView({ block: "center" }); };
  let hit = "";
  const mark = () => { const t = hit && document.getElementById(hit); if (t && root.contains(t)) t.classList.add("is-hit"); };
  root.addEventListener("click", e => {
    const b = e.target.closest("[data-type],[data-checked],[data-tick]"); if (!b || !D) return;
    if (b.dataset.type) { S.type = b.dataset.type; root.querySelectorAll("[data-type]").forEach(x => x.setAttribute("aria-pressed", x.dataset.type === S.type)); relist(); }
    else if ("checked" in b.dataset) { S.checked = !S.checked; b.setAttribute("aria-pressed", S.checked); relist(); }
    else if (b.dataset.tick) { const it = D.before[+b.dataset.tick]; if (!it) return; const k = tickKey(it); ticks.has(k) ? ticks.delete(k) : ticks.add(k); saveTicks();
      b.setAttribute("aria-pressed", ticks.has(k)); const n = root.querySelector("[data-n]"); if (n) n.textContent = `${D.before.filter(x => ticks.has(tickKey(x))).length} / ${D.before.length}`; }
  });
  root.addEventListener("input", e => { if (e.target.dataset && "q" in e.target.dataset) { S.q = e.target.value; relist(); } });
  document.addEventListener("click", e => { const b = e.target.closest && e.target.closest("[data-lang]"); if (b && (b.dataset.lang === "zh" || b.dataset.lang === "en")) { lang = b.dataset.lang; render(); mark(); } });
  addEventListener("hashchange", jump);
  render(); jump();
  // assets/tasks.js or a data file may load after this script: draw once more when everything is in
  if (document.readyState !== "complete") addEventListener("load", () => { render(); mark(); });
})();
