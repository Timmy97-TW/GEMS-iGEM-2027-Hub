// The weekly post. One entry per week, newest first: after Saturday class, copy the template below to the
// top of `posts`, fill it in and push. Check it first with: node tools/check-weekly.js
//
//   { week: "2027-01-30",          the Saturday that ends the week; also the anchor (weekly.html#2027-01-30)
//     theme: { zh, en },           a few words
//     note: { zh, en },            optional: one sentence under the theme
//     did: [ { zh, en } ],         what happened in class and during the week
//     decided: [ { t: { zh, en }, why: { zh, en } } ],        decisions; why is optional
//     next: [ { t: { zh, en },     what to do before next Saturday
//               owner: "all" | "staff" | "adv" | "<seat code>" | { zh, en },   optional
//               due: "YYYY-MM-DD", task: "K001", link: "<id in links.js>", done: true } ],   all optional
//     notice: [ { tag: "team" | "schedule" | "homework" | "system" | "igem",
//                 t: { zh, en },   one sentence a student can act on
//                 body: { zh, en },            optional: two or three sentences at most
//                 to: "calendar.html",         optional: a page in this hub, or a full URL
//                 d: "YYYY-MM-DD",             optional: the day it was posted, when not the Saturday
//                 pin: true } ],               optional: stays in the pinned list
//     slides: "https://…",         optional: class slides or a recording page. Never a meeting link.
//     by: "Display name",          optional: who wrote the notes; a name exactly as in data/roster.js, or "staff"
//     until: "2027-02-13" }        optional: a later Saturday, when one post covers several weeks
//
// Every list is optional; leave out what the week did not have. Text can be { zh, en } or one plain string
// when it reads the same in both languages.
// This file is public and the team are minors. A post is about the team: never one person's progress,
// attendance, reviews, fees or discipline, and no meeting link, address or Discord invite.
const WEEKLY = {
  // Saturdays with no class: { week: "2027-02-06", t: { zh: "農曆新年停課", en: "No class: Lunar New Year" } }.
  // They show as "no class" on the season strip and are never counted as a missing post. t is optional.
  off: [
  ],
  posts: [
    { week: "2026-12-05",
      theme: { zh: "每週一張閱讀卡", en: "One reading card a week" },
      note: { zh: "一張就好。重點是養成每週讀一篇的習慣。", en: "One is enough. The point is the habit of reading one source a week." },
      next: [
        { t: { zh: "讀一篇，交這週的閱讀卡", en: "Read one source and hand in this week’s reading card" }, owner: "all", link: "form-reading" },
        { t: { zh: "線上會結束前交每週回報", en: "Hand in the weekly check-in before the online meeting ends" }, owner: "all", link: "form-checkin" }
      ] },
    { week: "2026-11-28",
      theme: { zh: "開季週", en: "Kickoff week" },
      note: { zh: "11/29（日）線上起跑。會議時間確定後公告在這裡。", en: "The season opens online on Sunday 29 Nov. The meeting time will be posted here once it is set." },
      next: [
        { t: { zh: "11/29 前加入團隊 Discord（邀請會私下寄給你）", en: "Join the team Discord by 29 Nov (the invite is sent to you privately)" }, owner: "all" },
        { t: { zh: "11/29 第一次線上會：會議結束前交第一張閱讀卡和每週回報", en: "29 Nov, first online meeting: hand in your first reading card and weekly check-in before it ends" }, owner: "all" },
        { t: { zh: "11/25 前，Drive、Hub 試算表和兩張表單準備好", en: "By 25 Nov the Drive, the Hub Sheet and the two forms are ready" }, owner: "staff" }
      ] },
    { week: "2026-11-07", until: "2026-11-21",
      theme: { zh: "開季前", en: "Pre-season" },
      note: { zh: "現在沒有要交的東西。把這一頁加入書籤，11/29（日）線上見。", en: "Nothing is due yet. Bookmark this page; we start online on Sunday 29 Nov." },
      next: [
        { t: { zh: "專案中心上線", en: "The Project Hub is live" }, owner: "staff", done: true },
        { t: { zh: "Drive、Hub 試算表和兩張表單在 11/25 前準備好", en: "The Drive, the Hub Sheet and the two forms are ready by 25 Nov" }, owner: "staff" },
        { t: { zh: "第一批研究問題寫好，第一張閱讀卡才有題目可選", en: "The first research questions are written, so the first reading card has a question to answer" }, owner: "staff" }
      ],
      notice: [
        { d: "2026-11-05", tag: "team", pin: true,
          t: { zh: "2027 專案中心上線。請把這一頁加入書籤。", en: "The 2027 Project Hub is live. Bookmark this page." },
          body: { zh: "這週要做什麼、下一個里程碑、作業、該問誰和所有連結，都從這裡找。", en: "What to do this week, the next milestone, homework, who to ask and every link start here." },
          to: "start.html" },
        { d: "2026-11-05", tag: "schedule",
          t: { zh: "11/29（日）線上起跑。", en: "The season opens online on Sunday 29 Nov." },
          body: { zh: "當天加入 Discord，參加第一次線上會，並在會議結束前交出第一張閱讀卡。會議時間確定後會在這裡公告。", en: "That day you join Discord, attend the first online meeting and hand in your first reading card before it ends. The meeting time will be posted here once it is set." },
          to: "homework.html" },
        { d: "2026-11-05", tag: "schedule",
          t: { zh: "第一堂實體課：12/26（六）13:00–17:00，日期待確認。", en: "First in-person class: Saturday 26 Dec, 13:00–17:00, date to be confirmed." },
          body: { zh: "這天落在連假，部分學校已經放寒假。確認後會在這裡更新。", en: "It falls on a long weekend and some schools’ winter break. This notice will change once the date is confirmed." },
          to: "milestones.html" },
        { d: "2026-11-05", tag: "system",
          t: { zh: "Drive 與 Hub 試算表預計 11/25 前開放給全隊。", en: "The Drive and the Hub Sheet open to the team by 25 Nov." },
          body: { zh: "在那之前，連結頁上標「團隊帳號」的連結會要求存取權，這是正常的。", en: "Until then, links marked Team account will ask for access. That is expected." },
          to: "links.html" },
        { d: "2026-11-05", tag: "igem",
          t: { zh: "標 ? 的 iGEM 日期都是推估。", en: "iGEM dates marked ? are estimates." },
          body: { zh: "iGEM 還沒公布 2027 行事曆。目前每個日期是 2026 官方日期往後推 350 天。", en: "iGEM has not announced its 2027 calendar. For now each date is the 2026 official date plus 350 days." },
          to: "milestones.html" }
      ] }
  ]
};
