// Every link the team uses. The Links page, the search and the quick links on Today all read this file.
// To add one, copy a line into the right group and push.
//   { id: "handbook",              short and permanent: other files point at it
//     g: "<group id below>",
//     t: { zh, en },               or "Same in both languages"
//     d: { zh, en },               optional: one line on what it is
//     url: "https://…",            leave "" while the place does not exist yet: it shows as "not open yet"
//     kind: "site" | "folder" | "doc" | "sheet" | "repo" | "igem" | "tool",     picks the icon
//     access: "public" | "team",   team = opens only with the team Google account
//     pin: true }                  optional: shows on Today for everyone
// A Drive link gives nothing away by itself: Drive checks the account. Never set a linked folder to
// "anyone with the link", and never add an Ops (instructor-only) link or a Discord invite here.
const DRIVE_ROOT = "https://drive.google.com/drive/folders/";
const GDOC = "https://docs.google.com/document/d/", GSHEET = "https://docs.google.com/spreadsheets/d/";
const PAGES_GH = "https://timmy97-tw.github.io/";

const LINK_GROUPS = [
  { id: "start", name: { zh: "從這裡開始", en: "Start here" }, note: { zh: "新人第一天會用到的地方。", en: "What a newcomer opens on day one." } },
  { id: "wiki", name: { zh: "Wiki", en: "Wiki" } },
  { id: "igem", name: { zh: "iGEM 官方", en: "iGEM official" }, note: { zh: "規則和截止日以官方為準。", en: "For rules and deadlines, the official pages are the authority." } },
  { id: "learn", name: { zh: "往年留下來的", en: "From past seasons" }, note: { zh: "2026 ReLEAF 那一年做的工具，今年直接用。", en: "Tools built during the 2026 ReLEAF season, ready to reuse." } },
  { id: "tools", name: { zh: "工具", en: "Tools" } }
];

