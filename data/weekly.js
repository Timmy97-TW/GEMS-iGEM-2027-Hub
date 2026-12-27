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
    { week: "2026-12-26",
      theme: { zh: "第一堂課：iGEM 和題目 rubric", en: "First class: iGEM and the project rubric" },
      note: { zh: "定題在 1/23。從你真正在意的問題開始，再找一篇講那個問題的論文。", en: "The topic is fixed on 23 Jan. Start from a problem you actually care about, then find one paper about it." },
      did: [
        { zh: "認識 iGEM、2026 年的 ReLEAF 專案，和 13 格的題目 rubric。", en: "An introduction to iGEM, the 2026 ReLEAF project and the 13-part project rubric." },
        { zh: "老師提出兩個技術方向：de novo 蛋白質設計、光遺傳學。兩篇 key reference 放在連結頁。", en: "The instructors put forward two technologies: de novo protein design and optogenetics. Both key references are on the Links page." },
        { zh: "見到回來擔任今年 advisor 的 2026 隊員，和 2025 的學長姐。", en: "Met the 2026 members who are back as this year’s advisors, and alumni from the 2025 team." }
      ],
      next: [
        { t: { zh: "兩篇 key reference 至少讀一篇，挑你比較有興趣的方向", en: "Read at least one of the two key references, whichever direction interests you more" }, owner: "all", link: "ref-denovo" },
        { t: { zh: "想一個你想解決的問題，1/2 帶來討論。題目不一定要用這兩個技術", en: "Think of a problem you want to solve and bring it on 2 Jan. Your topic does not have to use either technology" }, owner: "all" },
        { t: { zh: "每週六 14:45 在大教室填自己的 Weekly Attribution", en: "Fill in your own Weekly Attribution at 14:45 each Saturday in the big room" }, owner: "all", link: "attr-weekly" }
      ],
      notice: [
        { tag: "schedule", pin: true,
          t: { zh: "定題的六週：1/2 和 1/9 案例與技術，1/16 討論 rubric，1/23 報告並繳交，1/30 公布題目。", en: "The six weeks to the topic: case studies and techniques on 2 and 9 Jan, rubric work on 16 Jan, present and submit on 23 Jan, the topic announced on 30 Jan." },
          body: { zh: "週六課 09:00–15:00。1/24–1/29 老師審所有提案。2/6 過年停課。", en: "Saturday class runs 09:00–15:00. The instructors review every proposal from 24 to 29 Jan. No class on 6 Feb for the New Year." },
          to: "proposal.html" },
        { tag: "team", pin: true,
          t: { zh: "兩種起手式：從技術開始，或帶自己的想法來。", en: "Two ways to start: begin with a technology, or bring your own idea." },
          body: { zh: "de novo 蛋白質設計和光遺傳學是老師給的支架，不是限制。已經有想法的人，愈早來談愈好。", en: "De novo protein design and optogenetics are scaffolding from the instructors, not a limit. If you already have an idea, come and talk to us as early as you can." },
          to: "proposal.html" },
        { tag: "team",
          t: { zh: "rubric 卡住的那一格先留白，直接來問。", en: "If a rubric row has you stuck, leave it blank and come and ask." },
          body: { zh: "一個人或一組交都可以。先寫問題，再找一篇支持它的論文，其他格會好寫很多。第一天不需要全部答得出來。", en: "Hand it in alone or in a group. Write the problem first, then find one paper that supports it; the other rows get much easier. You do not need every answer on day one." },
          to: "proposal.html" },
        { tag: "igem",
          t: { zh: "iGEM 2026 評審手冊可以直接讀。", en: "The iGEM 2026 judge handbook is worth reading." },
          body: { zh: "獎牌條件和評分方式都在裡面。2027 版還沒出，先看 2026 的。", en: "It holds the medal criteria and how judging works. The 2027 edition is not out yet, so read the 2026 one." },
          to: "https://static.igem.org/websites/competition/2026/judging/2026-judge-handbook-digital-v5.pdf" }
      ],
      slides: "https://docs.google.com/presentation/d/1oI9loEj5XJObT77Td6Ej4fZ6LAoRdm5Eh6Xdo9-CqWo/edit",
      by: "staff" },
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
          t: { zh: "第一堂實體課：12/26（六）09:00–15:00。", en: "First in-person class: Saturday 26 Dec, 09:00–15:00." },
          body: { zh: "時間後來確定為 09:00–15:00，之後的週六課也是這個時段。", en: "The time was confirmed as 09:00–15:00, and later Saturday classes run in the same slot." },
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
