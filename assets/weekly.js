// Weekly (weekly.html): one post per week, written once after Saturday class. Renders into <section id="page">,
// outside hub.js's #main. Data: data/weekly.js (WEEKLY). Also read when present: SEASON (season span),
// LINKS (link ids), TASKS (task titles), ROSTER (who may be credited). No requests.
// The first half is DOM-free and ends in window.HubWeekly, so other pages can load this file for the data alone.
(() => {
  "use strict";
  const get = f => { try { return f(); } catch (e) { return null; } };

  // ---------- dates: a week runs Sunday to Saturday and is named by its Saturday ----------
  const DAY = 864e5, utc = d => new Date(d + "T00:00:00Z"), iso = x => x.toISOString().slice(0, 10);
  const isDay = v => typeof v === "string" && /^\d{4}-\d\d-\d\d$/.test(v) && !isNaN(utc(v)) && iso(utc(v)) === v;
  const add = (d, n) => iso(new Date(utc(d).getTime() + n * DAY)), diff = (a, b) => Math.round((utc(b) - utc(a)) / DAY);
  const sat = d => add(d, 6 - utc(d).getUTCDay());
  const todayISO = () => new Date(Date.now() + 8 * 36e5).toISOString().slice(0, 10);   // Taipei

  // ---------- validation: anything malformed is dropped, never thrown ----------
  const TAGS = ["team", "schedule", "homework", "system", "igem"];
  const MEETING = /meet\.google\.|zoom\.us|zoom\.com|teams\.microsoft\.|teams\.live\.|webex\.|whereby\.com|discord\.gg|discord\.com\/invite|line\.me/i;
  const str = v => (typeof v === "string" ? v.trim() : "");
  const arr = v => (Array.isArray(v) ? v : []);
  const txt = v => {
    if (typeof v === "string") return v.trim() ? { zh: v.trim(), en: v.trim() } : null;
    if (!v || typeof v !== "object") return null;
    const zh = str(v.zh), en = str(v.en);
    return zh || en ? { zh: zh || en, en: en || zh } : null;
  };
  const web = u => (/^https:\/\/[^\s"'<>]+$/i.test(str(u)) && !MEETING.test(u) ? str(u) : "");
  const dest = u => web(u) || (/^[\w-]+\.html([?#][\w\-=&.%@:]*)?$/.test(str(u)) ? str(u) : "");
  const inner = (o, k) => (o && typeof o === "object" && k in o ? o[k] : o);

  // problems: what the file holds that the page left out, and why: [ { id (the post's Saturday), field, why: { zh, en } } ]. Students never see it.
  const build = raw => {
    const roster = new Set(arr(get(() => ROSTER)).map(r => r && r.n).filter(Boolean));
    const seen = new Set(), out = [], problems = [];
    const say = (id, field, zh, en) => { problems.push({ id: String(id), field, why: { zh, en } }); return null; };
    const given = v => v != null && v !== "";
    arr(raw && raw.posts).forEach((p, i) => {
      if (!p || typeof p !== "object" || !isDay(p.week)) return say(p && typeof p === "object" && str(p.week) ? str(p.week) : `posts[${i}]`, "week", "週次不是 YYYY-MM-DD 的日期，這一篇沒有顯示。", "week is not a YYYY-MM-DD date; the post is not shown.");
      const week = sat(p.week);
      if (week !== p.week) say(week, "week", `寫的是 ${p.week}，不是星期六；這一篇算在 ${week} 那一週。`, `is ${p.week}, which is not a Saturday; the post is filed under the week of ${week}.`);
      if (seen.has(week)) return say(week, "week", "這一週已經有一篇，後面這一篇沒有顯示。", "this week already has a post; the later one is not shown.");
      const rows = (key, f) => arr(p[key]).map((x, j) => { const at = `${key}[${j}]`, t = txt(inner(x, "t"));
        return t ? f(x && typeof x === "object" ? x : {}, t, at) : say(week, at, "沒有文字，這一列沒有顯示。", "has no text; the row is not shown."); }).filter(Boolean);
      const lost = (v, kept, field, zh, en) => { if (given(v) && !kept) say(week, field, zh, en); return kept; };
      const day = (v, field) => lost(v, isDay(v) ? v : "", field, "不是 YYYY-MM-DD 的日期，沒有顯示。", "is not a YYYY-MM-DD date; it is not shown.");
      const post = {
        week, from: add(week, -6), until: isDay(p.until) && sat(p.until) > week ? sat(p.until) : (lost(p.until, "", "until", "要是這一週之後的星期六，沒有採用。", "must be a later Saturday; it is not used."), week),
        theme: txt(p.theme), note: txt(p.note),
        did: rows("did", (x, t) => t),
        decided: rows("decided", (d, t) => ({ t, why: txt(d.why) })),
        next: rows("next", (n, t, at) => ({ t, owner: typeof n.owner === "string" ? n.owner.trim() : txt(n.owner) || "", due: day(n.due, `${at}.due`),
          task: lost(n.task, /^[A-Za-z][\w-]{1,15}$/.test(str(n.task)) ? str(n.task) : "", `${at}.task`, "不是任務編號，沒有顯示。", "is not a task id; it is not shown."),
          link: lost(n.link, /^[\w-]{1,40}$/.test(str(n.link)) ? str(n.link) : "", `${at}.link`, "要寫 data/links.js 裡的編號，沒有顯示。", "must be an id in data/links.js; it is not shown."), done: n.done === true })),
        notice: rows("notice", (n, t, at) => ({ tag: lost(n.tag, TAGS.includes(n.tag) ? n.tag : "", `${at}.tag`, "只能是 team、schedule、homework、system、igem，沒有顯示。", "must be team, schedule, homework, system or igem; it is not shown."), t, body: txt(n.body),
          to: lost(n.to, dest(n.to), `${at}.to`, "要是站內頁面或 https:// 網址，而且不能是會議連結；沒有顯示。", "must be a page of this hub or an https:// address, never a meeting link; it is not shown."), pin: n.pin === true, d: day(n.d, `${at}.d`) || week })),
        slides: lost(p.slides, web(p.slides), "slides", "要用 https:// 開頭，而且不能是會議連結；沒有顯示。", "must start with https:// and must not be a meeting link; it is not shown."),
        by: lost(p.by, p.by === "staff" || roster.has(p.by) ? p.by : "", "by", "要是 \"staff\" 或 data/roster.js 裡的名字；沒有顯示。", "must be \"staff\" or a name in data/roster.js; it is not shown.")
      };
      if (!post.theme && !post.note && !post.did.length && !post.decided.length && !post.next.length && !post.notice.length) return say(week, "", "沒有任何內容，這一篇沒有顯示。", "holds nothing to show; the post is not shown.");
      seen.add(week);
      out.push(post);
    });
    out.sort((a, b) => b.week.localeCompare(a.week));
    // Weeks with no class: not a gap, and never a reason to call the newest post old.
    const off = new Map();
    arr(raw && raw.off).forEach((o, i) => { const w = isDay(o) ? o : o && isDay(o.week) ? o.week : "";
      if (!w) return say(`off[${i}]`, "week", "不是 YYYY-MM-DD 的日期，沒有採用。", "is not a YYYY-MM-DD date; it is not used.");
      if (!off.has(sat(w))) off.set(sat(w), { week: sat(w), t: txt(o && o.t) }); });
    return { posts: out, off: [...off.values()].sort((a, b) => b.week.localeCompare(a.week)), problems };
  };

  // The post to read on a given day: the one whose week holds that day, else the newest one already written.
  // A post is written after Saturday class, so the newest one is up to date until the Saturday after it has passed.
  const api = ({ posts, off, problems }) => {
    const day = d => (isDay(d) ? d : todayISO());
    const isOff = w => off.some(o => o.week === w);
    // A task that the Tasks board marks done ticks every item that points at it.
    const taskDone = id => { const H = get(() => window.HubTasks), t = id && H && typeof H.list === "function" ? get(() => H.list().find(x => x.id === id)) : null; return !!t && t.st === "done"; };
    return {
      posts: () => posts,
      problems: () => problems.slice(),
      latest: () => posts[0] || null,
      current: d => { d = day(d); return posts.find(p => d >= p.from && d <= p.until) || posts.find(p => p.week <= d) || posts[0] || null; },
      stale: d => { const l = posts[0]; if (!l) return null;
        let missing = 0; for (let w = add(sat(day(d)), -7); w > l.until; w = add(w, -7)) if (!isOff(w)) missing++;
        return missing ? { week: l.week, until: l.until, missing } : null; },
      off: () => off, isOff: d => isOff(sat(day(d))),
      isDone: n => !!n && (n.done === true || taskDone(n.task)),
      decisions: () => posts.flatMap(p => p.decided.map(x => ({ week: p.week, t: x.t, why: x.why }))),
      // Newest first. A pinned notice stays on top only while it is under 28 days old on `today` (YYYY-MM-DD, default: today in Taipei);
      // after that it sorts by date like the rest. pin stays true either way; sticky says whether it is still held on top.
      notices: today => { const t = day(today), on = n => n.pin && diff(n.d, t) < 28;
        return posts.flatMap(p => p.notice.map(n => ({ week: p.week, ...n, sticky: on(n) }))).sort((a, b) => b.sticky - a.sticky || b.d.localeCompare(a.d)); },
      week: d => sat(day(d))
    };
  };
  window.HubWeekly = api(build(get(() => WEEKLY)));

  // ================= the page =================
  if (typeof document === "undefined") return;
  const root = document.getElementById("page");
  if (!root || document.body.dataset.page !== "weekly") return;
  const QS = new URLSearchParams(location.search), DEMO = QS.has("demo");

  // Shown only with ?demo, and labelled as a sample on the page. None of this happened.
  const SAMPLE = { off: [{ week: "2027-02-06", t: { zh: "農曆新年停課", en: "No class: Lunar New Year" } }], posts: [
    { week: "2027-02-20", theme: { zh: "濕實驗訓練第一週", en: "Wet-lab training, week 1" },
      note: { zh: "全隊都進過實驗室了。下週開始碰菌。", en: "Everyone has now been in the lab. Next week we handle cells." },
      did: [
        { zh: "分三批進實驗室，練微量吸管、配培養基和倒盤", en: "Three batches in the lab: pipetting, making media and pouring plates" },
        { zh: "走過一次實驗室安全動線和廢棄物分類", en: "Walked the lab safety route and waste sorting once" },
        { zh: "第一階段任務看了一輪：12 項裡有 9 項有人接", en: "Went through the phase-one tasks: 9 of 12 have someone on them" } ],
      decided: [
        { t: { zh: "訓練這三週，週六改成 9:00 開始", en: "For the three training weeks, Saturday starts at 9:00" }, why: { zh: "一批要三小時，下午排不完三批。", en: "A batch takes three hours; three do not fit in an afternoon." } },
        { t: { zh: "實驗紀錄只寫在共用的實驗記錄本", en: "Lab records go only in the shared lab notebook" }, why: { zh: "Wiki 之後直接引用，不用再整理一次。", en: "The wiki will quote it directly, with no second pass." } } ],
      next: [
        { t: { zh: "讀完下週的 protocol：轉形與挑菌", en: "Read next week’s protocol: transformation and colony picking" }, owner: "all", due: "2027-02-26", link: "handbook" },
        { t: { zh: "還沒人接的三項任務，下週六前認領完", en: "The three unclaimed tasks are claimed before next Saturday" }, owner: "all", due: "2027-02-27", task: "K004" },
        { t: { zh: "交這週的閱讀卡", en: "Hand in this week’s reading card" }, owner: "all", due: "2027-02-21", link: "form-reading" },
        { t: { zh: "訂好下週要用的耗材", en: "Order next week’s consumables" }, owner: "staff", done: true } ],
      notice: [
        { tag: "schedule", pin: true, t: { zh: "2/27（六）訓練改 9:00 開始。", en: "Training on Sat 27 Feb starts at 9:00." }, body: { zh: "三批的時段在行事曆上。", en: "The three batch slots are on the calendar." }, to: "calendar.html" },
        { tag: "homework", t: { zh: "訓練期間閱讀卡照常，每週一張。", en: "Reading cards continue during training, one a week." }, to: "homework.html" } ],
      slides: "https://example.com/gems-2027-sample-slides" },
    { week: "2027-02-13", theme: { zh: "訓練前準備", en: "Getting ready for training" },
      did: [
        { zh: "線上講實驗室安全，全隊做完安全測驗", en: "Lab safety taught online; the whole team finished the safety quiz" },
        { zh: "三週訓練的內容和分批方式說明一次", en: "Explained the three training weeks and how batches work" } ],
      decided: [ { t: { zh: "訓練全隊一起上，不分組", en: "Training is for the whole team, with no groups" }, why: { zh: "五、六月分組前，每個人都要會基本操作。", en: "Everyone needs the basics before groups form in May and June." } } ],
      next: [
        { t: { zh: "讀實驗室守則", en: "Read the lab rules" }, owner: "all", due: "2027-02-19", link: "handbook", done: true },
        { t: { zh: "準備實驗衣和包鞋", en: "Bring a lab coat and closed shoes" }, owner: "all", due: "2027-02-20", done: true } ],
      notice: [ { tag: "schedule", t: { zh: "2/20（六）第一次進實驗室。", en: "First lab day is Sat 20 Feb." }, to: "calendar.html" } ] },
    { week: "2027-01-30", theme: { zh: "第一階段 Roadmap 公布", en: "Phase-one roadmap published" },
      note: { zh: "從這週開始，工作以任務為單位。", en: "From this week, work is organised by task." },
      did: [
        { zh: "第一階段 Roadmap 和 12 項小任務公布", en: "The phase-one roadmap and its 12 small tasks were published" },
        { zh: "每項任務講了「做完長什麼樣子」", en: "Each task was given a clear picture of done" } ],
      decided: [
        { t: { zh: "第一階段做到 3/7，之後再排第二階段", en: "Phase one runs to 7 Mar; phase two is planned after it" } },
        { t: { zh: "先不分組，五、六月再分", en: "No groups yet; they form in May and June" }, why: { zh: "題目剛定，先讓大家每種工作都碰過。", en: "The topic is new; everyone should try each kind of work first." } } ],
      next: [
        { t: { zh: "每個人至少認領一項任務", en: "Everyone claims at least one task" }, owner: "all", due: "2027-02-06", task: "K001", done: true },
        { t: { zh: "任務的負責人確認截止日", en: "Each task lead confirms the due date" }, owner: "all", due: "2027-02-13", done: true } ],
      notice: [
        { tag: "schedule", t: { zh: "2/6（六）農曆新年，停課一次。", en: "No class on Sat 6 Feb for Lunar New Year." }, to: "calendar.html" },
        { tag: "system", pin: true, t: { zh: "任務頁上線，認領和進度都看那一頁。", en: "The Tasks page is live: claiming and progress are there." }, to: "tasks.html" } ] },
    { week: "2027-01-23", theme: { zh: "題目定案", en: "Topic fixed" },
      did: [
        { zh: "兩個候選題目各報告 15 分鐘，全隊投票", en: "Both candidate topics were presented for 15 minutes each, then the team voted" },
        { zh: "把閱讀卡裡和定案題目有關的來源整理成一份清單", en: "Sources from the reading cards that bear on the chosen topic were gathered into one list" } ],
      decided: [ { t: { zh: "題目定為「示範題目 A」", en: "The topic is “Sample topic A”" }, why: { zh: "可以在一季內做出能量測的結果，實驗室現有設備也夠。", en: "It can give a measurable result within one season with the equipment the lab has." } } ],
      next: [ { t: { zh: "讀定案題目的三篇核心文獻", en: "Read the three core papers for the chosen topic" }, owner: "all", due: "2027-01-30", done: true } ] }
  ] };

  const W = DEMO ? api(build(SAMPLE)) : window.HubWeekly;
  const now = (QS.get("now") || "").slice(0, 10);
  const TODAY = isDay(now) ? now : DEMO ? "2027-02-22" : todayISO();

  // ---------- language: the hub's saved choice ----------
  const readLang = () => { const q = QS.get("lang"); if (q === "en" || q === "zh") return q; try { return localStorage.getItem("lang") === "zh" ? "zh" : "en"; } catch (e) { return "en"; } };
  const S = { lang: readLang(), view: "all", open: new Set() };
  const tx = (zh, en) => (S.lang === "zh" ? zh : en);
  const L = o => (o && typeof o === "object" ? o[S.lang] || o.zh || o.en || "" : o || "");
  const esc = s => String(s == null ? "" : s).replace(/[&<>"']/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
  const MON = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
  const WD = [["日", "Sun"], ["一", "Mon"], ["二", "Tue"], ["三", "Wed"], ["四", "Thu"], ["五", "Fri"], ["六", "Sat"]];
  const md = d => tx(`${+d.slice(5, 7)}/${+d.slice(8, 10)}`, `${+d.slice(8, 10)} ${MON[+d.slice(5, 7) - 1]}`);
  const mdw = d => { const w = WD[utc(d).getUTCDay()]; return tx(`${md(d)}（${w[0]}）`, `${w[1]} ${md(d)}`); };
  const weekName = p => (p.until > p.week ? tx(`${md(p.week)} – ${md(p.until)} 這幾週`, `Weeks of ${md(p.week)} – ${md(p.until)}`) : tx(`${mdw(p.week)}那一週`, `Week of ${mdw(p.week)}`));
  const EXT = ' target="_blank" rel="noopener"';
  // keep ?lang and ?now when moving to another hub page; other addresses are left alone
  const keep = href => { if (typeof href !== "string" || !/^[\w-]+\.html([?#]|$)/.test(href)) return href; const p = new URLSearchParams(); ["lang", "now"].forEach(k => { if (QS.get(k)) p.set(k, QS.get(k)); }); const q = p.toString(); if (!q) return href; const [u, h] = href.split("#"); return `${u}${u.includes("?") ? "&" : "?"}${q}${h ? "#" + h : ""}`; };
  const calm = () => { try { return matchMedia("(prefers-reduced-motion: reduce)").matches; } catch (e) { return false; } };
  const CHECK = on => `<svg class="w-ck${on ? " is-on" : ""}" viewBox="0 0 20 20" aria-hidden="true"><circle cx="10" cy="10" r="8.75"/>${on ? '<path d="m6.2 10.4 2.6 2.6 5-5.6"/>' : ""}</svg>`;

  // ---------- lookups ----------
  const LINK = Object.fromEntries(arr(get(() => LINKS)).filter(l => l && l.id).map(l => [l.id, l]));
  const TASK = Object.fromEntries(arr((get(() => TASKS) || {}).tasks).filter(t => t && t.id).map(t => [t.id, t]));
  const ROLE = Object.fromEntries(arr((get(() => SEASON) || {}).roles).filter(r => r && r.code && r.name).map(r => [r.code, r]));
  const TAG = { team: ["全隊", "Team"], schedule: ["時程", "Schedule"], homework: ["作業", "Homework"], system: ["系統", "System"], igem: ["iGEM", "iGEM"] };
  const who = o => (!o ? "" : typeof o === "object" ? L(o) : o === "all" ? tx("全隊", "Team") : o === "staff" ? tx("老師", "Instructors") : o === "adv" ? "Advisor" : ROLE[o] ? L(ROLE[o].name) : o);

  // ---------- one post ----------
  const doItem = (n, live) => {
    const done = W.isDone(n), late = live && !done && n.due && n.due < TODAY, lk = LINK[n.link], tk = TASK[n.task];
    const meta = [
      n.owner ? esc(who(n.owner)) : "",
      n.due ? `<span${late ? ' class="is-late"' : ""}>${live && !done && n.due === TODAY ? tx("今天截止", "Due today") : tx(`${esc(mdw(n.due))}截止`, `Due ${esc(mdw(n.due))}`)}${late ? ` · ${tx(`逾期 ${diff(n.due, TODAY)} 天`, `${diff(n.due, TODAY)} ${diff(n.due, TODAY) === 1 ? "day" : "days"} overdue`)}` : ""}</span>` : "",
      n.task ? `<a href="${esc(keep("tasks.html#" + encodeURIComponent(n.task)))}"><code>${esc(n.task)}</code>${tk && L(tk.t) ? ` ${esc(L(tk.t))}` : ""}</a>` : "",
      lk ? (web(lk.url) ? `<a href="${esc(lk.url)}"${EXT}>${esc(L(lk.t))} ↗</a>` : `${esc(L(lk.t))}${tx("（尚未開放）", " (not open yet)")}`) : ""
    ].filter(Boolean).join('<i class="w-dot"> · </i>');
    return `<li class="w-do${done ? " is-done" : ""}">${CHECK(done)}<div><p><span class="w-sr">${done ? tx("已完成：", "Done: ") : tx("未完成：", "Open: ")}</span>${esc(L(n.t))}</p>${meta ? `<small>${meta}</small>` : ""}</div></li>`;
  };
  // A notice is one line: its tag, then the sentence. The paragraph and the link wait behind it.
  const TAGC = { team: "#2887FF", schedule: "#FF9F0A", homework: "#00B87A", system: "#8E8E93", igem: "#7C5CFF" };
  const noticeItem = (n, withDate) => {
    const ext = /^https:/.test(n.to || ""), arrow = ext ? "↗" : "→";
    const tag = `<span class="w-tag">${withDate ? `<a href="#${n.week}" data-go="${n.week}"><time datetime="${n.d}">${ymd(n.d)}</time></a>` : ""}${TAG[n.tag] ? `<span><i style="--c:${TAGC[n.tag]}"></i>${esc(tx(...TAG[n.tag]))}</span>` : ""}${n.pin && !withDate ? `<b>${tx("置頂", "Pinned")}</b>` : ""}</span>`;
    const head = `${tag}<b class="w-nt__t">${esc(L(n.t))}</b>`;
    if (n.body) return `<li class="w-nt"><details><summary>${head}<i class="w-chev" aria-hidden="true"></i></summary><div class="w-nt__b"><p>${esc(L(n.body))}</p>${n.to ? `<a class="w-go" href="${esc(keep(n.to))}"${ext ? EXT : ""}>${tx("去看", "Open")} ${arrow}</a>` : ""}</div></details></li>`;
    return `<li class="w-nt">${n.to ? `<a class="w-nt__row" href="${esc(keep(n.to))}"${ext ? EXT : ""}>${head}<i class="w-arr" aria-hidden="true">${arrow}</i></a>` : `<div class="w-nt__row">${head}</div>`}</li>`;
  };
  const pinFirst = list => list.slice().sort((a, b) => (b.pin === true) - (a.pin === true));
  const block = (title, right, body, cls) => `<section class="w-blk ${cls}"><header><h3>${esc(title)}</h3>${right ? `<span>${right}</span>` : ""}</header>${body}</section>`;
  const blocks = (p, live) => {
    const nDone = p.next.filter(W.isDone).length;
    return [
      p.next.length ? block(live ? tx("本週要做的", "To do this week") : tx("那一週要做的", "To do that week"), nDone ? tx(`${nDone} / ${p.next.length} 完成`, `${nDone} of ${p.next.length} done`) : "", `<ul class="w-list">${p.next.map(n => doItem(n, live)).join("")}</ul>`, "w-blk--next") : "",
      p.decided.length ? block(tx("決定", "Decided"), "", `<ul class="w-list">${p.decided.map(d => `<li><p>${esc(L(d.t))}</p>${d.why ? `<small>${esc(L(d.why))}</small>` : ""}</li>`).join("")}</ul>`, "w-blk--dec") : "",
      p.did.length ? block(tx("這週做了什麼", "What happened"), "", `<ul class="w-list w-list--plain">${p.did.map(d => `<li><p>${esc(L(d))}</p></li>`).join("")}</ul>`, "w-blk--did") : "",
      p.notice.length ? block(tx("公告", "Notices"), "", `<ul class="w-list w-nts">${pinFirst(p.notice).map(n => noticeItem(n, false)).join("")}</ul>`, "w-blk--nt") : ""
    ].join("");
  };
  const credit = p => [p.by ? `${tx("紀錄：", "Notes by ")}${esc(p.by === "staff" ? tx("老師", "Staff") : p.by)}` : "", p.slides ? `<a href="${esc(p.slides)}"${EXT}>${tx("課堂投影片", "Class slides")} ↗</a>` : ""].filter(Boolean).join('<i class="w-dot"> · </i>');
  const counts = p => [[p.next.length, "待辦", "to do"], [p.decided.length, "決定", "decided"], [p.did.length, "紀錄", "notes"], [p.notice.length, "公告", p.notice.length === 1 ? "notice" : "notices"]]
    .filter(x => x[0]).map(([n, zh, en]) => tx(`${zh} ${n}`, `${n} ${en}`)).join(" · ");
  const title = p => (p.theme ? L(p.theme) : tx(`${md(p.week)} 週報`, `Weekly, ${md(p.week)}`));

  // ---------- the season as a strip of weeks ----------
  // The page's figure: every Saturday of the season in one row. A week with a post is filled and opens that post;
  // the post being read is blue; this week wears a ring.
  const strip = (posts, shown) => {
    const nodes = arr((get(() => SEASON) || {}).nodes).map(n => n && n.date).filter(isDay).sort();
    const first = [nodes[0], posts[posts.length - 1].week].filter(Boolean).sort()[0];
    const last = [nodes[nodes.length - 1], posts[0].until, TODAY].filter(Boolean).sort().pop();
    const thisWk = sat(TODAY), due = add(thisWk, -7), OFF = W.off();
    let passed = 0, have = 0, gaps = 0;
    const months = [];
    for (let w = sat(first), guard = 0; w <= sat(last) && guard < 120; w = add(w, 7), guard++) {
      const p = posts.find(x => w >= x.week && w <= x.until), m = w.slice(0, 7), o = p ? null : OFF.find(x => x.week === w);
      if (!o && (w <= due || (p && w <= thisWk))) { passed++; if (p) have++; }
      const state = p ? "on" : o ? "off" : w <= due ? "gap" : "wait";
      if (state === "gap") gaps++;
      const label = `${mdw(w)}${p ? `：${title(p)}` : o ? `：${o.t ? L(o.t) : tx("停課", "No class")}` : w <= due ? tx("：沒有週報", ": no post") : ""}`;
      const cls = `w-wk is-${state}${w === thisWk ? " is-now" : ""}${p && p.week === shown ? " is-shown" : ""}`, in_ = `<i></i><span>${+w.slice(8)}</span>`;
      const cell = p ? `<a class="${cls}" href="#${p.week}" data-go="${p.week}" title="${esc(label)}" aria-label="${esc(label)}"${p.week === shown ? ' aria-current="true"' : ""}>${in_}</a>`
        : `<span class="${cls}" title="${esc(label)}">${in_}</span>`;
      if (!months.length || months[months.length - 1].m !== m) months.push({ m, cells: [] });
      months[months.length - 1].cells.push(cell);
    }
    const key = (c, t) => `<span><i class="w-key ${c}"></i>${t}</span>`;
    return `<figure class="w-season"><div class="w-strip" role="group" aria-label="${tx("整季每一週有沒有週報", "Which weeks of the season have a post")}">${months.map((g, i) => `<div class="w-mon" style="flex-grow:${g.cells.length}"><span>${(y => (y && g.cells.length < 3 ? `<b>’${g.m.slice(2, 4)}</b>` : `${y ? `<b>${g.m.slice(0, 4)}</b> ` : ""}${tx(`${+g.m.slice(5)} 月`, MON[+g.m.slice(5) - 1])}`))(i === 0 || g.m.slice(5) === "01")}</span><div>${g.cells.join("")}</div></div>`).join("")}</div>
      <figcaption class="w-leg">${key("is-shown", tx("正在看", "Shown"))}${key("is-on", tx("有週報", "Post"))}${gaps ? key("is-gap", tx("沒有", "None")) : ""}${OFF.length ? key("is-off", tx("停課", "No class")) : ""}${key("is-now", tx("這一週", "This week"))}<span class="w-leg__n"><b>${have}</b> / ${passed} ${tx("週有週報", "weeks posted")}</span></figcaption></figure>`;
  };

  // ---------- render ----------
  const ymd = d => tx(`${d.slice(0, 4)}/${md(d)}`, `${md(d)} ${d.slice(0, 4)}`);
  // Instructors only (index.html?staff stores gems27.staff on this device): what the page left out of the data file, and why.
  const staffNote = (list, demo) => { let on = false; try { on = localStorage.getItem("gems27.staff") === "1"; } catch (e) {}
    const w = root.querySelector(".wrap"); if (!on || demo || !w || !list.length) return;
    w.insertAdjacentHTML("beforeend", `<details class="staff-note" id="problems"><summary>${tx(`${list.length} 筆資料有問題`, `${list.length} data problem${list.length === 1 ? "" : "s"}`)}</summary><ul>${list.map(p => `<li><b>${esc([p.id, p.field].filter(Boolean).join(" · "))}</b>${esc(L(p.why))}</li>`).join("")}</ul></details>`); };
  // On a narrow screen the strip scrolls sideways: open it with the week being read near the left edge.
  const aim = () => { const st = root.querySelector(".w-strip"), c = st && (st.querySelector(".is-shown") || st.querySelector(".is-now")); if (c && st.scrollWidth > st.clientWidth) st.scrollLeft = Math.max(0, c.offsetLeft - st.offsetLeft - st.clientWidth / 3); };
  const render = () => { draw(); aim(); staffNote(W.problems(), DEMO); };
  const draw = () => {
    const posts = W.posts(), cur = W.current(TODAY);
    if (!cur) { root.innerHTML = `<div class="wrap"><header class="w-hero"><p class="eyebrow">${tx("週報", "Weekly")}</p><p class="lede">${tx("還沒有週報。", "No weekly post yet.")}</p></header></div>`; return; }
    const stale = W.stale(TODAY), rest = posts.filter(p => p !== cur), decs = W.decisions(), pins = W.notices(TODAY).filter(n => n.pin);
    const flags = [DEMO ? tx("示範資料：這幾篇週報都是虛構的。", "Sample data: every post is invented.") : "", stale ? tx(`最新一篇是 ${md(stale.until)} 那一週的，之後還沒有新的。`, `The latest post is for the week of ${md(stale.until)}. Nothing newer yet.`) : ""].filter(Boolean);

    const byMonth = [...new Set(rest.map(p => p.week.slice(0, 7)))];
    const archive = byMonth.map(m => `<section class="w-month"><h3>${tx(`${m.slice(0, 4)} 年 ${+m.slice(5)} 月`, `${MON[+m.slice(5) - 1]} ${m.slice(0, 4)}`)}</h3>
      ${rest.filter(p => p.week.slice(0, 7) === m).map(p => `<details class="w-post${S.hit === p.week ? " is-hit" : ""}" id="${p.week}"${S.open.has(p.week) ? " open" : ""}>
        <summary><time datetime="${p.week}">${esc(p.until > p.week ? `${md(p.week)} – ${md(p.until)}` : md(p.week))}</time><span><b>${esc(title(p))}</b><small>${esc(counts(p))}</small></span><i class="w-chev" aria-hidden="true"></i></summary>
        <div class="w-body">${p.note ? `<p class="w-note">${esc(L(p.note))}</p>` : ""}<div class="w-grid">${blocks(p, false)}</div>${credit(p) ? `<p class="w-credit">${credit(p)}</p>` : ""}</div></details>`).join("")}</section>`).join("");
    const decList = `<ul class="w-log">${decs.map(d => `<li><a href="#${d.week}" data-go="${d.week}"><time datetime="${d.week}">${ymd(d.week)}</time></a><div><p>${esc(L(d.t))}</p>${d.why ? `<small>${esc(L(d.why))}</small>` : ""}</div></li>`).join("")}</ul>`;
    const pinList = `<ul class="w-list w-nts w-pins">${pins.map(n => noticeItem(n, true)).join("")}</ul>`;
    // A tab with nothing behind it is not drawn; one tab alone is a plain heading.
    const tabs = [["all", tx("之前幾週", "Earlier weeks"), rest.length], ["decided", tx("所有決定", "Decisions"), decs.length], ["pinned", tx("置頂公告", "Pinned notices"), pins.length]].filter(t => t[2]);
    if (!tabs.some(t => t[0] === S.view)) S.view = tabs.length ? tabs[0][0] : "all";
    const shown = S.view === "all" && S.hit && rest.some(p => p.week === S.hit) ? S.hit : cur.week;

    root.innerHTML = `<div class="wrap">
      <header class="w-hero" id="${cur.week}">
        <p class="eyebrow">${tx("週報", "Weekly")}\u00A0· ${cur.week.slice(0, 4)}\u00A0· ${esc(weekName(cur))}</p>
        <h1 class="h1">${esc(title(cur))}</h1>
        ${cur.note ? `<p class="lede">${esc(L(cur.note))}</p>` : ""}
        ${flags.length ? `<p class="w-flags">${flags.map(f => `<span>${esc(f)}</span>`).join("")}</p>` : ""}
        ${credit(cur) ? `<p class="w-credit">${credit(cur)}</p>` : ""}
      </header>
      ${strip(posts, shown)}
      <div class="w-grid w-grid--now">${blocks(cur, true)}</div>
      ${tabs.length ? `<div class="w-all" id="all">
        <div class="w-bar"><h2>${tabs.length > 1 ? tx("整季", "The season") : esc(tabs[0][1])}</h2>${tabs.length > 1 ? `<div class="w-seg" role="group" aria-label="${tx("篩選", "Filter")}">${tabs.map(([k, l, n]) => `<button data-view="${k}" aria-pressed="${S.view === k}">${esc(l)}<span class="w-n">${n}</span></button>`).join("")}</div>` : ""}</div>
        ${S.view === "decided" ? decList : S.view === "pinned" ? pinList : archive}
      </div>` : `<div id="all"></div>`}
    </div>`;
  };

  // ---------- navigation ----------
  const go = (week, smooth) => {
    const cur = W.current(TODAY);
    if (!W.posts().some(p => p.week === week)) return;
    if (!cur || cur.week !== week) { S.view = "all"; S.open.add(week); S.hit = week; } else S.hit = "";
    render();
    const el = document.getElementById(week);
    if (el) el.scrollIntoView({ block: "start", behavior: smooth && !calm() ? "smooth" : "auto" });
  };
  const fromHash = () => {
    const h = decodeURIComponent(location.hash.slice(1));
    if (h === "decisions" || h === "pinned") { S.view = h === "decisions" ? "decided" : "pinned"; render(); const a = document.getElementById("all"); if (a) a.scrollIntoView({ block: "start" }); }
    else if (isDay(h)) go(h);
  };
  root.addEventListener("click", e => {
    const v = e.target.closest("[data-view]"), g = e.target.closest("[data-go]");
    if (v) { S.view = v.dataset.view; render(); const b = root.querySelector(`[data-view="${S.view}"]`); if (b) b.focus(); }
    else if (g) { e.preventDefault(); try { history.replaceState(null, "", "#" + g.dataset.go); } catch (err) {} go(g.dataset.go, true); }
  });
  root.addEventListener("toggle", e => { const d = e.target; if (d && d.classList && d.classList.contains("w-post")) S.open[d.open ? "add" : "delete"](d.id); }, true);
  document.addEventListener("click", e => { const b = e.target.closest && e.target.closest("[data-lang]"); if (b && (b.dataset.lang === "zh" || b.dataset.lang === "en")) { S.lang = b.dataset.lang; render(); } });
  addEventListener("hashchange", fromHash);
  render();
  if (location.hash) fromHash();
})();
