// Start here (start.html): what a new member, a student who lost track or a parent reads in three minutes.
// Check it before a push: node tools/check-start.js
//
// START.asof   "YYYY-MM-DD"   the day this page was last brought up to date
// START.steps  the first-day checklist, in order. The reader ticks them; ticks stay on their own device.
//   { id: "S1",                short and permanent: the tick is saved under it, so never reuse or renumber
//     t: { zh, en },           what to do, a few words
//     d: { zh, en },           optional: one sentence
//     link: "<id in data/links.js>" | "page.html" | "https://…" }   optional. A links.js id with no url yet
//                                                                    shows as "not open yet".
// START.plan   optional: the fixed points of the season, in order
//   { d: "YYYY-MM-DD",         optional: leave out when there is no date yet
//     when: { zh, en },        optional: said instead of a date ("after Lunar New Year")
//     t: { zh, en } }
// START.rhythm what repeats every week, three or four items
//   { t: { zh, en }, d: { zh, en }, to: "weekly.html" }
// START.where  "I want to know X" and the page that answers it
//   { q: { zh, en }, to: "tasks.html" }      only a page that exists in this repo
// START.ask    who to ask, by seat or role
//   { q: { zh, en }, a: { zh, en } }
//
// This file is public and the team are minors. Seats and roles only: never a person's name, phone, email,
// address, meeting link or Discord invite. Write only what is already decided; this page states no new rules.
const START = {
  asof: "2026-12-28",
  steps: [
    { id: "S1", t: { zh: "讀 Drive 裡的「從這裡開始」", en: "Read “Start here” in the Drive" },
      d: { zh: "一頁：每週的兩件事、第一天做什麼、卡住找誰。目前是草稿。", en: "One page: the two things you do each week, day one and who to ask. A draft for now." },
      link: "start-here" },
    { id: "S2", t: { zh: "加入團隊 Discord", en: "Join the team Discord" },
      d: { zh: "邀請連結會私下寄給你，不會放在這個公開網站。", en: "The invite is sent to you privately. It is never posted on this public site." } },
    { id: "S3", t: { zh: "打開團隊 Drive", en: "Open the team Drive" },
      d: { zh: "標「團隊帳號」的連結，要用已加入團隊 Drive 的 Google 帳號開。", en: "Links marked Team account open only with the Google account that was added to the team Drive." },
      link: "drive-root" },
    { id: "S4", t: { zh: "讀最新一篇週報", en: "Read the latest weekly post" },
      d: { zh: "每週六課後一篇。", en: "One after each Saturday class." },
      link: "weekly.html" },
    { id: "S5", t: { zh: "讀一篇，做一張研究發現卡", en: "Read one source and make a finding card" },
      d: { zh: "一張就好。不是寫「我讀了一篇」，是寫你弄懂了什麼、團隊因此可以做什麼。照你讀的方向，到對應的 Research Attribution 簡報複製第 3 張空白卡。", en: "One is enough. Not “I read a paper”, but what you figured out and what the team can do about it. Copy the blank card on slide 3 of the Research Attribution deck that matches what you read." },
      link: "attr-research" },
    { id: "S6", t: { zh: "在行事曆上找到下一堂課", en: "Find the next class on the calendar" },
      link: "calendar.html" }
  ],
  plan: [
    { d: "2027-01-23", t: { zh: "題目定案", en: "The topic is fixed" } },
    { d: "2027-01-30", t: { zh: "第一階段 Roadmap 和任務公布，開始認領任務", en: "The phase-one roadmap and tasks are published; tasks are claimed" } },
    { when: { zh: "農曆新年後", en: "After Lunar New Year" }, t: { zh: "三週全隊濕實驗訓練", en: "Three weeks of wet-lab training for the whole team" } },
    { when: { zh: "五、六月前後", en: "Around May and June" }, t: { zh: "分組", en: "Groups form" } }
  ],
  rhythm: [
    { t: { zh: "週六上課", en: "Saturday class" },
      d: { zh: "日期和時間看行事曆。", en: "Dates and times are on the calendar." }, to: "calendar.html" },
    { t: { zh: "課後一篇週報", en: "One weekly post after class" },
      d: { zh: "下週六前要做的事、這週的決定和公告。", en: "What to do before next Saturday, what was decided and the notices." }, to: "weekly.html" },
    { t: { zh: "每週一張研究發現卡", en: "One finding a week" },
      d: { zh: "讀到有用的東西就做一張卡。全隊的卡都在研究發現那一頁，看得到誰找到了什麼。", en: "Read something useful, then make a card. Every card is on the Research page, so everyone can see who found what." }, to: "research.html" },
    { t: { zh: "每週六 14:45 填 Weekly Attribution", en: "Weekly Attribution at 14:45 each Saturday" },
      d: { zh: "在大教室自己填：這週做了什麼、和誰一起、work 的連結。這是你一整年貢獻的紀錄。", en: "You fill in your own in the big room: what you did this week, who with, a link to the work. This is the record of your contribution for the year." }, to: "links.html" }
  ],
  where: [
    { q: { zh: "下週六前要做什麼", en: "What to do before next Saturday" }, to: "weekly.html" },
    { q: { zh: "下一堂課和截止日", en: "The next class and deadlines" }, to: "calendar.html" },
    { q: { zh: "有哪些任務、哪些還缺人", en: "Which tasks exist and which still need people" }, to: "tasks.html" },
    { q: { zh: "我們在做什麼題目", en: "What the team is building" }, to: "project.html" },
    { q: { zh: "題目提案要交什麼、怎麼填", en: "What the topic proposal asks for and how to fill it in" }, to: "proposal.html" },
    { q: { zh: "整年的時程和里程碑", en: "The year’s timeline and milestones" }, to: "roadmap.html" },
    { q: { zh: "訓練有哪些單元、什麼時候考核", en: "The training modules and when each is assessed" }, to: "training.html" },
    { q: { zh: "進實驗室前要知道的事", en: "What to know before walking into the lab" }, to: "lab.html" },
    { q: { zh: "大家讀過哪些文獻", en: "What the team has read" }, to: "research.html" },
    { q: { zh: "我做過的事記在哪裡", en: "Where my work is recorded" }, to: "attributions.html" },
    { q: { zh: "作業和怎麼交", en: "Homework and how to hand it in" }, to: "homework.html" },
    { q: { zh: "表單、Drive 資料夾和範本", en: "Forms, Drive folders and templates" }, to: "links.html" },
    { q: { zh: "每個位置負責什麼", en: "What each seat is responsible for" }, to: "team.html" }
  ],
  ask: [
    { q: { zh: "這週要做什麼、日期有沒有改", en: "What to do this week, or whether a date moved" },
      a: { zh: "先看週報和行事曆。還是不確定，問學生管理員。", en: "Check Weekly and the Calendar first. Still unsure? Ask a student admin." } },
    { q: { zh: "這次活動來不了", en: "I cannot come to a session" },
      a: { zh: "那張表單沒有開。活動開始前直接跟老師說一聲。", en: "That form never opened. Tell an instructor before it starts." } },
    { q: { zh: "進不去 Drive、表單或 Hub 試算表", en: "I cannot open the Drive, a form or the Hub Sheet" },
      a: { zh: "學生管理員；還是不行就問老師。", en: "A student admin first, then an instructor." } },
    { q: { zh: "研究發現卡不知道怎麼寫", en: "Not sure how to write a finding card" },
      a: { zh: "研究發現那一頁有範例卡和三個步驟；每一份簡報的第 2 張也是一個完整的例子。", en: "The Research page has worked examples and the three steps; slide 2 of every deck is a filled-in one." } },
    { q: { zh: "實驗室安全、發生事故或差點出事", en: "Lab safety, an incident or a near miss" },
      a: { zh: "馬上告訴在場的老師。", en: "Tell the instructor in the room straight away." } },
    { q: { zh: "iGEM 的截止日或官方表單", en: "An iGEM deadline or official form" },
      a: { zh: "PI。", en: "The PI." } },
    { q: { zh: "不知道該問誰", en: "Not sure who to ask" },
      a: { zh: "問你的小組長，或在 Discord 上問。", en: "Ask your group leader, or ask on Discord." } }
  ]
};
