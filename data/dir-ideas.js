// Direction 3 (proposal.html / the directions pages): the route for a student who starts from a problem
// they care about instead of from a technique. Read by the directions renderer.
//
// Edited by hand. PUBLIC, and the readers are minors: no student names, no contacts, no meeting links.
// EVERY factual claim on this page carries a source that was actually read, with author + year + journal
// and a working link. Every iGEM team, year, project and award named here was checked against
// https://competition.igem.org/results and against that team's own wiki. Nothing is from memory.
// If you add a claim, add its source in the same edit. If you cannot source it, delete it.
//
// Text is { zh: "…", en: "…" }, or one plain string when it reads the same in both languages.
// Written 2026-12-28.
const DIR_IDEAS = {
  id: "ideas",
  t: { zh: "問題與自己的想法", en: "Problems and your own ideas" },

  line: { zh: "從你在意的問題出發，把它一層一層削到一個做得出來的構築和一個量得到的數字。", en: "Start from a problem you care about, and cut it down layer by layer to one construct you can build and one number you can measure." },

  lede: { zh: "這一條不是前面兩個技術方向都不想選才來的備胎。iGEM 的題目本來就是從問題開始的：隊伍先決定要解決什麼，再去找能用的工具。你的題目可以用 de novo 蛋白設計，可以用光遺傳學，也可以兩個都不用。唯一的差別是，走技術方向的人技術已經定好了，走這一條的人要自己把問題削到可以做的大小——這一頁就是教你怎麼削。",
          en: "This is not the box you tick when neither technology appeals. iGEM topics start from problems in the first place: a team decides what it wants to solve, then goes looking for tools. Your topic may use de novo protein design, may use optogenetics, or may use neither. The only difference is that on the technology routes the technique is already settled, and on this one you have to cut the problem down to a size you can build. That cutting is what this page teaches." },

  deck: "https://docs.google.com/presentation/d/1_4PNjkX7huulu4UebdDYoN5T2rfIpO2GP3pJULJTPwE/edit",

  test: [
    {
      t: { zh: "你說得出「現在的做法是在哪一步失敗」嗎？", en: "Can you name the exact step where today's answer fails?" },
      d: { zh: "一個題目成立，是因為有一件事現在做不到，而不是因為那個領域很重要。把失敗的那一步寫成一句話，裡面要有一個動詞。", en: "A topic exists because one specific thing cannot be done today, not because the field matters. Write that failing step as one sentence with a verb in it." },
      bad: { zh: "「洗腎很辛苦，我想幫洗腎的人。」——這是一個願望，不是一個缺口。你沒有說出哪一件事做不到。", en: "\"Dialysis is hard, I want to help people on dialysis.\" That is a wish, not a gap. You have not said what cannot be done." },
      good: { zh: "「血液透析洗得掉尿素，卻洗不掉和白蛋白緊緊結合的 indoxyl sulfate 這類毒素。」（Ito & Yoshida 2014, Toxins）", en: "\"Haemodialysis clears urea, but it barely clears toxins such as indoxyl sulfate, which stay bound to albumin.\" (Ito & Yoshida 2014, Toxins)" }
    },
    {
      t: { zh: "有沒有一個「生物上的抓手」？", en: "Is there a biological handle?" },
      d: { zh: "一個分子、一個酵素、一個基因、一株細胞——某個可以用生物學動到的東西。沒有抓手的問題再重要，也不是合成生物學的題目。", en: "A molecule, an enzyme, a gene, a cell: something biology can actually grab. A problem with no handle is not a synthetic biology topic, however important it is." },
      bad: { zh: "「我想用合成生物學改善空氣污染。」——PM2.5 是燃燒產物，你要動的是什麼蛋白？", en: "\"I want to use synthetic biology to fix air pollution.\" Particulates come from combustion. Which protein were you going to change?" },
      good: { zh: "「indoxyl sulfate 完全來自腸道細菌的 tryptophanase，把那個酵素拿掉，老鼠血裡的毒素就會下降。」（Devlin et al. 2016, Cell Host & Microbe）", en: "\"Indoxyl sulfate comes entirely from gut bacterial tryptophanase; delete that gene and the toxin falls in mice.\" (Devlin et al. 2016, Cell Host & Microbe)" }
    },
    {
      t: { zh: "你要量什麼？用哪一台機器量？", en: "What will you measure, and on which machine?" },
      d: { zh: "說得出 y 軸和儀器，題目才是真的。說不出來，表示你還沒想到實驗，只想到故事。", en: "A topic becomes real when you can name the y-axis and the instrument. If you cannot, you have a story, not an experiment." },
      bad: { zh: "「我們會證明它有效。」——有效是用什麼單位量的？", en: "\"We will prove it works.\" In what units is \"works\" measured?" },
      good: { zh: "「用 A620 量藍色變多少，用 Kovac's 試劑量剩下的 indole 有多少，一天三個時間點，三重複。」", en: "\"Blue at A620, leftover indole with Kovac's reagent, three time points a day, three replicates.\"" }
    },
    {
      t: { zh: "八個月做得完嗎？第一個結果什麼時候出現？", en: "Does it fit in eight months, and when does the first result appear?" },
      d: { zh: "從一月到九月，中間有段考、有暑假、有等質體的兩個禮拜。把「第一個拿得出來的結果」排在三月底之前。", en: "January to September includes exams, the summer, and two weeks waiting on a plasmid. Put your first presentable result before the end of March." },
      bad: { zh: "「我們要做出可以上市的產品。」——八個月連臨床前都到不了。", en: "\"We will make a product people can buy.\" Eight months does not reach preclinical." },
      good: { zh: "「三月底前要看到質體轉進去、蛋白在膠上跑出一條帶。那本身就是一個結果。」", en: "\"By the end of March the plasmid is in and the protein shows up as a band on a gel. That is already a result.\"" }
    },
    {
      t: { zh: "關鍵實驗失敗了，還剩下什麼？", en: "If the key experiment fails, what is left?" },
      d: { zh: "好的題目在失敗的時候還留得下東西：一條特性曲線、一個別人可以用的 part、一份訪談。設計的時候就要把這一層放進去。", en: "A good topic leaves something behind when it fails: a characterisation curve, a part other people can use, an interview. Design that layer in from the start." },
      bad: { zh: "「不會失敗。」——那就是沒有備案。", en: "\"It will not fail.\" That means there is no backup plan." },
      good: { zh: "「就算吃 indole 的速度不夠快，我們還是量出了這個 part 在不同 pH 下的活性曲線，那是可以交出去的東西。」", en: "\"Even if it eats indole too slowly, we still have this part's activity curve across pH, and that is something we can hand over.\"" }
    },
    {
      t: { zh: "有沒有一個真的有這個問題的人可以去問？", en: "Is there a real person with this problem you could ask?" },
      d: { zh: "找得到人，Human Practice 就是真的；找不到人，HP 就會變成問卷和海報。而且他們的回答常常會改掉你的設計，那才是分數所在。", en: "If you can find them, Human Practices is real. If you cannot, it turns into a survey and a poster. And what they say often changes the design, which is where the marks are." },
      bad: { zh: "「我們會做一份線上問卷。」——問卷不會告訴你設計哪裡錯了。", en: "\"We will run an online survey.\" A survey will not tell you what is wrong with your design." },
      good: { zh: "「我想找一位腎臟科護理師，問他病人最受不了的是哪一件事。」", en: "\"I want to ask a renal nurse which part of this patients find hardest to live with.\"" }
    }
  ],

  how: {
    steps: [
      {
        t: { zh: "1 · 把你在意的事寫成一句話", en: "1 · Name the thing you care about" },
        d: { zh: "不用高級，不用正確，寫得出來就好：「我阿公在洗腎」「我看到新聞說養殖的魚有抗生素」。這一句是整個題目的來源，而且只有你寫得出來。", en: "It does not need to be sophisticated or even correct: \"my grandfather is on dialysis\", \"I read that farmed fish are full of antibiotics\". This line is where the topic comes from, and only you can write it." }
      },
      {
        t: { zh: "2 · 找出現在的做法是在哪一步失敗的", en: "2 · Find where today's answer fails" },
        d: { zh: "問題一定已經有人在處理了。去找「現在的做法是什麼、哪裡不夠」。這一步做完，一個議題才會變成一個專案。這也是整個流程裡最難、最值錢的一步。", en: "Someone is already working on your problem. Find out what they do and where it stops working. This is the step that turns a cause into a project, and it is the hardest and most valuable step here." }
      },
      {
        t: { zh: "3 · 找一個生物上的抓手", en: "3 · Find the biological handle" },
        d: { zh: "在那個缺口裡找一個分子、一個酵素、一個基因。抓手要具體到你可以在 UniProt 或 Registry 上查到它。抓手找不到，就換一個缺口。", en: "Inside that gap, find a molecule, an enzyme or a gene. The handle has to be concrete enough to look up on UniProt or in the Registry. No handle, pick a different gap." }
      },
      {
        t: { zh: "4 · 查有沒有人做過", en: "4 · Check who has already tried" },
        d: { zh: "iGEM 歷年成績、Registry、PubMed、專利，四個地方都查。查到的結果會決定你的題目往哪邊轉，而不是叫你放棄。下面〈查有沒有人做過〉那一節寫了每種結果代表什麼。", en: "Check four places: past iGEM results, the Registry, PubMed, and patents. What you find tells you which way to turn, not that you should give up. The section below says what each outcome means." }
      },
      {
        t: { zh: "5 · 先決定要量什麼，再決定用什麼生物", en: "5 · Choose the measurement before the organism" },
        d: { zh: "先寫下 y 軸：吸光度？螢光？菌落數？抑制圈直徑？然後確認學校（或借得到的實驗室）有那台機器。量不到的東西，不要放進題目。", en: "Write the y-axis first: absorbance, fluorescence, colony counts, zone diameter. Then check that the school, or a lab you can borrow from, has that machine. If you cannot measure it, keep it out of the topic." }
      },
      {
        t: { zh: "6 · 砍到一個構築、一個量測", en: "6 · Cut it to one construct and one measurement" },
        d: { zh: "把剩下的都刪掉。一個質體、一個圖表，就夠撐一份提案。其他的寫進 Roadmap 的「之後」，不要寫進今年。", en: "Delete the rest. One plasmid and one graph is enough to carry a proposal. Everything else goes into the \"later\" column of the roadmap, not into this year." }
      }
    ],
    fig: "assets/fig-ideas-how.svg",
    figAlt: { zh: "一個漏斗：六層愈來愈窄的方塊，從「把你在意的事寫成一句話」一路收到「砍到八個月做得完的大小」，最後落在一個紫色的方塊：一個構築、一個量測。", en: "A funnel: six bars, each narrower than the last, from naming the thing you care about down to what eight months allows, ending in one violet box reading one construct, one measurement." }
  },

  worked: [
    {
      t: { zh: "例一：「我阿公在洗腎。」", en: "Example 1: \"My grandfather is on dialysis.\"" },
      steps: [
        {
          t: { zh: "1 · 這件事在台灣有多大？", en: "1 · How big is this in Taiwan?" },
          d: { zh: "台灣的末期腎病發生率和盛行率都是世界第一。2010–2018 年開始洗腎的人，平均年齡是 47.7 歲；2018 年有 90.6% 的人一開始選血液透析。這一步還只是把問題放大，不是專案。", en: "Taiwan has the highest incidence and prevalence of end-stage kidney disease in the world. Between 2010 and 2018 the mean age at starting dialysis was 47.7, and in 2018, 90.6% started on haemodialysis. This step only sizes the problem; it is not yet a project." },
          cite: "Lai et al. 2022, J Formos Med Assoc 121:S5–S11",
          url: "https://doi.org/10.1016/j.jfma.2021.12.013"
        },
        {
          t: { zh: "2 · 洗腎到底哪裡不夠？", en: "2 · Where exactly does dialysis fall short?" },
          d: { zh: "這是把議題變成專案的那一刀。透析洗得掉尿素那種小分子水溶性溶質，但有一類「蛋白結合型尿毒素」——indoxyl sulfate、p-cresyl sulfate——會緊緊黏在白蛋白上，洗不太掉，而且和心血管疾病有關。缺口不是「腎臟壞掉」，是「這幾個分子洗不出來」。",
               en: "This is the cut that turns a cause into a project. Dialysis clears small water-soluble solutes such as urea, but a class of protein-bound uremic toxins, indoxyl sulfate and p-cresyl sulfate, stays stuck to albumin, is poorly removed, and is linked to cardiovascular disease. The gap is not \"kidneys fail\"; it is \"these particular molecules do not come out\"." },
          cite: "Ito & Yoshida 2014, Toxins 6:665–678",
          url: "https://doi.org/10.3390/toxins6020665"
        },
        {
          t: { zh: "3 · 那這些分子是從哪裡來的？", en: "3 · So where do those molecules come from?" },
          d: { zh: "抓手出現了。indoxyl sulfate 完全來自腸道菌：細菌的 tryptophanase 把色胺酸變成 indole，indole 被吸收後在肝臟變成 indoxyl sulfate。這篇把 Bacteroides 裡的 tryptophanase 基因刪掉，體外的 indole 就消失，無菌鼠血中的 indoxyl sulfate 也跟著降。抓手是 indole，不是腎臟。",
               en: "Here is the handle. Indoxyl sulfate comes entirely from gut bacteria: bacterial tryptophanase turns tryptophan into indole, which is absorbed and sulfated by the liver. Deleting that gene in Bacteroides eliminated indole production in vitro and lowered indoxyl sulfate in gnotobiotic mice. The handle is indole, not the kidney." },
          cite: "Devlin et al. 2016, Cell Host & Microbe 20:709–715",
          url: "https://doi.org/10.1016/j.chom.2016.10.021"
        },
        {
          t: { zh: "4 · 有人試過了嗎？結果呢？", en: "4 · Has anyone tried, and what happened?" },
          d: { zh: "有。AST-120 是一種口服活性碳，吸附腸道裡的毒素前驅物，日本和台灣都在用。EPPIC-1 和 EPPIC-2 兩個隨機雙盲試驗收了 2035 人，結果是沒有效（風險比 1.03 和 0.91）。這一條不是叫你放棄，是告訴你兩件事：這個方向有人認真做過；而且「把 indole 降下來」會不會讓病人變好，到今天還沒被證明。這句話之後要原封不動寫進 R13。",
               en: "Yes. AST-120 is an oral carbon adsorbent that soaks up toxin precursors in the gut, used in Japan and Taiwan. The EPPIC-1 and EPPIC-2 randomised double-blind trials enrolled 2,035 patients and showed no benefit (hazard ratios 1.03 and 0.91). This does not kill the idea. It tells you two things: serious people have been down this road, and whether lowering indole helps patients is still unproven. That sentence goes into R13 word for word." },
          cite: "Schulman et al. 2015, J Am Soc Nephrol 26:1732–1746",
          url: "https://doi.org/10.1681/ASN.2014010042"
        },
        {
          t: { zh: "5 · 高中生能量什麼？", en: "5 · What could a high-school team measure?" },
          d: { zh: "indole 有一個很老、很便宜的出路：把它氧化成 indigo，藍色的靛藍。1983 年 Science 那篇就是在大腸桿菌裡做出來的。Registry 裡甚至已經有現成的 part：BBa_K1131000，Methylophaga aminisulfidivorans 的 flavin-containing monooxygenase，1377 bp，Berkeley 2013 放進去的，2025 年還有隊伍補了特性資料。所以 y 軸有了：A620 量藍色變多少，Kovac's 試劑量剩下的 indole。",
               en: "Indole has an old and cheap exit: oxidise it to indigo, which is blue. A 1983 Science paper did exactly that in E. coli. The Registry even holds a ready-made part, BBa_K1131000, the flavin-containing monooxygenase from Methylophaga aminisulfidivorans, 1,377 bp, deposited by Berkeley in 2013 and still being characterised by a team in 2025. So the y-axis exists: blue at A620 for what is made, Kovac's reagent for the indole left behind." },
          cite: "Ensley et al. 1983, Science 222:167–169 · Registry part BBa_K1131000",
          url: "https://registry.igem.org/parts/bba-k1131000"
        },
        {
          t: { zh: "6 · 砍到一個構築、一個量測", en: "6 · Cut to one construct and one measurement" },
          d: { zh: "不做老鼠，不做益生菌，不做臨床。只做一件事：一株帶著 FMO 的 E. coli K-12，餵它 indole，或是和一株會做 indole 的菌共培養，量它每小時每單位菌量吃掉多少 indole。一個質體，一張曲線。", en: "No mice, no probiotic, no clinic. One thing only: an E. coli K-12 carrying FMO, fed indole or co-cultured with an indole-producing strain, measuring how much indole it removes per hour per unit of cell density. One plasmid, one curve." },
          cite: "本隊自訂的收斂結果 · the narrowing, not a citation",
          url: "https://registry.igem.org/parts/bba-k1131000"
        }
      ],
      end: { zh: "做一株會把 indole 變成靛藍的大腸桿菌，量它在不同 pH 和不同起始 indole 濃度下的清除速率——藍色用 A620，剩下的 indole 用 Kovac's 試劑。", en: "Build an E. coli that turns indole into indigo, and measure its indole clearance rate across pH and starting concentration: blue by A620, leftover indole by Kovac's reagent." },
      why: { zh: "酵素是單一基因，Registry 裡已經有人放好了；indole 是便宜的試劑；讀數是肉眼看得到的藍色，再用分光光度計補上數字。三月可以看到第一管變藍，剩下五個月都在把曲線做準、做乾淨。而且就算清除速率難看，一條沒有人做過的特性曲線本身就是可以交的成果（R08）。誠實的部分要講清楚：這是模式系統，不是療法，而且 EPPIC 已經告訴我們，把毒素降下來不一定能讓病人變好。",
             en: "The enzyme is a single gene and somebody has already put it in the Registry. Indole is a cheap reagent. The readout is a blue you can see, with a spectrophotometer to put numbers on it. The first tube turns blue in March, and the remaining five months go into making the curve accurate and clean. Even if the clearance rate is unimpressive, a characterisation curve nobody has run is itself a deliverable (R08). Say the honest part out loud: this is a model system, not a therapy, and EPPIC already showed that lowering the toxin may not make patients better." }
    },
    {
      t: { zh: "例二：「新聞說養殖的魚裡有抗生素，我覺得很可怕。」", en: "Example 2: \"The news said farmed fish are full of antibiotics, and it scared me.\"" },
      steps: [
        {
          t: { zh: "1 · 抗藥性到底有多嚴重？", en: "1 · How bad is resistance, really?" },
          d: { zh: "2019 年，全球有 127 萬人的死亡直接歸因於細菌抗藥性，495 萬人的死亡與之有關。這個數字很震撼，但它還是一個議題——沒有人能做一個「解決抗藥性」的專案。", en: "In 2019, 1.27 million deaths were directly attributable to bacterial antimicrobial resistance and 4.95 million deaths were associated with it. The number is shocking, and it is still a cause. Nobody can run a project called \"solve resistance\"." },
          cite: "Antimicrobial Resistance Collaborators 2022, The Lancet 399:629–655",
          url: "https://doi.org/10.1016/S0140-6736(21)02724-0"
        },
        {
          t: { zh: "2 · 抗生素是在哪裡被大量用掉的？現在的做法缺什麼？", en: "2 · Where do the antibiotics go, and what is missing today?" },
          d: { zh: "水產養殖 2017 年用掉約 10,259 噸抗生素，推估 2030 年會增加 33% 到 13,600 噸，其中亞太地區佔 93.8%。以每公斤生物量計算，水產養殖的使用強度是所有來源裡最高的（164.8 mg/kg）。而這篇論文自己的結論是：監測能力嚴重不足，需要大幅擴充。缺口不是「有人用抗生素」，是「沒有人在池邊量得到」。",
               en: "Aquaculture consumed an estimated 10,259 tonnes of antimicrobials in 2017, projected to rise 33% to 13,600 tonnes by 2030, with the Asia-Pacific region accounting for 93.8%. Per kilogram of biomass its use intensity is the highest of any source, 164.8 mg/kg. The paper's own conclusion is that surveillance capacity needs a substantial scale-up. The gap is not that antibiotics are used; it is that nobody can measure them pond-side." },
          cite: "Schar et al. 2020, Scientific Reports 10:21878",
          url: "https://doi.org/10.1038/s41598-020-78849-3"
        },
        {
          t: { zh: "3 · 生物上的抓手在哪？", en: "3 · Where is the biological handle?" },
          d: { zh: "細菌本來就有一個偵測四環黴素的開關。1998 年有人把 Tn10 的四環黴素調控元件接上發光酶，做出一株遇到四環黴素就發光的大腸桿菌：20 ng 的四環黴素可以讓亮度提高約 100 倍，90 分鐘就有結果。2000 年又證明這種感測菌冷凍乾燥後照樣能用，而且可以直接檢驗加了四環黴素的豬血清。技術三十年前就有了。",
               en: "Bacteria already carry a tetracycline switch. In 1998 the tetracycline-responsive elements of Tn10 were wired to a luciferase operon to make an E. coli that glows in the presence of tetracyclines: 20 ng of tetracycline gave roughly 100-fold induction, with an answer in 90 minutes. In 2000 the same sensor cells were shown to survive freeze-drying and to screen tetracycline-spiked pork serum directly. The technology is nearly thirty years old." },
          cite: "Korpela et al. 1998, Analytical Chemistry 70:4457–4462 · Kurittu et al. 2000, Luminescence 15:291–297",
          url: "https://doi.org/10.1021/ac980740e"
        },
        {
          t: { zh: "4 · iGEM 有人做過了嗎？", en: "4 · Have iGEM teams already done it?" },
          d: { zh: "打開 Registry 查 BBa_R0040，就是那個被 TetR 抑制的 pTet 啟動子，1,863 個 part 用過它，而且 2025 年有一支高中隊伍（HongKong-JSS）在那一頁上補了一則「Tetracycline Biosensor」的應用紀錄。一頁就告訴你：這個線路已經被做到爛了。所以「做一個四環黴素感測器」不能當成題目。要找的是他們沒做的那一格。",
               en: "Open BBa_R0040 in the Registry, the TetR-repressible pTet promoter: 1,863 parts use it, and in 2025 a high-school team, HongKong-JSS, added a \"Tetracycline Biosensor\" application note to that very page. One page tells you the circuit is thoroughly done. So \"build a tetracycline sensor\" cannot be the topic. What you want is the box they left empty." },
          cite: "Registry part BBa_R0040（promoter 來源：Lutz & Bujard 1997, Nucleic Acids Res 25:1203–1210）",
          url: "https://registry.igem.org/parts/bba-r0040"
        },
        {
          t: { zh: "5 · 他們沒做的那一格是什麼？", en: "5 · Which box did they leave empty?" },
          d: { zh: "回去看 1998 年那篇。作者自己寫了：培養液的 pH 和鎂離子濃度會改變感測靈敏度，因為鎂和四環黴素螯合之後過不了細胞膜。而魚塭的水，硬度和 pH 本來就差很多。所有做過這個感測器的隊伍，都是在培養液或緩衝液裡測的。同一株菌放進不同的水裡會給出不同的數字——而那張修正曲線沒有人畫。",
               en: "Go back to the 1998 paper. The authors say it themselves: assay pH and magnesium concentration change the sensitivity, because the magnesium–tetracycline chelate cannot cross the membrane. Pond water varies enormously in hardness and pH. Every team that built this sensor measured it in broth or buffer. The same strain in different water gives different numbers, and nobody has drawn that correction curve." },
          cite: "Korpela et al. 1998, Analytical Chemistry 70:4457–4462",
          url: "https://doi.org/10.1021/ac980740e"
        },
        {
          t: { zh: "6 · 砍到一個構築、一個量測", en: "6 · Cut to one construct and one measurement" },
          d: { zh: "不養魚，不下塭，不做執法工具。只做一件事：一個質體，TetR 加 pTet 驅動 GFP，放在實驗室的 E. coli K-12，然後在系統性改變的鎂離子濃度和 pH 下，各做一條四環黴素的劑量–反應曲線（GFP 除以 OD600）。", en: "No fish, no ponds, no enforcement tool. One thing only: a single plasmid, TetR plus pTet driving GFP, in lab E. coli K-12, and a tetracycline dose–response curve (GFP over OD600) at each of a systematic set of magnesium concentrations and pH values." },
          cite: "本隊自訂的收斂結果 · the narrowing, not a citation",
          url: "https://registry.igem.org/parts/bba-r0040"
        }
      ],
      end: { zh: "做一株遇到四環黴素會發綠光的大腸桿菌，然後量出它的靈敏度怎麼隨水的鎂離子濃度和 pH 改變，交出一張任何人都能拿去校正自己讀數的對照表。", en: "Build an E. coli that glows green in tetracycline, measure how its sensitivity shifts with magnesium and pH, and hand over a correction table anyone can use on their own readings." },
      why: { zh: "零件全部是 Registry 裡最常見的東西，四環黴素是實驗室本來就有的試劑，讀數只需要一台酵素標定儀——或一顆藍光 LED、一片濾片和手機。三月可以看到第一盤發綠，四月就有第一條曲線，之後的時間全部拿去增加條件數和重複數。這種「把別人的 part 在沒人測過的條件下測準」的題目，正是 Best Measurement 在找的東西（R09）。要誠實的地方：這不會解決抗藥性，它只讓別人的量測變得可信。",
             en: "Every piece is among the most common things in the Registry, tetracycline is a reagent the lab already has, and the readout needs only a plate reader, or a blue LED, a filter and a phone. The first plate glows in March, the first curve exists in April, and the rest of the time goes into more conditions and more replicates. Taking somebody else's part and characterising it properly in a condition nobody has tested is exactly what Best Measurement is looking for (R09). The honest part: this does not solve resistance, it only makes other people's measurements trustworthy." }
    }
  ],

  done: [
    {
      t: { zh: "iGEM 歷年成績與隊伍 wiki", en: "Past iGEM results and team wikis" },
      url: "https://competition.igem.org/results",
      d: { zh: "先選一個和你的問題最接近的 village（Infectious Diseases、Agriculture、Climate Crisis、Oncology、Conservation、Therapeutics、Foundational Advance…），再把那一年高中組的 Top 10 和特別獎名單打開，一個一個點進隊伍 wiki 的 Description 頁。看三年就夠了。",
           en: "Pick the village closest to your problem (Infectious Diseases, Agriculture, Climate Crisis, Oncology, Conservation, Therapeutics, Foundational Advance), open that year's High School Top 10 and special-prize lists, and click through to each team's wiki Description page. Three years is enough." },
      read: { zh: "找到一模一樣的隊伍 → 換題目，或去讀他們的 Results 頁，找他們自己承認沒做到的那一段。找到相近但不同生物、不同情境的 → 這通常是好題目。什麼都沒找到 → 很可能是你的關鍵字太窄，換幾個詞再查一次。",
              en: "Found an identical project: change topic, or read their Results page for the part they admit they never got working. Found something close but in a different organism or setting: that is often a good project. Found nothing at all: your keywords are probably too narrow, try again with different words." }
    },
    {
      t: { zh: "iGEM Registry（零件庫）", en: "The iGEM Registry" },
      url: "https://registry.igem.org",
      d: { zh: "查你的抓手：那個酵素、那個啟動子有沒有人放進去過。零件頁上會寫它被幾個 part 用過、哪幾隊做過特性分析、安全審查過了沒有。這是判斷「這個想法有多熱門」最快的一頁。", en: "Look up your handle: has that enzyme or promoter been deposited? The part page tells you how many parts use it, which teams characterised it, and whether it has cleared biosafety screening. It is the fastest page there is for judging how crowded an idea already is." },
      read: { zh: "被幾千個 part 用過 → 這個線路本身不能當新穎性，你的新穎性要放在別的地方。有人放了但沒人好好量過 → 這是最好的縫隙之一。完全沒有 → 你可能要自己合成基因，先去問要花多少錢、多久。",
              en: "Used by thousands of parts: the circuit itself cannot be your novelty, so put the novelty elsewhere. Deposited but never properly characterised: one of the best gaps there is. Not there at all: you will be synthesising the gene yourself, so go and ask what that costs and how long it takes." }
    },
    {
      t: { zh: "PubMed", en: "PubMed" },
      url: "https://pubmed.ncbi.nlm.nih.gov/",
      d: { zh: "用「問題 + 抓手」當關鍵字，不要用整句話。例如 indoxyl sulfate tryptophanase、aquaculture antimicrobial use。先讀 Review 把地圖畫出來，再去找原始論文。摘要的最後一句通常就是整篇的結論。",
           en: "Search with \"problem plus handle\", not a whole sentence: indoxyl sulfate tryptophanase, aquaculture antimicrobial use. Read a review first to get the map, then go to the primary papers. The last sentence of an abstract is usually the whole conclusion." },
      read: { zh: "找到一篇做過一樣的事 → 讀它的 Limitations 和 Future work，你的題目常常就寫在那裡。只找到「有人提議過但沒做」 → 這通常是最好的題目。一篇都找不到 → 先懷疑自己的關鍵字，再懷疑這件事有沒有人想做。",
              en: "Found a paper that did your thing: read its limitations and future work, where your topic is often already written down. Found only a proposal nobody built: usually the best kind of topic. Found nothing at all: suspect your keywords first, and the idea's worth second." }
    },
    {
      t: { zh: "Google Scholar", en: "Google Scholar" },
      url: "https://scholar.google.com/",
      d: { zh: "找到關鍵的那一篇之後，按「被引用次數」往後追，看這七八年裡誰接著做、做到哪裡。這是看出一個領域現在停在哪裡最快的方法。", en: "Once you have the key paper, follow its \"cited by\" list forward to see who continued the work and how far they got. It is the fastest way to see where a field is currently stuck." },
      read: { zh: "被引用很多但都只是引用、沒有人真的做下去 → 很可能有做不下去的原因，去找出來。引用一路往上而且愈來愈應用 → 這個方向是活的，但你要找更小的縫。", en: "Heavily cited but nobody actually continued the work: there is probably a reason, go and find it. Citations rising and getting more applied: the field is alive, but your gap has to be smaller." }
    },
    {
      t: { zh: "Google Patents", en: "Google Patents" },
      url: "https://patents.google.com/",
      d: { zh: "論文沒寫的東西，專利常常有。查你的酵素名稱加上應用，看有沒有公司已經圈起來了。專利寫得很難讀，只看第一頁的摘要和申請人就好。", en: "Patents often hold what papers do not. Search your enzyme plus the application and see whether a company has already fenced it off. Patents are hard to read; the first-page abstract and the applicant are enough." },
      read: { zh: "有專利 → 不影響你做競賽專案，但 R13（落地可能性）要誠實寫出來。完全沒有專利，可是看起來超賺 → 這是一個警訊，去找為什麼沒人申請。", en: "A patent exists: it does not stop you competing, but R13 has to say so honestly. No patent at all on something that looks lucrative: that is a warning sign, go and find out why." }
    },
    {
      t: { zh: "ClinicalTrials.gov（只有醫療題目要查）", en: "ClinicalTrials.gov (medical topics only)" },
      url: "https://clinicaltrials.gov/",
      d: { zh: "如果你的題目和疾病有關，一定要查這裡。有沒有人做過人體試驗，結果是什麼。失敗的試驗比成功的試驗更有用——它會告訴你整個假設哪裡不成立。", en: "If your topic touches a disease, search here. Has anyone run a human trial, and what happened? A failed trial is more useful than a successful one: it tells you where the whole hypothesis breaks." },
      read: { zh: "試驗失敗了 → 不代表你不能做，但 R13 要寫清楚「連這個假設本身都還沒被證明」，像前面 AST-120 的例子。正在進行中 → 你的題目要說明你和他們差在哪。", en: "A trial failed: you can still work on it, but R13 must say that even the hypothesis is unproven, as with AST-120 above. A trial is running: your topic has to say how yours differs." }
    }
  ],

  fits: {
    can: [
      { zh: "把一個基因合成出來、接進質體、轉進 E. coli 或 B. subtilis，然後證明蛋白真的做出來了（膠上一條帶）。這是八個月裡最穩的一段。", en: "Synthesise a gene, clone it into a plasmid, transform E. coli or B. subtilis, and show the protein is really there as a band on a gel. This is the most reliable stretch of the eight months." },
      { zh: "做一條劑量–反應曲線：三個生物重複、五到七個濃度、誤差棒。評審看重這個，遠勝過一張漂亮但只做一次的照片。", en: "Produce a dose–response curve: three biological replicates, five to seven concentrations, error bars. Judges value this far above one dramatic photograph taken once." },
      { zh: "把別人放進 Registry、但沒有人好好量過的 part，在一個新的條件下量準（不同 pH、不同溫度、不同基質）。這是高中隊伍最容易做出真貢獻的一條路。", en: "Take a part somebody deposited in the Registry but never properly characterised, and measure it well under a new condition: different pH, temperature, substrate. It is the easiest route to a real contribution for a high-school team." },
      { zh: "寫一個模型或一個小軟體，然後用你自己的實驗數據去對它。模型不一定要複雜，但一定要和你的數據對過。", en: "Write a model or a small piece of software and check it against your own experimental data. The model need not be complicated, but it must be checked against your numbers." },
      { zh: "去找一個真的有這個問題的人談，然後把他說的話改進設計裡。Integrated Human Practices 不需要錢，只需要你敢開口。", en: "Go and talk to somebody who actually has this problem, then change the design because of what they said. Integrated Human Practices costs nothing but the nerve to ask." },
      { zh: "做便宜的硬體：3D 列印的樣品架、LED 加濾片的讀取器、用手機當偵測器。高中組的 Best Hardware 常常是這種東西。", en: "Build cheap hardware: a 3D-printed holder, an LED-and-filter reader, a phone as the detector. High-school Best Hardware often looks exactly like this." }
    ],
    cant: [
      { zh: "BSL-2 以上的病原（登革病毒、結核菌、沙門氏菌等）。學校實驗室沒有那個等級的防護，而且 iGEM 對可以使用的生物有白名單，先查過再愛上你的點子。", en: "BSL-2 pathogens and above: dengue virus, tuberculosis, Salmonella. A school lab has no containment for them, and iGEM runs a White List of organisms teams may use. Check it before you fall in love with the idea." },
      { zh: "動物實驗和人體受試者。Devlin 那篇是在無菌鼠身上做的——那一段我們做不了，所以我們的題目必須在那之前就能交代清楚。", en: "Animal experiments and human subjects. The Devlin work was done in gnotobiotic mice; that part is out of reach, so our topic has to stand on its own before that step." },
      { zh: "任何必須拿劇毒或致癌物本人來做的題目（黃麴毒素、有機磷農藥）。就算科學上成立，未成年人不該碰。要做這類題目，就得找一個安全的替代受質，而那本身是個難題。", en: "Anything that requires handling the acutely toxic or carcinogenic substance itself, such as aflatoxins or organophosphate pesticides. Even where the science works, minors should not be handling them. Doing it anyway means finding a safe surrogate substrate, which is its own hard problem." },
      { zh: "野外釋放、田間試驗、把工程菌放進任何開放環境。這會直接卡在安全審查，而且八個月也不夠。", en: "Environmental release, field trials, or putting an engineered organism anywhere open. It will stop at safety review, and eight months is not enough anyway." },
      { zh: "唯一讀數是 LC-MS/MS、次世代定序或冷凍電鏡的題目——除非你已經確定哪一間實驗室會借你、借幾次、什麼時候。沒有確定之前，當作做不到。", en: "Topics whose only readout is LC-MS/MS, next-generation sequencing or cryo-EM, unless you already know which lab will lend it, how many times, and when. Until that is settled, treat it as impossible." }
    ],
    cheap: [
      { zh: "吸光度：OD600 看長菌，A620 看靛藍，A405 看黃色的 p-nitrophenol，A293 看尿酸消失。一台分光光度計可以撐起一整個專案。", en: "Absorbance: OD600 for growth, A620 for indigo, A405 for yellow p-nitrophenol, A293 for urate disappearing. One spectrophotometer can carry an entire project." },
      { zh: "螢光：GFP 或 mCherry 配酵素標定儀；沒有標定儀的話，藍光 LED 加一片橘色濾片加手機，再用 ImageJ 量亮度。要附標準曲線。", en: "Fluorescence: GFP or mCherry on a plate reader, or a blue LED, an orange filter, a phone and ImageJ. Include a standard curve either way." },
      { zh: "顏色反應：Kovac's 試劑驗 indole、DNS 法驗還原糖、Bradford 驗蛋白濃度。拍照存證，便宜又直觀，報告裡很好看。", en: "Colour reactions: Kovac's reagent for indole, DNS for reducing sugars, Bradford for protein. Photograph them. Cheap, immediate, and they read well in a report." },
      { zh: "生長曲線和抑制圈。一個搖床、一堆培養皿、一把尺，就能回答很多「有沒有效」的問題。", en: "Growth curves and zones of inhibition. A shaker, a stack of plates and a ruler answer a surprising number of \"does it work\" questions." },
      { zh: "SDS-PAGE。證明「蛋白真的被做出來了」是整個專案的地基，而跑一片膠大概就是一個下午。", en: "SDS-PAGE. Showing the protein really got made is the foundation of the whole project, and a gel is about one afternoon." }
    ]
  },

  traps: [
    {
      t: { zh: "交了一個議題，不是一個專案", en: "Handing in a cause, not a project" },
      d: { zh: "最常見的失敗。整份提案都在說這個問題多嚴重、多少人受影響，卻沒有一句話說「現在的做法在哪一步失敗」。這種提案 R01 和 R12 看起來很滿，R04 和 R06 卻是空的。", en: "The most common failure. The whole proposal explains how serious the problem is and how many people it affects, and never says where today's answer fails. R01 and R12 look full; R04 and R06 are empty." },
      fix: { zh: "把缺口寫成一句有動詞的話，而且要有出處。寫不出來，就是還沒讀夠，回去讀那篇 review。", en: "Write the gap as one sentence with a verb and a source attached. If you cannot, you have not read enough yet; go back to the review." }
    },
    {
      t: { zh: "什麼都想做", en: "Wanting to do everything" },
      d: { zh: "偵測、降解、遞送、硬體、App，全都寫進去。結果是九月的時候每一項都做到一半，沒有一項做得完。", en: "Detection, degradation, delivery, hardware and an app, all in the proposal. The result in September is five things half-done and nothing finished." },
      fix: { zh: "只留一個構築、一個量測。其他的寫進 Roadmap 的「之後」，不要寫進今年。真的想做的話，先把第一個做完。", en: "Keep one construct and one measurement. Everything else goes in the \"later\" column of the roadmap, not this year. If you really want it, finish the first thing first." }
    },
    {
      t: { zh: "先選生物，才想到要量什麼", en: "Choosing the organism before the measurement" },
      d: { zh: "「我們要用藍綠菌」——然後發現學校沒有可以量它的東西，或是培養一輪要三個禮拜。順序反了。", en: "\"We will use cyanobacteria.\" Then you find the school cannot measure them, or that one round takes three weeks. The order is backwards." },
      fix: { zh: "先寫下 y 軸和機器名稱，再回頭挑生物。挑的時候順便確認它在 iGEM 白名單上。", en: "Write the y-axis and the name of the machine first, then pick the organism, and check it against the iGEM White List while you are at it." }
    },
    {
      t: { zh: "沒查就說「沒有人做過」", en: "Claiming novelty without looking" },
      d: { zh: "R06 和 R07 寫「目前尚無相關研究」，然後評審三十秒內就找到三隊做過。這會讓整份提案的可信度一起掉下去。", en: "R06 and R07 say \"no prior work exists\", and a judge finds three teams in thirty seconds. The credibility of the whole proposal goes down with it." },
      fix: { zh: "把你查過的地方和找到的東西直接寫進 R06、R07：「iGEM 查過 2023–2026，最接近的是某某隊，他們做了 A，我們做的是 B。」找到別人做過，不扣分；沒查，才扣分。", en: "Write what you searched and what you found straight into R06 and R07: \"searched iGEM 2023–2026, the closest is this team, they did A, we are doing B.\" Finding prior work costs you nothing. Not looking does." }
    },
    {
      t: { zh: "沒有保底成果", en: "No partial success" },
      d: { zh: "整個專案押在一個關鍵實驗上。那個實驗七月失敗，九月就什麼都沒有。高中隊伍有一半的風險都在這裡。", en: "The whole project rides on one key experiment. It fails in July and there is nothing in September. Half of a high-school team's risk sits here." },
      fix: { zh: "設計的時候就讓第二步本身是個結果——一條特性曲線、一個改良過的 part、一份訪談。R08 不是在問你怕不怕失敗，是在問你有沒有先想過。", en: "Design it so that step two is already a result: a characterisation curve, an improved part, an interview. R08 is not asking whether you fear failure; it asks whether you planned for it." }
    },
    {
      t: { zh: "借不到的設備，到四月才發現借不到", en: "Discovering in April that the equipment is not lendable" },
      d: { zh: "提案寫「我們會用 HPLC」，但沒有寫是哪一間實驗室、聯絡過沒有、一次能借多久。那條線到了四月就斷了。", en: "The proposal says \"we will use HPLC\" without naming the lab, whether anyone has asked, or how long it can be borrowed for. That line snaps in April." },
      fix: { zh: "R05 要分成三欄：要買的、要自己做的、要借的。要借的那一欄，每一項後面寫上「已聯絡 / 尚未聯絡」。一月就寫，不要等。", en: "Split R05 into three columns: buy, build, borrow. In the borrow column, mark each item \"asked\" or \"not asked yet\". Write it in January, not later." }
    }
  ],

  igem: [
    {
      team: "GEMS-Taiwan",
      year: 2024,
      t: { zh: "登革熱：從蚊子開始，不是從技術開始", en: "Dengue: starting from the mosquito, not the technique" },
      d: { zh: "我們自己的隊伍。他們先挑了登革熱，再去找工具：做出 12 個重組殺幼蟲蛋白，證明其中三個真的有毒殺力，再配上自己 3D 列印的黏性誘卵器和一套數蚊卵的 OpenCV 軟體。2024 年高中組總冠軍（Infectious Diseases village）。",
           en: "Our own team. They picked dengue first and went looking for tools after: twelve recombinant biolarvicidal proteins, three of them shown to be potent, plus a 3D-printed sticky ovitrap and an OpenCV tool for counting mosquito eggs. High School Grand Prize 2024, in the Infectious Diseases village." },
      url: "https://2024.igem.wiki/gems-taiwan/"
    },
    {
      team: "GEMS-Taiwan",
      year: 2025,
      t: { zh: "混紡衣物裡的 PET", en: "PET inside blended clothing" },
      d: { zh: "一樣是我們。問題是棉和 PET 混紡的衣服幾乎無法回收。他們做了 TfCut2 野生型和六個變體，證明其中三個在 48 小時的 PET 膜降解表現超過野生型，並用前處理降低 PET 結晶度。高中組 Top 10，入圍 Best Measurement、Best Model、Best Education、Best Wiki。這兩題已經是我們做過的，2027 不要重做。",
           en: "Also us. The problem was that cotton–PET blends are close to unrecyclable. They built TfCut2 and six variants, showed three of them beat the wild type in 48-hour PET film degradation, and lowered PET crystallinity with a pretreatment. High School Top 10, nominated for Best Measurement, Best Model, Best Education and Best Wiki. Both of these are taken; do not redo them in 2027." },
      url: "https://2025.igem.wiki/gems-taiwan/"
    },
    {
      team: "GreatBay-SCIE",
      year: 2025,
      t: { zh: "家裡牆上的霉", en: "The mould on the wall at home" },
      d: { zh: "起點是潮濕房子裡的霉，以及現有除霉劑不是傷牆面就是沒效。他們把 chitinase、glucanase、lysozyme 和 geraniol 組成一支酵素型除霉劑，去打真菌細胞壁。2025 年高中組總冠軍，同時拿下高中組的 Best Model、Best Education、Best Integrated Human Practices 和 Best Wiki。",
           en: "It starts with mould in damp housing, and with existing removers either bleaching the wall or not working. They combined chitinase, glucanase, lysozyme and geraniol into an enzyme-based fungicide aimed at the fungal cell wall. High School Grand Prize 2025, plus High School Best Model, Best Education, Best Integrated Human Practices and Best Wiki." },
      url: "https://2025.igem.wiki/greatbay-scie/"
    },
    {
      team: "AIS-China",
      year: 2025,
      t: { zh: "船底長滿的東西", en: "The stuff growing on a ship's hull" },
      d: { zh: "海洋生物附著讓航運多燒油、多花維修費，而現有的銅系防污塗料有毒、被法規限制。他們不是去發明新塗料，而是改做生產：用代謝工程讓大腸桿菌便宜地做出海草代謝物 zosteric acid。高中組 Best Sustainable Development Impact，高中組 Top 10。",
           en: "Biofouling costs shipping fuel and maintenance, and existing copper-based coatings are toxic and increasingly restricted. Rather than inventing a new coating they changed how one is made: metabolic engineering in E. coli to produce zosteric acid, a seagrass metabolite, cheaply. High School Best Sustainable Development Impact, and High School Top 10." },
      url: "https://2025.igem.wiki/ais-china/"
    },
    {
      team: "Lambert-GA",
      year: 2026,
      t: { zh: "蜜蜂為什麼一直死", en: "Why the honeybees keep dying" },
      d: { zh: "2026 年最新的高中組總冠軍（Conservation village）。起點是蜂農：他們的 wiki 引用的美國調查說，2024 年 4 月到 2025 年 4 月蜂農損失了 55.6% 的蜂群。他們往下追到主因——瓦蟎和它傳播的畸翅病毒——然後才挑工具：設計 minibinder 去綁病毒，加上 RNAi 去關掉瓦蟎的必需基因，再寫一個叫 PRINCE 的軟體幫自己挑結合位置。注意這一點：他們是帶著問題來的，工具（設計蛋白）是後來才選的。",
           en: "The most recent High School Grand Prize, 2026, in the Conservation village. It starts with beekeepers: the survey their wiki cites reports 55.6% of managed US colonies lost between April 2024 and April 2025. They traced that down to the main cause, Varroa mites and the Deformed Wing Virus they carry, and only then chose tools: designed minibinders against the virus, RNAi against genes the mite needs, and their own software, PRINCE, to pick binding sites. Note the order: they arrived with a problem, and the technique, designed proteins, came afterwards." },
      url: "https://2026.igem.wiki/lambert-ga/"
    }
  ],

  week: [
    { zh: "把你在意的事寫成一句話，貼到 Discord。不用是題目，不用成熟，就一句話。願意寫出來的人，之後拿到的幫助最多。", en: "Write the thing you care about as one sentence and post it on Discord. It does not have to be a topic or be ready. The people who post early get the most help." },
    { zh: "再寫第二句：現在的做法是在哪一步失敗的。寫不出來很正常——那就是你這禮拜要查的東西。", en: "Write a second sentence: where today's answer fails. Not being able to is normal; that is this week's research question." },
    { zh: "找一篇講那個失敗的論文。先在 PubMed 用「問題 + 抓手」兩個關鍵字查，找一篇 review 讀摘要和第一張圖就好。一篇就夠開始。", en: "Find one paper about that failure. Search PubMed with two keywords, problem plus handle, find a review, and read the abstract and figure 1. One paper is enough to start." },
    { zh: "打開 iGEM 歷年成績，選一個和你的問題最接近的 village，把 2025 和 2026 高中組的 Top 10 點過一遍，記下三隊最接近的。", en: "Open the past iGEM results, pick the village closest to your problem, click through the 2025 and 2026 High School Top 10, and note the three closest teams." },
    { zh: "寫下你要量什麼、用哪一台機器。說不出機器的名字，就去問，不要自己卡著。", en: "Write down what you will measure and on which machine. If you cannot name the machine, ask rather than sit stuck on it." },
    { zh: "先填 R01、R11、R12 這三格——不需要任何人幫忙也填得出來。剩下的留白，週六帶來問。第一天本來就不需要全部答得出來。", en: "Fill in R01, R11 and R12, the three rows you can do with nobody's help. Leave the rest blank and bring them on Saturday. You were never meant to have every answer on day one." }
  ],

  rubric: [
    {
      row: "R01",
      d: { zh: "收斂的最後一句就是 R01：做什麼、用什麼方法、給誰用。前面兩個例子的 end 那一行，就是這一格該長的樣子。", en: "The last line of the narrowing is R01: what you make, how, and who it is for. The \"end\" line of each worked example above is the shape this row should take." }
    },
    {
      row: "R02",
      d: { zh: "第 5 步選生物的時候順手查白名單，寫下菌株名稱（例如 E. coli K-12 衍生株）、只在實驗室培養、不野放。查過白名單這件事本身就要寫進去。", en: "Check the White List while you choose the organism in step 5, then write the strain (for example an E. coli K-12 derivative), that it is cultured only in the lab, and that nothing is released. Say that you checked." }
    },
    {
      row: "R03",
      d: { zh: "把 how 的六個步驟翻譯成時間：基因到手 → 選殖 → 表現確認 → 第一條曲線 → 加條件 → 收尾。每個階段寫一行，加上月份。", en: "Turn the six steps into time: gene in hand, cloning, expression confirmed, first curve, more conditions, write-up. One line and a month each." }
    },
    {
      row: "R04",
      d: { zh: "第 6 步砍剩下的那一個構築和那一個量測，就是 R04。方法要寫具體名稱（Gibson、SDS-PAGE、A620、Kovac's），不要寫「分子生物學技術」。", en: "The one construct and one measurement left after step 6 is R04. Name the actual methods (Gibson, SDS-PAGE, A620, Kovac's), not \"molecular biology techniques\"." }
    },
    {
      row: "R05",
      d: { zh: "分成買、自己做、借三欄。借的那一欄，每一項後面標「已聯絡 / 尚未聯絡」。借不到就做不下去的，用粗體標出來。", en: "Three columns: buy, build, borrow. In the borrow column mark each item \"asked\" or \"not asked yet\", and bold anything the project dies without." }
    },
    {
      row: "R06",
      d: { zh: "第 4 步查 PubMed 和專利的結果寫在這裡：最接近的那篇做了什麼，你和它差在哪一個變數。只寫差異，不要寫形容詞。", en: "What you found on PubMed and in patents in step 4 goes here: what the closest paper did, and which single variable differs in yours. Differences only, no adjectives." }
    },
    {
      row: "R07",
      d: { zh: "第 4 步查 iGEM 和 Registry 的結果寫在這裡：查了哪幾年、最接近的是哪幾隊、他們做了什麼、你做什麼。Registry 零件頁上「被幾個 part 用過」那個數字很好用。", en: "What you found in the iGEM results and the Registry in step 4 goes here: which years you searched, the closest teams, what they did, what you are doing. The \"used in N parts\" number on a Registry page is useful here." }
    },
    {
      row: "R08",
      d: { zh: "回答一個問題：關鍵實驗七月失敗，九月你拿什麼上台？通常答案是那條特性曲線、那個 part、那幾場訪談。先寫得出來，再開始做。", en: "Answer one question: if the key experiment fails in July, what do you stand up with in September? Usually a characterisation curve, a part, a handful of interviews. Be able to write it before you start." }
    },
    {
      row: "R09",
      d: { zh: "從你的量測回推：做得乾淨的劑量–反應曲線指向 Best Measurement；自製讀取器指向 Best Hardware；改掉設計的訪談指向 Best Integrated Human Practices。每個獎寫一句話，說清楚憑什麼是你。", en: "Work backwards from your measurement: a clean dose–response curve points at Best Measurement, a home-made reader at Best Hardware, an interview that changed the design at Best Integrated Human Practices. One line each on why it would be you." }
    },
    {
      row: "R10",
      d: { zh: "寫出你打算去找誰、要問什麼、他的回答有可能改掉設計的哪一部分。第三項才是這一格真正在問的事。", en: "Name who you will approach, what you will ask, and which part of the design their answer could change. The third item is what this row is really asking." }
    },
    {
      row: "R11",
      d: { zh: "第 2 步和第 3 步各一篇：一篇講那個缺口，一篇講那個抓手。附連結。這兩篇要撐得住整個題目。", en: "One paper from step 2 and one from step 3: one for the gap, one for the handle. With links. These two have to carry the whole topic." }
    },
    {
      row: "R12",
      d: { zh: "用第 1 步的數字回答「誰會變好、好多少」。沒有數字就去找一個，找不到就誠實說找不到——例一的 AST-120 就是最好的示範。", en: "Answer \"who gets better and by how much\" with the number from step 1. If there is no number, go and find one; if there is none to find, say so. AST-120 in example 1 is the model answer." }
    },
    {
      row: "R13",
      d: { zh: "離真的能用還差幾步，每一步卡在哪。這一格誠實寫不扣分，反而是整份提案最能看出你有沒有讀懂文獻的一格。", en: "How many steps from real use, and what blocks each one. An honest answer costs nothing here, and this row shows better than any other whether you understood what you read." }
    }
  ],

  more: [
    {
      t: { zh: "iGEM 歷年成績（照 village 和組別看）", en: "Past iGEM results, by village and section" },
      url: "https://competition.igem.org/results",
      d: { zh: "選年份，再切到 Grand Prize、Village Awards、Special Prizes 三個分頁。高中組的名單和大學組是分開的，先看高中組。", en: "Pick a year, then switch between the Grand Prize, Village Awards and Special Prizes tabs. The High School lists are separate from the university ones; read those first." }
    },
    {
      t: { zh: "iGEM Registry 零件庫", en: "The iGEM Registry of Standard Biological Parts" },
      url: "https://registry.igem.org",
      d: { zh: "查你的抓手。零件頁會告訴你它被幾個 part 用過、哪幾隊做過特性分析、安全審查狀態和序列。判斷一個想法有多擁擠，看這一頁最快。", en: "Look up your handle. A part page gives you how many parts use it, which teams characterised it, its biosafety status and its sequence. The fastest way to judge how crowded an idea is." }
    },
    {
      t: { zh: "iGEM 白名單與安全規定", en: "The iGEM White List and safety rules" },
      url: "https://technology.igem.org/safety/white-list",
      d: { zh: "決定生物之前先來這裡。不在白名單上的生物要另外申請，而且審查需要時間——一月查，不要四月才查。", en: "Come here before you settle on an organism. Anything off the White List needs a separate check, and checks take time. Look in January, not in April." }
    },
    {
      t: { zh: "PubMed", en: "PubMed" },
      url: "https://pubmed.ncbi.nlm.nih.gov/",
      d: { zh: "生醫文獻。關鍵字愈少愈好，兩三個字就夠。找不到的時候換同義詞，不要加字。Google Scholar 和 Google Patents 的用法寫在上面〈查有沒有人做過〉那一節。", en: "The biomedical literature. Fewer keywords is better; two or three will do. When you find nothing, swap in a synonym rather than adding words. Google Scholar and Google Patents are covered in the section above on checking whether it has been done." }
    }
  ]
};