const LINKS = [
  // ---- start here
  { id: "form-reading", g: "start", t: { zh: "閱讀卡表單", en: "Reading card form" }, d: { zh: "這張表單沒有開。改成在 Research Attribution 簡報上做一張卡：你弄懂了什麼、團隊因此可以做什麼。卡會出現在研究發現那一頁。", en: "This form never opened. Instead, make a card in a Research Attribution deck: what you figured out and what the team can do about it. The cards appear on the Research page." }, url: "", gone: true, kind: "doc", access: "team" },
  { id: "form-checkin", g: "start", t: { zh: "每週回報表單", en: "Weekly check-in form" }, d: { zh: "這張表單沒有開。改成每週六 14:45 在大教室填自己的 Weekly Attribution。", en: "This form never opened. Instead, fill in your own Weekly Attribution at 14:45 each Saturday in the big room." }, url: "", gone: true, kind: "doc", access: "team" },
  { id: "form-proposal", g: "start", t: { zh: "題目提案表單", en: "Topic proposal form" }, d: { zh: "一組交一份，1/23 截止。要交什麼、怎麼填，看題目提案那一頁。", en: "One per group, due 23 Jan. What to hand in and how to fill it in is on the Topic proposal page." }, url: "", kind: "doc", access: "team", pin: true },
  { id: "ref-denovo", g: "start", t: { zh: "關鍵文獻：de novo 蛋白質設計", en: "Key reference: de novo protein design" }, d: { zh: "老師指定的回顧論文，Yang et al. 2026, Nature 652:1139–1152。這個領域從哪裡來、現在做得到什麼、還卡在哪裡。PDF 貼在 Discord 的 important-documents。", en: "A review the instructors chose: Yang et al. 2026, Nature 652:1139–1152. Where the field came from, what it can do now and where it is still stuck. The PDF is posted in Discord, in important-documents." }, url: "https://www.nature.com/articles/s41586-026-10328-7", kind: "site", access: "public", pin: true },
  { id: "ref-opto", g: "start", t: { zh: "關鍵文獻：光遺傳學", en: "Key reference: optogenetics" }, d: { zh: "老師指定的回顧論文，Hoffman, Tang & Avalos 2022, Annu. Rev. Chem. Biomol. Eng. 13:373–403。期刊要付費，免費的作者版連結在方向頁上。用光控制細胞，在微生物工程裡已經做出哪些應用。PDF 貼在 Discord 的 important-documents。", en: "A review the instructors chose: Hoffman, Tang & Avalos 2022, Annu. Rev. Chem. Biomol. Eng. 13:373–403. The journal is paywalled; a free authors' version is linked on the direction page. Controlling cells with light, and what it has already been used for in microbial engineering. The PDF is posted in Discord, in important-documents." }, url: "https://www.annualreviews.org/content/journals/10.1146/annurev-chembioeng-092120-092340", kind: "site", access: "public", pin: true },
  { id: "attr-weekly", g: "start", t: { zh: "每週貢獻紀錄 Weekly Attribution", en: "Weekly Attribution" }, d: { zh: "每週六 14:45 在大教室自己填：這週做了什麼、和誰一起、work 的連結。一週一份文件，每個人一個分頁。", en: "Filled in yourself at 14:45 each Saturday in the big room: what you did this week, who with, a link to the work. One document a week, one tab each." }, url: DRIVE_ROOT + "1l9di1k5Wzfzlo0u91fPNSWofR63W896O", kind: "folder", access: "team", pin: true },
  { id: "attr-research", g: "start", t: { zh: "研究貢獻 Research Attribution", en: "Research Attribution" }, d: { zh: "一個發現一張投影片：你弄懂了什麼、團隊因此可以做什麼，附連結和圖。三份共用簡報，照方向選一份。", en: "One finding, one slide: what you figured out and what the team can do about it, with a link and a figure. Three shared decks, one per direction." }, url: DRIVE_ROOT + "1oh19UyE4Z8hCrMJJT5z0gYEUjN5zQCrX", kind: "folder", access: "team", pin: true },
  { id: "discord", g: "start", t: "Discord", d: { zh: "討論、通知和求助。決定和待辦要寫回 Hub 試算表。邀請連結私下寄送。", en: "Discussion, notices and asking for help. Decisions and to-dos go back to the Hub Sheet. The invite is sent privately." }, url: "", kind: "tool", access: "team", pin: true },

  // ---- wiki
  { id: "wiki-preview", g: "wiki", t: { zh: "2027 Wiki 範本線上預覽", en: "2027 wiki template, live preview" }, d: { zh: "直接在瀏覽器看範本：每一頁的網址、版型和評審重點。不是評審看的那份。", en: "The template in your browser: every page’s URL, layout and what the judges look for. Not the judged wiki." }, url: "https://timmy97-tw.github.io/GEMS-iGEM-2027-wiki-template/", kind: "site", access: "public" },
  { id: "wiki-template", g: "wiki", t: { zh: "2027 Wiki 範本 repo", en: "2027 wiki template repo" }, d: { zh: "今年 wiki 的起點，公開的 GitHub template。", en: "Where this year’s wiki starts. A public GitHub template." }, url: "https://github.com/Timmy97-TW/GEMS-iGEM-2027-wiki-template", kind: "repo", access: "public" },
  { id: "wiki-2027", g: "wiki", t: { zh: "2027 官方 wiki", en: "2027 official wiki" }, d: { zh: "iGEM 開放 2027 隊伍 repo 後才有。", en: "Exists once iGEM opens the 2027 team repositories." }, url: "", kind: "igem", access: "team" },
  { id: "wiki-2026", g: "wiki", t: { zh: "2026 ReLEAF wiki（官方）", en: "2026 ReLEAF wiki (official)" }, d: { zh: "去年的成品。看一頁完整的 wiki 長什麼樣子。", en: "Last year’s finished wiki. See what a complete page looks like." }, url: "https://2026.igem.wiki/gems-taiwan/", kind: "igem", access: "public" },
  { id: "wiki-structure", g: "wiki", t: { zh: "Wiki 每一頁怎麼寫", en: "How to write each wiki page" }, d: { zh: "頁面結構、評審手冊的評分項、得獎隊伍怎麼排同一頁。", en: "Page structures, the judging rubrics and how prize winners laid out the same pages." }, url: PAGES_GH + "wiki-structure-analysis/", kind: "site", access: "public" },

  // ---- iGEM official
  { id: "igem-calendar", g: "igem", t: { zh: "iGEM 行事曆", en: "iGEM calendar" }, d: { zh: "官方截止日。2027 公布後以這裡為準。", en: "Official deadlines. Once 2027 is announced, this is the authority." }, url: "https://competition.igem.org/about/calendar", kind: "igem", access: "public", pin: true },
  { id: "igem-deliverables", g: "igem", t: { zh: "交付物", en: "Deliverables" }, d: { zh: "Wiki、影片、表單各要交什麼。", en: "What the wiki, videos and forms each require." }, url: "https://competition.igem.org/deliverables", kind: "igem", access: "public" },
  { id: "igem-judging", g: "igem", t: { zh: "評審與獎牌", en: "Judging and medals" }, d: { zh: "獎牌條件、特別獎、評審手冊。", en: "Medal criteria, special prizes and the Judging Handbook." }, url: "https://competition.igem.org/judging", kind: "igem", access: "public" },
  { id: "igem-rules", g: "igem", t: { zh: "規則與政策", en: "Rules and policies" }, url: "https://competition.igem.org/about/rules-and-policies", kind: "igem", access: "public" },
  { id: "igem-hs", g: "igem", t: { zh: "高中組", en: "High school track" }, url: "https://competition.igem.org/high-school", kind: "igem", access: "public" },
  { id: "igem-safety", g: "igem", t: { zh: "安全與責任", en: "Safety and responsibility" }, d: { zh: "安全政策與表單說明。", en: "Safety policies and form guidance." }, url: "https://responsibility.igem.org/", kind: "igem", access: "public" },
  { id: "igem-whitelist", g: "igem", t: { zh: "White List 白名單", en: "White List" }, d: { zh: "哪些生物和元件可以直接用。題目要先比對。", en: "Which organisms and parts may be used without asking. Check every topic against it." }, url: "https://responsibility.igem.org/guidance/white-list", kind: "igem", access: "public" },
  { id: "igem-registry", g: "igem", t: { zh: "Registry 元件庫", en: "Registry of Parts" }, url: "https://registry.igem.org/", kind: "igem", access: "public" },
  { id: "igem-distribution", g: "igem", t: { zh: "Distribution 配送套件", en: "Distribution kit" }, url: "https://technology.igem.org/distribution", kind: "igem", access: "public" },
  { id: "igem-uploads", g: "igem", t: { zh: "Uploads 圖片上傳", en: "Uploads tool" }, d: { zh: "Wiki 的圖片和影片都要先傳到這裡。", en: "Wiki images and video go here first." }, url: "https://tools.igem.org/uploads", kind: "igem", access: "public" },
  { id: "igem-gitlab", g: "igem", t: { zh: "iGEM GitLab", en: "iGEM GitLab" }, d: { zh: "官方 wiki 的 repo 在這裡。", en: "Where the official wiki repository lives." }, url: "https://gitlab.igem.org/", kind: "igem", access: "public" },
  { id: "igem-jamboree", g: "igem", t: { zh: "Grand Jamboree", en: "Grand Jamboree" }, url: "https://jamboree.igem.org/", kind: "igem", access: "public" },

  // ---- from past seasons
  { id: "pitch", g: "learn", t: { zh: "題目評估架構：十道門", en: "Project Pitch Framework: ten gates" }, d: { zh: "二月定題前，一個題目要過的十道門，附 ReLEAF 完整範例。", en: "Ten gates a topic passes before committing in February, with ReLEAF worked through." }, url: PAGES_GH + "2027-GEMS-Project-Pitch-Framework/", kind: "site", access: "public" },
  { id: "decoder", g: "learn", t: { zh: "評審手冊解碼", en: "Judge Handbook decoder" }, d: { zh: "評審票上每一行在問什麼，wiki 要怎麼對應。", en: "What each scored line of the ballot asks, and what the wiki must show for it." }, url: PAGES_GH + "igem-2026-judging-decoder/", kind: "site", access: "public" },
  { id: "titles", g: "learn", t: { zh: "把結論寫在標題", en: "Say it in the title" }, d: { zh: "投影片標題和結果圖怎麼寫才清楚。", en: "How to write slide titles and results slides that say something." }, url: PAGES_GH + "say-it-in-the-title/", kind: "site", access: "public" },
  { id: "stakeholders", g: "learn", t: { zh: "利害關係人地圖 2022–2026", en: "Stakeholder atlas 2022–2026" }, d: { zh: "歷年合作過的專家、實驗室、機關、公司、學校和農民。", en: "Every expert, lab, agency, company, school and farmer the team has worked with." }, url: PAGES_GH + "GEMS_Stakeholder/", kind: "site", access: "public" },
  { id: "prize-scout", g: "learn", t: { zh: "特別獎偵察：高中組", en: "Special prize scout: high school" }, d: { zh: "每一支高中隊伍照評審手冊打分數的結果。", en: "Every high-school team scored against the judging handbook." }, url: PAGES_GH + "igem-special-prize-scout/", kind: "site", access: "public" },
  { id: "judging-qa", g: "learn", t: { zh: "評審問答訓練", en: "Judging Q&A trainer" }, d: { zh: "2026 的評審題庫與模擬問答。", en: "The 2026 question bank and mock Q&A." }, url: PAGES_GH + "releaf-judging-qa/", kind: "site", access: "public" },
  { id: "jamboree-2026", g: "learn", t: { zh: "2026 前進巴黎", en: "2026 road to Paris" }, d: { zh: "去年最後五週的行事曆、巴黎行程和攤位排班。", en: "Last year’s final five weeks: calendar, Paris plan and booth shifts." }, url: PAGES_GH + "releaf-jamboree/", kind: "site", access: "public" },

  // ---- tools
  { id: "wetlab-kit", g: "tools", t: { zh: "濕實驗工具箱", en: "Wetlab Kit" }, d: { zh: "標註膠片圖、數菌落、畫孔盤、算稀釋與緩衝液、寫實驗報告。在瀏覽器裡跑，圖片不上傳。", en: "Label gels, count colonies, draw plate maps, work out dilutions and buffers, write lab reports. Runs in the browser; images are never uploaded." }, url: "https://timmy97-tw.github.io/GEMS-Wetlab-Kit/", kind: "site", access: "public" },
  { id: "library", g: "tools", t: { zh: "共用文獻庫（Zotero）", en: "Shared library (Zotero)" }, d: { zh: "全隊只有一個庫，一種引用格式。開季時開放。", en: "One library for the whole team and one citation style. Opens with the season." }, url: "", kind: "tool", access: "team" },
  { id: "calendar", g: "tools", t: { zh: "團隊行事曆", en: "Team calendar" }, d: { zh: "還沒上線。日期和截止日先看行事曆那一頁。", en: "Not live yet. For dates and deadlines, use the Calendar page." }, url: "", kind: "tool", access: "team" },
  { id: "github-org", g: "tools", t: { zh: "團隊 GitHub", en: "Team GitHub" }, d: { zh: "程式碼、韌體、wiki 原始碼和交接文。程式不進 Drive。", en: "Code, firmware, wiki source and handover notes. Code stays out of Drive." }, url: "", kind: "repo", access: "team" },
  { id: "hub-repo", g: "tools", t: { zh: "這個網站的 repo", en: "This site’s repo" }, d: { zh: "發公告、改每週目標、加連結，都是改 data 資料夾裡的一行。", en: "Posting a notice, changing weekly goals or adding a link is one line in the data folder." }, url: "https://github.com/Timmy97-TW/GEMS-iGEM-2027-Hub", kind: "repo", access: "public" }
];
