// The findings wall (research.html). One entry per Research Attribution slide.
// Edited by hand, one line per finding. After every edit run:  node tools/check-findings.js
//
// WHY THIS FILE EXISTS. A finding lives on a slide in one of the three shared decks, where only the
// people who open that deck ever see it. This file is the copy everyone sees: who found what, and what
// the team can do about it. One line here is what turns a student's reading into something that counts.
//
// NAMES ARE ALLOWED HERE, and nowhere else except roster.js, tasks.js, board-data.js, research.js and
// attributions.js. The PI decided on 27 Nov 2026 that research is shown under the name of the member who
// did it. Spell a name exactly as data/roster.js spells it. Never add a person's school, grade or contact.
//
// FINDINGS.items — newest first. Every field but the first five is optional.
//   id    "F001"             F + 3 digits, never reused: links point at it (research.html#F001)
//   wk    "2027-01-02"       the Saturday that ends the week it was posted
//   by    "Lucas Hsieh"      who found it, spelled as in data/roster.js
//   deck  "denovo"           which deck: an id from FINDINGS.decks below
//   head  { zh, en }         the finding in one sentence. Not a title: a sentence that could be argued with.
//                            "I read a paper" is not a finding. "The green switch dies in stationary phase" is.
//   got   { zh, en }         what we know now that we did not know before, with the numbers
//   so    { zh, en }         what the team should do, use, change or avoid because of it
//   kind  "evidence"         what it did for the team: an id from FINDINGS.kinds
//   part  "plan"             which part of the topic rubric it helps: an id from FINDINGS.parts
//   src   "Kim et al. 2026, Nature"      where it came from, as it would be cited
//   link  "https://…"        the source, or the slide
//   with  ["Yui Chin"]       who worked on it too, spelled as in data/roster.js
//   ok    true               an instructor has checked it
//   example true             a worked example from the deck, not a member's finding. Examples sort last and
//                            are labelled on the page. Take them off the wall once real findings outnumber them.
const FINDINGS = {
  asof: "2026-12-28",

  // The three shared decks. A student picks the one that matches what they read.
  // url is the deck itself; the folder that holds all three is "attr-research" in data/links.js.
  decks: [
    { id: "denovo", t: { zh: "De novo 蛋白質設計", en: "De novo protein design" },
      url: "https://docs.google.com/presentation/d/1zV2K2BG5TwXpEcdsNBSZf_79WggO0MK3420232H0cX8/edit",
      c: "var(--blue)" },
    { id: "opto", t: { zh: "光遺傳學", en: "Optogenetics" },
      url: "https://docs.google.com/presentation/d/1rBlSQfitTaxaG1QxeNla3q69ZvgpzfIjZa_ds1OhZWo/edit",
      c: "var(--green)" },
    { id: "ideas", t: { zh: "問題與自己的想法", en: "Problems and own ideas" },
      url: "https://docs.google.com/presentation/d/1_4PNjkX7huulu4UebdDYoN5T2rfIpO2GP3pJULJTPwE/edit",
      c: "var(--violet)" }
  ],

  // What a finding did for the team. The five on slide 1 of every deck.
  kinds: [
    { id: "tool", t: { zh: "找到工具", en: "Tool found" }, d: { zh: "可以用的工具、方法或資料庫", en: "A tool, method or database we can use" } },
    { id: "deadend", t: { zh: "避開死路", en: "Dead end avoided" }, d: { zh: "行不通、或代價太高的路", en: "A path that fails or costs too much" } },
    { id: "map", t: { zh: "看清全貌", en: "Big picture" }, d: { zh: "這個領域的地圖，或可以選的幾條路", en: "A map of the field, or options to choose from" } },
    { id: "gap", t: { zh: "找到缺口", en: "Gap found" }, d: { zh: "還沒有人做過的事", en: "Something nobody has done yet" } },
    { id: "evidence", t: { zh: "關鍵證據", en: "Key evidence" }, d: { zh: "支持或推翻我們想法的數據", en: "Data that supports or kills our idea" } }
  ],

  // Which part of the topic rubric a finding helps. rows are IDs in data/proposal.js, so a card links
  // straight to the row it fills in on the Proposal page.
  parts: [
    { id: "plan", t: { zh: "計畫", en: "The plan" }, rows: ["R01", "R02", "R03", "R04", "R05"] },
    { id: "novel", t: { zh: "新在哪", en: "What is new" }, rows: ["R06", "R07", "R11"] },
    { id: "reach", t: { zh: "做得到什麼", en: "What we can achieve" }, rows: ["R08", "R09"] },
    { id: "why", t: { zh: "為什麼重要", en: "Why it matters" }, rows: ["R10", "R12", "R13"] }
  ],

  items: [
    { id: "F002", wk: "2026-12-26", deck: "opto", kind: "deadend", part: "plan", example: true,
      head: { zh: "細胞一停止生長，那個綠光開關就失效", en: "The green light switch dies when the cells stop growing" },
      got: { zh: "CcaSR v3.0 在細胞生長期用綠光可以讓 sfGFP 差到 310 倍。但到了穩定期——也就是細胞真正在做產物的時候——它就不動了，而且有兩個原因：質體上兩段一模一樣的終止子重組，把產生發色團的 ho1-pcyA 卡匣整段刪掉；加上 CcaS 和 CcaR 本身累積過量。重做過的 CcaSR-stat 拿回 80 倍。",
        en: "CcaSR v3.0 switches sfGFP 310-fold with green light while cells are growing. In stationary phase, when cells actually make the product, it stops working, for two reasons: the plasmid loses the ho1-pcyA cassette that makes the chromophore, because two identical terminators recombined and deleted it, and CcaS and CcaR themselves accumulate. The rebuilt CcaSR-stat gets 80-fold back." },
      so: { zh: "任何光感測器都要在我們真正要用的生長期測，而且同一個質體上絕對不要放兩段一樣的終止子。如果需要在生產階段用光控制，起點是 CcaSR-stat，不是 v3.0。",
        en: "Test any light sensor in the growth phase we will really use it in, and never put two identical terminators on one plasmid. If we need light control during production, start from CcaSR-stat, not v3.0." },
      src: "Lazar et al. 2025, Nat. Commun." },

    { id: "F001", wk: "2026-12-26", deck: "denovo", kind: "evidence", part: "plan", example: true,
      head: { zh: "訂之前把什麼修好，比訂幾個重要", en: "What we fix before ordering beats how many we order" },
      got: { zh: "兩輪都訂了 96 個設計，實驗照做一樣。第二輪只動了電腦端：把催化鹼放進 theozyme、加上 Chai-1 當篩選，並換成重新訓練過的新版 RFdiffusion2。活性超過 10³ M⁻¹ s⁻¹ 的從 96 分之 1 變成 96 分之 11。有七個被篩選擋下來的設計還是做了，幾乎全部沒用。",
        en: "Both rounds ordered 96 designs and did the same lab work. Round 2 changed only the computer step: the catalytic base went into the theozyme, Chai-1 joined the filter, and a retrained RFdiffusion2 replaced the old one. Hits above 10³ M⁻¹ s⁻¹ rose from 1 of 96 to 11 of 96. Seven designs the filter had rejected were built anyway, and almost none worked." },
      so: { zh: "力氣要花在設計和篩選那一步，不是花在多訂幾個變體。訂之前先排好 PLACER 和 Chai-1 的 GPU 時間，而且篩選把一個設計擋下來的時候要相信它。",
        en: "Put our effort into the design and filtering step, not into ordering more variants. Budget GPU time for PLACER and Chai-1 before we order, and trust the filter when it rejects a design." },
      src: "Kim et al. 2026, Nature" }
  ]
};
