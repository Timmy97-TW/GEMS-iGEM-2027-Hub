// dir-denovo.js — content for the "De novo protein design" direction page.
//
// Edited by hand. One rule: every claim on this page carries a source a reader can open.
// If a number has no paper behind it, it does not go on the page.
//
// Built on the review the instructors assigned: Yang et al., "The past, present and future of
// de novo protein design", Nature 652, 1139-1152 (2026), published online 29 April 2026.
// Every other paper cited here was read before being written up.
//
// Written 2026-12-28.

const DIR_DENOVO = {
  // Which figure sits in which section. The figures are drawn by assets/fig.js, in the reader's language.
  figures: { how: "denovo", year: "denovo-year" },
  id: "denovo",
  t: { zh: "De novo 蛋白質設計", en: "De novo protein design" },

  line: { zh: "在電腦上畫一個自然界沒有的蛋白質，讓細菌做出來，再動手測它到底有沒有用。",
          en: "Draw a protein that nature never made, let bacteria build it, then test in the lab whether it actually works." },

  lede: { zh: "2026 年有一組人直接從電腦交出一個鋅水解酵素，完全沒有在實驗室做任何最佳化，催化效率 16,000 M⁻¹ s⁻¹；在那之前，沒有經過實驗室優化的同類設計酵素是 3 到 60。這個領域真正難的地方已經不是「怎麼設計」，而是「要設計什麼」。",
          en: "In 2026 a group handed in a zinc hydrolase straight from the computer, with no lab optimisation at all, at a catalytic efficiency of 16,000 M⁻¹ s⁻¹. Designed enzymes of that kind had been running at 3 to 60 before any lab optimisation. The hard question in this field is no longer how to design, but what to design." },

  deck: "https://docs.google.com/presentation/d/1zV2K2BG5TwXpEcdsNBSZf_79WggO0MK3420232H0cX8/edit",

  paper: {
    cite: "Yang et al. 2026, Nature",
    t: { zh: "De novo 蛋白質設計的過去、現在與未來",
         en: "The past, present and future of de novo protein design" },
    url: "https://www.nature.com/articles/s41586-026-10328-7",
    where: { zh: "PDF 貼在 Discord 的 important-documents",
             en: "The PDF is posted in Discord, in important-documents" },
    why: { zh: "這不是一篇做出新結果的論文，而是一張地圖：寫的人就是做出 RFdiffusion 和 ProteinMPNN 的那群人，他們直接告訴你哪些問題已經解決、哪些還沒有。對一個要決定提案方向的隊伍來說，「已解決 vs 未解決」正是你需要的那張表。",
           en: "This is not a paper with a new result in it, it is a map. The authors are the group that built RFdiffusion and ProteinMPNN, and they state plainly which problems are solved and which are not. For a team choosing what to propose, that solved-versus-unsolved list is exactly what you need." },
    read: [
      { t: { zh: "先看 Figure 1a", en: "Start with Figure 1a" },
        d: { zh: "整個流程一張圖：想要的功能 → 新的結構與序列 → 合成基因 → 實驗驗證。論文其他所有章節都掛在這四格上，先把這張圖看懂，後面才不會迷路。",
             en: "The whole workflow in one picture: desired function, then new structure and sequence, then a synthetic gene, then experimental validation. Every later section of the paper hangs off those four boxes." } },
      { t: { zh: "再看 Figure 3d", en: "Then Figure 3d" },
        d: { zh: "五個設計出來的酵素，每個標著催化效率，從 180 一路到 53,000 M⁻¹ s⁻¹。這張圖告訴你現在所謂的「好」到底是多好，也告訴你差距有多大。",
             en: "Five designed enzymes, each labelled with its catalytic efficiency, from 180 up to 53,000 M⁻¹ s⁻¹. This figure tells you how good good currently is, and how wide the spread still is." } },
      { t: { zh: "讀 Design of binders to protein targets", en: "Read 'Design of binders to protein targets'" },
        d: { zh: "這是整篇裡最成熟的一段：用 Rosetta、RFdiffusion、ProteinMPNN 做出來並經實驗驗證的結合蛋白，已經涵蓋超過 200 個標的蛋白。作者自己說，這個問題「接近被解決」。",
             en: "The most mature part of the paper. Binders made with Rosetta, RFdiffusion and ProteinMPNN have been experimentally validated against more than 200 protein targets. The authors say this problem is approaching solved." } },
      { t: { zh: "讀 Enzymes 那一段", en: "Read the 'Enzymes' section" },
        d: { zh: "這是最不成熟的一段，而且論文直接說了原因：高能量障礙的反應還做不出來。如果你想做分解塑膠或污染物的酵素，這一段是你要先讀的。",
             en: "The least mature part, and the paper says why: reactions with high energy barriers are still out of reach. If you are thinking about an enzyme that breaks down plastic or a pollutant, read this section first." } },
      { t: { zh: "最後看 Outlook", en: "Finish with the Outlook" },
        d: { zh: "作者自己列的未解問題：免疫原性、大量生產、以及「新功能要怎麼測」這件事本身還缺好的實驗方法。提案裡誠實寫出限制，比寫滿熱情有說服力得多。",
             en: "The authors' own list of what still does not work: immunogenicity, bulk manufacturing, and the lack of good assays for newly emerging activities. Writing the limits honestly into a proposal is far more convincing than enthusiasm." } }
    ],
    hard: [
      { w: "theozyme（理論酵素模型）",
        zh: "只畫出活性中心的那一小塊：反應的過渡態，加上真正負責化學反應的幾個側鏈官能基，位置由量子化學算出來。整個蛋白是後來才長在它周圍的。",
        en: "A drawing of just the active site: the reaction transition state plus the few side-chain groups that do the chemistry, with positions worked out by quantum chemistry. The rest of the protein is grown around it afterwards." },
      { w: "kcat/KM（催化效率）",
        zh: "一個數字，描述酵素在受質很稀的時候做得多快，越大越好。天然的鋅水解酵素對類似受質大約是 10⁴ 到 10⁶ M⁻¹ s⁻¹。",
        en: "One number for how fast an enzyme works when its substrate is dilute. Bigger is better. Natural zinc hydrolases acting on similar substrates sit at roughly 10⁴ to 10⁶ M⁻¹ s⁻¹." },
      { w: "backbone / scaffold（主鏈／骨架）",
        zh: "蛋白質去掉側鏈之後剩下的那條鏈。RFdiffusion 生出骨架，ProteinMPNN 再決定每個位置要放哪個胺基酸——這兩步是分開的。",
        en: "The protein chain with the side chains stripped off. RFdiffusion generates the backbone, then ProteinMPNN decides which amino acid goes at each position. The two steps are separate." },
      { w: "preorganization（預先排好）",
        zh: "催化用的側鏈和受質會不會乖乖待在設計好的位置，還是一直晃。PLACER 就是在量這件事，而這正是把有活性和沒活性的設計分開的關鍵。",
        en: "Whether the catalytic side chains and the substrate stay where they were designed to be, or wobble. PLACER measures this, and it is what separated the working designs from the dead ones." },
      { w: "minibinder（迷你結合蛋白）",
        zh: "一個小的設計蛋白，專門黏在標的蛋白表面你指定的那一小塊。這是整個領域目前做得最好的一類。",
        en: "A small designed protein that sticks to one chosen patch on the surface of a target protein. This is the kind the field currently does best." },
      { w: "in vitro / in vivo",
        zh: "試管裡 vs 活體內。這篇 review 裡大部分結果停在試管或細胞層級，只有少數進到小鼠，極少數進到人體。看論文時先問到哪一層。",
        en: "In a tube versus in a living animal. Most results in this review stop at purified protein or cells; a few reach mice, and very few reach people. Always ask which." }
    ]
  },

  points: [
    { t: { zh: "電腦步驟幾乎免費，卡住你的是實驗步驟",
           en: "The computer step is nearly free. What limits you is the lab step" },
      d: { zh: "設計鋅酵素那一輪，他們跑了 5,120 條 RFdiffusion2 軌跡，但只訂了 96 個基因去做實驗。真正花錢花時間的是合成、表現、純化、測活性這一段，不是電腦。所以提案時要算的是「我們能訂幾個基因」。",
           en: "In the zinc enzyme run they carried out 5,120 RFdiffusion2 trajectories but ordered only 96 genes. The money and the weeks go into synthesis, expression, purification and assay, not into the computer. So the number to plan around is how many genes you can afford to order." },
      n: "5,120 → 96",
      src: "Kim et al. 2026, Nature",
      url: "https://doi.org/10.1038/s41586-025-09746-w" },

    { t: { zh: "只改電腦那一步，命中率就跳了十倍",
           en: "Changing only the computer step raised the hit rate tenfold" },
      d: { zh: "兩輪都訂 96 個設計、做一模一樣的實驗。第二輪只改了電腦端：把催化鹼基寫進 theozyme，並把 Chai-1 加進篩選。活性超過 10³ M⁻¹ s⁻¹ 的設計從 1/96 變成 11/96。另外有 7 個被篩選器刷掉的設計他們也做了出來，幾乎都沒活性。",
           en: "Both rounds ordered 96 designs and did the same lab work. Round 2 changed only the computer step: the catalytic base went into the theozyme and Chai-1 joined the filter. Hits above 10³ M⁻¹ s⁻¹ rose from 1 of 96 to 11 of 96. Seven designs the filter had rejected were built anyway, and almost none worked." },
      n: "1 of 96 → 11 of 96",
      src: "Kim et al. 2026, Nature",
      url: "https://doi.org/10.1038/s41586-025-09746-w" },

    { t: { zh: "設計酵素已經碰到天然酵素的下緣",
           en: "Designed enzymes have reached the bottom of the natural range" },
      d: { zh: "最好的設計 ZETA_2 達到 kcat/KM 53,000 M⁻¹ s⁻¹、kcat 1.5 s⁻¹，而且沒有經過任何定向演化。在這之前，設計出來的金屬水解酵素落在 3 到 60 M⁻¹ s⁻¹。天然同類酵素大約 10⁴–10⁶。",
           en: "The best design, ZETA_2, reached kcat/KM of 53,000 M⁻¹ s⁻¹ and kcat of 1.5 s⁻¹ with no directed evolution at all. Previously designed metallohydrolases ran at 3 to 60 M⁻¹ s⁻¹. Natural enzymes of the same kind sit at roughly 10⁴ to 10⁶." },
      n: "53,000 M⁻¹ s⁻¹",
      src: "Kim et al. 2026, Nature",
      url: "https://doi.org/10.1038/s41586-025-09746-w" },

    { t: { zh: "做「黏住某個蛋白」這件事，已經接近被解決",
           en: "Making a protein stick to another protein is close to solved" },
      d: { zh: "Rosetta、RFdiffusion、ProteinMPNN 三者合起來，已經做出並經實驗驗證超過 200 個標的的結合蛋白。另一套開源流程 BindCraft 回報的實驗成功率是 10% 到 100%，而且不需要高通量篩選。現在的問題是「要黏什麼」。",
           en: "Rosetta, RFdiffusion and ProteinMPNN together have produced experimentally validated binders against more than 200 protein targets. A separate open-source pipeline, BindCraft, reports experimental success rates of 10 to 100 per cent without high-throughput screening. The open question is what to bind." },
      n: "> 200 targets",
      src: "Yang et al. 2026, Nature（200 個標的）；Pacesa et al. 2025, Nature（BindCraft 成功率）",
      url: "https://www.nature.com/articles/s41586-026-10328-7" },

    { t: { zh: "這已經不只是論文：有一個設計出來的疫苗被核准了",
           en: "This is past papers: one designed medicine has been approved" },
      d: { zh: "設計出來的二十面體奈米顆粒做成的 SKYCovione COVID-19 疫苗，是第一個獲得臨床核准的 de novo 設計藥物。同一套做法正被用在流感等其他病毒上。",
           en: "The SKYCovione COVID-19 vaccine, built on a designed icosahedral nanoparticle, is the first de novo designed, clinically approved medicine. The same approach is now being applied to other viruses, including influenza." },
      n: "1 approved",
      src: "Yang et al. 2026, Nature",
      url: "https://www.nature.com/articles/s41586-026-10328-7" },

    { t: { zh: "酵素仍然是最弱的一環，而且弱在哪裡寫得很清楚",
           en: "Enzymes are still the weak link, and the paper says exactly where" },
      d: { zh: "review 直說：催化方面的進展，目前主要還是在能量障礙較低的反應上；高能量障礙反應的催化劑被列為目前的方法學挑戰。如果提案想做分解塑膠或污染物的酵素，要知道這不是現成的技術。",
           en: "The review states that progress on catalysis is still mainly for lower-energy-barrier reactions, and lists catalysts for high-energy-barrier reactions as a current methods challenge. If a proposal aims at an enzyme that degrades plastic or a pollutant, know that this is not off-the-shelf." },
      src: "Yang et al. 2026, Nature",
      url: "https://www.nature.com/articles/s41586-026-10328-7" },

    { t: { zh: "工具全部是開源的，而且可以商用",
           en: "The tools are all open source, and free to use commercially" },
      d: { zh: "RFdiffusion 用 BSD 授權，README 明說非營利與營利都免費；ProteinMPNN、BindCraft、ColabFold 都是 MIT。RFdiffusion 的 README 也連到一個 Google Colab notebook。真正的門檻是 GPU，不是授權費。",
           en: "RFdiffusion is BSD licensed and its README says it is free for both non-profit and for-profit use. ProteinMPNN, BindCraft and ColabFold are MIT. The RFdiffusion README also links a Google Colab notebook. The real barrier is GPU access, not licence fees." },
      n: "BSD + MIT",
      src: "RosettaCommons/RFdiffusion, GitHub",
      url: "https://github.com/RosettaCommons/RFdiffusion" },

    { t: { zh: "同一個比賽裡的隊伍做得出來，而且數字很誠實",
           en: "iGEM teams do this, and their own numbers are honest" },
      d: { zh: "ShanghaiTech-China 2025 隊的 wiki 寫著：約 13 萬個初始設計，挑出幾十個，最後表現了 47 個蛋白，純化出 37 個，SPR 測到 8 個有結合，最好的 Kd 是 0.40 μM。漏斗很陡，但它確實走到底了。",
           en: "The ShanghaiTech-China 2025 wiki reports about 130,000 initial designs, narrowed to a few dozen, then 47 proteins expressed, 37 purified and 8 with measurable binding by SPR, the best at a Kd of 0.40 μM. The funnel is steep, but they got all the way through it." },
      n: "47 made → 8 bound",
      src: "ShanghaiTech-China 2025 iGEM wiki",
      url: "https://2025.igem.wiki/shanghaitech-china/results" }
  ],

  how: {
    steps: [
      { t: { zh: "1. 選一把鎖", en: "1. Pick the lock" },
        d: { zh: "決定標的：是標的蛋白表面的某一小塊，還是某個要被切斷的化學鍵。review 自己說，現在難的是這一步，不是後面的方法。",
             en: "Decide the target: a patch on the surface of another protein, or a chemical bond to cut. The review says this choice, not the method, is now the hard part." } },
      { t: { zh: "2. 只畫出真正在做事的那幾個原子", en: "2. Draw only the atoms that do the work" },
        d: { zh: "做結合蛋白，就標出標的上的那一塊；做酵素，就用量子化學算出 theozyme：過渡態加上幾個催化側鏈的精確位置。其他的都先不管。",
             en: "For a binder, mark the patch on the target. For an enzyme, compute a theozyme: the transition state plus the exact positions of a few catalytic side chains. Nothing else is specified yet." } },
      { t: { zh: "3. 讓 AI 長出骨架，再填上胺基酸", en: "3. Let the AI grow a backbone, then fill in the residues" },
        d: { zh: "RFdiffusion／RFdiffusion2 從隨機雜訊開始，把蛋白骨架長在那組原子周圍，跑幾千條軌跡；ProteinMPNN 再為每一條骨架寫出序列。",
             en: "RFdiffusion or RFdiffusion2 starts from random noise and grows a backbone around those atoms, over thousands of trajectories. ProteinMPNN then writes a sequence for each backbone." } },
      { t: { zh: "4. 用預測工具刷掉絕大多數", en: "4. Throw away almost everything, using predictions" },
        d: { zh: "AlphaFold2 或 Chai-1 檢查摺疊對不對，PLACER 檢查活性中心會不會晃。鋅酵素那一輪就是在這裡從 5,120 條軌跡收斂到 96 個基因。",
             en: "AlphaFold2 or Chai-1 checks that it folds as designed; PLACER checks whether the active site stays put. This is where the zinc enzyme run went from 5,120 trajectories down to 96 genes." } },
      { t: { zh: "5. 訂基因、讓大腸桿菌做、量它", en: "5. Order the genes, let E. coli make them, measure" },
        d: { zh: "合成基因轉進大腸桿菌、親和層析純化、跑 assay。鋅酵素那篇的讀數就是螢光受質水解後的訊號，盤式讀數儀就能測。",
             en: "Synthetic genes into E. coli, affinity purification, then the assay. In the zinc enzyme paper the readout was fluorescence from a hydrolysed substrate, read on a plate reader." } }
    ]
  },

  examples: [
    { t: { zh: "一個從電腦直接交出來的鋅酵素", en: "A zinc enzyme handed in straight from the computer" },
      d: { zh: "從量子化學算出的活性中心開始設計，用來切一個螢光酯類受質。最好的設計 ZETA_2 達 53,000 M⁻¹ s⁻¹；第一輪的 ZETA_1 單一分子就轉換了超過 1,000 次受質。X 光晶體結構和設計模型幾乎疊得起來（Cα 偏差 0.8–1.1 Å）。注意：切的是測試分子，不是污染物。",
           en: "Designed from a quantum-chemistry active site to cut a fluorescent test ester. The best design, ZETA_2, reached 53,000 M⁻¹ s⁻¹; round one's ZETA_1 turned over more than 1,000 substrate molecules per enzyme. The crystal structure almost superimposes on the design model (Cα r.m.s.d. 0.8 to 1.1 Å). Note it cuts a test molecule, not a pollutant." },
      n: "53,000 M⁻¹ s⁻¹",
      stage: { zh: "純化蛋白，試管內", en: "Purified protein, in vitro" },
      cite: "Kim et al. 2026, Nature", url: "https://doi.org/10.1038/s41586-025-09746-w" },

    { t: { zh: "絲胺酸水解酵素：五種全新的摺疊", en: "Serine hydrolases, in five folds nature never used" },
      d: { zh: "用經典的 Ser-His-Glu 三元組加上氧陰離子洞做出的設計，催化效率最高到 2.2 × 10⁵ M⁻¹ s⁻¹，而且這五個有活性的設計，摺疊方式都和天然絲胺酸水解酵素不一樣。晶體結構與設計模型的 Cα 偏差小於 1 Å。",
           en: "Built on the classic Ser-His-Glu triad plus an oxyanion hole, reaching catalytic efficiencies up to 2.2 × 10⁵ M⁻¹ s⁻¹. The five active catalysts have folds unlike those of any natural serine hydrolase, and their crystal structures sit within 1 Å of the design models." },
      n: "2.2 × 10⁵ M⁻¹ s⁻¹",
      stage: { zh: "純化蛋白，試管內", en: "Purified protein, in vitro" },
      cite: "Lauko et al. 2025, Science", url: "https://doi.org/10.1126/science.adu2454" },

    { t: { zh: "打開一個免疫感測器", en: "Switching on an immune sensor" },
      d: { zh: "設計出來的迷你蛋白以奈莫耳等級結合人類 TLR3；做成多價形式後，能在表現 TLR3 的細胞株裡啟動 NF-κB 訊號。冷凍電顯顯示其中一個完全照設計結合，另一個則因為受體上的一個糖基擋住而部分解開——論文自己寫出了這個不完美。",
           en: "Designed miniproteins bind human TLR3 at nanomolar affinity, and in multivalent form they switch on NF-κB signalling in TLR3-expressing cell lines. Cryo-EM showed one binds exactly as designed while the other partly unfolds because a sugar on the receptor gets in the way. The paper reports that failure itself." },
      n: "nanomolar",
      stage: { zh: "細胞株內", en: "In cultured cells" },
      cite: "Adams et al. 2025, Nature Communications", url: "https://doi.org/10.1038/s41467-025-56369-w" },

    { t: { zh: "兩個標記同時出現才認得的開關", en: "A switch that fires only when two markers are both present" },
      d: { zh: "設計出來的共定位依賴型開關可以做 AND、OR、NOT 邏輯。AND 版本把 T 細胞導向同時帶有兩個選定抗原的腫瘤細胞，而放過只帶其中一個的細胞。反應靠的是構形改變，不經過轉錄，所以快，而且是一個細胞一個細胞地判斷。",
           en: "Designed colocalisation-dependent switches that perform AND, OR and NOT logic. The AND gate redirected T cells onto tumour cells carrying two chosen antigens while sparing cells with only one. The response is a shape change rather than gene expression, so it is fast and works cell by cell." },
      n: "AND / OR / NOT",
      stage: { zh: "細胞內", en: "In cells" },
      cite: "Lajoie et al. 2020, Science", url: "https://doi.org/10.1126/science.aba6527" },

    { t: { zh: "設計出來的抗蛇毒蛋白", en: "Designed proteins against snake venom" },
      d: { zh: "針對三指毒素設計的結合蛋白，在試管內中和了三個亞家族，並在小鼠身上擋下致死劑量的神經毒素。這類蛋白非常耐熱，不需要冷鏈——而蛇咬每年奪走超過十萬條人命，現有血清昂貴又對三指毒素效果有限。",
           en: "Binders designed against three-finger toxins neutralised all three subfamilies in vitro and protected mice from a lethal neurotoxin dose. The designs are highly thermostable, so no cold chain is needed. Snakebite kills over 100,000 people a year, and existing antivenoms are costly and work poorly on these toxins." },
      n: "> 100,000 deaths a year",
      stage: { zh: "小鼠體內", en: "In mice" },
      cite: "Vázquez Torres et al. 2025, Nature", url: "https://doi.org/10.1038/s41586-024-08393-x" }
  ],

  igem: [
    { team: "ShanghaiTech-China", year: 2025,
      t: { zh: "設計 GZMK 的結合蛋白。他們的 wiki 寫：約 13 萬個設計 → 表現 47 個 → 純化 37 個 → SPR 測到 8 個有結合，最好 Kd 0.40 μM。",
           en: "Binders to GZMK. Their wiki reports about 130,000 designs, 47 proteins expressed, 37 purified and 8 with measurable binding by SPR, the best at Kd 0.40 μM." },
      url: "https://2025.igem.wiki/shanghaitech-china/results" },

    { team: "Uni-Padua-IT", year: 2025,
      t: { zh: "針對 progerin 的無序 C 端尾巴設計結合蛋白。他們透過 NeuroSnap 這個網頁平台跑 RFdiffusion 和 ProteinMPNN；wiki 上只有計算結果，濕式驗證還在計畫中。",
           en: "Binders to the disordered C-terminal tail of progerin. They ran RFdiffusion and ProteinMPNN through the NeuroSnap web platform; the wiki shows computational results only, with wet-lab validation still planned." },
      url: "https://2025.igem.wiki/uni-padua-it/model" },

    { team: "Tianjin", year: 2025,
      t: { zh: "用 RFdiffusion2 加 ProteinMPNN 設計全新的抗凍蛋白。wiki 上寫的是「序列將被用來合成基因」，也就是當時還沒做出來。",
           en: "New antifreeze proteins designed with RFdiffusion2 and ProteinMPNN. The wiki says the sequences will be used to synthesise genes, so at the time of writing nothing had been built yet." },
      url: "https://2025.igem.wiki/tianjin/design" },

    { team: "Hamburg", year: 2025,
      t: { zh: "試了 RFantibody 流程（RFdiffusion + ProteinMPNN + RoseTTAFold2）去設計結合 α-amanitin 的奈米抗體，發現它處理不了他們指定的表位，於是換工具。這個失敗也寫在 wiki 上，值得看。",
           en: "Tried the RFantibody pipeline (RFdiffusion, ProteinMPNN, RoseTTAFold2) for a nanobody against alpha-amanitin, found it could not use their epitope properly, and switched tools. The failure is written up on the wiki, which is worth reading." },
      url: "https://2025.igem.wiki/hamburg/drylab" }
  ],

  us: {
    can: [
      { zh: "跑設計本身不用錢。RFdiffusion、ProteinMPNN、BindCraft、ColabFold 都開源，RFdiffusion 的 README 直接連到一個 Google Colab notebook，小案子用免費 GPU 就能跑。",
        en: "Running the design costs nothing. RFdiffusion, ProteinMPNN, BindCraft and ColabFold are all open source, and the RFdiffusion README links a Google Colab notebook you can run on a free GPU for small jobs." },
      { zh: "用 ColabFold 在瀏覽器裡跑 AlphaFold2，檢查自己的設計摺不摺得起來。這不是學生版的簡化步驟，論文裡的標準篩選流程就是這一步。",
        en: "Run AlphaFold2 in a browser with ColabFold to check whether your design folds. This is not a simplified student version; it is the same filtering step the papers use." },
      { zh: "訂基因、轉大腸桿菌、用親和層析純化。鋅酵素那篇第一輪 96 個設計裡有 86 個表現且可溶——這一段是標準分生操作，不是黑魔法。",
        en: "Order genes, transform E. coli, purify with an affinity tag. In the zinc enzyme paper 86 of the 96 first-round designs expressed and were soluble. This part is standard molecular biology, not black magic." },
      { zh: "酵素的活性讀數可以很簡單。Kim 2026 測的是受質水解後放出的螢光，一台盤式讀數儀就能做。相較之下結合力的測量通常要借 SPR 或 BLI。",
        en: "An enzyme readout can be simple. Kim et al. measured fluorescence released when the substrate was cut, which a plate reader can do. Measuring binding strength usually needs borrowed SPR or BLI." },
      { zh: "挑一把鎖，並把「為什麼是這把鎖」講清楚。這件事不需要任何設備，而 review 自己說，現在難的正是這一步。",
        en: "Choose a lock and argue clearly why that lock. This needs no equipment at all, and the review itself says this is now the hard step." }
    ],
    cant: [
      { zh: "解結構。論文靠 2.1 Å 的 X 光晶體結構或冷凍電顯來證明設計真的長成那樣，學校做不到；我們只能靠預測模型加上功能實驗來論證。",
        en: "Solve a structure. The papers use 2.1 Å X-ray crystallography or cryo-EM to prove a design really folded as intended. A school lab cannot, so our argument has to rest on predictions plus a functional assay." },
      { zh: "動物實驗。蛇毒那篇在小鼠身上做致死劑量保護，需要動物設施與倫理審查，不在我們的範圍。",
        en: "Animal work. The snake venom paper protected mice against a lethal dose; that needs animal facilities and ethics approval, which are out of our range." },
      { zh: "高通量篩選。ShanghaiTech 2025 從 13 萬個設計篩到幾十個才進實驗室。我們的瓶頸同樣在能訂幾個基因、能純化幾個蛋白，而不是電腦跑多少。",
        en: "High-throughput screening. ShanghaiTech-China 2025 narrowed 130,000 designs to a few dozen before touching the bench. Our bottleneck is the same: how many genes we can order and how many proteins we can purify." },
      { zh: "設計高能量障礙反應的酵素。review 把它列為整個領域目前的方法學挑戰，不是八個月內能補上的差距。",
        en: "Design an enzyme for a high-energy-barrier reaction. The review lists this as a current challenge for the whole field; it is not a gap a team closes in eight months." }
    ],
    need: [
      { zh: "GPU。RFdiffusion 需要 Nvidia GPU；BindCraft 的 README 建議較大的複合物要 32 GB 以上的 GPU 記憶體，免費 Colab 不一定夠。要先問清楚誰能借我們算力。",
        en: "A GPU. RFdiffusion needs an Nvidia GPU, and the BindCraft README recommends at least 32 GB of GPU memory for larger complexes, which free Colab may not give. We need to find out who can lend us compute." },
      { zh: "一點 Linux 和 Python。這些工具都是命令列程式，安裝本身就是第一道關卡。這是可以在幾週內學會的技能，但要有人真的去學。",
        en: "Some Linux and Python. These are command-line tools and installing them is itself the first obstacle. It is learnable in a few weeks, but someone has to actually learn it." },
      { zh: "基因合成的報價與預算。論文每一輪訂 96 個基因；我們要先問到一個基因多少錢、幾天能到，再回頭決定設計要收斂到幾個。",
        en: "A gene synthesis quote and a budget. The papers order 96 genes a round. We need to know the price per gene and the turnaround before we decide how far to narrow the designs." },
      { zh: "純化的耗材（Strep-tag 或 His-tag 管柱），以及一台盤式讀數儀或螢光計。",
        en: "Purification consumables, a Strep-tag or His-tag column, and a plate reader or fluorimeter." },
      { zh: "一個願意借儀器、而且能回答「這個 assay 合不合理」的合作實驗室。借 SPR 或 BLI 測結合力幾乎一定要靠外部。",
        en: "A partner lab willing to lend instruments and to answer whether an assay makes sense. Measuring binding by SPR or BLI will almost certainly have to be done outside." }
    ]
  },

  open: [
    { zh: "高能量障礙的反應還是設計不出來。review 直接把它列為目前的方法學挑戰，而大部分「用酵素解決環境問題」的題目都落在這一類。",
      en: "Reactions with high energy barriers still cannot be designed. The review names this as a current methods challenge, and most environmental-enzyme project ideas fall into exactly that category." },
    { zh: "成功率仍然是「訂 96 個，中幾個」。Kim 2026 第二輪是 11/96；BindCraft 回報 10% 到 100%。這個區間太寬，意思是成敗很看標的本身，而你事先不知道自己抽到哪一端。",
      en: "Success is still measured as a few hits out of 96 ordered. Kim et al. got 11 of 96 in round two; BindCraft reports 10 to 100 per cent. That range is so wide because it depends on the target, and you do not know in advance which end you are on." },
    { zh: "篩選工具為什麼有效，還是半經驗的。PLACER 和 Chai-1 確實挑得出有活性的設計，但「預先排好要排到多準才夠」沒有一個定量門檻，目前只能比較誰比較好。",
      en: "Why the filters work is still half-empirical. PLACER and Chai-1 do pick out the active designs, but there is no quantitative threshold for how preorganised is preorganised enough; you can only rank designs against each other." },
    { zh: "設計蛋白進入人體的免疫反應資料還不夠。review 說初步資料顯示反應相對低，可能和它們高度穩定、溶解度好有關，但仍需要減少 T 細胞表位並嚴謹評估。",
      en: "There is not enough data on how the human immune system reacts to designed proteins. The review says early data suggest relatively low responses, perhaps because the designs are stable and soluble, but T cell epitopes still need minimising and rigorous evaluation." }
  ],

  // One high-school team's whole season, as a model of what the year actually looks like. Taken from Lambert-GA's
  // own 2026 wiki (Description, Software and Results pages), read on 2026-12-28. Every number below is theirs.
  // It is here because the question a student cannot answer from a review is "what would a year of this feel like" —
  // and because their first round returned nothing, which is the part a published paper never shows.
  year: {
    // The two rounds and what the 35 designs actually came to, as numbers rather than prose, so the figure
    // can draw the yield instead of restating the timeline. Both are from the team's own wiki records:
    // 18 scored non-binding + 16 assays with no usable measurement + 1 binder = 35.
    rounds: [
      { t: { zh: "第一輪", en: "Round 1" }, made: 15, bound: 0 },
      { t: { zh: "第二輪", en: "Round 2" }, made: 20, bound: 1 }
    ],
    tally: { total: 35, parts: [
      { n: 18, t: { zh: "判定沒有結合", en: "Scored non-binding" } },
      { n: 16, t: { zh: "數據不可用", en: "No usable measurement" } },
      { n: 1, t: { zh: "結合", en: "Bound" } }
    ] },
    team: "Lambert-GA", season: 2026,
    url: "https://2026.igem.wiki/lambert-ga/description/",
    t: { zh: "一支高中隊伍的一整年：用設計出來的小蛋白去擋蜜蜂的病毒",
         en: "One high-school team's year: designed miniproteins against a honeybee virus" },
    why: { zh: "他們拿了 2026 年高中組 Grand Prize。值得看的不是獎，是順序：他們先有養蜂人的損失，之後才選上 de novo 設計。技術是工具，不是題目。而且他們第一輪完全失敗，這段論文不會寫給你看。",
           en: "They took the 2026 High School Grand Prize. The prize is not the point; the order is. They started with beekeepers' losses and chose de novo design afterwards — the technique was a tool, not the topic. And their first round returned nothing, which is the part a paper never shows you." },
    steps: [
      { t: { zh: "從損失開始，不是從技術開始", en: "Start from the losses, not the technique" },
        d: { zh: "美國一份養蜂調查裡，受訪者在 2024/4 到 2025/4 之間失去 55.6% 的蜂群；他們所在的喬治亞州，大型養蜂場在 2025/10 到 2026/6 之間總共損失約 88,000 群，每一季掉 17–20%。",
             en: "In a US beekeeping survey, participants lost 55.6% of their managed colonies between April 2024 and April 2025. In their own state of Georgia, large operations lost about 88,000 colonies between October 2025 and June 2026, 17–20% a quarter." } },
      { t: { zh: "問現有的做法為什麼不夠", en: "Ask why today's answers fall short" },
        d: { zh: "殺蟎劑有抗藥性、會在蜂蠟留殘留；有機酸在高溫會傷幼蟲、而且穿不過封蓋；機械方法通常要搭配其他手段。2025 年剛上市的 RNAi 藥只針對蟎的一個基因，不管病毒，而且需要未封蓋的幼蟲。",
             en: "Synthetic miticides meet resistance and leave residues in wax; organic acids can harm brood when it is hot and do not penetrate capped cells; mechanical methods usually need combining with something else. The RNAi product registered in 2025 targets one mite gene, not the virus, and needs open brood." } },
      { t: { zh: "從一篇論文找到可以下手的標的", en: "Find a handle in one paper" },
        d: { zh: "有研究顯示，對病毒外殼蛋白 VP1 和 VP3 的抗體可以讓受感染蜜蜂體內的病毒量降到八分之一。他們寫信問了兩位研究這隻病毒的教授，把標的縮到 VP3 那個露在外面的 P-domain。",
             en: "A study showed antibodies against the capsid proteins VP1 and VP3 cut viral loads eightfold in infected bees. They wrote to two professors who work on the virus, and narrowed the target to the exposed P-domain of VP3." } },
      { t: { zh: "被專家勸退之後才選定分子", en: "Pick the molecule only after being talked out of one" },
        d: { zh: "他們本來想做 nanobody。UCSF 的一位教授告訴他們，就算用電腦設計，實驗室「還是要做幾百到幾千個候選的庫」。他們因此改做 minibinder——設計工具比較成熟，也更耐熱。",
             en: "They first considered nanobodies. A professor at UCSF told them that even with computational design his lab still makes libraries of hundreds or thousands of candidates. So they switched to minibinders, which had better design tools and more heat stability." } },
      { flag: { zh: "失敗", en: "Nothing bound" }, t: { zh: "第一輪：15 個設計，零個結合", en: "Round one: 15 designs, nothing bound" },
        d: { zh: "他們找出目標表面上的熱點、做了 15 個候選，第一次實驗沒有任何一個確認結合。這一步沒有任何捷徑可以跳過。",
             en: "They picked hotspots on the target surface, made 15 candidates, and the first experimental round produced no confirmed binding. There is no way to skip this step." } },
      { t: { zh: "改電腦那一步，順手做出一個工具", en: "Fix the computer step, and build a tool doing it" },
        d: { zh: "一位做蛋白結構預測模型的工程師給了意見，他們修正目標結構、把設計導向比較好接近的熱點。為了挑熱點，他們寫了一個叫 PRINCE 的軟體；它的位點層級分析比對了 15 個標的上 1,307 個做過實驗的 minibinder 設計（其中 13 個標的可用），排序模型本身則是用 6,937 個實驗觀察到的抗體–抗原界面訓練的。",
             en: "An engineer who works on protein-structure models gave them feedback; they refined the target structure and aimed at more reachable hotspots. To choose those hotspots they wrote a tool called PRINCE; its site-level analysis compared 1,307 experimentally tested minibinder designs across 15 targets (13 of them evaluable), and its ranker was trained on 6,937 experimentally observed antibody–antigen interfaces." } },
      { t: { zh: "第二輪：20 個設計，一個成了", en: "Round two: 20 designs, one worked" },
        d: { zh: "第二輪測了 20 個，其中一個確認結合 VP3。前後總共 35 個候選。他們說，就他們所知這是第一個被證實結合 DWV VP3 的 minibinder。",
             en: "The second round tested 20, and one bound VP3. Thirty-five candidates in all. They say that, to their knowledge, it is the first reported minibinder with confirmed binding to DWV's VP3." } }
    ],
    results: [
      { n: "35 → 1", t: { zh: "測過的候選，最後一個結合", en: "candidates tested, one binder" }, d: { zh: "他們的紀錄裡，35 個中有 18 個判定沒有結合，另外 16 個的測定沒有給出可用的數據。所以「成功率」要講的話是 19 個可用結果裡的 1 個。", en: "In their own records 18 of the 35 were called non-binders and 16 assays gave no usable measurement, so the honest hit rate is 1 of 19 usable results." } },
      { n: "< $400", t: { zh: "這一輪 binder 的運算花費", en: "computation for the binder campaign" }, d: { zh: "他們自己拿來對照的是一份業界技術報告：每個標的編列 $10,000 的 GPU 預算。注意這是自付的部分，他們的 BLI 篩選是廠商贊助的。", en: "Their own comparison is an industry technical report that budgeted $10,000 of GPU time per single-target campaign. This is out-of-pocket only: their BLI screening was donated by a vendor." } },
      { n: "603.6 nM", t: { zh: "最佳候選的親和力", en: "affinity of the lead candidate" }, d: { zh: "外部實驗室用 BLI 測的，兩次重複，95% 信賴區間 497.1–733.3 nM。", en: "Measured by BLI at an outside lab across two replicates, 95% CI 497.1–733.3 nM." } },
      { n: "1,307", t: { zh: "工具的位點分析比對過的設計", en: "designs their tool's site analysis compared" } }
    ],
    note: { zh: "他們自己把界線寫得很清楚：這些實驗證明的是「結合到實驗室裡那個 VP3 蛋白」，不是「在蜜蜂身上有保護效果」——後者他們沒有做。wiki 凍結後他們又補做了一組陰性對照，才敢說這個結合看起來是有專一性的。你的提案也要這樣寫：做到哪裡就寫到哪裡。",
            en: "They drew the line themselves: the experiments show binding to the VP3 construct in the lab, not protection in a bee — which they did not test. After the wiki freeze they went back and added a negative control before saying the binding looked specific. Write your proposal the same way: claim exactly as far as you got." }
  },

  more: [
    { t: { zh: "Kim et al. 2026：鋅水解酵素的設計（全文免費）", en: "Kim et al. 2026, metallohydrolase design (free full text)" },
      url: "https://pmc.ncbi.nlm.nih.gov/articles/PMC12727532/",
      d: { zh: "從頭到尾最清楚的一個實例：theozyme → 5,120 條軌跡 → 96 個基因 → 動力學數據。想看一個 de novo 專案長什麼樣，讀這篇，不要只讀 review。",
           en: "The clearest end-to-end worked example: theozyme, 5,120 trajectories, 96 genes, kinetics. If you want to see what one de novo project actually looks like, read this rather than only the review." } },

    { t: { zh: "RFdiffusion（GitHub）", en: "RFdiffusion on GitHub" },
      url: "https://github.com/RosettaCommons/RFdiffusion",
      d: { zh: "生成蛋白骨架的工具，BSD 授權，README 寫明非營利與營利都免費，並連到一個 Google Colab notebook。先讀 README 的安裝需求再決定可行性。",
           en: "The tool that generates protein backbones. BSD licensed, and the README says it is free for non-profit and for-profit use alike, and links a Google Colab notebook. Read the install requirements before judging feasibility." } },

    { t: { zh: "ProteinMPNN（GitHub）", en: "ProteinMPNN on GitHub" },
      url: "https://github.com/dauparas/ProteinMPNN",
      d: { zh: "骨架有了之後，用它決定每個位置放哪個胺基酸。MIT 授權。幾乎每一篇這裡引用的論文都用了它。",
           en: "Once you have a backbone, this decides which amino acid goes at each position. MIT licensed, and used in nearly every paper cited on this page." } },

    { t: { zh: "BindCraft（GitHub）", en: "BindCraft on GitHub" },
      url: "https://github.com/martinpacesa/BindCraft",
      d: { zh: "另一條做結合蛋白的開源路線（Nature 2025），回報實驗成功率 10%–100%，不需要高通量篩選。需要 Nvidia GPU，有 Colab 版但記憶體可能不夠大型複合物。",
           en: "A second open-source route to binders (Nature 2025), reporting experimental success rates of 10 to 100 per cent without high-throughput screening. Needs an Nvidia GPU; there is a Colab version, but it may lack memory for larger complexes." } },

    { t: { zh: "ColabFold（GitHub）", en: "ColabFold on GitHub" },
      url: "https://github.com/sokrypton/ColabFold",
      d: { zh: "在瀏覽器裡用 Colab 的免費 GPU 跑 AlphaFold2，檢查設計摺不摺得起來。MIT 授權。這會是我們最先會用上的工具。",
           en: "Run AlphaFold2 in a browser on Colab's free GPU to check whether a design folds. MIT licensed. This is likely the first of these tools we would actually use." } },

    { t: { zh: "Lauko et al. 2025：絲胺酸水解酵素（全文免費）", en: "Lauko et al. 2025, serine hydrolases (free full text)" },
      url: "https://pmc.ncbi.nlm.nih.gov/articles/PMC12288761/",
      d: { zh: "酵素設計的姊妹篇，講的是多步驟反應怎麼設計。和 Kim 2026 對照著讀，可以看出「篩選活性中心的穩定度」這個想法是怎麼被反覆驗證的。注意：這個免費版是作者手稿，不是期刊正式版，裡面的催化效率寫 4.3 × 10³；正式版（上面重點那一條引用的）是 2.2 × 10⁵。以正式版為準。",
           en: "The companion enzyme paper, on designing multistep reactions. Read alongside Kim et al. 2026 to see how the idea of filtering on active-site stability was tested twice over. Note: this free copy is the author manuscript, not the journal's version, and gives the catalytic efficiency as 4.3 × 10³; the published version cited in the key points above gives 2.2 × 10⁵. Go by the published one." } }
  ]
};
