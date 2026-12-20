// Experiments page (runs.html). Renders into <section id="page">, outside hub.js's #main.
// Data: data/runs.js (RUNS, hand-edited). Optional, all read defensively: PROJECT (part names), LAB (protocol and order names),
// TASKS (task titles). No requests. A team record: no person's name is ever shown here.
// Also exposes window.HubRuns = { constructs(), runs(), summary(today), problems() } for other pages (Today card, search).
// runs.html?demo shows made-up content (the sample below) so the filled-in layout can be previewed.
(() => {
  "use strict";
  const root = document.getElementById("page");
  const ON_PAGE = !!root && document.body.dataset.page === "runs";
  const QS = new URLSearchParams(location.search);
  const get = f => { try { const v = f(); return v == null ? null : v; } catch (e) { return null; } };

  const DAY = 864e5, utc = d => new Date(d + "T00:00:00Z"), iso = x => x.toISOString().slice(0, 10);
  const isDay = v => typeof v === "string" && /^\d{4}-\d\d-\d\d$/.test(v) && !isNaN(utc(v)) && iso(utc(v)) === v;
  const add = (d, n) => iso(new Date(utc(d).getTime() + n * DAY)), diff = (a, b) => Math.round((utc(b) - utc(a)) / DAY);
  const today = () => { const q = (QS.get("now") || "").slice(0, 10); return isDay(q) ? q : new Date(Date.now() + 8 * 36e5).toISOString().slice(0, 10); };

  const STAGES = [["design", "設計", "Design"], ["ordered", "已下單", "Ordered"], ["arrived", "已到貨", "Arrived"], ["built", "已組裝", "Built"], ["verified", "已確認序列", "Verified"], ["tested", "已測試", "Tested"]].map(([k, zh, en]) => ({ k, zh, en }));
  const STAGE = Object.fromEntries(STAGES.map(s => [s.k, s]));
  // outcome colours are the Roadmap's status colours (assets/core.js ST): done green, overdue amber, stuck red, not started grey
  const OUTS = [["worked", "成功", "Worked", "#00B87A"], ["partly", "部分成功", "Partly worked", "#D99A0B"], ["failed", "失敗", "Failed", "#D93036"], ["pending", "等結果", "Pending", "#C7C7CC"]].map(([k, zh, en, c]) => ({ k, zh, en, c }));
  const OUT = Object.fromEntries(OUTS.map(o => [o.k, o]));

  // ---------- validated data ----------
  const str = v => (typeof v === "string" ? v.trim() : "");
  const bi = o => (typeof o === "string" ? { zh: o.trim(), en: o.trim() } : o && typeof o === "object" ? { zh: str(o.zh), en: str(o.en) } : { zh: "", en: "" });
  const has = o => !!(o && (o.zh || o.en));
  const arr = v => (Array.isArray(v) ? v.filter(x => x && typeof x === "object") : []);
  const idOk = v => typeof v === "string" && /^[A-Za-z][\w-]*$/.test(v);
  const idList = v => (Array.isArray(v) ? v.filter(idOk) : []);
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
    const constructs = items("constructs", r.constructs, x => ({ what: bi(x.what), part: K.ref(x.id, "part", x.part), stage: K.one(x.id, "stage", x.stage, STAGE, "design"), since: K.day(x.id, "since", x.since),
      order: K.ref(x.id, "order", x.order), tasks: K.refs(x.id, "tasks", x.tasks), note: bi(x.note) }));
    const cycles = items("cycles", r.cycles, x => ({ design: bi(x.design), learn: bi(x.learn) }));
    const runs = items("runs", r.runs, x => (isDay(x.d) ? { d: x.d, aim: bi(x.aim), protocol: K.ref(x.id, "protocol", x.protocol), constructs: K.refs(x.id, "constructs", x.constructs), task: K.ref(x.id, "task", x.task),
      out: K.one(x.id, "out", x.out, OUT, "pending"), result: bi(x.result), next: bi(x.next), notebook: K.web(x.id, "notebook", x.notebook), cycle: K.ref(x.id, "cycle", x.cycle) }
      : K.say(x.id, "d", "沒有日期（d 要是 YYYY-MM-DD），這一筆沒有顯示。", "has no day (d must be YYYY-MM-DD); the run is not shown."))).sort((a, b) => b.d.localeCompare(a.d) || b.id.localeCompare(a.id));
    // the day shown as "data as of": the newest run or stage change, unless asof is later
    return { asof: newest(K.day("asof", "", r.asof), ...runs.map(x => x.d), ...constructs.map(x => x.since)), constructs, runs, cycles, problems: P, demo: !!demo };
  }

  // MADE-UP content, only ever shown with ?demo on runs.html. No construct, run or result here is real.
  const sample = now => ({
    asof: now,
    constructs: [
      { id: "C01", stage: "tested", since: add(now, -6), part: "A1", order: "O01", tasks: ["K001"], t: { zh: "感測元件＋色素蛋白", en: "Sensor + pigment protein" }, what: { zh: "主要設計：有銅就變色", en: "The main design: turns colour when copper is present" } },
      { id: "C02", stage: "verified", since: add(now, -3), part: "A1", t: { zh: "感測元件＋螢光蛋白", en: "Sensor + fluorescent protein" }, what: { zh: "對照組，用儀器量訊號", en: "The control, read on an instrument" } },
      { id: "C03", stage: "built", since: add(now, -10), part: "A2", t: { zh: "調控蛋白加量版", en: "Extra regulator copy" }, what: { zh: "想把背景顏色壓低", en: "Meant to lower the background colour" }, note: { zh: "菌落 PCR 條帶大小不對，重做中。", en: "Colony PCR band is the wrong size; being redone." } },
      { id: "C04", stage: "arrived", since: add(now, -2), order: "O02", t: { zh: "弱啟動子變體", en: "Weak-promoter variant" }, what: { zh: "比較不同強度的輸出", en: "Comparing output at a different strength" } },
      { id: "C05", stage: "ordered", since: add(now, -8), order: "O03", t: { zh: "第二種色素蛋白", en: "A second pigment protein" }, what: { zh: "顯色比較快的候選", en: "A candidate that develops colour faster" } },
      { id: "C06", stage: "design", since: add(now, -15), t: { zh: "凍乾保存版", en: "Freeze-dried version" }, what: { zh: "不用冷藏也能帶到現場", en: "Can be carried to the field without a fridge" } }
    ],
    cycles: [
      { id: "E1", t: { zh: "第一輪：把感測元件接上色素蛋白", en: "Round 1: connect the sensor to a pigment" }, design: { zh: "用兩段片段接合成一個質體，色素蛋白放在感測啟動子後面。", en: "Join two fragments into one plasmid, with the pigment gene behind the sensing promoter." }, learn: { zh: "第一次接合沒有菌落，原因是 insert 太少；提高比例後成功。C03 的引子要重新設計。", en: "The first assembly gave no colonies because there was too little insert; a higher ratio worked. The primers for C03 need redesigning." } },
      { id: "E2", t: { zh: "第二輪：找出偵測下限", en: "Round 2: find the detection limit" }, design: { zh: "用一系列銅濃度做劑量反應，看多低還分得出來。", en: "Run a dose–response over a range of copper levels to see how low it can still tell apart." }, learn: { zh: "", en: "" } }
    ],
    runs: [
      { id: "R007", d: add(now, -1), out: "pending", constructs: ["C01"], cycle: "E2", task: "K001", t: { zh: "劑量反應，培養 8 小時", en: "Dose–response, 8 h incubation" }, aim: { zh: "延長時間後，低濃度看得出來嗎？", en: "Does a longer incubation reveal the low concentrations?" } },
      { id: "R006", d: add(now, -4), out: "partly", constructs: ["C01", "C02"], cycle: "E2", protocol: "P05", t: { zh: "劑量反應，0 到 100 µM", en: "Dose–response, 0–100 µM" }, aim: { zh: "偵測下限在哪裡？", en: "Where is the detection limit?" }, result: { zh: "10 µM 以上看得出顏色；以下和空白分不開。", en: "Colour is visible from 10 µM up; below that it cannot be told from the blank." }, next: { zh: "培養時間從 4 小時延長到 8 小時再測一次。", en: "Repeat with incubation extended from 4 h to 8 h." }, notebook: "https://example.org/sample-notebook" },
      { id: "R005", d: add(now, -6), out: "worked", constructs: ["C02"], cycle: "E1", t: { zh: "C02 定序", en: "Sequencing C02" }, aim: { zh: "序列和設計一樣嗎？", en: "Does the sequence match the design?" }, result: { zh: "完全一致。", en: "An exact match." } },
      { id: "R004", d: add(now, -9), out: "failed", constructs: ["C03"], cycle: "E1", protocol: "P03", t: { zh: "C03 菌落 PCR", en: "Colony PCR for C03" }, aim: { zh: "菌落有帶正確的插入片段嗎？", en: "Do the colonies carry the right insert?" }, result: { zh: "8 個菌落都沒有正確大小的條帶。", en: "None of 8 colonies gave a band of the right size." }, next: { zh: "換一組引子，重新接合。", en: "Design a new primer pair and assemble again." }, notebook: "https://example.org/sample-notebook" },
      { id: "R003", d: add(now, -12), out: "worked", constructs: ["C01"], cycle: "E1", protocol: "P01", t: { zh: "C01 轉形", en: "Transforming C01" }, aim: { zh: "提高 insert 比例後長得出菌落嗎？", en: "Do colonies grow with a higher insert ratio?" }, result: { zh: "長出約 40 個菌落。", en: "About 40 colonies grew." } },
      { id: "R002", d: add(now, -16), out: "failed", constructs: ["C01"], cycle: "E1", protocol: "P01", t: { zh: "C01 接合與轉形", en: "Assembling and transforming C01" }, aim: { zh: "兩段片段接得起來嗎？", en: "Do the two fragments join?" }, result: { zh: "沒有菌落；正控制組有長，所以問題在接合。", en: "No colonies; the positive control grew, so the assembly is the problem." }, next: { zh: "insert 對 vector 的比例從 1:1 提高到 3:1。", en: "Raise the insert-to-vector ratio from 1:1 to 3:1." } },
      { id: "R001", d: add(now, -20), out: "worked", constructs: ["C01", "C02"], cycle: "E1", protocol: "P04", t: { zh: "擴增兩段片段", en: "Amplifying the two fragments" }, aim: { zh: "片段大小對嗎？", en: "Are the fragments the right size?" }, result: { zh: "兩條條帶都在預期位置。", en: "Both bands are where expected." } }
    ]
  });

  const DEMO = ON_PAGE && QS.has("demo");
  const data = () => (DEMO ? clean(sample(today()), true) : clean(get(() => RUNS), false));
  function summary(day) {
    const d = data(), now = isDay(day) ? day : today();
    const decided = d.runs.filter(r => r.out !== "pending"), worked = decided.filter(r => r.out === "worked").length, last = d.runs.length ? d.runs[0].d : "";
    return { asof: d.asof, constructs: d.constructs.length, byStage: Object.fromEntries(STAGES.map(s => [s.k, d.constructs.filter(c => c.stage === s.k).length])),
      runs: d.runs.length, month: d.runs.filter(r => r.d.slice(0, 7) === now.slice(0, 7)).length, byOut: Object.fromEntries(OUTS.map(o => [o.k, d.runs.filter(r => r.out === o.k).length])),
      decided: decided.length, worked, rate: decided.length ? worked / decided.length : null, last, lastDays: last ? diff(last, now) : null, cycles: d.cycles.length,
      empty: !(d.constructs.length || d.runs.length || d.cycles.length), demo: d.demo, href: "runs.html" };
  }
  // problems(): what data/runs.js holds that the page left out or changed, as [ { id, field, why: { zh, en } } ]
  window.HubRuns = { constructs: () => data().constructs, runs: () => data().runs, summary, problems: () => data().problems.slice() };
  if (!ON_PAGE) return;

  // ---------- language: the hub's saved choice ----------
  const readLang = () => { const q = QS.get("lang"); if (q === "en" || q === "zh") return q; try { return localStorage.getItem("lang") === "en" ? "en" : "zh"; } catch (e) { return "zh"; } };
  let lang = readLang();
  const tx = (zh, en) => (lang === "zh" ? zh : en);
  const L = o => (o && typeof o === "object" ? o[lang] || o.zh || o.en || "" : typeof o === "string" ? o : "");
  const esc = s => String(s == null ? "" : s).replace(/[&<>"']/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
  const MON = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
  const md = d => tx(`${+d.slice(5, 7)}/${+d.slice(8, 10)}`, `${+d.slice(8, 10)} ${MON[+d.slice(5, 7) - 1]}`);
  const days = n => tx(`${n} 天`, `${n} ${n === 1 ? "day" : "days"}`);
  const keep = href => { const p = new URLSearchParams(); ["lang", "now"].forEach(k => { if (QS.get(k)) p.set(k, QS.get(k)); }); const s = p.toString(); if (!s) return href; const [u, h] = href.split("#"); return `${u}${u.includes("?") ? "&" : "?"}${s}${h ? "#" + h : ""}`; };
  const mark = k => `<span class="r-out" style="--c:${OUT[k].c}"><i></i>${esc(L(OUT[k]))}</span>`;
  const h2 = (t, side) => `<div class="r-h"><h2>${esc(t)}</h2>${side ? `<span>${side}</span>` : ""}</div>`;

  // ---------- optional neighbours: names for the ids, never required ----------
  const names = (f, key) => { const v = get(f), list = v && Array.isArray(v[key]) ? v[key] : []; return Object.fromEntries(list.filter(x => x && idOk(x.id)).map(x => [x.id, L(bi(x.t))])); };
  const out = (page, id, title, label) => `<a class="r-chip" href="${keep(`${page}#${encodeURIComponent(id)}`)}"${title ? ` title="${esc(title)}"` : ""}>${label ? `${esc(label)} ` : ""}${esc(id)}</a>`;
  // A part or a task is shown by its title, with the id in the tooltip; by its id alone while the title is not known.
  const named = (page, id, title) => `<a class="r-chip${title ? " r-chip--n" : ""}" href="${keep(`${page}#${encodeURIComponent(id)}`)}"${title ? ` title="${esc(id)}"` : ""}>${esc(title || id)}</a>`;
  // Task titles: the checked list when assets/tasks.js is loaded, else the raw file.
  const taskNames = () => { let list = null; try { const H = window.HubTasks; list = H && typeof H.list === "function" ? H.list() : null; } catch (e) {}
    return list && list.length ? Object.fromEntries(list.filter(t => t && idOk(t.id)).map(t => [t.id, L(bi(t.t))])) : names(() => TASKS, "tasks"); };
  const partNames = () => { let list = null; try { const H = window.HubProject, d = H && typeof H.get === "function" ? H.get() : null; list = d && Array.isArray(d.parts) ? d.parts : null; } catch (e) {}
    return list && list.length ? Object.fromEntries(list.filter(x => x && idOk(x.id)).map(x => [x.id, L(bi(x.t))])) : names(() => PROJECT, "parts"); };

  // ---------- state ----------
  const S = { q: "", out: "*", con: "", pro: "", cyc: "", hit: "" };
  const norm = s => String(s).toLowerCase();
  const shown = d => { const q = norm(S.q.trim()); return d.runs.filter(r => (S.out === "*" || r.out === S.out) && (!S.con || r.constructs.includes(S.con)) && (!S.pro || r.protocol === S.pro) && (!S.cyc || r.cycle === S.cyc)
    && (!q || [r.id, r.t.zh, r.t.en, r.aim.zh, r.aim.en, r.result.zh, r.result.en, r.next.zh, r.next.en, r.protocol, r.task, r.cycle, ...r.constructs].some(x => norm(x).includes(q)))); };
  const filtered = () => !!(S.q.trim() || S.out !== "*" || S.con || S.pro || S.cyc);

  function runRows(d) {
    const P = names(() => LAB, "protocols"), K = taskNames(), C = Object.fromEntries(d.constructs.map(c => [c.id, L(c.t)])), E = Object.fromEntries(d.cycles.map(c => [c.id, L(c.t)]));
    const list = shown(d);
    if (!list.length) return `<li class="r-none">${tx("沒有符合的實驗。", "No run matches.")} <button data-clear>${tx("清除篩選", "Clear filters")}</button></li>`;
    return list.map(r => `<li id="${esc(r.id)}" class="is-${r.out}${S.hit === r.id ? " is-hit" : ""}"><div class="r-a"><time datetime="${r.d}" class="tn">${md(r.d)}</time>${mark(r.out)}<code>${esc(r.id)}</code></div>
      <div class="r-b"><h3>${esc(L(r.t))}</h3>${has(r.aim) ? `<p class="r-aim">${esc(L(r.aim))}</p>` : ""}
        ${has(r.result) ? `<p class="r-res">${esc(L(r.result))}</p>` : r.out === "pending" ? "" : `<p class="r-miss">${tx("還沒寫結果", "No result written yet")}</p>`}
        ${has(r.next) ? `<p class="r-next"><b>${tx("下一步", "Next")}</b>${esc(L(r.next))}</p>` : ""}
        <p class="r-m">${r.constructs.map(c => (C[c] != null ? `<a class="r-chip r-chip--c" href="#${esc(c)}" title="${esc(C[c])}">${esc(c)}</a>` : `<span class="r-chip">${esc(c)}</span>`)).join("")}${r.protocol ? out("lab.html", r.protocol, P[r.protocol], "Protocol") : ""}${r.task ? named("tasks.html", r.task, K[r.task]) : ""}${r.cycle ? (E[r.cycle] != null ? `<a class="r-chip r-chip--c" href="#${esc(r.cycle)}" title="${esc(E[r.cycle])}">${esc(r.cycle)}</a>` : `<span class="r-chip">${esc(r.cycle)}</span>`) : ""}${r.notebook ? `<a class="r-nb" href="${esc(r.notebook)}" target="_blank" rel="noopener">${tx("實驗紀錄", "Notebook")} ↗</a>` : ""}</p></div></li>`).join("");
  }
  const count = d => { const n = shown(d).length; return n === d.runs.length ? tx(`${n} 次`, `${n} ${n === 1 ? "run" : "runs"}`) : tx(`${n} / ${d.runs.length} 次`, `${n} of ${d.runs.length}`); };
  const sel = (key, cur, all, opts) => (opts.length > 1 ? `<select class="r-sel" data-sel="${key}" aria-label="${esc(all)}"><option value="">${esc(all)}</option>${opts.map(([v, l]) => `<option value="${esc(v)}"${cur === v ? " selected" : ""}>${esc(l)}</option>`).join("")}</select>` : "");

  function page(d, NOW) {
    const eyebrow = d.asof ? tx(`資料截至 ${md(d.asof)}`, `Data as of ${md(d.asof)}`) : "";
    const sampleNote = d.demo ? `<p class="r-sample">${tx("示範資料：construct、實驗和結果都是虛構的。", "Sample data: every construct, run and result is invented.")}</p>` : "";
    const head = `<div class="r-hero">${eyebrow ? `<p class="eyebrow">${esc(eyebrow)}</p>` : ""}<h1 class="h1">${tx("實驗", "Experiments")}</h1>`;
    if (!(d.constructs.length || d.runs.length || d.cycles.length)) return `<div class="wrap">${head}<p class="lede">${tx("還沒有實驗紀錄。", "No experiments recorded yet.")}</p>${sampleNote}</div></div>`;

    const sm = summary(NOW);
    const P = names(() => LAB, "protocols"), O = names(() => LAB, "orders"), K = taskNames(), A = partNames();
    const nRuns = id => d.runs.filter(r => r.constructs.includes(id)).length;

    const strip = `<div class="r-stats">
      <div class="r-stat"><small>Constructs</small><b class="tn">${sm.constructs}</b><div class="r-mini" aria-hidden="true">${STAGES.map(s => `<i class="${sm.byStage[s.k] ? "" : "is-0"}" style="flex:${sm.byStage[s.k] || .35}"></i>`).join("")}</div><span>${sm.constructs ? tx(`${sm.byStage.tested} 個已測試`, `${sm.byStage.tested} tested`) : ""}</span></div>
      <div class="r-stat"><small>${tx("這個月的實驗", "Runs this month")}</small><b class="tn">${sm.month}</b><span>${tx(`累計 ${sm.runs} 次`, `${sm.runs} in total`)}</span></div>
      <div class="r-stat"><small>${tx("成功的比例", "Share that worked")}</small><b class="tn">${sm.rate == null ? "–" : Math.round(sm.rate * 100) + "<span>%</span>"}</b><span>${sm.decided ? tx(`${sm.decided} 次有結果，${sm.worked} 次成功`, `${sm.worked} of ${sm.decided} with a result`) : tx("還沒有結果", "No results yet")}</span></div>
      <div class="r-stat"><small>${tx("最近一次實驗", "Last run")}</small><b class="tn">${sm.last ? md(sm.last) : "–"}</b><span>${sm.last ? (sm.lastDays <= 0 ? tx("今天", "today") : tx(`${sm.lastDays} 天前`, `${days(sm.lastDays)} ago`)) : ""}</span></div></div>`;

    const pipe = d.constructs.length ? `<section class="r-sec" id="constructs">${h2("Constructs", `${d.constructs.length}`)}
      <ol class="r-pipe">${STAGES.map((s, i) => { const cs = d.constructs.filter(c => c.stage === s.k).sort((a, b) => (a.since || "9").localeCompare(b.since || "9"));
        return `<li class="${cs.length ? "" : "is-empty"}"><h3><i>${i + 1}</i>${esc(L(s))}<span class="tn">${cs.length}</span></h3>
          <ul>${cs.map(c => { const n = nRuns(c.id), sat = c.since ? Math.max(0, diff(c.since, NOW)) : null;
            return `<li id="${esc(c.id)}"><header><code>${esc(c.id)}</code>${sat != null ? `<span class="tn" title="${esc(tx(`${md(c.since)} 起`, `since ${md(c.since)}`))}">${days(sat)}</span>` : ""}</header>
              <h4>${esc(L(c.t))}</h4>${has(c.what) ? `<p>${esc(L(c.what))}</p>` : ""}${has(c.note) ? `<p class="r-note">${esc(L(c.note))}</p>` : ""}
              <footer>${n ? `<button class="r-chip r-chip--c" data-con="${esc(c.id)}">${tx(`${n} 次實驗`, `${n} ${n === 1 ? "run" : "runs"}`)}</button>` : ""}${c.part ? named("project.html", c.part, A[c.part]) : ""}${c.order ? out("lab.html", c.order, O[c.order]) : ""}${c.tasks.map(t => named("tasks.html", t, K[t])).join("")}</footer></li>`; }).join("")}</ul></li>`; }).join("")}</ol>
      <p class="r-foot">${tx("右上角是停在這一步的天數。", "Top right: days spent in the current stage.")}</p></section>` : "";

    const cycles = d.cycles.length ? `<section class="r-sec" id="cycles">${h2(tx("設計、實作、測試、學習", "Design, build, test, learn"), `${d.cycles.length}`)}
      <div class="r-cycles">${d.cycles.map(c => { const rs = d.runs.filter(r => r.cycle === c.id).slice().reverse();
        return `<details id="${esc(c.id)}"${S.hit === c.id ? " open" : ""}><summary><code>${esc(c.id)}</code><h3>${esc(L(c.t))}</h3><span class="r-dots">${rs.map(r => `<i style="--c:${OUT[r.out].c}" title="${esc(`${r.id} ${L(OUT[r.out])}`)}"></i>`).join("")}</span><span class="tn">${tx(`${rs.length} 次實驗`, `${rs.length} ${rs.length === 1 ? "run" : "runs"}`)}</span></summary>
          <ol class="r-dbtl"><li><b>${tx("設計", "Design")}</b><p>${has(c.design) ? esc(L(c.design)) : `<span class="r-dim">${tx("還沒寫", "Not written yet")}</span>`}</p></li>
            <li><b>${tx("實作與測試", "Build and test")}</b>${rs.length ? `<ul>${rs.map(r => `<li><a href="#${esc(r.id)}"><time class="tn">${md(r.d)}</time>${mark(r.out)}<span>${esc(L(r.t))}</span></a></li>`).join("")}</ul>` : `<p class="r-dim">${tx("還沒有實驗", "No runs yet")}</p>`}</li>
            <li><b>${tx("學到什麼", "Learned")}</b><p>${has(c.learn) ? esc(L(c.learn)) : `<span class="r-dim">${tx("進行中", "In progress")}</span>`}</p></li></ol></details>`; }).join("")}</div></section>` : "";

    const usedP = [...new Set(d.runs.map(r => r.protocol).filter(Boolean))].sort(), usedC = d.constructs.filter(c => nRuns(c.id)), usedE = d.cycles.filter(c => d.runs.some(r => r.cycle === c.id));
    const runs = d.runs.length ? `<section class="r-sec" id="runs">${h2(tx("實驗紀錄", "Runs"), `<span data-count>${count(d)}</span>`)}
      <div class="r-bar"><input class="r-find" type="search" data-q value="${esc(S.q)}" placeholder="${tx("搜尋：名稱、問題、結果", "Search: title, question, result")}" aria-label="${tx("搜尋實驗", "Search runs")}" autocomplete="off">
        <div class="r-seg" role="group" aria-label="${tx("結果", "Outcome")}">${[["*", tx("全部", "All")], ...OUTS.filter(o => d.runs.some(r => r.out === o.k)).map(o => [o.k, L(o)])].map(([k, l]) => `<button data-out="${k}" aria-pressed="${S.out === k}">${esc(l)}</button>`).join("")}</div>
        ${sel("con", S.con, tx("所有 construct", "Any construct"), usedC.map(c => [c.id, `${c.id} ${L(c.t)}`]))}${sel("pro", S.pro, tx("所有 protocol", "Any protocol"), usedP.map(p => [p, P[p] ? `${p} ${P[p]}` : p]))}${sel("cyc", S.cyc, tx("所有循環", "Any cycle"), usedE.map(c => [c.id, `${c.id} ${L(c.t)}`]))}</div>
      <ol class="r-runs" data-list>${runRows(d)}</ol></section>` : "";

    return `<div class="wrap">${head}${sampleNote}</div>${strip}${pipe}${cycles}${runs}</div>`;
  }

  // ---------- render and events ----------
  let D = null;
  // Instructors only (index.html?staff stores gems27.staff on this device): what the page left out of the data file, and why.
  const staffNote = (list, demo) => { let on = false; try { on = localStorage.getItem("gems27.staff") === "1"; } catch (e) {}
    const w = root.querySelector(".wrap"); if (!on || demo || !w || !list.length) return;
    w.insertAdjacentHTML("beforeend", `<details class="staff-note" id="problems"><summary>${tx(`${list.length} 筆資料有問題`, `${list.length} data problem${list.length === 1 ? "" : "s"}`)}</summary><ul>${list.map(p => `<li><b>${esc([p.id, p.field].filter(Boolean).join(" · "))}</b>${esc(L(p.why))}</li>`).join("")}</ul></details>`); };
  const render = () => { draw(); staffNote(D ? D.problems : [], DEMO); };
  const draw = () => { try { D = data(); root.innerHTML = page(D, today()); }
    catch (e) { D = null; root.innerHTML = `<div class="wrap"><div class="r-hero"><h1 class="h1">${tx("實驗", "Experiments")}</h1><p class="lede">${tx("資料讀不到。", "The data could not be read.")}</p></div></div>`; } };
  const sync = () => { root.querySelectorAll("[data-out]").forEach(b => b.setAttribute("aria-pressed", S.out === b.dataset.out)); root.querySelectorAll("[data-sel]").forEach(s => { s.value = S[s.dataset.sel]; s.classList.toggle("is-on", !!s.value); });
    const q = root.querySelector("[data-q]"); if (q && q.value !== S.q) q.value = S.q; };
  const relist = () => { const l = root.querySelector("[data-list]"), c = root.querySelector("[data-count]"); if (l && D) l.innerHTML = runRows(D); if (c && D) c.textContent = count(D); sync(); };
  const clear = () => { S.q = ""; S.out = "*"; S.con = S.pro = S.cyc = ""; };
  const jump = () => { let id = ""; try { id = decodeURIComponent(location.hash.slice(1)); } catch (e) {} if (!id || !D) return;
    const run = D.runs.find(r => r.id === id);
    S.hit = D.runs.some(r => r.id === id) || D.constructs.some(c => c.id === id) || D.cycles.some(c => c.id === id) ? id : "";
    if (run && !shown(D).includes(run)) clear();
    if (run) relist();
    const t = document.getElementById(id); if (!t || !root.contains(t)) return;
    root.querySelectorAll(".is-hit").forEach(x => x.classList.remove("is-hit"));
    if (t.tagName === "DETAILS") t.open = true;
    if (S.hit) t.classList.add("is-hit");
    t.scrollIntoView({ block: t.tagName === "DETAILS" ? "start" : "center" }); };
  root.addEventListener("click", e => {
    const b = e.target.closest("[data-out],[data-con],[data-clear]"); if (!b || !D) return;
    if (b.dataset.out) { S.out = b.dataset.out; S.hit = ""; relist(); }
    else if (b.dataset.con) { clear(); S.con = b.dataset.con; S.hit = ""; relist(); const r = document.getElementById("runs"); if (r) r.scrollIntoView({ block: "start" }); }
    else { clear(); relist(); }
  });
  root.addEventListener("change", e => { const s = e.target; if (s.dataset && s.dataset.sel && D) { S[s.dataset.sel] = s.value; S.hit = ""; relist(); } });
  root.addEventListener("input", e => { if (e.target.dataset && "q" in e.target.dataset) { S.q = e.target.value; S.hit = ""; relist(); } });
  document.addEventListener("click", e => { const b = e.target.closest && e.target.closest("[data-lang]"); if (b && (b.dataset.lang === "zh" || b.dataset.lang === "en")) { lang = b.dataset.lang; render(); sync(); } });
  addEventListener("hashchange", jump);
  render(); sync(); jump();
})();
