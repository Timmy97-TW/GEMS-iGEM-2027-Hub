// Hub health: what on the hub has run out, or is about to, read from the data files. Drawn by assets/write.js at the
// top of write.html; tested from node by tools/check-health.js. No DOM here.
// Every check is a pure function (data, today) → one result, a list of results, or null when the data cannot say.
//   data    { WEEKLINKS, WEEKLY, CAL_EVENTS, CAL_REPEATS, CAL_SHIFTS, SEASON, HOMEWORK, ROADMAP, RESEARCH, BOARD_DATA,
//             PROJECT, TRAINING, FINDINGS, TASKS, LINKS, START, LAB }   any of them may be missing
//   result  { id, level: "over" | "soon" | "ok", t: { zh, en }, date: "YYYY-MM-DD" | null, fix }
//   fix     { form: "<form id on write.html>", preset: { … } } | { file: "links.js" } | { page: "roadmap.html", name: { zh, en } }
// "over" is a dead end a reader can hit today; "soon" becomes one within SOON days.
// PUBLIC page, and the members are minors: a result never names a person and never lists who has not done something.
// A task or a homework is named by its id or counted, nothing else.
(root => {
  "use strict";
  const DAY = 864e5, SOON = 21;
  const utc = d => new Date(d + "T00:00:00Z"), iso = x => x.toISOString().slice(0, 10);
  const isDay = v => typeof v === "string" && /^\d{4}-\d\d-\d\d$/.test(v) && !isNaN(utc(v)) && iso(utc(v)) === v;
  const add = (d, n) => iso(new Date(utc(d).getTime() + n * DAY));
  const diff = (a, b) => Math.round((utc(b) - utc(a)) / DAY);   // days from a to b
  const dow = d => utc(d).getUTCDay();
  const satOf = d => add(d, 6 - dow(d));   // the Saturday that ends the week (weeks run Sunday to Saturday)
  const arr = v => (Array.isArray(v) ? v : []);
  const obj = v => (v && typeof v === "object" && !Array.isArray(v) ? v : {});
  const T = (zh, en) => ({ zh, en });
  const s = n => (n === 1 ? "" : "s");
  const ID = /^[\w-]{20,}$/;   // the same test the homepage applies before it builds a Drive address
  const R = (id, level, t, date, fix) => ({ id, level, t, date: date || null, fix: fix || null });

  // ---------- shared readings ----------
  const seasonEnd = d => arr(obj(d.SEASON).nodes).map(n => n && n.date).filter(isDay).sort().pop() || null;
  const offWeeks = d => new Set(arr(obj(d.WEEKLY).off).map(o => (typeof o === "string" ? o : o && o.week)).filter(isDay).map(satOf));
  const inBreak = (d, day) => arr(obj(d.SEASON).bands).some(b => b && b.kind === "break" && isDay(b.s) && isDay(b.e) && b.s <= day && day <= b.e);
  // every day data/calendar.js puts something on: Map day → Set of kinds
  const calDays = d => {
    const out = new Map(), put = (day, kind) => { if (!isDay(day)) return; if (!out.has(day)) out.set(day, new Set()); out.get(day).add(kind || "other"); };
    arr(d.CAL_EVENTS).forEach(e => { if (!e || !isDay(e.date)) return; const to = isDay(e.to) && e.to >= e.date ? e.to : e.date;
      for (let x = e.date, n = 0; x <= to && n < 60; x = add(x, 1), n++) put(x, e.kind); });
    arr(d.CAL_REPEATS).forEach(r => { if (!r || !isDay(r.from) || !isDay(r.to) || !Array.isArray(r.days)) return; const skip = arr(r.skip), ch = obj(r.change);
      for (let x = r.from, n = 0; x <= r.to && n < 800; x = add(x, 1), n++) { if (!r.days.includes(dow(x)) || skip.includes(x)) continue; const c = ch[x]; put(c && isDay(c.date) ? c.date : x, r.kind); } });
    arr(d.CAL_SHIFTS).forEach(x => { if (x && isDay(x.date)) put(x.date, "lab"); });
    return out;
  };
  const daysOf = (d, kind) => [...calDays(d)].filter(([, k]) => k.has(kind)).map(([day]) => day).sort();
  const linked = map => Object.keys(obj(map)).filter(k => isDay(k) && ID.test(String(map[k])));

  // ---------- the checks ----------
  // 1. data/weeklinks.js, attribution: the homepage's first tile opens this week's document, or the folder when there is no line.
  function attribution(d, now) {
    const W = d.WEEKLINKS; if (!W || typeof W !== "object") return null;
    const have = new Set(linked(W.attribution).filter(k => dow(k) === 6)), off = offWeeks(d), end = seasonEnd(d) || add(now, SOON + 7), sat = satOf(now);
    const fix = w => ({ form: "weeklinks", preset: { what: "attribution", date: w } });
    let first = null;
    for (let w = sat; w <= end; w = add(w, 7)) if (!have.has(w) && !off.has(w)) { first = w; break; }
    const last = [...have].sort().pop() || null;
    if (!first) return R("attribution", "ok", T("每週貢獻紀錄的文件連到季末了", "Weekly Attribution documents linked to the season’s end"), last, fix(sat));
    if (first === sat) return R("attribution", "over", T("這一週的每週貢獻紀錄沒有連到文件", "This week’s Weekly Attribution document is not linked"), first, fix(first));
    if (diff(now, first) <= SOON) return R("attribution", "soon", T("每週貢獻紀錄的文件連結快用完了", "Weekly Attribution links run out"), first, fix(first));
    return R("attribution", "ok", T("每週貢獻紀錄的文件已經連到", "Weekly Attribution documents linked through"), add(first, -7), fix(first));
  }

  // 2. data/weeklinks.js, recordings: the second tile opens the newest class that has a folder. A class that has
  //    happened (kind "class" in data/calendar.js) and has no line leaves the tile on an older class.
  function recordings(d, now) {
    const W = d.WEEKLINKS; if (!W || typeof W !== "object") return null;
    const have = new Set(linked(W.recordings)), held = daysOf(d, "class").filter(x => x < now), gone = held.filter(x => !have.has(x));
    const newest = [...have].filter(x => x <= now).sort().pop() || null;
    const fix = w => ({ form: "weeklinks", preset: { what: "recordings", date: w } });
    if (gone.length) { const g = gone[gone.length - 1];
      return R("recordings", "over", gone.length === 1 ? T("有一堂課沒有錄影文件夾", "One class has no recording folder") : T(`${gone.length} 堂課沒有錄影文件夾`, `${gone.length} classes have no recording folder`), g, fix(g)); }
    if (!held.length && !newest) return null;
    return R("recordings", "ok", T("上過的課都有錄影文件夾", "Every class so far has a recording folder"), newest, fix(now));
  }

  // 3. data/weeklinks.js: a line the homepage ignores (a week key that is not a Saturday, a day that does not exist, an id that is not one).
  function weeklinksShape(d) {
    const W = d.WEEKLINKS; if (!W || typeof W !== "object") return null;
    const bad = [];
    Object.entries(obj(W.attribution)).forEach(([k, v]) => { if (!isDay(k) || dow(k) !== 6 || !ID.test(String(v))) bad.push(k); });
    Object.entries(obj(W.recordings)).forEach(([k, v]) => { if (!isDay(k) || !ID.test(String(v))) bad.push(k); });
    ["attributionFolder", "recordingsFolder", "researchFolder"].forEach(k => { if (W[k] != null && !ID.test(String(W[k]))) bad.push(k); });
    if (!bad.length) return null;
    return R("weeklinks-shape", "over", T(`data/weeklinks.js 有 ${bad.length} 行首頁讀不到：${bad.slice(0, 3).join("、")}`, `${bad.length} line${s(bad.length)} in data/weeklinks.js ${bad.length === 1 ? "is" : "are"} ignored by the homepage: ${bad.slice(0, 3).join(", ")}`), null, { file: "weeklinks.js" });
  }

  // 4. data/calendar.js: a Saturday in the next SOON days with nothing on it, and not listed as a week with no class.
  //    Either a weekly series has run past its `to` date, or the week is off and data/weekly.js does not say so yet.
  function calendar(d, now) {
    if (!Array.isArray(d.CAL_REPEATS) && !Array.isArray(d.CAL_EVENTS)) return null;
    const end = seasonEnd(d), sat = satOf(now), cal = calDays(d), off = offWeeks(d), until = add(now, SOON);
    if (end && sat > end) return null;
    let n = 0;
    for (let w = sat; w <= until && (!end || w <= end); w = add(w, 7)) { n++;
      if (cal.has(w) || off.has(w)) continue;
      const brk = inBreak(d, w);
      return R("calendar", !brk && w === sat ? "over" : "soon", T("有個星期六行事曆是空的，也沒列成停課", "A Saturday with no calendar entry, not marked as no class"), w,
        brk ? { form: "weekly", preset: { what: "off", week: w } } : { form: "calendar" }); }
    return R("calendar", "ok", T(`接下來 ${n} 個星期六行事曆都有安排`, `The next ${n} Saturday${s(n)} ${n === 1 ? "is" : "are"} on the calendar`), null, { form: "calendar" });
  }

  // 5. data/weekly.js: a Saturday after the newest post, before this week, not listed in `off`. The rule HubWeekly.stale() uses.
  function weeklyPosts(d, now) {
    const W = d.WEEKLY; if (!W || typeof W !== "object") return null;
    const posts = arr(W.posts).filter(p => p && isDay(p.week)); if (!posts.length) return null;
    const newest = posts.map(p => satOf(isDay(p.until) && p.until > p.week ? p.until : p.week)).sort().pop(), off = offWeeks(d), gone = [];
    for (let w = add(satOf(now), -7); w > newest; w = add(w, -7)) if (!off.has(w)) gone.unshift(w);
    const fix = w => ({ form: "weekly", preset: { what: "post", week: w } });
    if (!gone.length) return R("weekly", "ok", T("週報沒有缺", "No weekly post is missing"), newest, fix(satOf(now)));
    return R("weekly", "over", gone.length === 1 ? T("有一週沒有週報", "One week has no weekly post") : T(`${gone.length} 週沒有週報`, `${gone.length} weeks have no weekly post`), gone[0], fix(gone[gone.length - 1]));
  }

  // 6. data/board-data.js, data/roadmap.js, data/research.js: written together by the Sunday build, outside this repository.
  //    Behind when the oldest of them is older than the last Sunday that has fully passed (today does not count: it runs at night).
  function sundayBuild(d, now) {
    const B = d.BOARD_DATA, dates = [B && typeof B.updated === "string" ? B.updated.slice(0, 10) : null, obj(d.ROADMAP).asof, obj(d.RESEARCH).asof].filter(isDay).sort();
    if (!dates.length) return null;
    const end = seasonEnd(d); if (end && now > add(end, 14)) return null;
    // a build made on the Saturday counts for the Sunday after it
    const built = dates[0], eff = dow(built) === 6 ? add(built, 1) : built, due = add(now, -(dow(now) || 7)), missed = eff < due ? Math.floor(diff(eff, due) / 7) + (dow(eff) === 0 ? 0 : 1) : 0;
    const weeks = B && Array.isArray(B.weeks) ? B.weeks.length : null, fix = { page: "attributions.html", name: T("貢獻", "Growth") };
    const wk = weeks == null ? T("", "") : T(`；貢獻頁有 ${weeks} 週`, `; Growth board holds ${weeks} week${s(weeks)}`);
    if (missed > 0) return R("sunday", "over", T(`週日的更新少跑 ${missed} 次${wk.zh}`, `Sunday build missed ${missed} run${s(missed)}${wk.en}`), built, fix);
    return R("sunday", "ok", T(`週日的更新有跑${wk.zh}`, `Sunday build is current${wk.en}`), built, fix);
  }

  // 7. data/homework.js: nothing open, or the last open one is nearly due.
  function homework(d, now) {
    const H = arr(d.HOMEWORK).filter(h => h && typeof h.id === "string" && isDay(h.due)); if (!H.length) return null;
    const open = H.filter(h => h.due >= now), last = H.map(h => h.due).sort().pop(), fix = { form: "homework" };
    if (!open.length) return R("homework", "over", T("沒有還沒截止的作業", "No homework is open"), last, fix);
    if (diff(now, last) <= SOON) return R("homework", "soon", T("最後一份作業快截止了", "The last open homework is nearly due"), last, fix);
    return R("homework", "ok", T(`${open.length} 份作業還沒截止`, `${open.length} homework open`), last, fix);
  }

  // 8. data/roadmap.js: a core task whose end date has passed, or passes soon, and whose status is not "done". Task ids only.
  function roadmap(d, now) {
    const ts = arr(obj(d.ROADMAP).tasks).filter(t => t && typeof t.id === "string" && isDay(t.e)); if (!ts.length) return null;
    const open = ts.filter(t => t.st !== "done").sort((a, b) => a.e.localeCompare(b.e)), late = open.filter(t => t.e < now), near = open.filter(t => t.e >= now && diff(now, t.e) <= SOON);
    const ids = l => l.slice(0, 4).map(t => t.id).join(", ") + (l.length > 4 ? "…" : ""), fix = { page: "roadmap.html", name: T("Roadmap", "Roadmap") }, out = [];
    if (late.length) out.push(R("roadmap-late", "over", T(`${late.length} 個 Roadmap 任務過了結束日：${ids(late)}`, `${late.length} roadmap task${s(late.length)} past the end date: ${ids(late)}`), late[0].e, fix));
    if (near.length) out.push(R("roadmap-near", "soon", T(`${near.length} 個 Roadmap 任務快到結束日：${ids(near)}`, `${near.length} roadmap task${s(near.length)} end${near.length === 1 ? "s" : ""} soon, not done: ${ids(near)}`), near[0].e, fix));
    if (!out.length) out.push(R("roadmap", "ok", T("沒有過了結束日的 Roadmap 任務", "No roadmap task is past its end date"), null, fix));
    return out;
  }

  // 9. data/tasks.js: small tasks past their due date and not done. Counted and named by id, never by who holds them.
  function tasks(d, now) {
    const ts = arr(obj(d.TASKS).tasks).filter(t => t && typeof t.id === "string"); if (!ts.length) return null;
    const late = ts.filter(t => isDay(t.due) && t.due < now && t.st !== "done").sort((a, b) => a.due.localeCompare(b.due));
    if (!late.length) return R("tasks", "ok", T("沒有過了截止日的任務", "No task is past its due date"), null, { form: "tasks" });
    return R("tasks", "over", T(`${late.length} 個任務過了截止日：${late.slice(0, 4).map(t => t.id).join("、")}${late.length > 4 ? "…" : ""}`, `${late.length} task${s(late.length)} past due, not done: ${late.slice(0, 4).map(t => t.id).join(", ")}${late.length > 4 ? "…" : ""}`),
      late[0].due, { form: "tasks", preset: { mode: "edit", pick: late[0].id } });
  }

  // 10. data/project.js: the decision day, while the page still says "choosing".
  function project(d, now) {
    const P = d.PROJECT; if (!P || typeof P !== "object" || P.status === "set" || !isDay(P.decide)) return null;
    const fix = { form: "project" };
    if (P.decide < now) return R("project", "over", T("定題日過了，題目頁還寫「選題中」", "Decision day passed; Project page still says “choosing”"), P.decide, fix);
    if (diff(now, P.decide) <= SOON) return R("project", "soon", T("快到定題日，題目頁那天要改", "Decision day is near; the Project page changes then"), P.decide, fix);
    return R("project", "ok", T("題目頁在選題中，還沒到定題日", "Project page says “choosing” until decision day"), P.decide, fix);
  }

  // 11. data/training.js: no module listed when the first training day on the calendar arrives.
  function training(d, now) {
    const Tn = d.TRAINING; if (!Tn || typeof Tn !== "object") return null;
    const n = arr(Tn.modules).filter(m => m && m.id).length, first = daysOf(d, "training")[0] || null, fix = { form: "training", preset: { what: "module" } };
    if (n) return R("training", "ok", T(`訓練頁列了 ${n} 個模組`, `The Training page lists ${n} module${s(n)}`), null, { form: "training" });
    if (!first) return null;
    if (first <= now) return R("training", "over", T("訓練開始了，訓練頁沒有任何模組", "Training has started; the Training page lists no module"), first, fix);
    if (diff(now, first) <= SOON) return R("training", "soon", T("訓練快開始了，訓練頁沒有任何模組", "Training starts soon; the Training page lists no module"), first, fix);
    return R("training", "ok", T("訓練頁還沒有模組，訓練還沒開始", "No training module listed yet; training has not started"), first, fix);
  }

  // 12. data/findings.js: the wall is a copy made by hand from the decks, so it goes quiet when nobody copies.
  function findings(d, now) {
    const F = d.FINDINGS; if (!F || typeof F !== "object") return null;
    const newest = [F.asof, ...arr(F.items).map(x => x && x.wk)].filter(isDay).sort().pop(); if (!newest) return null;
    const age = diff(newest, now), fix = { form: "findings" };
    if (age > SOON) return R("findings", "over", T(`研究發現牆超過 ${SOON} 天沒有新卡`, `Findings wall: no new card for over ${SOON} days`), newest, fix);
    if (age > 14) return R("findings", "soon", T("研究發現牆兩週沒有新卡", "Findings wall: no new card for two weeks"), newest, fix);
    return R("findings", "ok", T("研究發現牆最近有新卡", "Findings wall has a recent card"), newest, fix);
  }

  // 13. A link id that a data file points at and data/links.js does not have; or one with no address yet that something
  //     a reader is sent to now (an open homework, the newest weekly post, Start here, Training, Lab) points at.
  function links(d, now) {
    if (!Array.isArray(d.LINKS)) return null;
    const byId = new Map(d.LINKS.filter(l => l && typeof l.id === "string").map(l => [l.id, l])), refs = [];
    const ref = (v, file, live) => { if (typeof v === "string" && v && !/^[a-z][a-z0-9+.-]*:/i.test(v) && !/[./#?]/.test(v)) refs.push({ id: v, file, live }); };
    const posts = arr(obj(d.WEEKLY).posts).filter(p => p && isDay(p.week)), newest = posts.map(p => p.week).sort().pop();
    posts.forEach(p => arr(p.next).forEach(x => ref(x && x.link, "weekly.js", p.week === newest)));
    arr(d.HOMEWORK).forEach(h => ref(h && h.submit && h.submit.link, "homework.js", !!h && isDay(h.due) && h.due >= now));
    [...arr(d.CAL_EVENTS), ...arr(d.CAL_REPEATS)].forEach(e => ref(e && e.link, "calendar.js", false));
    arr(obj(d.TRAINING).modules).forEach(m => arr(m && m.prep).forEach(x => ref(x && x.link, "training.js", true)));
    arr(obj(d.LAB).before).forEach(x => ref(x && x.link, "lab.js", true));
    Object.values(obj(d.START)).forEach(v => arr(v).forEach(x => ref(x && x.link, "start.js", true)));
    const uniq = l => [...new Map(l.map(r => [r.id + "|" + r.file, r])).values()], say = l => l.slice(0, 3).map(r => `${r.id} (${r.file})`).join(", ") + (l.length > 3 ? "…" : "");
    const lost = uniq(refs.filter(r => !byId.has(r.id))), shut = uniq(refs.filter(r => r.live && byId.has(r.id) && !byId.get(r.id).url)), out = [];
    if (lost.length) out.push(R("links-lost", "over", T(`有 ${lost.length} 個連結編號不在 data/links.js 裡：${say(lost)}`, `${lost.length} link id${s(lost.length)} used in the data ${lost.length === 1 ? "is" : "are"} not in data/links.js: ${say(lost)}`), null, { file: "links.js" }));
    if (shut.length) out.push(R("links-shut", "over", T(`有 ${shut.length} 個正在用的連結還沒有網址：${say(shut)}`, `${shut.length} link${s(shut.length)} in use ${shut.length === 1 ? "has" : "have"} no address yet: ${say(shut)}`), null, { file: "links.js" }));
    if (!out.length) out.push(R("links", "ok", T(`資料裡用到的 ${new Set(refs.map(r => r.id)).size} 個連結編號都在 data/links.js 裡`, `All ${new Set(refs.map(r => r.id)).size} link ids used in the data are in data/links.js`), null, { file: "links.js" }));
    return out;
  }

  const CHECKS = { attribution, recordings, weeklinksShape, calendar, weeklyPosts, sundayBuild, homework, roadmap, tasks, project, training, findings, links };
  const ORDER = { over: 0, soon: 1, ok: 2 };
  // Every check, flattened. A check that throws becomes one "over" line that says so, and never takes the page down.
  function run(data, now) {
    const d = obj(data), out = [];
    Object.entries(CHECKS).forEach(([name, f]) => {
      let r; try { r = f(d, now); } catch (e) { r = R(name, "over", T(`「${name}」這項檢查沒有跑起來`, `The “${name}” check did not run`), null, null); }
      arr(Array.isArray(r) ? r : r ? [r] : []).forEach(x => out.push(x));
    });
    return out.map((x, i) => [x, i]).sort((a, b) => ORDER[a[0].level] - ORDER[b[0].level] || a[1] - b[1]).map(x => x[0]);
  }

  // ---------- Drive addresses (the weekly-links form) ----------
  // A full Google Docs or Drive address, or a bare id → { id, kind } or { err }.
  //   kind  doc | sheet | slides | form | folder | file | open (an address that does not say what it is) | bare (an id alone)
  //   err   empty | shape (not an address and not an id) | host (an address somewhere else) | noid (a Google address with no file id)
  const driveId = input => {
    const v = String(input == null ? "" : input).trim();
    if (!v) return { err: "empty" };
    if (ID.test(v)) return { id: v, kind: "bare" };
    if (/\s/.test(v)) return { err: "shape" };
    const full = /^[a-z][a-z0-9+.-]*:/i.test(v);
    if (!full && !/^[a-z0-9-]+(\.[a-z0-9-]+)+(\/|$)/i.test(v)) return { err: "shape" };   // no scheme: it must at least start like a host name
    let u; try { u = new URL(full ? v : "https://" + v); } catch (e) { return { err: "shape" }; }
    if (!/^https?:$/.test(u.protocol)) return { err: "shape" };
    const host = u.hostname.toLowerCase();
    if (host !== "docs.google.com" && host !== "drive.google.com") return { err: host.includes(".") ? "host" : "shape" };
    let m, id = "", kind = "";
    if (host === "docs.google.com" && (m = /^\/(document|spreadsheets|presentation|forms)\/(?:u\/\d+\/)?d\/([\w-]+)/.exec(u.pathname))) { id = m[2]; kind = { document: "doc", spreadsheets: "sheet", presentation: "slides", forms: "form" }[m[1]]; }
    else if (host === "drive.google.com" && (m = /^\/drive\/(?:u\/\d+\/)?folders\/([\w-]+)/.exec(u.pathname))) { id = m[1]; kind = "folder"; }
    else if ((m = /^\/file\/(?:u\/\d+\/)?d\/([\w-]+)/.exec(u.pathname))) { id = m[1]; kind = "file"; }
    else if (u.searchParams.get("id")) { id = u.searchParams.get("id"); kind = "open"; }
    return ID.test(id) ? { id, kind } : { err: "noid" };
  };
  // One line of data/weeklinks.js. The trailing comma is valid wherever the line lands, the last line of the list included.
  const weeklinkLine = (date, id) => (isDay(date) && ID.test(String(id)) ? `    "${date}": "${id}",` : "");

  const api = { SOON, CHECKS, run, driveId, weeklinkLine, calDays, satOf, isDay, add, diff };
  root.HubHealth = api;
  if (typeof module !== "undefined" && module.exports) module.exports = api;
})(typeof globalThis !== "undefined" ? globalThis : this);
