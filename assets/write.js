// Update page (write.html): forms that prepare one entry for a data file. Renders into <section id="page">, outside hub.js's #main.
// Nothing is sent anywhere: the page builds text, the editor copies it and pastes it into the file on GitHub.
// How an entry is checked: the real page is loaded in a hidden frame with the entry added to that file's data, so the
// page's own script decides what is kept and the preview is the page itself. No rule is written twice here, except
// "this field is required". The calendar is the one exception: GEMSCal.build() takes the lists directly, so no frame is needed.
// Drafts are kept on this device (localStorage "gems27.write") until copied or cleared.
// The first part (the code writer) has no DOM and is exported for node, so it can be tested with hostile strings.
(root => {
  "use strict";

  // =====================================================================================
  // Part 1: values to code. Safe to paste: every string is escaped, "</script" and "<!--" are never emitted.
  // =====================================================================================
  const ESC = { "\\": "\\\\", '"': '\\"', "\n": "\\n", "\r": "\\r", "\t": "\\t" };
  const str = s => '"' + String(s).replace(/[\\"\u0000-\u001f\u007f\u2028\u2029\ufeff]/g, c => ESC[c] || "\\u" + c.charCodeAt(0).toString(16).padStart(4, "0"))
    .replace(/[\ud800-\udbff][\udc00-\udfff]|[\ud800-\udfff]/g, c => (c.length === 2 ? c : "\\u" + c.charCodeAt(0).toString(16)))   // half of a surrogate pair would not survive saving
    .replace(/<\/(?=script)/gi, "<\\/").replace(/<!--/g, "<\\!--") + '"';
  const key = k => (/^[A-Za-z_$][\w$]*$/.test(k) ? k : str(k));
  const ents = o => Object.entries(o).filter(([, v]) => v !== undefined);
  const flat = v => (v == null ? "null" : typeof v === "string" ? str(v) : typeof v === "number" ? (isFinite(v) ? String(v) : "null") : typeof v === "boolean" ? String(v)
    : Array.isArray(v) ? (v.length ? "[" + v.map(flat).join(", ") + "]" : "[]")
    : typeof v === "object" ? (ents(v).length ? "{ " + ents(v).map(([k, x]) => key(k) + ": " + flat(x)).join(", ") + " }" : "{}") : "null");
  // One line when it fits, else one item or key per line. `ind` is the indent of the line the value starts on.
  const code = (v, ind) => {
    ind = ind || "";
    const one = flat(v);
    if (v == null || typeof v !== "object" || one.length + ind.length <= 110) return one;
    const inn = ind + "  ";
    if (Array.isArray(v)) return "[\n" + v.map(x => inn + code(x, inn)).join(",\n") + "\n" + ind + "]";
    return "{\n" + ents(v).map(([k, x]) => inn + key(k) + ": " + code(x, inn)).join(",\n") + "\n" + ind + "}";
  };
  // Text in two languages. English left empty: one plain string, which every page and check script shows in both.
  const text = (zh, en) => {
    zh = String(zh == null ? "" : zh).trim(); en = String(en == null ? "" : en).trim();
    if (!zh && !en) return undefined;
    return en && en !== zh ? (zh ? { zh, en } : en) : zh;
  };
  // Drop what was left empty, so the entry holds only what was filled in.
  const tidy = o => { const out = {}; Object.entries(o).forEach(([k, v]) => { if (v === undefined || v === null || v === "" || v === false || (Array.isArray(v) && !v.length) || (typeof v === "number" && isNaN(v))) return; out[k] = v; }); return out; };
  // Data for an inline script in the preview frame: JSON, with "<" and the two line separators escaped.
  const inline = v => JSON.stringify(v).replace(/</g, "\\u003C").replace(/\u2028/g, "\\u2028").replace(/\u2029/g, "\\u2029");

  const api = { str, code, line: flat, text, tidy, inline };
  root.HubWrite = api;
  if (typeof module !== "undefined" && module.exports) module.exports = api;

  // =====================================================================================
  // Part 2: the page
  // =====================================================================================
  if (typeof document === "undefined") return;
  const el = document.getElementById("page");
  if (!el || document.body.dataset.page !== "write") return;

  const get = f => { try { const v = f(); return v == null ? null : v; } catch (e) { return null; } };
  const arr = v => (Array.isArray(v) ? v : []);
  const QS = new URLSearchParams(location.search);
  const readLang = () => { const q = QS.get("lang"); if (q === "en" || q === "zh") return q; try { return localStorage.getItem("lang") === "zh" ? "zh" : "en"; } catch (e) { return "en"; } };
  let lang = readLang();
  const tx = (zh, en) => (lang === "zh" ? zh : en);
  const L = o => (o && typeof o === "object" ? o[lang] || o.zh || o.en || "" : typeof o === "string" ? o : "");
  const esc = s => String(s == null ? "" : s).replace(/[&<>"']/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
  const DAY = 864e5, utc = d => new Date(d + "T00:00:00Z"), iso = x => x.toISOString().slice(0, 10);
  const isDay = v => typeof v === "string" && /^\d{4}-\d\d-\d\d$/.test(v) && !isNaN(utc(v)) && iso(utc(v)) === v;
  const add = (d, n) => iso(new Date(utc(d).getTime() + n * DAY));
  const qNow = (QS.get("now") || "").slice(0, 10);
  const TODAY = isDay(qNow) ? qNow : new Date(Date.now() + 8 * 36e5).toISOString().slice(0, 10);   // Taipei
  const lastSat = () => add(TODAY, -((utc(TODAY).getUTCDay() + 1) % 7));   // the Saturday just passed; today when today is one
  const MON = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
  const WD = [["日", "Sun"], ["一", "Mon"], ["二", "Tue"], ["三", "Wed"], ["四", "Thu"], ["五", "Fri"], ["六", "Sat"]];
  const md = d => tx(`${+d.slice(5, 7)}/${+d.slice(8, 10)}`, `${+d.slice(8, 10)} ${MON[+d.slice(5, 7) - 1]}`);
  const mdw = d => { const w = WD[utc(d).getUTCDay()]; return tx(`${md(d)}（${w[0]}）`, `${w[1]} ${md(d)}`); };
  const GITHUB = "https://github.com/Timmy97-TW/GEMS-iGEM-2027-Hub/edit/main/data/";
  const copyOf = v => JSON.parse(JSON.stringify(v == null ? null : v));

  // ---------- what the other files offer to pick from ----------
  const NAMES = () => arr(get(() => ROSTER)).map(p => p && p.n).filter(n => typeof n === "string" && n.trim());
  const rawTasks = () => arr((get(() => TASKS) || {}).tasks).filter(t => t && typeof t.id === "string");
  const taskOpts = () => rawTasks().map(t => [t.id, `${t.id} ${L(t.t)}`]);
  const rmOpts = () => arr((get(() => ROADMAP) || {}).tasks).filter(t => t && typeof t.id === "string").map(t => [t.id, `${t.id} ${L(t.t)}`]);
  const linkOpts = () => arr(get(() => LINKS)).filter(l => l && typeof l.id === "string").map(l => [l.id, L(l.t) || l.id]);
  const seatOpts = () => arr((get(() => SEASON) || {}).roles).filter(r => r && typeof r.code === "string").map(r => [r.code, `${r.code} ${L(r.name)}`]);
  const partOpts = () => arr((get(() => PROJECT) || {}).parts).filter(p => p && typeof p.id === "string").map(p => [p.id, `${p.id} ${L(p.t)}`]);
  const modOpts = () => arr((get(() => TRAINING) || {}).modules).filter(m => m && typeof m.id === "string").map(m => [m.id, L(m.t) || m.id]);
  const TYPES = () => [["all", tx("全隊任務", "Team-wide")], ["wet", "Wet lab"], ["dry", "Dry lab"], ["hp", "Human Practices"], ["wiki", tx("Wiki 與交付物", "Wiki & deliverables")]];
  const STS = () => [["todo", tx("未開始", "Not started")], ["doing", tx("進行中", "In progress")], ["stuck", tx("卡住", "Stuck")], ["done", tx("完成", "Done")]];
  const NONE = () => ["", tx("（不選）", "(none)")];
  // Ids this tab has already handed out (an entry that was copied). A second entry in one sitting takes the next number,
  // although the file on the site has not changed yet. Kept for the tab only (sessionStorage).
  const ISSUED = "gems27.write.ids";
  const issued = () => { try { const v = JSON.parse(sessionStorage.getItem(ISSUED)); return Array.isArray(v) ? v.filter(x => typeof x === "string") : []; } catch (e) { return []; } };
  const issue = id => { try { const v = issued(); if (id && !v.includes(id)) { v.push(id); sessionStorage.setItem(ISSUED, JSON.stringify(v)); } } catch (e) {} };
  const nextId = (ids, prefix, width) => prefix + String(Math.max(0, ...[...ids, ...issued()].map(i => (new RegExp("^" + prefix + "(\\d+)$").exec(i) || [])[1] | 0)) + 1).padStart(width, "0");
  // where an entry goes: the words of the file that mark the list. The page adds the line number once it has read the file.
  const after = a => tx(`貼在 ${a} 的下一行。`, `Paste on the line after ${a} .`);
  const atEnd = a => tx(`貼在 ${a} 這份清單的最後一筆下面（結尾的 ] 上面）。`, `Paste below the last entry of the list that starts with ${a} (above its closing ]).`);

  // ---------- fields ----------
  // { k, ty, l: [zh, en], req, opts, long, rr, ph, fields, add }   ty: bi | text | url | date | time | num | sel | multi | check | rows
  // rr: true = the form is drawn again when this field changes (other fields depend on it).
  const F = (k, ty, l, more) => Object.assign({ k, ty, l }, more);
  const at = (o, path) => path.split(".").reduce((x, k) => (x == null ? x : x[k]), o);
  const put = (o, path, v) => { const ks = path.split("."), last = ks.pop(); const t = ks.reduce((x, k) => (x[k] == null ? (x[k] = {}) : x[k]), o); t[last] = v; };
  const blank = v => v == null || v === "" || v === false || (Array.isArray(v) && !v.length) || (typeof v === "object" && !Array.isArray(v) && Object.values(v).every(blank));
  const lab = f => tx(f.l[0], f.l[1]);
  function field(f, base, st, fid) {
    const p = base ? `${base}.${f.k}` : f.k, id = `${fid}-${p.replace(/\./g, "-")}`, v = at(st, p);
    const attr = `data-p="${p}" data-ty="${f.ty}"${f.rr ? " data-rr" : ""}`;
    const req = f.req ? `<small class="wr-req">${tx("必填", "required")}</small>` : "";
    const hint = f.hint ? `<small class="wr-hint">${esc(tx(f.hint[0], f.hint[1]))}</small>` : "";
    if (f.ty === "bi") {
      const box = (lg, tag) => { const val = esc((v && v[lg]) || ""), a = `id="${id}-${lg}" data-p="${p}.${lg}" data-ty="text" lang="${lg === "zh" ? "zh-Hant" : "en"}" aria-label="${esc(lab(f))} ${tag}"${f.req && lg === "zh" ? " required" : ""}`;
        return `<label class="wr-lg"><span aria-hidden="true">${tag}</span>${f.long ? `<textarea rows="3" ${a}>${val}</textarea>` : `<input type="text" ${a} value="${val}">`}</label>`; };
      return `<fieldset class="wr-f wr-f--bi"><legend>${esc(lab(f))}${req}</legend><div class="wr-two">${box("zh", "中文")}${box("en", "English")}</div>${hint}</fieldset>`;
    }
    if (f.ty === "multi") {
      const cur = arr(v);
      return `<fieldset class="wr-f wr-f--multi"><legend>${esc(lab(f))}${req}${cur.length ? `<small class="wr-cnt">${cur.length}</small>` : ""}</legend>
        ${f.opts.length ? `<div class="wr-picks">${f.opts.map(([val, l], i) => `<label><input type="checkbox" id="${id}-${i}" ${attr} value="${esc(val)}"${cur.includes(val) ? " checked" : ""}><span>${esc(l)}</span></label>`).join("")}</div>` : `<p class="wr-nil">${f.none ? esc(tx(...f.none)) : tx("沒有可以選的。", "Nothing to pick from.")}</p>`}${hint}</fieldset>`;
    }
    if (f.ty === "check") return `<div class="wr-f wr-f--check"><label><input type="checkbox" id="${id}" ${attr}${v ? " checked" : ""}><span>${esc(lab(f))}</span></label>${hint}</div>`;
    if (f.ty === "rows") {
      const list = arr(v);
      return `<fieldset class="wr-f wr-rows"><legend>${esc(lab(f))}${list.length ? `<small class="wr-cnt">${list.length}</small>` : ""}</legend>
        ${list.map((r, i) => `<div class="wr-row" role="group" aria-label="${esc(lab(f))} ${i + 1}"><div class="wr-grid">${f.fields.map(x => field(x, `${p}.${i}`, st, fid)).join("")}</div>
          <button type="button" class="wr-del" data-del="${p}.${i}" id="${id}-del-${i}" aria-label="${esc(tx(`刪掉第 ${i + 1} 列`, `Remove row ${i + 1}`))}">${tx("刪掉", "Remove")}</button></div>`).join("")}
        <button type="button" class="wr-add" data-add="${p}" id="${id}-add">＋ ${esc(tx(...(f.add || ["加一列", "Add a row"])))}</button>${hint}</fieldset>`;
    }
    let input;
    if (f.ty === "sel") input = `<select id="${id}" ${attr}${f.req ? " required" : ""}>${f.opts.map(([val, l]) => `<option value="${esc(val)}"${String(v == null ? "" : v) === val ? " selected" : ""}>${esc(l)}</option>`).join("")}</select>`;
    else input = `<input id="${id}" ${attr} type="${f.ty === "num" ? "number" : f.ty === "url" ? "url" : f.ty}"${f.ty === "num" ? ` min="${f.min == null ? 0 : f.min}"${f.max != null ? ` max="${f.max}"` : ""} inputmode="numeric"` : ""} value="${esc(v == null ? "" : v)}"${f.ph ? ` placeholder="${esc(f.ph)}"` : ""}${f.req ? " required" : ""}>`;
    const lone = f.ty === "sel" && f.none && !f.opts.some(([val]) => val !== "") ? `<small class="wr-hint">${esc(tx(...f.none))}</small>` : "";
    return `<div class="wr-f wr-f--${f.ty}"><label for="${id}">${esc(lab(f))}${req}</label>${input}${lone || hint}</div>`;
  }
  // "required" is the one rule this page states itself; a row left completely empty is ignored.
  function missing(fields, st, base, where) {
    const out = [];
    fields.forEach(f => {
      const p = base ? `${base}.${f.k}` : f.k, v = at(st, p);
      if (f.ty === "rows") arr(v).forEach((r, i) => { if (!blank(r)) out.push(...missing(f.fields, st, `${p}.${i}`, `${lab(f)} ${i + 1}`)); });
      else if (f.req && (f.ty === "bi" ? !(v && String(v.zh || "").trim()) : blank(v))) out.push(tx(`${where ? where + "：" : ""}「${lab(f)}」還沒填${f.ty === "bi" ? "（中文）" : ""}。`, `${where ? where + ": " : ""}"${lab(f)}" is empty${f.ty === "bi" ? " (Chinese)" : ""}.`));
    });
    return out;
  }
  const bi = v => (v ? text(v.zh, v.en) : undefined);
  const satOf = d => (isDay(d) ? add(d, 6 - utc(d).getUTCDay()) : d);
  // what a page helper's problems() says about one entry, as lines for the list on the right
  const said = (list, pick) => arr(list).filter(pick).map(p => `${[p.id, p.field].filter(Boolean).join(" · ")}：${L(p.why)}`);
  const rows = (v, f) => arr(v).filter(r => !blank(r)).map(f).filter(x => x !== undefined);
  const one = v => (arr(v).length === 1 ? v[0] : arr(v).length ? v : undefined);

  // ---------- the forms ----------
  // Each: id, name, file, init() → a fresh draft, fields(st), make(st) → { entry, code, where, errs, warns, find, frame | view }.
  // warns are shown but do not stop the copy. find: { file, id } shows the line of that file that holds the id (the line to replace).
  // frame: { shell, file, decl(existing data + entry) → inline script text, check(win, doc) → problems, focus(doc) → elements to show }.
  const FORMS = [];
  const decl = (name, v) => `const ${name} = ${inline(v)};`;
  const dropped = (n, kept, zh, en) => (kept < n ? [tx(`${n - kept} 筆「${zh}」不合格式，頁面不會顯示。`, `${n - kept} "${en}" ${n - kept === 1 ? "row does" : "rows do"} not pass and will not be shown.`)] : []);

  // 1. weekly
  const WHAT_W = () => F("what", "sel", ["要寫什麼", "What to write"], { rr: true, opts: [["post", tx("這一週的週報", "This week's post")], ["off", tx("停課的一週", "A week with no class")]] });
  // a Saturday with no class: one line for WEEKLY.off, so that week is not counted as a missing post
  const offWeek = st => {
    const W = get(() => WEEKLY) || {}, wk = satOf(st.week), entry = tidy({ week: st.week, t: bi(st.offT) }), errs = [], warns = [];
    const offs = arr(W.off).map(o => (typeof o === "string" ? o : o && o.week)).filter(isDay).map(satOf);
    if (isDay(st.week) && wk !== st.week) errs.push(tx(`${md(st.week)} 不是星期六。寫那一週的星期六：${md(wk)}。`, `${md(st.week)} is not a Saturday. Write the Saturday of that week: ${md(wk)}.`));
    else if (offs.includes(wk)) errs.push(tx(`${md(wk)} 已經列成停課了。`, `${md(wk)} is already listed as a week with no class.`));
    if (arr(W.posts).some(p => p && isDay(p.week) && (satOf(p.week) === wk || (isDay(p.until) && satOf(p.week) < wk && wk <= satOf(p.until))))) warns.push(tx(`${md(wk)} 那一週已經有週報；頁面照樣顯示週報，不會標成停課。`, `The week of ${md(wk)} already has a post; the page keeps showing the post and does not mark the week as off.`));
    return { entry, code: "    " + api.line(entry) + ",", errs, warns, anchor: { text: "off: [" }, where: after("off: ["),
      frame: { shell: "weekly.html", file: "weekly.js", decl: () => decl("WEEKLY", { off: [entry, ...arr(W.off)], posts: arr(W.posts) }),
        view: `<ol class="wr-cal"><li><time datetime="${esc(wk || "")}">${esc(isDay(wk) ? mdw(wk) : "")}</time><b>${tx("停課", "No class")}</b><span>${esc(L(entry.t))}</span></li></ol>`,
        check(win) { const H = win.HubWeekly; if (!H || typeof H.problems !== "function") return [tx("檢查沒有跑起來。", "The check did not run.")];
          const why = said(H.problems(), p => p.id === "off[0]");
          return why.length || H.isOff(wk) ? why : [tx("這一週不會算成停課。", "This week will not count as a week with no class.")]; },
        focus: () => [] } };   // the page marks an off week with one grey dot in the season strip: the line above says more
  };
  FORMS.push({
    id: "weekly", name: ["週報", "Weekly"], file: "weekly.js",
    init: () => ({ what: "post", week: lastSat(), offT: {}, theme: {}, note: {}, next: [{}], decided: [], did: [{}], notice: [], slides: "", by: "" }),
    fields: st => (st.what === "off" ? [WHAT_W(), F("week", "date", ["停課那一週的星期六", "The Saturday of the week with no class"], { req: true }), F("offT", "bi", ["原因", "Why"], { req: true })] : [
      WHAT_W(), F("week", "date", ["週次（星期六）", "Week (its Saturday)"], { req: true }),
      F("theme", "bi", ["主題", "Theme"], { req: true }),
      F("note", "bi", ["主題下的一句話", "One sentence under the theme"]),
      F("next", "rows", ["本週要做的", "To do this week"], { add: ["加一項", "Add an item"], fields: [
        F("t", "bi", ["要做什麼", "What to do"], { req: true }),
        F("owner", "sel", ["誰", "Who"], { opts: [NONE(), ["all", tx("全隊", "Everyone")], ["staff", tx("老師", "Instructors")], ["adv", "Advisor"], ...seatOpts()] }),
        F("due", "date", ["截止日", "Due"]),
        F("task", "sel", ["任務", "Task"], { opts: [NONE(), ...taskOpts()] }),
        F("link", "sel", ["連結", "Link"], { opts: [NONE(), ...linkOpts()] })] }),
      F("decided", "rows", ["決定", "Decisions"], { add: ["加一個決定", "Add a decision"], fields: [F("t", "bi", ["決定了什麼", "What was decided"], { req: true }), F("why", "bi", ["為什麼", "Why"])] }),
      F("did", "rows", ["這週做了什麼", "What happened"], { add: ["加一項", "Add an item"], fields: [F("t", "bi", ["做了什麼", "What happened"], { req: true })] }),
      F("notice", "rows", ["公告", "Notices"], { add: ["加一則公告", "Add a notice"], fields: [
        F("tag", "sel", ["分類", "Tag"], { opts: [["team", tx("全隊", "Team")], ["schedule", tx("時程", "Schedule")], ["homework", tx("作業", "Homework")], ["system", tx("系統", "System")], ["igem", "iGEM"]] }),
        F("t", "bi", ["一句話", "One sentence"], { req: true }),
        F("body", "bi", ["補充", "More"], { long: true }),
        F("to", "text", ["連到哪裡", "Goes to"], { ph: "calendar.html" }),
        F("pin", "check", ["置頂", "Pinned"])] }),
      F("slides", "url", ["課堂投影片網址", "Class slides URL"], { ph: "https://", hint: ["不能是會議連結。", "Never a meeting link."] }),
      F("by", "sel", ["紀錄", "Notes by"], { opts: [NONE(), ["staff", tx("老師", "Staff")], ...NAMES().map(n => [n, n])] })
    ]),
    make(st) {
      if (st.what === "off") return offWeek(st);
      const next = rows(st.next, r => tidy({ t: bi(r.t), owner: r.owner, due: r.due, task: r.task, link: r.link })),
        decided = rows(st.decided, r => tidy({ t: bi(r.t), why: bi(r.why) })), did = rows(st.did, r => bi(r.t)),
        notice = rows(st.notice, r => tidy({ tag: r.tag || "team", t: bi(r.t), body: bi(r.body), to: (r.to || "").trim(), pin: !!r.pin }));
      const entry = tidy({ week: st.week, theme: bi(st.theme), note: bi(st.note), did, decided, next, notice, slides: (st.slides || "").trim(), by: st.by });
      const W = get(() => WEEKLY) || {}, old = arr(W.posts);
      const wk = satOf(st.week), same = p => p && satOf(p.week) === wk;
      const errs = old.some(same) ? [tx(`${md(wk || TODAY)} 那一週已經有週報。貼上前先刪掉舊的那一篇。`, `There is already a post for the week of ${md(wk || TODAY)}. Delete the old one before pasting.`)] : [];
      // not a Saturday: the page would still show it, under that week's Saturday, but tools/check-weekly.js refuses it
      if (isDay(st.week) && wk !== st.week) errs.push(tx(`${md(st.week)} 不是星期六。週次寫那一週的星期六：${md(wk)}。`, `${md(st.week)} is not a Saturday. Write the Saturday of that week: ${md(wk)}.`));
      return { entry, code: "    " + code(entry, "    ") + ",", errs, warns: [], anchor: { text: "posts: [" }, where: after("posts: ["),
        frame: { shell: "weekly.html", file: "weekly.js", decl: () => decl("WEEKLY", { off: arr(W.off), posts: [entry, ...old.filter(p => !same(p))] }),
          check(win) {
            const H = win.HubWeekly; if (!H || typeof H.problems !== "function") return [tx("檢查沒有跑起來。", "The check did not run.")];
            const why = said(H.problems(), p => (p.id === wk || p.id === entry.week || p.id === "posts[0]") && !(p.field === "week" && wk !== entry.week));
            return why.length || H.posts().some(x => x.week === wk) ? why : [tx("這一篇不會顯示。", "This post will not be shown.")];
          },
          focus(doc) { const h = doc.getElementById(wk); return h && h.classList.contains("w-hero") ? [h, doc.querySelector(".w-grid--now")] : [h]; } } };
    }
  });

  // 1b. weekly links: one line of data/weeklinks.js, the file behind the "this week" tiles at the top of Today.
  // Checked here, not in a frame: Today shows a week's tile only during that week, so the tile is drawn from the same parts.
  const HH = () => get(() => HubHealth);
  const DATA = () => ({ WEEKLINKS: get(() => WEEKLINKS), WEEKLY: get(() => WEEKLY), CAL_EVENTS: get(() => CAL_EVENTS), CAL_REPEATS: get(() => CAL_REPEATS), CAL_SHIFTS: get(() => CAL_SHIFTS),
    SEASON: get(() => SEASON), HOMEWORK: get(() => HOMEWORK), ROADMAP: get(() => ROADMAP), RESEARCH: get(() => RESEARCH), BOARD_DATA: get(() => BOARD_DATA), PROJECT: get(() => PROJECT),
    TRAINING: get(() => TRAINING), FINDINGS: get(() => FINDINGS), TASKS: get(() => TASKS), LINKS: get(() => LINKS), START: get(() => START), LAB: get(() => LAB) });
  const WICON = { pen: '<path d="M4 20h4L19 9l-4-4L4 16z"/><path d="m13.5 6.5 4 4"/>', play: '<rect x="3" y="5" width="18" height="14" rx="3"/><path d="m10 9 5 3-5 3z"/>' };
  const KINDS = () => ({ doc: tx("Google 文件", "a Google Doc"), sheet: tx("Google 試算表", "a Google Sheet"), slides: tx("Google 簡報", "a Google Slides deck"), form: tx("Google 表單", "a Google Form"), folder: tx("文件夾", "a folder"), file: tx("上傳的檔案", "an uploaded file") });
  FORMS.push({
    id: "weeklinks", name: ["每週連結", "Weekly links"], file: "weeklinks.js",
    // starts on the first week that has no document yet
    init: () => ({ what: "attribution", date: get(() => HH().CHECKS.attribution(DATA(), TODAY).fix.preset.date) || satOf(TODAY), url: "" }),
    fields: st => [
      F("what", "sel", ["哪一個連結", "Which link"], { rr: true, opts: [["attribution", tx("每週貢獻紀錄的文件", "The week's Weekly Attribution document")], ["recordings", tx("一堂課的錄影文件夾", "A class's recording folder")]] }),
      st.what === "recordings" ? F("date", "date", ["上課那一天", "The day of the class"], { req: true }) : F("date", "date", ["那一週的星期六", "The Saturday that ends the week"], { req: true }),
      F("url", "text", st.what === "recordings" ? ["文件夾的網址", "The folder's address"] : ["文件的網址", "The document's address"], { req: true,
        ph: st.what === "recordings" ? "https://drive.google.com/drive/folders/…" : "https://docs.google.com/document/d/…", hint: ["從瀏覽器的網址列整段貼上，或只貼 id。檔案裡只存 id。", "Paste the whole address from the browser, or the id alone. The file keeps only the id."] })],
    make(st) {
      const H = HH(), W = get(() => WEEKLINKS) || {}, att = st.what !== "recordings", key = att ? "attribution" : "recordings", map = W[key] && typeof W[key] === "object" ? W[key] : {};
      const d = st.date, r = H ? H.driveId(st.url) : { err: "none" }, errs = [], warns = [], K = KINDS();
      if (!H) errs.push(tx("檢查沒有跑起來。", "The check did not run."));
      else if (r.err === "host") errs.push(tx("這不是 Google 文件或雲端硬碟的網址（docs.google.com、drive.google.com）。", "That is not a Google Docs or Google Drive address (docs.google.com, drive.google.com)."));
      else if (r.err === "noid") errs.push(tx("這個網址裡找不到檔案的 id。打開那份文件或文件夾，再複製網址列。", "There is no file id in that address. Open the document or folder itself and copy the address bar."));
      else if (r.err === "shape") errs.push(tx("這不像網址，也不像 id。", "That is neither an address nor an id."));
      else if (r.id) {
        if (att ? !["doc", "bare", "open"].includes(r.kind) : !["folder", "bare", "open"].includes(r.kind))
          errs.push(att ? tx(`這是${K[r.kind]}。首頁這一格開的是那一週的 Google 文件，請貼文件的網址。`, `That is ${K[r.kind]}. This tile opens the week's Google Doc: paste the document's address.`)
            : tx(`這是${K[r.kind]}。首頁這一格開的是那堂課的文件夾，請貼文件夾的網址。`, `That is ${K[r.kind]}. This tile opens the class's folder: paste the folder's address.`));
        else if (r.kind === "bare" || r.kind === "open") warns.push(att ? tx("只有 id，看不出是不是文件。按預覽裡的那一格，確定開得到。", "An id alone does not say what it is. Press the tile in the preview and see that the document opens.")
          : tx("只有 id，看不出是不是文件夾。按預覽裡的那一格，確定開得到。", "An id alone does not say what it is. Press the tile in the preview and see that the folder opens."));
        const folder = ["attributionFolder", "recordingsFolder", "researchFolder"].find(k => W[k] === r.id);
        if (folder) errs.push(tx("這是放所有檔案的那個上層文件夾，不是某一週的。", "That is the parent folder that holds every week, not one week's."));
        const twin = Object.keys(map).find(k => map[k] === r.id && k !== d);
        if (twin) warns.push(tx(`這個 id 已經連在 ${md(twin)}。確定不是貼到上一週的？`, `This id is already linked on ${md(twin)}. Is it last week's by mistake?`));
      }
      if (isDay(d) && att && satOf(d) !== d) errs.push(tx(`${md(d)} 不是星期六。寫那一週的星期六：${md(satOf(d))}。`, `${md(d)} is not a Saturday. Write the Saturday of that week: ${md(satOf(d))}.`));
      if (isDay(d) && !att && H && !((H.calDays(DATA()).get(d) || new Set()).has("class"))) warns.push(tx(`行事曆上 ${md(d)} 沒有課。`, `The calendar has no class on ${md(d)}.`));
      const cur = isDay(d) ? map[d] : null;
      if (cur && cur === r.id) errs.push(tx(`${md(d)} 已經連到這個 id 了。`, `${md(d)} is already linked to this id.`));
      else if (cur) warns.push(tx(`${md(d)} 已經有一行，這一行會取代它。`, `${md(d)} already has a line; this one replaces it.`));
      const ok = !errs.length && r.id && isDay(d), line = (ok && H.weeklinkLine(d, r.id)) || "";
      const href = att ? `https://docs.google.com/document/d/${r.id}/edit` : `https://drive.google.com/drive/folders/${r.id}`;
      const view = !line ? "" : `<div class="wr-tile"><a class="wd${att ? " wd--lead" : ""}" href="${esc(href)}" target="_blank" rel="noopener"><span class="wd__i"><svg class="i" viewBox="0 0 24 24" aria-hidden="true">${att ? WICON.pen : WICON.play}</svg></span>
        ${att ? `<span class="wd__k">${tx("週六 14:45–15:00，一起寫", "Saturday 14:45–15:00, written together")}</span><b>${tx("每週貢獻紀錄", "Weekly Attribution")}</b><span class="wd__d tn">${tx(`${md(add(d, -6))} – ${md(d)} 這一週的文件`, `This week’s document · ${md(add(d, -6))} – ${md(d)}`)}</span>`
          : `<span class="wd__k">${tx("上一堂課", "Last class")}</span><b>${tx("課堂錄影", "Class recording")}</b><span class="wd__d tn">${esc(mdw(d))}</span>`}<em>${tx("打開", "Open")} ↗</em></a>
        <p class="wr-more">${att ? tx(`首頁從 ${mdw(add(d, -6))} 到 ${mdw(d)} 顯示這一格。`, `Today shows this tile from ${mdw(add(d, -6))} to ${mdw(d)}.`) : tx(`首頁從 ${mdw(d)} 起顯示這一格，直到下一堂課有文件夾。`, `Today shows this tile from ${mdw(d)} until a later class has a folder.`)}</p></div>`;
      const head = `${key}: {`;
      return { entry: line ? { [d]: r.id } : {}, code: line, errs, warns, view,
        anchor: cur ? null : { text: head }, find: cur && line ? { file: "weeklinks.js", id: `"${d}"`, key: `"${d}":`, within: head } : null,
        where: cur ? tx(`在 ${head} 底下找到 "${d}" 那一行，整行換成上面這一行。`, `Under ${head} find the line for "${d}" and replace the whole line with the one above.`) : after(head) + tx(" 順序不影響。", " The order of the lines does not matter.") };
    }
  });

  // 2. tasks: a new one, or an existing one with who and status changed
  FORMS.push({
    id: "tasks", name: ["任務", "Task"], file: "tasks.js",
    init: () => ({ mode: "new", id: nextId(rawTasks().map(t => t.id), "K", 3), parent: "", part: "", type: "all", t: {}, done: {}, seats: "", who: [], lead: "", s: "", due: "", st: "todo", needs: [], train: [], link: "", pick: "" }),
    fields(st) {
      const mode = F("mode", "sel", ["要做什麼", "What to do"], { rr: true, opts: [["new", tx("新增任務", "Add a task")], ["edit", tx("更新任務", "Update a task")]] });
      const who = F("who", "multi", ["誰接了", "Who holds it"], { rr: true, opts: NAMES().map(n => [n, n]) });
      const lead = F("lead", "sel", ["負責人", "Lead"], { opts: [NONE(), ...arr(st.who).map(n => [n, n])] });
      const seats = F("seats", "num", ["名額", "Seats"], { min: 1, max: 99 }), status = F("st", "sel", ["狀態", "Status"], { opts: STS() });
      if (st.mode === "edit") return [mode, F("pick", "sel", ["哪一個任務", "Which task"], { rr: true, req: true, opts: [NONE(), ...taskOpts()] }), ...(st.pick ? [status, seats, who, lead, F("due", "date", ["截止日", "Due"])] : [])];
      const mods = modOpts();
      return [mode, F("id", "text", ["編號", "Id"], { req: true }), F("t", "bi", ["標題", "Title"], { req: true }), F("done", "bi", ["完成標準", "Done when"]),
        F("type", "sel", ["工作類型", "Type of work"], { opts: TYPES() }), F("parent", "sel", ["Roadmap 任務", "Roadmap task"], { opts: [NONE(), ...rmOpts()] }), F("part", "sel", ["題目的組成", "Part of the project"], { opts: [NONE(), ...partOpts()], none: ["data/project.js 還沒有 parts，定題後才有得選。", "data/project.js has no parts yet; there is nothing to pick until the topic is fixed."] }),
        status, seats, who, lead, F("s", "date", ["開始日", "Starts"]), F("due", "date", ["截止日", "Due"]),
        F("needs", "multi", ["先完成", "After"], { opts: taskOpts() }),
        mods.length ? F("train", "multi", ["需要訓練", "Training needed"], { opts: mods }) : F("train", "text", ["需要訓練（模組編號，用逗號分開）", "Training needed (module ids, comma-separated)"], { ph: "safety, pcr" }),
        F("link", "url", ["工作文件網址", "Working doc URL"], { ph: "https://" })];
    },
    // picking a task loads what can be changed about it
    onPick(st) { const t = rawTasks().find(x => x.id === st.pick); if (t) Object.assign(st, { st: t.st || "todo", seats: t.seats == null ? "" : t.seats, who: arr(t.who).slice(), lead: t.lead || "", due: t.due || "" }); },
    make(st) {
      const T = get(() => TASKS) || {}, old = rawTasks(), seats = st.seats === "" || st.seats == null ? undefined : +st.seats;
      const train = Array.isArray(st.train) ? st.train : String(st.train || "").split(/[,，\s]+/).filter(Boolean);
      let entry, list, where, errs = [];
      if (st.mode === "edit") {
        const cur = old.find(x => x.id === st.pick);
        entry = cur ? Object.assign(copyOf(cur), { st: st.st, who: arr(st.who) }) : {};
        if (cur) { ["seats", "lead", "due", "upd"].forEach(k => delete entry[k]); Object.assign(entry, tidy({ seats, lead: st.lead, due: st.due }), { upd: TODAY }); }
        list = old.map(x => (x.id === st.pick ? entry : x));
        where = tx(`在檔案裡找到 ${st.pick || "K…"} 那一行，整行換成上面這一行。`, `Find the line for ${st.pick || "K…"} in the file and replace the whole line with the one above.`);
      } else {
        entry = Object.assign(tidy({ id: (st.id || "").trim(), parent: st.parent, part: st.part, type: st.type, t: bi(st.t), done: bi(st.done), seats }), { who: arr(st.who) }, tidy({ lead: st.lead, s: st.s, due: st.due, st: st.st || "todo", needs: arr(st.needs), train, link: (st.link || "").trim(), upd: TODAY }));
        if (old.some(x => x.id === entry.id)) errs.push(tx(`${entry.id} 已經有人用了。`, `${entry.id} is already in use.`));
        list = [...old, entry];
        where = after("tasks: [");
      }
      const id = entry.id || "";
      // one task is one line, so an update replaces one line
      return { entry, code: "    " + api.line(entry) + ",", errs, where, find: st.mode === "edit" && st.pick ? { file: "tasks.js", id: st.pick } : null,
        anchor: st.mode === "edit" ? null : { text: "tasks: [" }, issue: st.mode === "edit" ? "" : id,
        frame: { shell: "tasks.html", file: "tasks.js", decl: () => decl("TASKS", Object.assign(copyOf(T) || {}, { tasks: list })),
          check: win => (win.HubTasks ? win.HubTasks.problems().filter(p => !p.warn && id && p.where.includes(id)).map(p => `${p.where}：${L(p.why)}`) : [tx("檢查沒有跑起來。", "The check did not run.")]),
          focus: doc => [doc.getElementById(id)] } };
    }
  });

  // 3. calendar: checked and previewed with GEMSCal.build(), no frame
  const CALKINDS = () => arr((get(() => GEMSCal) || {}).KINDS).filter(k => !["milestone", "homework", "break"].includes(k.id)).map(k => [k.id, L(k)]);
  const CALGROUPS = () => arr((get(() => GEMSCal) || {}).GROUPS).filter(g => g.id !== "all").map(g => [g.id, L(g)]);
  FORMS.push({
    id: "calendar", name: ["行事曆", "Calendar"], file: "calendar.js",
    init: () => ({ what: "event", id: "", date: "", to: "", from: "", days: [], start: "", end: "", kind: "class", t: {}, where: {}, task: "", group: [], note: {}, link: "", tentative: false, skip: "", change: [], seat: {}, who: [] }),
    fields(st) {
      const what = F("what", "sel", ["哪一種", "Which kind"], { rr: true, opts: [["event", tx("一次的活動", "One event")], ["repeat", tx("每週重複", "Every week")], ["shift", tx("實驗室值班", "Lab shift")]] });
      const time = [F("start", "time", ["開始", "Start"], { req: st.what === "shift" }), F("end", "time", ["結束", "End"], { req: st.what === "shift" })];
      const task = F("task", "sel", ["任務", "Task"], { opts: [NONE(), ...rmOpts(), ...taskOpts()] }), group = F("group", "multi", ["工作類型（不選就是全隊）", "Type of work (none = everyone)"], { opts: CALGROUPS() });
      const where = F("where", "bi", ["地點（短標籤，不寫地址）", "Where (a short label, never an address)"]), note = F("note", "bi", ["備註", "Note"]), tent = F("tentative", "check", ["暫定", "Tentative"]);
      if (st.what === "shift") return [what, F("date", "date", ["日期", "Date"], { req: true }), ...time, task, group, F("seat", "bi", ["位置或角色", "Bench or role"]), F("who", "multi", ["誰", "Who"], { opts: NAMES().map(n => [n, n]) }), where, note, tent];
      const common = [F("kind", "sel", ["種類", "Kind"], { opts: CALKINDS() }), F("t", "bi", ["標題", "Title"], { req: true }), where, task, group, note, F("link", "sel", ["連結", "Link"], { opts: [NONE(), ...linkOpts()] }), tent];
      const id = F("id", "text", ["編號", "Id"], { ph: st.what === "repeat" ? "R-online" : "E-0720-visit", hint: ["留空會自動產生。只能用英數字、- 和 _。", "Left empty, one is made. Letters, digits, - and _ only."] });
      if (st.what === "repeat") return [what, F("from", "date", ["第一天", "From"], { req: true }), F("to", "date", ["最後一天", "To"], { req: true }),
        F("days", "multi", ["星期幾", "Days"], { req: true, opts: WD.map((w, i) => [String(i), tx(`週${w[0]}`, w[1])]) }), ...time, ...common, F("skip", "text", ["不上的日期（用逗號分開）", "Dates it does not happen (comma-separated)"], { ph: "2027-04-04" }),
        F("change", "rows", ["某一天不一樣", "One day that differs"], { add: ["加一天", "Add a day"], fields: [F("on", "date", ["原本的日期", "The usual date"], { req: true }), F("date", "date", ["改到哪一天", "Moved to"]),
          F("start", "time", ["開始", "Start"]), F("end", "time", ["結束", "End"]), F("note", "bi", ["備註", "Note"])] }), id];
      return [what, F("date", "date", ["日期", "Date"], { req: true }), F("to", "date", ["最後一天（跨天才填）", "Last day (only when it runs over several days)"]), ...time, ...common, id];
    },
    make(st) {
      const C = get(() => GEMSCal), group = one(arr(st.group)), base = { events: arr(get(() => CAL_EVENTS)), repeats: arr(get(() => CAL_REPEATS)), shifts: arr(get(() => CAL_SHIFTS)), tasks: arr((get(() => ROADMAP) || {}).tasks) };
      const tail = () => tidy({ task: st.task, group, note: bi(st.note), link: st.link, tentative: !!st.tentative });
      let entry, src, anchor, made = "", find, errs = [], warns = [];
      const auto = (p, d) => `${p}-${(d || "").slice(5).replace("-", "") || "0000"}-${st.kind}`;
      const flatL = v => (v && typeof v === "object" ? v.zh || v.en || "" : v || "");
      if (st.what === "shift") {
        entry = tidy({ date: st.date, start: st.start, end: st.end, task: st.task, group, seat: bi(st.seat), who: arr(st.who), where: bi(st.where), note: bi(st.note), tentative: !!st.tentative });
        if (st.date && st.start && base.shifts.some(x => x && x.date === st.date && x.start === st.start && flatL(x.where) === flatL(entry.where)))
          warns.push(tx(`${md(st.date)} ${st.start} 在同一個地點已經有一筆值班。確定不是重複貼上？`, `There is already a shift at ${st.start} on ${md(st.date)} in the same place. Is this a second paste?`));
        src = Object.assign({}, base, { shifts: [...base.shifts, entry] }); find = e => e.src === "shift" && e.d === entry.date && e.s === entry.start;
        anchor = "const CAL_SHIFTS = [";
      } else if (st.what === "repeat") {
        const id = (st.id || "").trim() || auto("R", st.from);
        entry = Object.assign(tidy({ id, from: st.from, to: st.to }), { days: arr(st.days).map(Number).sort() }, tidy({ start: st.start, end: st.end, kind: st.kind, t: bi(st.t), where: bi(st.where) }), tail(), tidy({ skip: String(st.skip || "").split(/[,，\s]+/).filter(Boolean) }));
        // one day that differs: { "2027-05-16": { start: "19:00" } }. The day must be one the event happens on.
        const change = {}, happens = d => isDay(d) && isDay(st.from) && isDay(st.to) && d >= st.from && d <= st.to && entry.days.includes(utc(d).getUTCDay()) && !arr(entry.skip).includes(d);
        arr(st.change).filter(r => !blank(r)).forEach(r => { if (!r.on) return;
          const c = tidy({ date: r.date, start: r.start, end: r.end, note: bi(r.note) });
          if (!happens(r.on)) errs.push(tx(`${r.on} 不是這個活動會發生的日子，改不到。`, `${r.on} is not a day this event happens on, so nothing would change.`));
          else if (change[r.on]) errs.push(tx(`${r.on} 寫了兩次。`, `${r.on} is listed twice.`));
          else if (!Object.keys(c).length) errs.push(tx(`${r.on} 沒有寫要改什麼。那一天不上的話，寫在「不上的日期」。`, `${r.on} says nothing about what changes. If it does not happen that day, list it under the dates it does not happen.`));
          else change[r.on] = c; });
        if (Object.keys(change).length) entry.change = change;
        src = Object.assign({}, base, { repeats: [...base.repeats, entry] }); find = e => e.series === id;
        if ([...base.events, ...base.repeats].some(x => x && x.id === id)) errs.push(tx(`${id} 已經有人用了。`, `${id} is already in use.`));
        anchor = "const CAL_REPEATS = ["; made = id;
      } else {
        const id = (st.id || "").trim() || auto("E", st.date);
        entry = Object.assign(tidy({ id, date: st.date, to: st.to, start: st.start, end: st.end, kind: st.kind, t: bi(st.t), where: bi(st.where) }), tail());
        src = Object.assign({}, base, { events: [...base.events, entry] }); find = e => e.key === id;
        if ([...base.events, ...base.repeats].some(x => x && x.id === id)) errs.push(tx(`${id} 已經有人用了。`, `${id} is already in use.`));
        anchor = "const CAL_EVENTS = ["; made = id;
      }
      let hits = [], probs = [];
      if (!C || typeof C.build !== "function") probs.push(tx("檢查沒有跑起來。", "The check did not run."));
      else try {
        const was = C.build(base).skipped, now = C.build(src);
        hits = now.events.filter(find);
        if (now.skipped > was || !hits.length) probs.push(st.what === "repeat" && now.skipped === was ? tx("這段期間沒有任何一天符合。", "No day in this range matches.") : tx("這一筆不合格式，行事曆不會顯示。常見原因：結束時間早於開始、日期順序反了、編號有空格。", "This entry does not pass and will not be shown. Usual causes: it ends before it starts, the dates are in the wrong order, or the id has a space."));
      } catch (e) { probs.push(tx("檢查沒有跑起來。", "The check did not run.")); }
      const row = e => `<li><time datetime="${e.d}">${esc(mdw(e.d))}${e.e > e.d ? ` – ${esc(mdw(e.e))}` : ""}</time><b>${e.s ? esc(e.s + (e.f ? "–" + e.f : "")) : tx("整天", "All day")}</b>
        <span><i class="wr-kind">${esc(C.kindName(e, lang))}</i>${esc(C.title(e, lang))}${L(e.where) ? ` · ${esc(L(e.where))}` : ""}${e.tentative ? ` · ${tx("暫定", "tentative")}` : ""}${arr(e.who).length ? ` · ${esc(e.who.join(tx("、", ", ")))}` : ""}${L(e.note) ? `<small>${esc(L(e.note))}</small>` : ""}</span></li>`;
      const view = hits.length ? `<ol class="wr-cal">${hits.slice(0, 4).map(row).join("")}</ol>${hits.length > 4 ? `<p class="wr-more">${tx(`共 ${hits.length} 次，這裡列出前 4 次。`, `${hits.length} occurrences; the first 4 are listed.`)}</p>` : ""}` : "";
      return { entry, code: "  " + code(entry, "  ") + ",", errs: [...errs, ...probs], warns, anchor: { text: anchor }, where: after(anchor), issue: made, view };
    }
  });

  // 4. homework
  FORMS.push({
    id: "homework", name: ["作業", "Homework"], file: "homework.js",
    init: () => ({ id: nextId(arr(get(() => HOMEWORK)).map(h => (h && h.id) || ""), "HW", 2), t: {}, body: {}, due: "", assigned: "", group: "all", how: {}, link: "", review: "staff", optional: false }),
    fields: () => [F("id", "text", ["編號", "Id"], { req: true }), F("t", "bi", ["標題", "Title"], { req: true }), F("body", "bi", ["要做什麼（兩三句）", "What to do (two or three sentences)"], { long: true }),
      F("due", "date", ["截止日", "Due"], { req: true }), F("assigned", "date", ["哪一天出的", "Set on"]),
      F("group", "sel", ["給誰", "For"], { opts: [["all", tx("全隊", "Everyone")], ...CALGROUPS()] }),
      F("how", "bi", ["怎麼交", "How to hand it in"]), F("link", "sel", ["交到哪裡", "Where it goes"], { opts: [NONE(), ...linkOpts()] }),
      F("review", "sel", ["誰看", "Who reads it"], { opts: [NONE(), ["staff", tx("老師", "Instructors")], ...seatOpts()] }), F("optional", "check", ["選做", "Optional"])],
    make(st) {
      const id = (st.id || "").trim(), submit = tidy({ how: bi(st.how), link: st.link }), old = arr(get(() => HOMEWORK));
      const entry = tidy({ id, group: st.group, due: st.due, assigned: st.assigned, optional: !!st.optional, t: bi(st.t), body: bi(st.body), submit: Object.keys(submit).length ? submit : undefined, review: st.review });
      return { entry, code: "  " + code(entry, "  ") + ",", errs: old.some(h => h && h.id === id) ? [tx(`${id} 已經有人用了。`, `${id} is already in use.`)] : [],
        anchor: { text: "const HOMEWORK = [" }, where: after("const HOMEWORK = ["), issue: id,
        frame: { shell: "homework.html", file: "homework.js", decl: () => decl("HOMEWORK", [entry, ...old]),
          check: (win, doc) => (doc.getElementById(id) ? [] : [tx("這份作業不會顯示：編號、標題和截止日都要有。", "This homework will not be shown: it needs an id, a title and a due date.")]),
          focus: doc => [doc.getElementById(id)] } };
    }
  });

  // 4b. findings: one slide from a Research Attribution deck, put on the wall where the whole team sees it
  const FND = () => get(() => FINDINGS) || {};
  const fOpts = (k, none) => [...(none ? [NONE()] : []), ...arr(FND()[k]).filter(x => x && x.id).map(x => [x.id, L(x.t)])];
  FORMS.push({
    id: "findings", name: ["研究發現", "Finding"], file: "findings.js",
    init: () => ({ id: nextId(arr(FND().items).map(x => (x && x.id) || ""), "F", 3), wk: lastSat(), by: "", deck: "", kind: "", part: "",
      head: {}, got: {}, so: {}, src: "", link: "", with: [], ok: false }),
    fields: () => [
      F("by", "sel", ["誰找到的", "Who found it"], { req: true, opts: [NONE(), ...NAMES().map(n => [n, n])], none: ["名單在 data/roster.js。", "The roster is data/roster.js."] }),
      F("deck", "sel", ["哪個方向", "Which direction"], { req: true, opts: fOpts("decks", true) }),
      F("wk", "date", ["哪一週（星期六）", "Which week (its Saturday)"], { req: true }),
      F("head", "bi", ["一句話的發現", "The finding in one sentence"], { req: true, hint: ["可以被反駁的一句話，不是標題。「我讀了一篇」不算。", "A sentence that could be argued with, not a title. “I read a paper” is not one."] }),
      F("got", "bi", ["我弄懂了什麼（給數字）", "What I figured out (give the numbers)"], { long: true }),
      F("so", "bi", ["所以我們可以…", "So our team can…"], { long: true, hint: ["團隊因此該做、該用、該改或該避開什麼。", "What the team should do, use, change or avoid because of it."] }),
      F("kind", "sel", ["它為團隊做了什麼", "What it did for the team"], { opts: fOpts("kinds", true) }),
      F("part", "sel", ["幫到 rubric 哪一塊", "Which part of the rubric it helps"], { opts: fOpts("parts", true) }),
      F("src", "text", ["出處", "Source"], { ph: "Lazar et al. 2025, Nat. Commun." }),
      F("link", "url", ["連結（論文或投影片）", "Link (the paper or the slide)"], { ph: "https://" }),
      F("with", "multi", ["一起做的人", "Worked with"], { opts: NAMES().map(n => [n, n]), none: ["名單在 data/roster.js。", "The roster is data/roster.js."] }),
      F("ok", "check", ["老師已經確認", "An instructor has checked it"])],
    make(st) {
      const F0 = FND(), old = arr(F0.items), id = (st.id || "").trim();
      const entry = tidy({ id, wk: st.wk, by: st.by, deck: st.deck, kind: st.kind, part: st.part,
        head: bi(st.head), got: bi(st.got), so: bi(st.so), src: (st.src || "").trim(), link: (st.link || "").trim(),
        with: arr(st.with).filter(n => n && n !== st.by), ok: !!st.ok });
      const errs = old.some(x => x && x.id === id) ? [tx(`${id} 已經有人用了。`, `${id} is already in use.`)] : [];
      const sat = satOf(st.wk);
      if (isDay(st.wk) && sat !== st.wk) errs.push(tx(`${md(st.wk)} 不是星期六。寫那一週的星期六：${md(sat)}。`, `${md(st.wk)} is not a Saturday. Write the Saturday of that week: ${md(sat)}.`));
      const warns = [];
      if (!st.so || !String(st.so.zh || st.so.en || "").trim()) warns.push(tx("沒寫「所以我們可以…」。沒有這一句，這張卡只是一則摘要。", "“So our team can…” is empty. Without it the card is only a summary."));
      if (!st.src) warns.push(tx("沒寫出處，別人沒辦法回去查。", "No source, so nobody can go back and check it."));
      return { entry, code: "    " + code(entry, "    ") + ",", errs, warns, issue: id,
        anchor: { text: "items: [" }, where: after("items: ["),
        frame: { shell: "research.html", file: "findings.js",
          decl: () => decl("FINDINGS", Object.assign({}, F0, { items: [entry, ...old] })),
          check(win, doc) { const H = win.HubFindings; if (!H || typeof H.problems !== "function") return [tx("檢查沒有跑起來。", "The check did not run.")];
            const why = said(H.problems(), p => String(p.where || "").includes(id));
            return why.length || doc.getElementById(id) ? why : [tx("這張卡不會顯示：編號、週次和那一句話都要有。", "This card will not be shown: it needs an id, a week and the sentence.")]; },
          focus: doc => [doc.getElementById(id)] } };
    }
  });

  // 5. project: the whole object, because that file is replaced, not added to
  const PST = () => [["open", tx("未解", "Open")], ["testing", tx("測試中", "Testing")], ["answered", tx("有答案", "Answered")]];
  const CST = () => [["in", tx("評估中", "Considering")], ["out", tx("已排除", "Dropped")], ["picked", tx("選定", "Picked")]];
  FORMS.push({
    id: "project", name: ["題目", "Project"], file: "project.js",
    init() { const P = get(() => PROJECT) || {}, b = v => (typeof v === "string" ? { zh: v, en: "" } : v && typeof v === "object" ? { zh: v.zh || "", en: v.en && v.en !== v.zh ? v.en : "" } : {});
      const list = (v, f) => arr(v).filter(x => x && typeof x === "object").map(f);
      return { status: P.status === "set" ? "set" : "choosing", decide: P.decide || "", name: b(P.name), line: b(P.line), problem: b(P.problem), approach: b(P.approach),
        parts: list(P.parts, x => ({ id: x.id || "", type: x.type || "all", t: b(x.t), d: b(x.d) })), unknowns: list(P.unknowns, x => ({ id: x.id || "", t: b(x.t), how: b(x.how), st: x.st || "open" })),
        claims: list(P.claims, x => ({ id: x.id || "", t: b(x.t), evidence: b(x.evidence), rq: x.rq || "" })),
        yes: arr((P.scope || {}).yes).filter(x => x).map(x => ({ t: b(x) })), no: arr((P.scope || {}).no).filter(x => x).map(x => ({ t: b(x) })),
        candidates: list(P.candidates, x => ({ id: x.id || "", t: b(x.t), st: x.st || "in" })), log: list(P.log, x => ({ d: x.d || "", t: b(x.t) })) }; },
    fields(st) {
      const set = st.status === "set", idHint = { hint: ["留空會拿下一個沒用過的號碼。用過的編號不要改。", "Left empty, it takes the next number never used. Never change an id that is in use."] };
      const head = [F("status", "sel", ["現在是", "Where it stands"], { rr: true, opts: [["choosing", tx("選題中", "Choosing a topic")], ["set", tx("已定題", "Topic fixed")]] }), F("decide", "date", ["定題日", "Day the topic is fixed"], { req: true })];
      const log = F("log", "rows", ["定義怎麼變的", "How the definition changed"], { add: ["加一筆", "Add an entry"], fields: [F("d", "date", ["哪一天", "Day"], { req: true }), F("t", "bi", ["改了什麼", "What changed"], { req: true })] });
      if (!set) return [...head, F("candidates", "rows", ["候選題目", "Candidate topics"], { add: ["加一個題目", "Add a topic"], fields: [F("t", "bi", ["題目", "Topic"], { req: true }), F("st", "sel", ["狀態", "Status"], { opts: CST() }), F("id", "text", ["編號", "Id"], Object.assign({ ph: "C1" }, idHint))] }), log];
      return [...head, F("name", "bi", ["題目名稱", "Project name"], { req: true }), F("line", "bi", ["一句話：做什麼、給誰用", "One sentence: what, and for whom"], { req: true }),
        F("problem", "bi", ["問題（兩三句）", "The problem (two or three sentences)"], { long: true }), F("approach", "bi", ["做法（兩三句）", "The approach (two or three sentences)"], { long: true }),
        F("parts", "rows", ["系統的組成", "Parts of the system"], { add: ["加一個部分", "Add a part"], fields: [F("t", "bi", ["名稱", "Name"], { req: true }), F("d", "bi", ["一句說明", "One sentence"]), F("type", "sel", ["工作類型", "Type of work"], { opts: TYPES() }), F("id", "text", ["編號", "Id"], Object.assign({ ph: "A1" }, idHint))] }),
        F("unknowns", "rows", ["還不知道的事", "What we do not know yet"], { add: ["加一題", "Add a question"], fields: [F("t", "bi", ["問題", "Question"], { req: true }), F("how", "bi", ["怎麼知道", "How we find out"]), F("st", "sel", ["狀態", "Status"], { opts: PST() }), F("id", "text", ["編號", "Id"], { ph: "U1" })] }),
        F("claims", "rows", ["目前的假設", "What we assume for now"], { add: ["加一個假設", "Add an assumption"], fields: [F("t", "bi", ["假設", "Assumption"], { req: true }), F("evidence", "bi", ["依據", "Based on"]), F("rq", "text", ["研究問題編號", "Research question id"], { ph: "RQ01" }), F("id", "text", ["編號", "Id"], { ph: "H1" })] }),
        F("yes", "rows", ["這一季做", "In scope this season"], { add: ["加一項", "Add an item"], fields: [F("t", "bi", ["做什麼", "What"], { req: true })] }),
        F("no", "rows", ["這一季不做", "Out of scope"], { add: ["加一項", "Add an item"], fields: [F("t", "bi", ["不做什麼", "What"], { req: true })] }), log];
    },
    make(st) {
      const P = get(() => PROJECT) || {}, b = v => bi(v) || "", set = st.status === "set";
      // An id is never used a second time: not one the file holds now (even on a row being removed here), and not one a task or a
      // construct still points at. A row without an id takes the number after the highest one ever seen for its letter.
      const KS = ["parts", "unknowns", "claims", "candidates"];
      const taken = new Set([...KS.flatMap(k => arr(P[k]).map(x => x && x.id)), ...rawTasks().map(t => t.part),
        ...arr((get(() => RUNS) || {}).constructs).map(c => c && c.part), ...KS.flatMap(k => arr(st[k]).map(r => (r.id || "").trim()))].filter(x => typeof x === "string" && x));
      const num = pre => { let n = Math.max(0, ...[...taken].map(x => (new RegExp("^" + pre + "(\\d+)$").exec(x) || [])[1] | 0)); return r => { let id = (r.id || "").trim(); if (!id) { id = pre + (++n); taken.add(id); } return id; }; };
      const gone = ["parts", "unknowns", "claims"].flatMap(k => arr(P[k]).map(x => x && x.id).filter(id => id && !arr(st[k]).some(r => (r.id || "").trim() === id)));
      const inUse = gone.filter(id => rawTasks().some(t => t.part === id) || arr((get(() => RUNS) || {}).constructs).some(c => c && c.part === id));
      const live = (list, defaults) => arr(list).filter(r => !blank(Object.assign({}, r, defaults)));
      const ps = live(st.parts, { type: "", id: "" }), us = live(st.unknowns, { st: "", id: "" }), cs = live(st.claims, { id: "" }), cands = live(st.candidates, { st: "", id: "" });
      const pid = num("A"), uid = num("U"), hid = num("H"), cid = num("C");
      // the log is kept newest first, whatever order the rows were typed in
      const log = live(st.log, {}).map((r, i) => ({ r, i })).sort((x, y) => String(y.r.d || "").localeCompare(String(x.r.d || "")) || x.i - y.i).map(({ r }) => ({ d: r.d || "", t: b(r.t) }));
      const entry = { status: set ? "set" : "choosing", decide: st.decide || "", asof: TODAY, name: b(st.name), line: b(st.line), problem: b(st.problem), approach: b(st.approach),
        parts: ps.map(r => tidy({ id: pid(r), type: r.type || "all", t: b(r.t), d: bi(r.d) })), unknowns: us.map(r => tidy({ id: uid(r), t: b(r.t), how: bi(r.how), st: r.st || "open" })),
        claims: cs.map(r => tidy({ id: hid(r), t: b(r.t), evidence: bi(r.evidence), rq: (r.rq || "").trim() })),
        scope: { yes: rows(st.yes, r => bi(r.t)), no: rows(st.no, r => bi(r.t)) },
        candidates: cands.map(r => ({ id: cid(r), t: b(r.t), st: r.st || "in" })), log };
      // Every list opens and closes on its own line, one entry per line, as in the file: the next hand edit is "add a line".
      const lst = (v, ind) => "[\n" + v.map(x => ind + "  " + code(x, ind + "  ") + ",\n").join("") + ind + "]";
      const body = "{\n" + Object.entries(entry).map(([k, v]) => "  " + k + ": " + (Array.isArray(v) ? lst(v, "  ") : k === "scope" ? "{\n    yes: " + lst(v.yes, "    ") + ",\n    no: " + lst(v.no, "    ") + "\n  }" : code(v, "  "))).join(",\n") + "\n}";
      const warns = [];
      if (inUse.length) warns.push(tx(`${inUse.join("、")} 被拿掉了，但還有任務或 construct 指著它。`, `${inUse.join(", ")} ${inUse.length === 1 ? "is" : "are"} removed here, but a task or a construct still points at ${inUse.length === 1 ? "it" : "them"}.`));
      if (set && cands.length) warns.push(tx("定題以後，頁面不再顯示候選題目；它們還留在檔案裡。", "Once the topic is fixed the page no longer shows the candidate topics; they stay in the file."));
      return { entry, code: "const PROJECT = " + body + ";", errs: [], warns,
        anchor: { text: "const PROJECT = {" }, where: tx("取代檔案裡從 const PROJECT = { 到最後 }; 的整段，上面的說明留著。", "Replace everything from const PROJECT = { to the final }; and keep the comments above it."),
        frame: { shell: "project.html", file: "project.js", decl: () => decl("PROJECT", entry),
          check: win => (win.HubProject && typeof win.HubProject.problems === "function" ? said(win.HubProject.problems(), () => true) : [tx("檢查沒有跑起來。", "The check did not run.")]),
          focus: doc => [doc.querySelector("#page .wrap")] } };
    }
  });

  // 6a. the wet lab: one run, a new construct, or a construct that moved to another stage
  const OUTS = () => [["pending", tx("等結果", "Pending")], ["worked", tx("成功", "Worked")], ["partly", tx("部分成功", "Partly worked")], ["failed", tx("失敗", "Failed")]];
  const STAGES = () => [["design", tx("設計", "Design")], ["ordered", tx("已下單", "Ordered")], ["arrived", tx("已到貨", "Arrived")], ["built", tx("已組裝", "Built")], ["verified", tx("已確認序列", "Verified")], ["tested", tx("已測試", "Tested")]];
  const R = () => get(() => RUNS) || {};
  const consOpts = () => arr(R().constructs).filter(c => c && typeof c.id === "string").map(c => [c.id, `${c.id} ${L(c.t)}`]);
  const NO_CONS = ["data/runs.js 還沒有 construct。上面「要記什麼」選「新的 construct」先加一個。", "data/runs.js has no constructs yet. Pick \"A new construct\" under \"What to record\" to add one."];
  const NO_PROT = ["data/lab.js 還沒有 protocol；那個檔案要直接改。", "data/lab.js has no protocols yet; that file is edited by hand."];
  FORMS.push({
    id: "runs", name: ["實驗", "Experiment"], file: "runs.js",
    init: () => ({ what: "run", id: nextId(arr(R().runs).map(r => (r && r.id) || ""), "R", 3), d: TODAY, t: {}, aim: {}, protocol: "", constructs: [], task: "", out: "pending", result: {}, next: {}, notebook: "", cycle: "",
      c: { id: nextId(arr(R().constructs).map(c => (c && c.id) || ""), "C", 2), t: {}, what: {}, part: "", stage: "design", since: TODAY, order: "", tasks: [], note: {}, pick: "" } }),
    fields(st) {
      const what = F("what", "sel", ["要記什麼", "What to record"], { rr: true, opts: [["run", tx("一次實驗", "One run")], ["cnew", tx("新的 construct", "A new construct")], ["cmove", tx("construct 換階段", "A construct moved a stage")]] });
      const stage = F("c.stage", "sel", ["階段", "Stage"], { opts: STAGES() }), since = F("c.since", "date", ["哪一天進到這個階段", "Day it entered this stage"], { req: true }), note = F("c.note", "bi", ["卡在哪裡（一句）", "What is holding it up (one line)"]);
      if (st.what === "cmove") return [what, F("c.pick", "sel", ["哪一個 construct", "Which construct"], { rr: true, req: true, opts: [NONE(), ...consOpts()], none: NO_CONS }), ...(st.c && st.c.pick ? [stage, since, note] : [])];
      if (st.what === "cnew") return [what, F("c.id", "text", ["編號", "Id"], { req: true }), F("c.t", "bi", ["名稱", "Name"], { req: true }), F("c.what", "bi", ["做什麼用（一句）", "What it is for (one line)"]),
        F("c.part", "sel", ["題目的組成", "Part of the project"], { opts: [NONE(), ...partOpts()], none: ["data/project.js 還沒有 parts，定題後才有得選。", "data/project.js has no parts yet; there is nothing to pick until the topic is fixed."] }),
        stage, since, F("c.order", "sel", ["訂單", "Order"], { opts: [NONE(), ...arr((get(() => LAB) || {}).orders).filter(o => o && typeof o.id === "string").map(o => [o.id, `${o.id} ${L(o.t)}`])], none: ["data/lab.js 還沒有訂單；那個檔案要直接改。", "data/lab.js has no orders yet; that file is edited by hand."] }),
        F("c.tasks", "multi", ["相關任務", "Tasks"], { opts: taskOpts(), none: ["data/tasks.js 還沒有任務。", "data/tasks.js has no tasks yet."] }), note];
      return [what, F("id", "text", ["編號", "Id"], { req: true }), F("d", "date", ["哪一天做的", "Day it was run"], { req: true }), F("t", "bi", ["標題", "Title"], { req: true }), F("aim", "bi", ["這次要回答什麼", "The question this run answers"]),
        F("out", "sel", ["結果", "Outcome"], { rr: true, opts: OUTS() }),
        F("result", "bi", ["學到什麼（一句）", "What we learned (one sentence)"], { req: st.out && st.out !== "pending" }), F("next", "bi", ["接下來", "What happens next"]),
        F("constructs", "multi", ["用到的 construct", "Constructs"], { opts: consOpts(), none: NO_CONS }),
        F("protocol", "sel", ["Protocol", "Protocol"], { opts: [NONE(), ...arr((get(() => LAB) || {}).protocols).filter(p => p && p.id).map(p => [p.id, `${p.id} ${L(p.t)}`])], none: NO_PROT }),
        F("task", "sel", ["任務", "Task"], { opts: [NONE(), ...taskOpts()] }),
        F("cycle", "sel", ["哪一輪", "Cycle"], { opts: [NONE(), ...arr(R().cycles).filter(c => c && c.id).map(c => [c.id, `${c.id} ${L(c.t)}`])], none: ["data/runs.js 還沒有 cycles；要直接在檔案裡加。", "data/runs.js has no cycles yet; add one in the file by hand."] }),
        F("notebook", "url", ["紀錄本頁面網址", "Notebook page URL"], { ph: "https://" })];
    },
    // picking a construct loads what can be changed about it; the day defaults to today, because the stage is changing now
    onInput(st, p) { if (p !== "c.pick") return; const c = arr(R().constructs).find(x => x && x.id === st.c.pick), b = v => (typeof v === "string" ? { zh: v, en: "" } : v && typeof v === "object" ? { zh: v.zh || "", en: v.en && v.en !== v.zh ? v.en : "" } : {});
      if (c) Object.assign(st.c, { stage: c.stage || "design", since: TODAY, note: b(c.note) }); },
    make(st) {
      const old = arr(R().runs), cons = arr(R().constructs), c = st.c || {};
      const cframe = (list, id) => ({ shell: "runs.html", file: "runs.js", decl: () => decl("RUNS", Object.assign(copyOf(R()), { constructs: list })),
        check(win) { const H = win.HubRuns; if (!H || typeof H.problems !== "function") return [tx("檢查沒有跑起來。", "The check did not run.")];
          const why = said(H.problems(), p => p.id === id || p.id === "constructs[0]");
          return why.length || H.constructs().some(x => x.id === id) ? why : [tx("這個 construct 不會顯示。", "This construct will not be shown.")]; },
        focus: doc => [doc.getElementById(id)] });
      if (st.what === "cmove") {
        const cur = cons.find(x => x && x.id === c.pick), entry = cur ? copyOf(cur) : {};
        if (cur) { ["stage", "since", "note"].forEach(k => delete entry[k]); Object.assign(entry, tidy({ stage: c.stage || "design", since: c.since, note: bi(c.note) })); }
        return { entry, code: "    " + api.line(entry) + ",", errs: [], find: c.pick ? { file: "runs.js", id: c.pick } : null,
          warns: cur && cur.stage === entry.stage ? [tx("階段沒有變；只有換階段的時候才改日期。", "The stage is the same as before; change the day only when the stage changes.")] : [],
          where: tx(`在檔案裡找到 ${c.pick || "C…"} 那一筆，整筆換成上面這一行。`, `Find ${c.pick || "C…"} in the file and replace the whole entry with the line above.`),
          frame: cframe(cons.map(x => (x && x.id === c.pick ? entry : x)), c.pick || "") };
      }
      if (st.what === "cnew") {
        const id = (c.id || "").trim(), entry = tidy({ id, t: bi(c.t), what: bi(c.what), part: c.part, stage: c.stage || "design", since: c.since, order: c.order, tasks: arr(c.tasks), note: bi(c.note) });
        return { entry, code: "    " + api.line(entry) + ",", errs: cons.some(x => x && x.id === id) ? [tx(`${id} 已經有人用了。`, `${id} is already in use.`)] : [],
          anchor: { text: "constructs: [" }, where: after("constructs: ["), issue: id, frame: cframe([entry, ...cons], id) };
      }
      const id = (st.id || "").trim();
      const entry = tidy({ id, d: st.d, t: bi(st.t), aim: bi(st.aim), protocol: st.protocol, constructs: arr(st.constructs), task: st.task, out: st.out || "pending", result: bi(st.result), next: bi(st.next), notebook: (st.notebook || "").trim(), cycle: st.cycle });
      return { entry, code: "    " + code(entry, "    ") + ",", errs: old.some(r => r && r.id === id) ? [tx(`${id} 已經有人用了。`, `${id} is already in use.`)] : [],
        anchor: { text: "runs: [" }, where: after("runs: ["), issue: id,
        frame: { shell: "runs.html", file: "runs.js", decl: () => decl("RUNS", Object.assign(copyOf(R()), { runs: [entry, ...old] })),
          check(win) { const H = win.HubRuns; if (!H || typeof H.problems !== "function") return [tx("檢查沒有跑起來。", "The check did not run.")];
            const why = said(H.problems(), p => p.id === id || p.id === "runs[0]");
            return why.length || H.runs().some(x => x.id === id) ? why : [tx("這一筆不會顯示。", "This run will not be shown.")]; },
          focus: doc => [doc.getElementById(id)] } };
    }
  });

  // 6b. how many have passed each training module: a dated entry for TRAINING.log, so a paste adds and never overwrites
  const TR = () => get(() => TRAINING) || {};
  const trLog = () => arr(TR().log).filter(e => e && isDay(e.d) && e.passed && typeof e.passed === "object" && !Array.isArray(e.passed)).map((e, i) => ({ e, i })).sort((a, b) => b.e.d.localeCompare(a.e.d) || a.i - b.i).map(x => x.e);
  FORMS.push({
    id: "training", name: ["訓練", "Training"], file: "training.js",
    // the counts start from the newest entry, so only what changed needs typing
    init() { const p = (trLog()[0] || {}).passed || TR().passed || {}, o = {}; arr(TR().modules).forEach(m => { if (m && m.id) o[m.id] = Array.isArray(p[m.id]) ? p[m.id].slice() : typeof p[m.id] === "number" ? p[m.id] : ""; });
      return { what: arr(TR().modules).length ? "passes" : "module", d: TODAY, passed: o, m: { id: "", t: {}, type: "all", day: "", assess: "", goal: {}, pass: {}, needs: [], prep: [] } }; },
    fields(st) { const names = TR().showNames === true, n = NAMES().length;
      const what = F("what", "sel", ["要記什麼", "What to record"], { rr: true, opts: [["passes", tx("通過人數", "How many have passed")], ["module", tx("新的模組", "A new module")]] });
      if (st.what === "module") return [what, F("m.id", "text", ["編號", "Id"], { req: true, ph: "safety", hint: ["小寫英文、數字和 -。定了就不要改：任務用它指到這個模組。", "Lower-case letters, digits and -. Never change it later: tasks point at it."] }),
        F("m.t", "bi", ["名稱", "Title"], { req: true }), F("m.type", "sel", ["工作類型", "Type of work"], { opts: TYPES() }),
        F("m.day", "date", ["上課日", "Day it is taught"]), F("m.assess", "date", ["評量日", "Day it is assessed"]),
        F("m.goal", "bi", ["學完能做什麼（一句）", "What you can do after it (one sentence)"]), F("m.pass", "bi", ["怎麼評量（一句）", "How it is assessed (one sentence)"]),
        F("m.needs", "multi", ["先通過", "Pass first"], { opts: modOpts(), none: ["這是第一個模組，沒有可以選的。", "This is the first module; there is nothing to pick."] }),
        F("m.prep", "rows", ["先讀或先看", "Read or watch first"], { add: ["加一項", "Add an item"], fields: [F("t", "bi", ["標題", "Title"]), F("link", "sel", ["連結", "Link"], { opts: [NONE(), ...linkOpts()] })] })];
      return [what, F("d", "date", ["哪一天算的", "Day it was counted"], { req: true }),
        ...arr(TR().modules).filter(m => m && m.id).map(m => (names ? F(`passed.${m.id}`, "multi", [L(m.t) || m.id, L(m.t) || m.id], { opts: NAMES().map(x => [x, x]) }) : F(`passed.${m.id}`, "num", [L(m.t) || m.id, L(m.t) || m.id], { min: 0, max: n })))]; },
    make(st) {
      if (st.what === "module") {
        const m = st.m || {}, id = (m.id || "").trim(), mods = arr(TR().modules);
        const entry = tidy({ id, type: m.type || "all", t: bi(m.t), goal: bi(m.goal), day: m.day, assess: m.assess, prep: rows(m.prep, r => tidy({ t: bi(r.t), link: r.link })), pass: bi(m.pass), needs: arr(m.needs) });
        // a new module goes last: the page follows the order of the file
        return { entry, code: "    " + code(entry, "    ") + ",", errs: mods.some(x => x && x.id === id) ? [tx(`${id} 已經有人用了。`, `${id} is already in use.`)] : [], warns: [],
          anchor: { text: "modules: [", end: true }, where: atEnd("modules: ["), issue: id,
          frame: { shell: "training.html", file: "training.js", decl: () => decl("TRAINING", Object.assign(copyOf(TR()), { modules: [...mods, entry] })),
            check: win => (win.HubTraining ? win.HubTraining.problems().filter(p => !p.warn && p.where.startsWith(`modules[${mods.length}]`)).map(p => `${p.where}：${L(p.why)}`) : [tx("檢查沒有跑起來。", "The check did not run.")]),
            focus: doc => [doc.getElementById(id) || doc.querySelector("#page .wrap")] } };
      }
      if (!arr(TR().modules).length) return { entry: {}, code: "", errs: [tx("data/training.js 還沒有模組。上面選「新的模組」先加一個。", "data/training.js has no modules yet. Pick \"A new module\" above to add one.")], where: "" };
      const passed = {}; Object.entries(st.passed || {}).forEach(([k, v]) => { if (Array.isArray(v) ? v.length : v !== "" && v != null && !isNaN(+v)) passed[k] = Array.isArray(v) ? v : +v; });
      const entry = { d: st.d || TODAY, passed }, old = trLog(), names = Object.values(passed).some(Array.isArray);
      // With names, the file keeps one entry: two dated lists of names would show the day someone passed.
      const keep = names ? old.filter(e => !Object.values(e.passed).some(Array.isArray)) : old;
      return { entry, code: "    " + api.line(entry) + ",", errs: [],
        warns: old.some(e => e.d === entry.d) && !names ? [tx(`${md(entry.d)} 已經有一筆。貼在它上面的話，頁面讀新的這一筆。`, `There is already an entry for ${md(entry.d)}. Pasted above it, the page reads this new one.`)] : [],
        where: names && keep.length < old.length ? tx("取代 log: [ 裡有名字的那一筆（有名字的只留一筆）。", "Replace the entry in log: [ that lists names (keep only one entry with names).") : after("log: ["), anchor: names && keep.length < old.length ? null : { text: "log: [" },
        frame: { shell: "training.html", file: "training.js", decl: () => { const t = copyOf(TR()); delete t.passed; return decl("TRAINING", Object.assign(t, { log: [entry, ...keep] })); },
          check: win => (win.HubTraining ? win.HubTraining.problems().filter(p => !p.warn && /passed|log/.test(p.where)).map(p => `${p.where}：${L(p.why)}`) : [tx("檢查沒有跑起來。", "The check did not run.")]),
          focus: doc => [doc.querySelector("#page .wrap")] } };
    }
  });

  const FORM = Object.fromEntries(FORMS.map(f => [f.id, f]));

  // ---------- drafts: on this device until copied or cleared ----------
  const KEY = "gems27.write";
  let saved = {};
  try { const v = JSON.parse(localStorage.getItem(KEY)); if (v && typeof v === "object" && !Array.isArray(v)) saved = v; } catch (e) {}
  const store = () => { try { if (Object.keys(saved).length) localStorage.setItem(KEY, JSON.stringify(saved)); else localStorage.removeItem(KEY); } catch (e) {} };
  const DRAFT = {};
  const draft = id => DRAFT[id] || (DRAFT[id] = saved[id] && typeof saved[id] === "object" ? Object.assign(FORM[id].init(), saved[id]) : FORM[id].init());
  const keepDraft = id => { saved[id] = DRAFT[id]; store(); };
  const dropDraft = id => { delete saved[id]; store(); };

  // ---------- page ----------
  let cur = FORM[location.hash.slice(1)] ? location.hash.slice(1) : "weekly", last = null, seq = 0, timer = 0, status = "";
  const $ = s => el.querySelector(s);
  // The weekly routine: the three things to do after Saturday class, each with what the data says about it now.
  const span = (a, b) => Math.round((utc(b) - utc(a)) / DAY);
  function routine() {
    const out = [], sat = lastSat();
    const W = get(() => HubWeekly), post = W && get(() => W.posts().find(p => sat >= p.week && sat <= p.until)), off = W && get(() => W.isOff(sat));
    out.push({ go: "weekly", t: tx("週報", "Weekly post"), ok: !!(post || off),
      say: post ? tx(`${md(sat)} 那一週的已經有了`, `The week of ${md(sat)} is posted`) : off ? tx(`${md(sat)} 停課，不用寫`, `No class on ${md(sat)}: nothing to post`) : tx(`${md(sat)} 那一週的還沒寫`, `Nothing yet for the week of ${md(sat)}`) });
    // a task that is not done, and whose line has not been touched for 14 days (upd is written by the task form)
    const shown = get(() => HubTasks.list()), open = arr(shown || rawTasks()).filter(t => t.st !== "done"), old = open.filter(t => !isDay(t.upd) || span(t.upd, TODAY) > 14);
    out.push({ go: "tasks", pick: old[0] && old[0].id, t: tx("任務", "Tasks"), ok: !old.length,
      say: !open.length ? tx("沒有進行中的任務", "No open task") : !old.length ? tx(`${open.length} 個未完成，14 天內都更新過`, `${open.length} open, all updated in the last 14 days`)
        : tx(`${old.length} 個超過 14 天沒更新：`, `${old.length} not updated for 14 days: `) + old.slice(0, 4).map(t => t.id).join(tx("、", ", ")) + (old.length > 4 ? "…" : "") });
    const C = get(() => GEMSCal), seen = {};
    const evs = C ? arr((get(() => C.build({ events: arr(get(() => CAL_EVENTS)), repeats: arr(get(() => CAL_REPEATS)), shifts: arr(get(() => CAL_SHIFTS)), tasks: arr((get(() => ROADMAP) || {}).tasks) })) || {}).events) : [];
    const soft = evs.filter(e => e.tentative && e.d >= TODAY && e.d <= add(TODAY, 14)).sort((x, y) => x.d.localeCompare(y.d)).filter(e => { const k = e.series || e.key; if (seen[k]) return false; return (seen[k] = true); });
    const name = e => get(() => C.title(e, lang)) || L(e.t) || "";
    out.push({ go: "calendar", t: tx("行事曆", "Calendar"), ok: !soft.length,
      say: !soft.length ? tx("未來 14 天沒有還標暫定的", "Nothing provisional in the next 14 days") : tx(`未來 14 天有 ${soft.length} 筆還標暫定：`, `${soft.length} still provisional in the next 14 days: `) + `${md(soft[0].d)} ${name(soft[0])}` + (soft.length > 1 ? "…" : "") });
    return `<section class="wr-rt" aria-label="${tx("每週例行", "Weekly routine")}"><h2>${tx("每週例行", "Weekly routine")}<small>${tx("週六課後", "After Saturday class")}</small></h2>
      <ol>${out.map(x => `<li><button type="button" data-go="${x.go}"${x.pick ? ` data-pick="${esc(x.pick)}"` : ""}><i class="${x.ok ? "is-ok" : "is-todo"}" aria-hidden="true"></i><b>${esc(x.t)}</b><span>${esc(x.say)}</span></button></li>`).join("")}</ol></section>`;
  }
  // Hub health: what has run out or is about to, from assets/health.js. One line each, with the way to fix it.
  function health() {
    const H = HH(), list = H ? arr(get(() => H.run(DATA(), TODAY))) : []; if (!list.length) return "";
    const by = lv => list.filter(x => x.level === lv), over = by("over"), soon = by("soon"), ok = by("ok"), n = over.length + soon.length;
    const rel = d => { const k = span(TODAY, d); return k === 0 ? tx("今天", "today") : k > 0 ? tx(`${k} 天後`, `in ${k} day${k === 1 ? "" : "s"}`) : tx(`${-k} 天前`, `${-k} day${k === -1 ? "" : "s"} ago`); };
    const go = x => { const f = x.fix || {};
      if (f.form && FORM[f.form]) return `<button type="button" class="wr-hl__go" data-go="${esc(f.form)}"${f.preset ? ` data-preset="${esc(JSON.stringify(f.preset))}"` : ""} aria-label="${esc(tx(`到表單：${FORM[f.form].name[0]}`, `Go to the form: ${FORM[f.form].name[1]}`))}">${esc(tx(...FORM[f.form].name))} ↓</button>`;
      if (f.file) return `<a class="wr-hl__go" href="${GITHUB}${esc(f.file)}" target="_blank" rel="noopener">data/${esc(f.file)} ↗</a>`;
      if (f.page) return `<a class="wr-hl__go" href="${esc(f.page)}">${esc(L(f.name))} →</a>`;
      return ""; };
    const row = (x, act) => `<li class="is-${x.level}"><i aria-hidden="true"></i><span>${esc(L(x.t))}</span>${x.date ? `<time datetime="${x.date}">${esc(mdw(x.date))}<small>${esc(rel(x.date))}</small></time>` : ""}${act ? go(x) : ""}</li>`;
    const group = (t, l) => (l.length ? `<h3>${t}<small>${l.length}</small></h3><ul>${l.map(x => row(x, true)).join("")}</ul>` : "");
    return `<section class="wr-hl" aria-labelledby="wr-hl-h">
      <div class="wr-hl__sum"><h2 id="wr-hl-h">${tx("Hub 健康檢查", "Hub health")}</h2>
        <p class="wr-hl__n is-${over.length ? "over" : soon.length ? "soon" : "ok"}"><b>${n}</b><span>${tx("件事要處理", n === 1 ? "thing needs attention" : "things need attention")}</span></p>
        <p class="wr-hl__dots" aria-hidden="true">${list.map(x => `<i class="is-${x.level}"></i>`).join("")}</p></div>
      <div class="wr-hl__body">${group(tx("現在就過期了", "Overdue now"), over)}${group(tx(`${H.SOON} 天內會用完`, "Runs out soon"), soon)}
        ${ok.length ? `<details${n ? "" : " open"}><summary>${tx("沒問題的", "All good")}<small>${ok.length}</small></summary><ul>${ok.map(x => row(x, false)).join("")}</ul></details>` : ""}</div></section>`;
  }
  function shell() {
    el.innerHTML = `<div class="wrap">
      <header class="wr-hero"><h1 class="h1">${tx("更新", "Update")}</h1>
        <p class="lede">${tx("這一頁只幫你把內容整理成可以貼上的文字，不會送出任何東西。貼上去的檔案是公開的。", "This page only turns what you type into text you can paste. Nothing is sent anywhere. The file you paste into is public.")}</p></header>
      ${health()}
      ${routine()}
      <div class="wr-seg" role="group" aria-label="${tx("要更新什麼", "What to update")}">${FORMS.map(f => `<button type="button" data-form="${f.id}" aria-pressed="${f.id === cur}">${esc(tx(...f.name))}</button>`).join("")}</div>
      <p class="wr-byhand">${tx("沒有表單、要直接改檔案的：", "No form; edit the file itself: ")}${[["lab.js", "Lab"], ["deliverables.js", tx("交付物", "Deliverables")], ["start.js", tx("從這裡開始", "Start here")]].map(([f, n]) => `<a href="${GITHUB}${f}" target="_blank" rel="noopener">${esc(n)} data/${f} ↗</a>`).join(tx("、", ", "))}${tx("。格式寫在每個檔案的開頭。", ". Each file starts with its format.")}</p>
      <div class="wr-cols">
        <form class="wr-form" id="wr-form" novalidate autocomplete="off"></form>
        <aside class="wr-side" aria-label="${tx("檢查、預覽和輸出", "Check, preview and output")}">
          <div id="wr-prob" role="status" aria-live="polite"></div>
          <section class="wr-box"><h2>${tx("預覽", "Preview")}</h2><div id="wr-prev" class="wr-prev" tabindex="0" role="region" aria-label="${tx("預覽", "Preview")}"></div></section>
          <section class="wr-box"><h2>${tx("要貼上的內容", "What to paste")}</h2>
            <textarea id="wr-code" class="wr-code" readonly spellcheck="false" rows="8" aria-label="${tx("要貼上的內容", "What to paste")}"></textarea>
            <p class="wr-where" id="wr-where"></p>
            <div class="wr-old" id="wr-old" hidden></div>
            <p class="wr-act"><button type="button" class="btn btn--s" id="wr-copy">${tx("複製", "Copy")}</button><a class="btn btn--s btn--ghost" id="wr-open" target="_blank" rel="noopener"></a><button type="button" class="wr-clear" id="wr-clear">${tx("清除這張表", "Clear this form")}</button></p>
            <p class="wr-status" id="wr-status" role="status" aria-live="polite"></p></section>
        </aside>
      </div></div>`;
    drawForm(); refresh();
  }
  function drawForm(focusId) {
    const f = FORM[cur], st = draft(cur);
    $("#wr-form").innerHTML = `<div class="wr-grid">${f.fields(st).map(x => field(x, "", st, "wr-" + cur)).join("")}</div>`;
    $("#wr-form").setAttribute("aria-label", tx(...f.name));
    if (focusId) { const t = document.getElementById(focusId); if (t) t.focus({ preventScroll: true }); }
  }
  let notes = [];   // worth a look, but the entry can still be copied
  const problems = (list, checking) => { $("#wr-prob").innerHTML = (list.length ? `<ul class="wr-errs">${list.map(m => `<li>${esc(m)}</li>`).join("")}</ul>` : `<p class="wr-ok${checking ? " is-wait" : ""}">${checking ? tx("檢查中…", "Checking…") : tx("檢查通過。", "It passes the check.")}</p>`)
      + (notes.length ? `<ul class="wr-notes">${notes.map(m => `<li>${esc(m)}</li>`).join("")}</ul>` : "");
    $("#wr-copy").disabled = !!list.length || !!checking; };
  // The line of a data file that holds an id: what "replace that line" means, shown so it can be found (or searched for) in the editor.
  const SRC = {};
  const srcText = file => SRC[file] || (SRC[file] = fetch("data/" + file, { cache: "no-store" }).then(r => { if (!r.ok) throw new Error(file); return r.text(); }).catch(e => { delete SRC[file]; throw e; }));
  async function oldLine(find, mine) {
    const box = $("#wr-old"); box.hidden = true; box.innerHTML = "";
    if (!find) return;
    let lines = [];
    try { lines = (await srcText(find.file)).split("\n"); } catch (e) { return; }
    if (mine !== seq) return;
    const code = lines.map((l, i) => [l, i]).filter(([l]) => !/^\s*\/\//.test(l));
    // find.key: a line inside one list (from the line that holds find.within to the line that closes it)
    const from = find.key ? code.findIndex(([l]) => l.includes(find.within)) : -1, to = from < 0 ? -1 : code.findIndex(([l], i) => i > from && /^\s*\}/.test(l));
    const hit = find.key ? (from < 0 ? [] : code.slice(from + 1, to < 0 ? undefined : to).filter(([l]) => l.includes(find.key))) : code.filter(([l]) => new RegExp(`\\bid:\\s*["']${find.id}["']`).test(l));
    box.hidden = false;
    box.innerHTML = hit.length === 1 && (find.key || /\}\s*,?\s*$/.test(hit[0][0]))
      ? `<p>${tx(`現在的那一行（第 ${hit[0][1] + 1} 行）：`, `The line as it is now (line ${hit[0][1] + 1}):`)}</p><pre tabindex="0">${esc(hit[0][0].trim())}</pre>`
      : `<p>${hit.length ? tx(`${find.id} 在檔案裡不是寫成一行（從第 ${hit[0][1] + 1} 行開始）。把它從 { 到 }, 整段換掉。`, `${find.id} is not written on one line in the file (it starts on line ${hit[0][1] + 1}). Replace it from its { to its },.`) : tx(`檔案裡找不到 ${find.id}。`, `${find.id} was not found in the file.`)}</p>`;
  }

  // The line number of the words an instruction names ("posts: [" is on line 31), read from the file as it is on the site.
  async function whereLine(a, file, mine) {
    if (!a || !a.text) return;
    let lines = [];
    try { lines = (await srcText(file)).split("\n"); } catch (e) { return; }
    if (mine !== seq) return;
    const hit = lines.map((l, i) => [l, i]).filter(([l]) => l.includes(a.text) && !/^\s*\/\//.test(l));
    if (hit.length !== 1) return;
    const n = hit[0][1] + 1; let close = 0;
    if (a.end) for (let j = n; j < lines.length; j++) if (/^\s*\]/.test(lines[j])) { close = j + 1; break; }
    $("#wr-where").textContent += " " + (a.end && close ? tx(`${a.text} 在第 ${n} 行，它的 ] 在第 ${close} 行。`, `${a.text} is on line ${n}; its ] is on line ${close}.`) : tx(`${a.text} 在第 ${n} 行。`, `${a.text} is on line ${n}.`));
  }

  // The real page, with the entry in its data. The frame cannot be clicked or tabbed into: it is a picture of the result.
  const SHELLS = {};
  const shellText = name => SHELLS[name] || (SHELLS[name] = fetch(name).then(r => { if (!r.ok) throw new Error(name); return r.text(); }).catch(e => { delete SHELLS[name]; throw e; }));
  const FRAME_CSS = "html{overflow:hidden}#nav,#foot,.skip,.palette,#sheet{display:none!important}#page{padding:0!important}#page .wrap,main .wrap,#main{padding-left:16px!important;padding-right:16px!important}main{padding:0!important}body{background:#fff}*{animation:none!important;transition:none!important}[class$='-hero']{padding-top:16px!important}";
  function isolate(doc, els) {
    const keep = new Set();
    els.forEach(x => { for (let e = x; e && e !== doc.body && e !== doc.documentElement; e = e.parentElement) { keep.add(e); if (e.tagName === "DETAILS") e.open = true; } });
    keep.forEach(e => [...e.parentElement.children].forEach(s => { if (!keep.has(s) && !/^(SCRIPT|STYLE|LINK)$/.test(s.tagName)) s.style.display = "none"; }));
  }
  async function frame(spec, mine, errs) {
    const host = $("#wr-prev");
    let html;
    try { html = await shellText(spec.shell); } catch (e) { if (mine !== seq) return; host.innerHTML = `<p class="wr-nil">${tx("預覽載不進來（這一頁要從網站打開，不能直接開檔案）。", "The preview could not load (open this page from the site, not as a file).")}</p>`; problems([...errs, tx("檢查沒有跑起來。", "The check did not run.")]); return; }
    if (mine !== seq) return;
    const tag = new RegExp(`<script src="data/${spec.file.replace(".", "\\.")}(\\?[^"]*)?"></script>`), data = `<script>${spec.decl()}</script>`;
    html = tag.test(html) ? html.replace(tag, () => data) : html.replace(/<script /, () => data + "\n<script ");
    html = html.replace("</head>", () => `<base target="_blank"><style>${FRAME_CSS}</style></head>`);
    // Written into an empty frame instead of srcdoc: the frame then has this page's address, so ?lang and ?now reach the page inside it.
    const fr = document.createElement("iframe");
    fr.className = "wr-frame"; fr.title = tx("預覽", "Preview"); fr.setAttribute("tabindex", "-1"); fr.setAttribute("aria-hidden", "true"); fr.inert = true;
    host.appendChild(fr);
    let done = false;
    const ready = () => setTimeout(() => {
      if (done) return;
      let doc = null; try { doc = fr.contentDocument; } catch (e) {}
      if (!doc || !doc.body || !doc.body.dataset.page) return;   // the empty frame's own load
      done = true;
      if (mine !== seq) { fr.remove(); return; }
      let probs = [], shown = [];
      try { probs = spec.check(fr.contentWindow, doc) || []; shown = (spec.focus(doc) || []).filter(Boolean); if (shown.length) isolate(doc, shown);
        fr.style.height = Math.max(60, doc.documentElement.scrollHeight) + "px"; } catch (e) { probs = [tx("檢查沒有跑起來。", "The check did not run.")]; }
      [...host.children].forEach(c => { if (c !== fr) c.remove(); });
      fr.classList.add("is-in");
      if (!shown.length && spec.view && !probs.length) { fr.remove(); host.innerHTML = spec.view; }
      else if (!shown.length) { fr.remove(); host.innerHTML = `<p class="wr-nil">${tx("還沒有東西可以預覽。", "Nothing to preview yet.")}</p>`; }
      problems([...errs, ...probs]);
    }, 60);
    fr.addEventListener("load", ready);
    try { const d = fr.contentDocument; d.open(); d.write(html); d.close(); } catch (e) { fr.remove(); problems([...errs, tx("檢查沒有跑起來。", "The check did not run.")]); }
  }
  function refresh() {
    const f = FORM[cur], st = draft(cur), mine = ++seq;
    $("#wr-open").textContent = tx(`在 GitHub 打開 data/${f.file}`, `Open data/${f.file} on GitHub`) + " ↗"; $("#wr-open").href = GITHUB + f.file;
    $("#wr-status").textContent = status; status = "";
    notes = [];
    let out;
    try { out = f.make(st); } catch (e) { problems([tx("這張表出了問題，請清除後再試。", "This form hit a problem. Clear it and try again.")]); last = null; return; }
    last = out; notes = arr(out.warns).slice();
    // the same id twice in one sitting: the first one was copied, and the file on the site does not hold it yet
    if (out.issue && issued().includes(out.issue)) notes.push(tx(`${out.issue} 剛才已經複製過一筆。這是另一筆的話，換一個編號（按「清除這張表」會給下一個號碼）。`, `${out.issue} was already copied a moment ago. If this is another entry, give it another id ("Clear this form" gives the next number).`));
    oldLine(out.find, mine); whereLine(out.anchor, f.file, mine);
    const errs = [...missing(f.fields(st), st, "", ""), ...out.errs];
    $("#wr-code").value = out.code; $("#wr-code").rows = Math.min(12, out.code.split("\n").length + 1); $("#wr-where").textContent = out.where;
    if (out.frame && !errs.length) { problems(errs, true); frame(out.frame, mine, errs); }
    else { problems(errs); $("#wr-prev").innerHTML = out.view || `<p class="wr-nil">${errs.length ? tx("填完必填欄位後會出現預覽。", "The preview appears once the required fields are filled in.") : tx("還沒有東西可以預覽。", "Nothing to preview yet.")}</p>`; }
  }
  const later = () => { clearTimeout(timer); timer = setTimeout(refresh, 450); };

  el.addEventListener("input", e => {
    const t = e.target, p = t.dataset && t.dataset.p; if (!p) return;
    const st = draft(cur), ty = t.dataset.ty;
    const v = ty === "multi" ? [...el.querySelectorAll(`[data-p="${p}"][data-ty="multi"]:checked`)].map(x => x.value) : ty === "check" ? t.checked : ty === "num" ? (t.value === "" ? "" : +t.value) : t.value;
    put(st, p, v);
    if (cur === "tasks" && p === "pick") FORM.tasks.onPick(st);
    if (FORM[cur].onInput) FORM[cur].onInput(st, p);
    if (cur === "tasks" && p === "who" && st.lead && !v.includes(st.lead)) st.lead = "";
    keepDraft(cur);
    if ("rr" in t.dataset) { drawForm(t.id); refresh(); } else later();
  });
  el.addEventListener("click", e => {
    const b = e.target.closest("button"); if (!b) return;
    const d = b.dataset, st = draft(cur);
    if (d.form) { cur = d.form; try { history.replaceState(null, "", "#" + cur); } catch (x) {} el.querySelectorAll("[data-form]").forEach(x => x.setAttribute("aria-pressed", x.dataset.form === cur)); drawForm(); refresh(); }
    else if (d.go && FORM[d.go]) {
      // from the health panel or the weekly routine: open that form, with what the line was about filled in
      if (d.preset) { try { const t = draft(d.go); Object.assign(t, JSON.parse(d.preset)); if (d.go === "tasks" && t.pick) FORM.tasks.onPick(t); keepDraft(d.go); } catch (x) {} }
      if (d.go === "tasks" && d.pick) { const t = draft("tasks"); Object.assign(t, { mode: "edit", pick: d.pick }); FORM.tasks.onPick(t); keepDraft("tasks"); }
      cur = d.go; try { history.replaceState(null, "", "#" + cur); } catch (x) {}
      el.querySelectorAll("[data-form]").forEach(x => x.setAttribute("aria-pressed", x.dataset.form === cur)); drawForm(); refresh();
      const f = $("#wr-form"), first = f.querySelector("input, select, textarea"); f.scrollIntoView({ block: "start", behavior: matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth" }); if (first) first.focus({ preventScroll: true });
    }
    else if (d.add) { const list = arr(at(st, d.add)).slice(); list.push({}); put(st, d.add, list); keepDraft(cur); drawForm(); const f = el.querySelector(`[data-p^="${d.add}.${list.length - 1}."]`); if (f) f.focus(); refresh(); }
    else if (d.del) { const i = d.del.lastIndexOf("."), p = d.del.slice(0, i), list = arr(at(st, p)).slice(); list.splice(+d.del.slice(i + 1), 1); put(st, p, list); keepDraft(cur); drawForm(`wr-${cur}-${p.replace(/\./g, "-")}-add`); refresh(); }
    else if (b.id === "wr-clear") { delete DRAFT[cur]; dropDraft(cur); status = tx("已清除。", "Cleared."); drawForm(); refresh(); }
    else if (b.id === "wr-copy" && last) {
      const ta = $("#wr-code"), made = last.issue, done = ok => { if (ok) { dropDraft(cur); issue(made); } $("#wr-status").textContent = ok ? tx("已複製。這張表的草稿已從這台裝置清掉；再改一個字就會重新存。", "Copied. This form's draft is no longer kept on this device; it is kept again once you edit.") : tx("複製不了，請自己全選上面的文字再複製。", "Could not copy. Select the text above and copy it yourself."); };
      const old = () => { ta.focus(); ta.select(); let ok = false; try { ok = document.execCommand("copy"); } catch (x) {} done(ok); };
      if (navigator.clipboard && navigator.clipboard.writeText) navigator.clipboard.writeText(ta.value).then(() => done(true), old); else old();
    }
  });
  addEventListener("hashchange", () => { const h = location.hash.slice(1); if (FORM[h] && h !== cur) { cur = h; el.querySelectorAll("[data-form]").forEach(x => x.setAttribute("aria-pressed", x.dataset.form === cur)); drawForm(); refresh(); } });
  // hub.js saves the language on the same click, before this runs. Option labels are translated, so the form is drawn again.
  document.addEventListener("click", e => { const b = e.target.closest && e.target.closest("[data-lang]"); if (b && (b.dataset.lang === "zh" || b.dataset.lang === "en") && b.dataset.lang !== lang) { lang = b.dataset.lang; shell(); } });
  shell();
})(typeof globalThis !== "undefined" ? globalThis : this);
