// Deliverables page (deliverables.html). Renders into <section id="page">, outside hub.js's #main.
// Data: data/deliverables.js (DELIVERABLES, hand-edited). Optional, all read defensively: SEASON (milestone dates, seat names,
// the Wiki freeze), TASKS (task titles). No requests. An owner is a seat code; no person's name is ever shown here.
// Also exposes window.HubDeliverables = { items(), summary(today) } for other pages (Today card, search).
// deliverables.html?demo shows made-up content (SAMPLE below). The sample is not the iGEM rules of any year.
(() => {
  "use strict";
  const root = document.getElementById("page");
  const ON_PAGE = !!root && document.body.dataset.page === "deliverables";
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
  const KINDS = [["medal", "獎牌", "Medal"], ["prize", "特別獎", "Special prize"], ["wiki", "Wiki 頁面", "Wiki pages"], ["form", "表單", "Forms"], ["media", "影片", "Video"]].map(([k, zh, en]) => ({ k, zh, en }));
  const KIND = Object.fromEntries(KINDS.map(k => [k.k, k]));
  // the same words and colours as the Roadmap (assets/core.js ST)
  const STS = [["todo", "未開始", "Not started", "#C7C7CC"], ["doing", "進行中", "In progress", "#0167EF"], ["stuck", "卡住", "Stuck", "#D93036"], ["done", "完成", "Done", "#00B87A"]].map(([k, zh, en, c]) => ({ k, zh, en, c }));
  const ST = Object.fromEntries(STS.map(s => [s.k, s]));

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
  const local = v => (typeof v === "string" && /^[\w-]+\.html([?#][^\s<>"']*)?$/.test(v.trim()) ? v.trim() : "");
  const nodes = () => { const S = get(() => SEASON); return (S && Array.isArray(S.nodes) ? S.nodes : []).filter(n => n && typeof n.n === "string" && isDay(n.date)); };
  function clean(raw, demo) {
    const r = raw && typeof raw === "object" ? raw : {};
    const NODE = Object.fromEntries(nodes().map(n => [n.n, n]));
    const P = [], K = kit(P), seen = new Set(), items = rowsWith(K, seen);
    const groups = items("groups", r.groups, g => (KIND[g.kind] ? { kind: g.kind, goal: g.goal !== false } : K.say(g.id, "kind", "kind 只能是 medal、prize、wiki、form、media；這一組沒有顯示。", "kind must be medal, prize, wiki, form or media; the group is not shown.")));
    const GROUP = new Set(groups.map(g => g.id));
    const list = items("items", r.items, x => {
      if (!GROUP.has(x.group)) return K.say(x.id, "group", "不是 groups 裡的編號，這一筆沒有顯示。", "is not an id in groups; the item is not shown.");
      const n = !isDay(x.due) && typeof x.due === "string" ? NODE[x.due] : null;
      if (x.due != null && x.due !== "" && !isDay(x.due) && !n) K.say(x.id, "due", "不是日期，也不是 data/season.js 的里程碑編號，沒有顯示。", "is neither a date nor a milestone id in data/season.js; it is not shown.");
      const ev = url(x.evidence) || local(x.evidence);
      if (!ev && x.evidence != null && x.evidence !== "") K.say(x.id, "evidence", "不是 https:// 網址，也不是站內頁面，沒有顯示。", "is neither an https:// address nor a page of this hub; it is not shown.");
      return { group: x.group, need: bi(x.need), type: K.one(x.id, "type", x.type, TYPE, "all"), owner: K.ref(x.id, "owner", x.owner),
        due: isDay(x.due) ? x.due : n ? n.date : "", node: n ? n.n : "", st: K.one(x.id, "st", x.st, ST, "todo"),
        evidence: ev, tasks: K.refs(x.id, "tasks", x.tasks), page: str(x.page).slice(0, 60) };
    }).map(({ id, group, t, ...rest }) => ({ id, group, t, ...rest }));
    const src = r.source && typeof r.source === "object" ? r.source : {};
    return { asof: K.day("asof", "", r.asof), source: { t: bi(src.t), url: K.web("source", "url", src.url) }, groups: groups.map(g => ({ id: g.id, kind: g.kind, t: g.t, goal: g.goal })), items: list, problems: P, demo: !!demo };
  }

  // MADE-UP content, only ever shown with ?demo on deliverables.html. The groups and items are placeholders:
  // they are not the medal criteria, prizes or forms of iGEM 2027 or of any other year.
  const sample = now => ({
    asof: now, source: { t: { zh: "官方條件頁（示範，沒有連結）", en: "Official criteria page (sample, no link)" }, url: "" },
    groups: [
      { id: "demo-medal-1", kind: "medal", t: { zh: "示範獎牌 A", en: "Sample medal A" } },
      { id: "demo-medal-2", kind: "medal", t: { zh: "示範獎牌 B", en: "Sample medal B" } },
      { id: "demo-prize-1", kind: "prize", t: { zh: "示範特別獎 X", en: "Sample special prize X" } },
      { id: "demo-wiki", kind: "wiki", t: { zh: "Wiki 頁面（示範）", en: "Wiki pages (sample)" } },
      { id: "demo-form", kind: "form", t: { zh: "表單（示範）", en: "Forms (sample)" } },
      { id: "demo-media", kind: "media", t: { zh: "影片（示範）", en: "Video (sample)" } },
      { id: "demo-prize-2", kind: "prize", goal: false, t: { zh: "示範特別獎 Y", en: "Sample special prize Y" } }
    ],
    items: [
      { id: "D001", group: "demo-medal-1", st: "done", type: "wiki", owner: "WKL", due: add(now, -20), t: { zh: "示範條件 A1", en: "Sample criterion A1" }, need: { zh: "示範：評審要在 wiki 上看到這一項。", en: "Sample: judges must find this on the wiki." }, evidence: "project.html", page: "sample-page" },
      { id: "D002", group: "demo-medal-1", st: "doing", type: "all", owner: "ATT", due: add(now, 12), t: { zh: "示範條件 A2", en: "Sample criterion A2" }, need: { zh: "示範：每個人做了什麼要寫清楚。", en: "Sample: who did what must be stated." }, tasks: ["K001"] },
      { id: "D003", group: "demo-medal-1", st: "todo", type: "hp", owner: "HPL", due: "N31", t: { zh: "示範條件 A3", en: "Sample criterion A3" }, need: { zh: "示範：說明專案對誰有用。", en: "Sample: say who the project is for." } },
      { id: "D004", group: "demo-medal-2", st: "stuck", type: "wet", owner: "WL", due: add(now, 30), t: { zh: "示範條件 B1", en: "Sample criterion B1" }, need: { zh: "示範：一組可以重複的實驗結果。", en: "Sample: one repeatable experimental result." }, tasks: ["K002", "K003"] },
      { id: "D005", group: "demo-medal-2", st: "doing", type: "dry", owner: "DL", due: add(now, -4), t: { zh: "示範條件 B2", en: "Sample criterion B2" }, need: { zh: "示範：模型要回頭改變實驗設計。", en: "Sample: the model must change an experiment." } },
      { id: "D006", group: "demo-medal-2", st: "todo", type: "hp", owner: "", due: "N31", t: { zh: "示範條件 B3", en: "Sample criterion B3" }, need: { zh: "示範：訪談怎麼改變了專案。", en: "Sample: how interviews changed the project." } },
      { id: "D007", group: "demo-prize-1", st: "todo", type: "hp", owner: "EDU", due: "N31", t: { zh: "示範：活動紀錄頁", en: "Sample: activity record page" }, need: { zh: "示範：對象、內容和回饋。", en: "Sample: audience, content and feedback." }, page: "sample-education" },
      { id: "D008", group: "demo-prize-1", st: "doing", type: "hp", owner: "EDU", due: add(now, 45), t: { zh: "示範：教材可以被別人重用", en: "Sample: materials others can reuse" }, need: { zh: "", en: "" } },
      { id: "D009", group: "demo-wiki", st: "done", type: "wiki", owner: "PGO", due: "N14", t: { zh: "示範頁面：首頁", en: "Sample page: home" }, need: { zh: "", en: "" }, page: "index" },
      { id: "D010", group: "demo-wiki", st: "doing", type: "wiki", owner: "PGO", due: "N30", t: { zh: "示範頁面：專案說明", en: "Sample page: description" }, need: { zh: "", en: "" }, page: "description" },
      { id: "D011", group: "demo-wiki", st: "todo", type: "wet", owner: "PGO", due: "N30", t: { zh: "示範頁面：實驗結果", en: "Sample page: results" }, need: { zh: "", en: "" }, page: "results" },
      { id: "D012", group: "demo-form", st: "doing", type: "wet", owner: "SFT", due: "N15", t: { zh: "示範表單：安全表單初版", en: "Sample form: safety form, first version" }, need: { zh: "", en: "" } },
      { id: "D013", group: "demo-form", st: "todo", type: "all", owner: "TL", due: "N31", t: { zh: "示範表單：評審表", en: "Sample form: judging form" }, need: { zh: "", en: "" } },
      { id: "D014", group: "demo-media", st: "todo", type: "wiki", owner: "VID", due: "N20", t: { zh: "示範：宣傳影片", en: "Sample: promotion video" }, need: { zh: "", en: "" } },
      { id: "D015", group: "demo-media", st: "todo", type: "wiki", owner: "VID", due: "N32", t: { zh: "示範：簡報影片", en: "Sample: presentation video" }, need: { zh: "", en: "" } },
      { id: "D016", group: "demo-prize-2", st: "todo", type: "dry", owner: "", t: { zh: "示範：這個獎的一項條件", en: "Sample: one criterion of this prize" }, need: { zh: "", en: "" } }
    ]
  });

  const DEMO = ON_PAGE && QS.has("demo");
  const data = () => (DEMO ? clean(sample(today()), true) : clean(get(() => DELIVERABLES), false));
  const isLate = (x, now) => x.st !== "done" && !!x.due && x.due < now;
  // not done first, soonest due first, undated after dated; done last
  const order = (a, b) => (a.st === "done") - (b.st === "done") || (a.due || "9999").localeCompare(b.due || "9999") || a.id.localeCompare(b.id);
  // The Wiki freeze: the one iGEM-deadline milestone in SEASON whose title says "Wiki Freeze". None or several: no countdown.
  function freeze(now) {
    const hit = nodes().filter(n => n.lane === "deadline" && /wiki\s*freeze/i.test(`${bi(n.t).en} ${bi(n.t).zh}`));
    return hit.length === 1 ? { n: hit[0].n, date: hit[0].date, when: bi(hit[0].dl), t: bi(hit[0].t), days: diff(now, hit[0].date) } : null;
  }
  const tally = list => Object.assign({ total: list.length }, Object.fromEntries(STS.map(s => [s.k, list.filter(x => x.st === s.k).length])));
  function summary(day) {
    const d = data(), now = isDay(day) ? day : today();
    const goal = new Set(d.groups.filter(g => g.goal).map(g => g.id)), live = d.items.filter(x => goal.has(x.group));
    const next = live.filter(x => x.st !== "done" && x.due).sort(order)[0];
    return Object.assign(tally(live), { asof: d.asof, late: live.filter(x => isLate(x, now)).length,
      next: next ? { id: next.id, t: next.t, due: next.due, days: diff(now, next.due) } : null,
      groups: d.groups.map(g => Object.assign({ id: g.id, t: g.t, kind: g.kind, goal: g.goal }, tally(d.items.filter(x => x.group === g.id)))),
      freeze: freeze(now), source: d.source, empty: !d.items.length, demo: d.demo, href: "deliverables.html" });
  }
  // problems(): what data/deliverables.js holds that the page left out or changed, as [ { id, field, why: { zh, en } } ]
  window.HubDeliverables = { items: () => data().items, summary, problems: () => data().problems.slice() };
  if (!ON_PAGE) return;

  // ---------- language: the hub's saved choice ----------
  const readLang = () => { const q = QS.get("lang"); if (q === "en" || q === "zh") return q; try { return localStorage.getItem("lang") === "en" ? "en" : "zh"; } catch (e) { return "zh"; } };
  let lang = readLang();
  const tx = (zh, en) => (lang === "zh" ? zh : en);
  const L = o => (o && typeof o === "object" ? o[lang] || o.zh || o.en || "" : typeof o === "string" ? o : "");
  const esc = s => String(s == null ? "" : s).replace(/[&<>"']/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
  const MON = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
  const md = d => tx(`${+d.slice(5, 7)}/${+d.slice(8, 10)}`, `${+d.slice(8, 10)} ${MON[+d.slice(5, 7) - 1]}`);
  const keep = href => { const p = new URLSearchParams(); ["lang", "now"].forEach(k => { if (QS.get(k)) p.set(k, QS.get(k)); }); const s = p.toString(); if (!s) return href; const [u, h] = href.split("#"); return `${u}${u.includes("?") ? "&" : "?"}${s}${h ? "#" + h : ""}`; };
  const chip = (k, late) => `<span class="d-st${late ? " d-st--late" : ""}" style="--c:${ST[k].c}"><i></i>${esc(L(ST[k]))}</span>`;
  const pill = k => `<span class="d-type" style="--c:${TYPE[k].c}"><i></i>${esc(L(SHORT[k]))}</span>`;

  // ---------- optional neighbours ----------
  const seats = () => { const S = get(() => SEASON); return Object.fromEntries((S && Array.isArray(S.roles) ? S.roles : []).filter(r => r && idOk(r.code)).map(r => [r.code, L(bi(r.name))])); };
  const taskMap = () => { let list = null; try { const H = window.HubTasks; list = H && typeof H.list === "function" ? H.list() : null; } catch (e) {}   // the checked list when assets/tasks.js is loaded, else the raw file
    if (!list || !list.length) { const T = get(() => TASKS); list = T && Array.isArray(T.tasks) ? T.tasks : null; }
    return list ? Object.fromEntries(list.filter(t => t && idOk(t.id)).map(t => [t.id, L(bi(t.t))])) : null; };
  const nodeMap = () => { const N = get(() => SEASON.nodes); return Object.fromEntries((Array.isArray(N) ? N : []).filter(n => n && typeof n.n === "string").map(n => [n.n, L(bi(n.t))])); };

  // ---------- state: filters stay on this device ----------
  const KEY = "gems27.deliverables";
  const S = { kind: "*", type: "*", st: "*", hit: "" };
  if (!DEMO) try { const v = JSON.parse(localStorage.getItem(KEY)) || {}; if (v.kind === "*" || KIND[v.kind]) S.kind = v.kind; if (v.type === "*" || TYPE[v.type]) S.type = v.type; if (["*", "open"].includes(v.st) || ST[v.st]) S.st = v.st; } catch (e) {}
  const save = () => { if (!DEMO) try { localStorage.setItem(KEY, JSON.stringify({ kind: S.kind, type: S.type, st: S.st })); } catch (e) {} };
  const pass = x => (S.type === "*" || x.type === S.type) && (S.st === "*" || (S.st === "open" ? x.st !== "done" : x.st === S.st));

  // ---------- pieces ----------
  // a ring of done / doing / stuck over the total
  function ring(t) {
    const R = 22, C = 2 * Math.PI * R; let off = 0;
    const arcs = ["done", "doing", "stuck"].map(k => { const len = t.total ? (t[k] / t.total) * C : 0, a = len ? `<circle r="${R}" cx="28" cy="28" stroke="${ST[k].c}" stroke-dasharray="${len.toFixed(2)} ${(C - len).toFixed(2)}" stroke-dashoffset="${(-off).toFixed(2)}"/>` : ""; off += len; return a; }).join("");
    return `<svg class="d-ring" viewBox="0 0 56 56" aria-hidden="true"><circle r="${R}" cx="28" cy="28" stroke="var(--tile2)"/>${arcs}</svg>`;
  }
  function row(x, NOW, SEAT, K, N) {
    const late = isLate(x, NOW), left = x.due && x.st !== "done" ? diff(NOW, x.due) : null;
    const dueOn = left === 0 ? tx("今天截止", "Due today") : tx(`${md(x.due)} 截止`, `Due ${md(x.due)}`);
    const due = x.due ? `${x.node ? `<a href="${keep("calendar.html#" + encodeURIComponent(x.node))}"${N[x.node] ? ` title="${esc(x.node)}"` : ""}>${esc(N[x.node] || x.node)} · ${dueOn}</a>` : `<span>${dueOn}</span>`}${late ? `<b class="d-late">${tx(`逾期 ${-left} 天`, `${-left} ${left === -1 ? "day" : "days"} overdue`)}</b>` : left != null && left <= 14 ? `${left === 0 ? "" : `<b>${tx(`還有 ${left} 天`, `${left} ${left === 1 ? "day" : "days"} left`)}</b>`}` : ""}` : "";
    const ev = x.evidence ? (/^https:/i.test(x.evidence) ? `<a class="d-ev" href="${esc(x.evidence)}" target="_blank" rel="noopener">${tx("成果", "Evidence")} ↗</a>` : `<a class="d-ev" href="${esc(keep(x.evidence))}">${tx("成果", "Evidence")} →</a>`) : "";
    return `<li id="${esc(x.id)}" class="${x.st === "done" ? "is-done" : ""}${S.hit === x.id ? " is-hit" : ""}"><div class="d-a">${chip(x.st, late)}<code>${esc(x.id)}</code></div>
      <div class="d-b"><h4>${esc(L(x.t))}</h4>${has(x.need) ? `<p>${esc(L(x.need))}</p>` : ""}
        <p class="d-m">${pill(x.type)}${x.owner ? `<a class="d-seat" href="${keep("team.html#" + encodeURIComponent(x.owner))}" title="${esc(SEAT[x.owner] || "")}">${esc(x.owner)}${SEAT[x.owner] ? ` <span>${esc(SEAT[x.owner])}</span>` : ""}</a>` : `<span class="d-none">${tx("還沒有負責席位", "No seat yet")}</span>`}${x.page ? `<span>wiki/<code>${esc(x.page)}</code></span>` : ""}${x.tasks.map(t => (K ? `<a class="d-chip" href="${keep("tasks.html#" + encodeURIComponent(t))}"${K[t] ? ` title="${esc(t)}"` : ""}>${esc(K[t] || t)}</a>` : `<span class="d-chip">${esc(t)}</span>`)).join("")}</p></div>
      <div class="d-c">${due ? `<span class="d-due tn">${due}</span>` : ""}${ev}</div></li>`;
  }
  function groupsHtml(d, NOW) {
    const SEAT = seats(), K = taskMap(), N = nodeMap();
    const gs = d.groups.filter(g => S.kind === "*" || g.kind === S.kind).sort((a, b) => b.goal - a.goal);
    const out = gs.map(g => {
      const all = d.items.filter(x => x.group === g.id), list = all.filter(pass).sort(order), t = tally(all);
      if (!list.length) return "";
      const head = `<h3>${esc(L(g.t))}</h3><span class="d-kind">${esc(L(KIND[g.kind]))}</span><span class="d-n tn">${g.goal ? `${t.done} / ${t.total}` : tx("不爭取", "Not going for it")}</span>`;
      const rows = `<ol class="d-rows">${list.map(x => row(x, NOW, SEAT, K, N)).join("")}</ol>`;
      return g.goal ? `<section class="d-group" id="${esc(g.id)}"><header>${head}</header>${rows}</section>`
        : `<details class="d-group d-group--off" id="${esc(g.id)}"${list.some(x => x.id === S.hit) ? " open" : ""}><summary>${head}</summary>${rows}</details>`;
    }).join("");
    return out || `<p class="d-nomatch">${tx("沒有符合的項目。", "Nothing matches.")}</p>`;
  }
  const seg = (name, cur, opts) => (opts.length > 2 ? `<div class="d-seg" role="group" aria-label="${esc(name)}">${opts.map(([k, l]) => `<button data-f="${esc(name)}" data-v="${k}" aria-pressed="${cur === k}">${esc(l)}</button>`).join("")}</div>` : "");

  function page(d, NOW) {
    const eyebrow = [tx("交付物", "Deliverables"), d.asof ? tx(`資料截至 ${md(d.asof)}`, `data as of ${md(d.asof)}`) : ""].filter(Boolean).join(" · ");
    const sampleNote = d.demo ? `<p class="d-sample">${tx("示範資料：群組和項目都是虛構的，不是 iGEM 2027 的獎牌條件、獎項或表單。", "Sample data: the groups and items are invented. They are not the iGEM 2027 medal criteria, prizes or forms.")}</p>` : "";
    const src = d.source.url ? `<a class="more" href="${esc(d.source.url)}" target="_blank" rel="noopener">${esc(L(d.source.t) || tx("官方條件", "Official criteria"))} ↗</a>` : d.demo && has(d.source.t) ? `<span class="d-src">${esc(L(d.source.t))}</span>` : "";
    if (!d.items.length) return `<div class="wrap"><div class="d-hero"><div>${d.asof ? `<p class="eyebrow">${tx(`資料截至 ${md(d.asof)}`, `Data as of ${md(d.asof)}`)}</p>` : ""}<h1 class="h1">${tx("交付物", "Deliverables")}</h1>
      <p class="lede">${tx("清單還沒建立。", "The list has not been set up yet.")}</p>${src ? `<p class="d-srcline">${src}</p>` : ""}${sampleNote}</div></div></div>`;

    const goal = new Set(d.groups.filter(g => g.goal).map(g => g.id)), live = d.items.filter(x => goal.has(x.group)), T = tally(live);
    const nLate = live.filter(x => isLate(x, NOW)).length, fz = freeze(NOW);
    const fzHtml = fz ? `<a class="d-freeze" href="${keep("calendar.html#" + encodeURIComponent(fz.n))}"><b class="tn">${fz.days > 0 ? fz.days : fz.days === 0 ? tx("今天", "Today") : tx("已過", "Past")}</b><span>${fz.days > 0 ? tx("天後 Wiki Freeze", `${fz.days === 1 ? "day" : "days"} to the Wiki Freeze`) : "Wiki Freeze"}<small>${esc(L(fz.when) || md(fz.date))}</small></span></a>` : "";
    const strip = d.groups.slice().sort((a, b) => b.goal - a.goal).map(g => { const t = tally(d.items.filter(x => x.group === g.id)), late = d.items.filter(x => x.group === g.id && isLate(x, NOW)).length;
      return `<a class="d-tile${g.goal ? "" : " is-off"}" href="#${esc(g.id)}" data-go="${esc(g.id)}">${ring(g.goal ? t : { total: t.total, done: 0, doing: 0, stuck: 0 })}<div><small>${esc(L(KIND[g.kind]))}</small><h3>${esc(L(g.t))}</h3>
        <p class="tn">${g.goal ? `<b>${t.done}</b> / ${t.total}${t.stuck ? ` · <span class="d-bad">${tx(`${t.stuck} 卡住`, `${t.stuck} stuck`)}</span>` : ""}${late ? ` · <span class="d-late">${tx(`${late} 逾期`, `${late} overdue`)}</span>` : ""}` : tx("不爭取", "Not going for it")}</p></div></a>`; }).join("");
    const kinds = KINDS.filter(k => d.groups.some(g => g.kind === k.k)), types = TYPES.filter(t => d.items.some(x => x.type === t.k));
    return `<div class="wrap">
      <div class="d-hero"><div><p class="eyebrow">${esc(eyebrow)}</p><h1 class="h1 tn"><b>${T.done}</b> / ${T.total} ${tx("完成", "done")}</h1>
        <p class="d-sum">${[T.doing ? `${chip("doing")} ${T.doing}` : "", T.stuck ? `${chip("stuck")} ${T.stuck}` : "", T.todo ? `${chip("todo")} ${T.todo}` : "", nLate ? `<span class="d-late">${tx(`${nLate} 項逾期`, `${nLate} overdue`)}</span>` : ""].filter(Boolean).join("")}${src}</p>${sampleNote}</div>${fzHtml}</div>
      <div class="d-strip">${strip}</div>
      <div class="d-bar">${seg("kind", S.kind, [["*", tx("全部", "All")], ...kinds.map(k => [k.k, L(k)])])}${seg("type", S.type, [["*", tx("所有類型", "Any type")], ...types.map(t => [t.k, L(SHORT[t.k])])])}
        ${seg("st", S.st, [["*", tx("所有狀態", "Any status")], ["open", tx("未完成", "Not done")], ...STS.filter(s => d.items.some(x => x.st === s.k)).map(s => [s.k, L(s)])])}</div>
      <div data-list>${groupsHtml(d, NOW)}</div>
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
    catch (e) { D = null; root.innerHTML = `<div class="wrap"><div class="d-hero"><div><h1 class="h1">${tx("交付物", "Deliverables")}</h1><p class="lede">${tx("資料讀不到。", "The data could not be read.")}</p></div></div></div>`; } };
  const relist = () => { const l = root.querySelector("[data-list]"); if (l && D) l.innerHTML = groupsHtml(D, today()); root.querySelectorAll("[data-f]").forEach(b => b.setAttribute("aria-pressed", S[b.dataset.f] === b.dataset.v)); };
  const jump = () => { let id = ""; try { id = decodeURIComponent(location.hash.slice(1)); } catch (e) {} if (!id || !D) return;
    const it = D.items.find(x => x.id === id), g = D.groups.find(x => x.id === id);
    if (it || g) { S.hit = it ? id : ""; if (it ? !pass(it) || (S.kind !== "*" && (D.groups.find(x => x.id === it.group) || {}).kind !== S.kind) : (S.kind !== "*" && g.kind !== S.kind) || !D.items.some(x => x.group === id && pass(x))) { S.kind = S.type = S.st = "*"; } relist(); }
    const t = document.getElementById(id); if (!t || !root.contains(t)) return;
    if (t.tagName === "DETAILS") t.open = true;
    t.scrollIntoView({ block: it ? "center" : "start" }); };
  root.addEventListener("click", e => {
    const b = e.target.closest("[data-f]"); if (!b || !D) return;
    S[b.dataset.f] = b.dataset.v; S.hit = ""; save(); relist();
  });
  document.addEventListener("click", e => { const b = e.target.closest && e.target.closest("[data-lang]"); if (b && (b.dataset.lang === "zh" || b.dataset.lang === "en")) { lang = b.dataset.lang; render(); } });
  addEventListener("hashchange", jump);
  render(); jump();
  // assets/tasks.js or a data file may load after this script: draw once more when everything is in
  if (document.readyState !== "complete") addEventListener("load", () => { render(); });
})();
