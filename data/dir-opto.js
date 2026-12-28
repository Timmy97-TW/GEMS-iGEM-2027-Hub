// Direction page: Optogenetics (光遺傳學). One of the technical directions offered to the 2027 team.
// Read by the research page as a plain <script> global. Edited BY HAND.
//
// THE ONE RULE: every number, result and capability claim on this page comes from a paper that was
// fetched and read. Each carries author + year + journal + a https:// link. If something could not be
// verified, it is not here. A shorter true page beats a longer plausible one.
//
// Built on the review the instructors assigned: Hoffman, Tang & Avalos 2022, Annual Review of Chemical
// and Biomolecular Engineering 13:373-403. The publisher's copy is paywalled; the authors' own version
// is free at OSTI (see `more`) and the full 51-page text was read for this page.
// Written 2026-12-28.

const DIR_OPTO = {
  id: "opto",
  t: { zh: "光遺傳學", en: "Optogenetics" },

  line: { zh: "把光當成細胞的開關：想開就開、想關就關，而且可以指定時間、位置和強弱。",
          en: "Light as the cell's switch: on, off, on again, and you choose when, where and how strong." },

  lede: { zh: "化學誘導劑倒進燒瓶就拿不回來了，光不一樣——關掉燈就等於把誘導劑收回去。在大腸桿菌裡，CcaSR 這套綠光開關可以讓同一群細胞在紅光下和綠光下的螢光蛋白產量差 310 倍。這篇回顧整理的就是：這件事已經被拿去做出哪些東西。",
          en: "A chemical inducer cannot be taken back out of a flask. Light can: switching the LED off is the same as removing the inducer. In E. coli, the CcaSR green-light switch moves the same cells' fluorescent-protein output 310-fold between red light and green. The assigned review collects what people have actually built with that." },

  deck: "https://docs.google.com/presentation/d/1rBlSQfitTaxaG1QxeNla3q69ZvgpzfIjZa_ds1OhZWo/edit",

  paper: {
    cite: "Hoffman, Tang & Avalos 2022, Annu. Rev. Chem. Biomol. Eng. 13:373-403",
    t: { zh: "光遺傳學照亮微生物工程的各種應用", en: "Optogenetics Illuminates Applications in Microbial Engineering" },
    url: "https://www.annualreviews.org/content/journals/10.1146/annurev-chembioeng-092120-092340",
    where: { zh: "PDF 貼在 Discord 的 important-documents", en: "The PDF is posted in Discord, in important-documents" },
    why: { zh: "這是回顧（review），不是單篇研究。它把 157 篇論文整理成一張地圖：有哪些光開關、分別要什麼顏色、已經被拿去做過什麼。讀完這一篇，等於知道這個領域現在能做到哪裡，而不用自己翻五十篇。",
           en: "This is a review, not a single study. It folds 157 papers into one map: which light switches exist, what colour each needs, and what each has already been used for. Reading this one tells you where the field actually stands, instead of you reading fifty papers to find out." },
    read: [
      { t: { zh: "第 1 步：Abstract，然後直接跳到第 4 節 Conclusions", en: "Step 1: the abstract, then jump to section 4, Conclusions" },
        d: { zh: "大約 15 分鐘。Conclusions 誠實寫出三個還沒解決的問題——光進不去、幾乎全是藍光、多色同時控制幾乎沒人做。先知道限制，再看能力。",
             en: "About 15 minutes. The conclusions name three unsolved problems outright: light does not penetrate, almost everything is blue-light, and multicolour control is barely explored. Learn the limits before the capabilities." } },
      { t: { zh: "第 2 步：第 2 節加 Table 1", en: "Step 2: section 2 and Table 1" },
        d: { zh: "這是「菜單」。Table 1 把每一套系統按波長排好：藍光、綠／紅光、紅／遠紅光、近紅外光，各自在什麼生物裡跑過，控制的是轉錄、轉譯後、還是基因體層級。選方向時你會一直回來看這張表。",
             en: "This is the menu. Table 1 sorts every system by wavelength (blue, green/red, red/far-red, near-infrared) and says which organism it has run in and whether it acts on transcription, on proteins after translation, or on the genome. You will keep coming back to this table." } },
      { t: { zh: "第 3 步：Figure 1 到 Figure 4", en: "Step 3: figures 1 to 4" },
        d: { zh: "圖比文字快。Figure 1 是單組分 vs 雙組分；Figure 3 是三種線路：直接開、反過來（暗的時候才開）、放大（讓很弱的光也有用）。看懂這四張，後面的應用都讀得動。",
             en: "The figures are faster than the text. Figure 1 is one-component versus two-component. Figure 3 is the three circuit shapes: switch on directly, invert it so darkness is the signal, or amplify it so very weak light still works. Understand these four and the rest opens up." } },
      { t: { zh: "第 4 步：3.1 節，代謝工程與蛋白生產", en: "Step 4: section 3.1, metabolic engineering and protein production" },
        d: { zh: "數字最多的一節，也最接近「做出一個產品」。如果你的想法是「讓細菌生產某個東西」，從這節找你的例子。",
             en: "The section with the most numbers, and the one closest to making a product. If your idea is 'get bacteria to produce something', find your example here." } },
      { t: { zh: "第 5 步：3.4 節最後一段", en: "Step 5: the last paragraph of section 3.4" },
        d: { zh: "整篇最誠實的一段。它直說：生醫應用幾乎都還在用藍光，而藍光穿不進組織；大家改用的 upconversion（上轉換）材料效率低、需要很強的光、會發熱，長期毒性還是未知。這種段落最值得搬進 proposal 的 limitations。",
             en: "The most honest paragraph in the paper. It says plainly that biomedical work still runs on blue light, that blue does not pass through tissue, and that the upconversion materials used instead are inefficient, need intense illumination, can overheat, and have unknown long-term toxicity. This is the kind of paragraph that belongs in your proposal's limitations." } }
    ],
    hard: [
      { w: "chromophore",
        zh: "發色團。感光蛋白自己不會吸光，要抓住一個會吸光的小分子才看得見。藍光系統用 flavin（黃素），每個細胞本來就有；綠光、紅光、近紅外光系統要 phycocyanobilin 或 biliverdin，大腸桿菌不會做，你得把製造它的基因額外塞進去。這一句決定了你的實驗難度。",
        en: "The light-absorbing small molecule a photoreceptor must hold. Without one the protein is blind. Blue-light systems use flavin, which every cell already makes. Green, red and near-infrared systems need phycocyanobilin or biliverdin, which E. coli does not make, so you have to add the genes that build it. This one fact sets how hard your experiment is." },
      { w: "two-component system",
        zh: "雙組分系統。兩個蛋白分工：一個感光的激酶（kinase）被光改變，去磷酸化第二個蛋白（response regulator，反應調節蛋白），第二個蛋白再去打開啟動子。缺點是兩個蛋白的量必須配得剛剛好。",
        en: "Two proteins doing one job. A light-sensing kinase changes when light hits it, then phosphorylates a second protein, the response regulator, which switches a promoter on. The catch is that the two proteins' expression levels have to be balanced against each other." },
      { w: "fold-change / dynamic range",
        zh: "倍數變化／動態範圍。開的時候的訊號除以關的時候的訊號。310 倍就是開比關多 310 倍。所有光開關的論文，最後都在比這個數字。",
        en: "The ON signal divided by the OFF signal. 310-fold means 310 times more when on than off. Every paper about a light switch is, in the end, competing on this number." },
      { w: "leakiness",
        zh: "滲漏。該關的時候還是漏出來的那一點表現量。它是倍數變化的天敵：漏得越多，倍數越低。很多系統不是「開不夠強」，是「關不夠乾淨」。",
        en: "How much the system still makes when it is meant to be off. It is the enemy of fold-change: the more it leaks, the lower the ratio. Most failed light switches are not weak when on, they are dirty when off." },
      { w: "exponential / stationary phase",
        zh: "對數生長期／穩定期。細菌先快速分裂，養分變少後停止長大。工業上真正做出產物的是穩定期，但幾乎所有誘導系統都是在對數期調出來的。這個落差就是下面第一個重點的全部內容。",
        en: "Bacteria divide fast, then nutrients run low and growth stops. Industrially the product is made in stationary phase, but almost every inducible system was tuned in exponential phase. That gap is the whole of key point 1 below." },
      { w: "duty cycle",
        zh: "工作週期。閃爍的光裡，每個週期有幾成的時間是亮的。85% duty cycle 就是亮 85%、暗 15%。這是一個你可以轉的旋鈕，而且實驗證明它比週期長短重要。",
        en: "In a pulsing light signal, the share of each cycle that the light is on. An 85% duty cycle is on for 85% of the time. It is a dial you can turn, and the data say it matters more than how long the cycle is." }
    ]
  },

  points: [
    { t: { zh: "在細胞長大時很好用的開關，到了真正要生產的時候壞掉了", en: "A switch that works beautifully while cells grow can be dead by the time they produce" },
      d: { zh: "CcaSR v3.0 在對數期用綠光把 sfGFP 推高 310 倍，同一株細菌進入穩定期後幾乎沒反應。原因很具體：質體上 ccaS 卡匣末端的終止子（terminator）和 ho1-pcyA 卡匣末端的終止子序列一模一樣，兩段重組之後把中間的 ho1-pcyA 整段刪掉了——那段正是製造發色團的工廠。重建後的 CcaSR-stat 把倍數拉回 80 倍，而且只在穩定期作用。",
           en: "CcaSR v3.0 pushes sfGFP 310-fold with green light in exponential phase. The same cells in stationary phase barely respond. The cause is specific: the terminator at the end of the ccaS cassette had the identical sequence to the terminator at the end of the ho1-pcyA cassette, the two recombined, and the ho1-pcyA between them was deleted. That cassette was the factory for the chromophore. The rebuilt CcaSR-stat gets 80-fold back, and works only in stationary phase." },
      n: "310 → 80", src: "Lazar et al. 2025, Nat. Commun.", url: "https://doi.org/10.1038/s41467-025-67829-8" },

    { t: { zh: "選顏色就是在選實驗難度", en: "Choosing a colour is choosing how hard the experiment will be" },
      d: { zh: "藍光系統用細胞本來就有的 flavin 當發色團，所以 pDawn 只要一個質體、什麼都不用加就會動。綠光、紅光、近紅外光系統要額外的發色團，大腸桿菌不會做，你得把 ho1 和 pcyA 塞進去——而那正是上面那段掉下來的卡匣。如果只有八個月，這個決定比你選哪個目標基因還重要。",
           en: "Blue-light systems use flavin, which the cell already has, so pDawn is a single plasmid that needs nothing added to the medium. Green, red and near-infrared systems need a chromophore E. coli cannot make, so you must add ho1 and pcyA — exactly the cassette that fell off above. With eight months, this choice matters more than which gene you put downstream." },
      n: "1 plasmid", src: "Ohlendorf et al. 2012, J. Mol. Biol.", url: "https://doi.org/10.1016/j.jmb.2012.01.001" },

    { t: { zh: "光可以瞄準，而且比你以為的準很多", en: "Light can be aimed, and far more sharply than you would guess" },
      d: { zh: "2005 年就有人把一整片大腸桿菌當成底片，把紅光的圖樣投影上去，印出大約每平方英吋 1 億像素的二維化學影像。十三年後，用 pDawn 控制黏附蛋白 Ag43，可以在各種材質上、甚至在密閉培養腔裡，把活的生物膜畫成 25 微米解析度的圖案，而且表面完全不需要預處理。這是化學誘導劑永遠做不到的事。",
           en: "In 2005 a lawn of E. coli was used as photographic film: a pattern of red light projected onto it produced a two-dimensional chemical image at roughly 100 megapixels per square inch. Thirteen years later, pDawn driving the adhesin Ag43 patterned living biofilms down to 25 µm resolution, on a range of substrates and even inside sealed culture chambers, with no surface pretreatment at all. No chemical inducer can do this." },
      n: "25 µm", src: "Jin & Riedel-Kruse 2018, PNAS; Levskaya et al. 2005, Nature", url: "https://doi.org/10.1073/pnas.1720676115" },

    { t: { zh: "閃爍的光比一直開著的光做出更多東西", en: "Blinking the light out-produced leaving it on" },
      d: { zh: "在 25 毫升的生物反應器裡，固定 7 µmol/m²/s 的綠光讓 p-coumaric acid 累積四天後停在 34.8 mg/L。換成閃的——週期 10 分鐘、85% 的時間亮——細菌連續生產八天，最後到 87.8 mg/L，而且長得更好（OD600 1.5 比 1.0）。作者的解釋是：一直開著會讓酵素過量而中毒，閃爍給了細胞喘息的時間。有趣的是週期長短沒有顯著差別，有差別的是 duty cycle。",
           en: "In a 25 mL bioreactor, a steady 7 µmol/m²/s of green light built p-coumaric acid for four days and then stalled at 34.8 mg/L. Pulsed instead — a 10-minute period, on 85% of the time — the cells kept producing for eight days and reached 87.8 mg/L, while growing better (OD600 1.5 versus 1.0). The authors read this as enzyme overexpression being toxic, with the gaps letting cells recover. Notably, the length of the cycle made no significant difference; the duty cycle did." },
      n: "87.8 vs 34.8 mg/L", src: "Lazar et al. 2025, Nat. Commun.", url: "https://doi.org/10.1038/s41467-025-67829-8" },

    { t: { zh: "一整場發酵可以完全只用光跑完，什麼都不加", en: "A whole fermentation can be run on light alone, with nothing added" },
      d: { zh: "酵母菌被設計成「亮的時候長大、暗的時候生產」：用光控制一個生長必需的基因，再用反轉線路讓生產基因只在暗中打開。這樣做出 8.49 ± 0.31 g/L 的 isobutanol 和 2.38 ± 0.06 g/L 的 2-methyl-1-butanol。從頭到尾沒有換培養基、沒有加誘導劑，只有燈的排程。注意這是在酵母菌裡做的，不是大腸桿菌。",
           en: "Yeast was wired to grow in light and produce in darkness: a gene essential for growth under a light-activated circuit, the production genes under an inverter so they switch on only in the dark. That gave 8.49 ± 0.31 g/L isobutanol and 2.38 ± 0.06 g/L 2-methyl-1-butanol. No medium swap, no inducer added at any point — only a lighting schedule. Note this is in S. cerevisiae, not E. coli." },
      n: "8.49 g/L", src: "Zhao et al. 2018, Nature", url: "https://doi.org/10.1038/nature26141" },

    { t: { zh: "整個領域最大的限制是：光進不去", en: "The whole field's biggest limit is that light does not get in" },
      d: { zh: "回顧把這件事列為首要障礙。細胞一密，中間就收不到光；桶子一大，更收不到。目前的解法（反轉線路、放大線路、上轉換材料）照回顧的說法「都還沒在工業級生物反應器或大型動物身上測試過」。本頁引用的所有細菌研究中，最大的反應器是 25 毫升。寫提案時請把這句話放進 limitations，不要假裝沒有。",
           en: "The review names this as the primary obstacle. Dense cultures block light from the middle; big vessels block it further. The current workarounds — inverter circuits, amplifier circuits, upconversion materials — have, in the review's own words, yet to be tested in large-scale systems like industrial bioreactors or large animals. The largest reactor behind any bacterial result on this page is 25 mL. Put that in your proposal's limitations rather than hoping nobody asks." },
      n: "25 mL", src: "Hoffman et al. 2022, Annu. Rev. Chem. Biomol. Eng.", url: "https://doi.org/10.1146/annurev-chembioeng-092120-092340" },

    { t: { zh: "光開關的反應速度差了四個數量級，看你控制在哪一層", en: "Light switches differ in speed by four orders of magnitude, depending on what layer they act on" },
      d: { zh: "EL222 這類控制轉錄的藍光蛋白，開啟不到 10 秒、關閉不到 50 秒，動態範圍超過 100 倍（在哺乳類細胞株和斑馬魚胚胎裡測的）。而 CcaSR-stat 在穩定期的大腸桿菌裡，時間常數是 16.5 小時。兩個都叫光開關。如果你的題目需要「秒」等級的控制，選系統時就不能只看倍數。",
           en: "EL222, a blue-light protein acting on transcription, switches on in under 10 seconds and off in under 50, with more than 100-fold range (measured in mammalian cell lines and zebrafish embryos). CcaSR-stat in stationary-phase E. coli has a time constant of 16.5 hours. Both are called light switches. If your idea needs second-scale control, fold-change is not the number to choose on." },
      n: "<10 s vs 16.5 h", src: "Motta-Mena et al. 2014, Nat. Chem. Biol.", url: "https://doi.org/10.1038/nchembio.1430" },

    { t: { zh: "控制光的硬體是開源的，而且便宜到高中生做得起", en: "The hardware for controlling light is open source, and cheap enough for a high-school team" },
      d: { zh: "Light Plate Apparatus（LPA）：零件總價 400 美元以下，24 孔，每孔可獨立給兩個光訊號，波長 310 到 1550 nm 都能裝，強度可調三個數量級，時間解析度到毫秒，而且論文明寫「非專家一天之內可以組裝並校正完成」。排程用網頁工具 Iris。更新的 LEMOS 2.0 是 3D 列印的 32 孔 LED 板，直接放進一般盤式讀取儀裡。對一個做過感測器硬體的隊伍來說，這是整個方向裡最確定做得到的部分。",
           en: "The Light Plate Apparatus (LPA): under $400 in parts, 24 wells, two independent light signals per well, LEDs anywhere from 310 to 1550 nm, intensity adjustable across three orders of magnitude, millisecond timing — and the paper states that a non-expert can assemble and calibrate it in one day. Signals are programmed in a web tool called Iris. The newer LEMOS 2.0 is a 3D-printed 32-well LED plate that sits inside an ordinary plate reader. For a team that has built sensor hardware before, this is the most certain part of the whole direction." },
      n: "under $400", src: "Gerhardt et al. 2016, Sci. Rep.", url: "https://doi.org/10.1038/srep35363" }
  ],

  how: {
    steps: [
      { t: { zh: "1. 先選顏色，不是先選基因", en: "1. Pick the colour before you pick the gene" },
        d: { zh: "藍光最省事（不用加發色團），綠／紅光可以正反都主動控制，近紅外光穿得最深但工具最少。這個決定會決定你接下來八個月要做幾件事。",
             en: "Blue is the least work (no chromophore to add). Green/red gives you an active off-switch as well as an on-switch. Near-infrared penetrates deepest but has the fewest ready tools. This decision sets how many things you have to build." } },
      { t: { zh: "2. 把感光蛋白和報導基因放進細胞", en: "2. Put the photoreceptor and a reporter into the cell" },
        d: { zh: "第一輪不要接真正的目標基因，接螢光蛋白。你需要一個看得見、量得到的輸出，才知道開關到底有沒有在動。雙組分系統還要再調兩個蛋白各自的表現量。",
             en: "For round one, do not connect your real target gene — connect a fluorescent protein. You need an output you can see and measure before you can tell whether the switch works at all. Two-component systems also need the two proteins' expression levels balanced." } },
      { t: { zh: "3. 蓋一台會照排程發光的燈", en: "3. Build a light that runs a schedule" },
        d: { zh: "LED、驅動電路、排程。最低限度要能設定波長、強度（連續可調，不是只有開和關）、週期和 duty cycle。孔與孔之間不能漏光，否則你的「暗」不是真的暗。",
             en: "LEDs, a driver, a schedule. At minimum it must set wavelength, intensity (continuously, not just on/off), period and duty cycle. Neighbouring wells must not leak into each other, or your dark condition is not dark." } },
      { t: { zh: "4. 先量「關」的時候，再量「開」的時候", en: "4. Measure the OFF state first, the ON state second" },
        d: { zh: "滲漏決定你的上限。有一組人為了把 pgi 的滲漏壓下來，調了質體拷貝數、還在蛋白上加了 ssrA 降解標籤，開關才真的有用。先把關關乾淨，倍數自然會出來。",
             en: "Leakiness sets your ceiling. One group had to drop the plasmid copy number and add an ssrA degradation tag to the protein before their pgi switch did anything useful. Get the off state clean and the fold-change follows." } },
      { t: { zh: "5. 在你真正要用的時期再量一次", en: "5. Measure again in the phase you will actually use" },
        d: { zh: "最容易跳過、也最貴的一步。CcaSR v3.0 就是在這裡死掉的：對數期量到 310 倍，大家都以為沒事，直到有人在穩定期量了一次。你打算在哪個時期用，就要在那個時期驗證。",
             en: "The step that is easiest to skip and most expensive to skip. This is where CcaSR v3.0 died: 310-fold in exponential phase, everyone satisfied, until somebody measured in stationary phase. Validate in the condition you intend to use." } }
    ],
    fig: "assets/fig-opto-how.svg",
    figAlt: { zh: "五個步驟：選顏色、建菌株、蓋燈、先量關的時候、在真正要用的時期再量一次。前三步是藍色（你在建東西），後兩步是綠色（你在量東西）。下方四格是裝置實際要做對的規格：波長（綠光 520 nm 開、紅光 660 nm 關）、強度（0.1 到 100 µmol/m²/s，最佳在 7）、排程（10 分鐘週期、85% 亮）、硬體（LPA，400 美元以下，24 孔，一天組好）。",
              en: "Five steps: pick a colour, build the strain, build the light, measure the OFF state first, then test in the phase you will really use. The first three are blue because you are building something; the last two are green because you are measuring it. Below, the four things the rig has to get right: wavelength (520 nm green on, 660 nm red off), intensity (0.1 to 100 µmol/m²/s, best yield at 7), schedule (10-minute period, 85% on) and hardware (the Light Plate Apparatus, under $400, 24 wells, one day to build)." }
  },

  systems: [
    { name: "CcaSR",
      light: { zh: "綠光開 520 nm，紅光關 660 nm", en: "Green on at 520 nm, red off at 660 nm" },
      does: { zh: "大腸桿菌裡最常用的細菌光開關。綠光讓激酶 CcaS 去磷酸化 CcaR，CcaR 打開 PcpcG2 啟動子。優點是「關」是主動的——照紅光就關，不必等暗下來。對數期版本 310 倍，穩定期專用版本 80 倍。另有枯草桿菌（B. subtilis）版本。",
              en: "The most used bacterial light switch in E. coli. Green light lets the kinase CcaS phosphorylate CcaR, which opens the PcpcG2 promoter. Its strength is that OFF is active: shine red and it closes, no waiting for darkness. 310-fold in the exponential-phase version, 80-fold in the stationary-phase one. A Bacillus subtilis version also exists." },
      n: "310-fold",
      watch: { zh: "要自己做發色團（ho1-pcyA）。那段卡匣會因為終止子重組整段掉下來，而且 CcaSR v3.0 的兩個質體會把菌的 OD600 從 2.90 壓到 1.23——代謝負擔很實在。",
               en: "You must build the chromophore yourself (ho1-pcyA). That cassette can be deleted outright by terminator recombination, and the two CcaSR v3.0 plasmids drop the strain's OD600 from 2.90 to 1.23. The metabolic burden is real." },
      cite: "Lazar et al. 2025, Nat. Commun.", url: "https://doi.org/10.1038/s41467-025-67829-8" },

    { name: "pDawn / pDusk (YF1-FixJ)",
      light: { zh: "藍光", en: "Blue light" },
      does: { zh: "單一質體，培養基什麼都不用加——這是入門門檻最低的光系統。pDusk 是亮的時候關；pDawn 多接一層 cI 抑制子把反應反過來，變成亮的時候開，最高 460 倍。空間控制可以做到 20 微米尺度。",
              en: "One plasmid, nothing added to the medium — the lowest barrier to entry of any light system. pDusk switches off in light; pDawn adds a cI repressor layer to invert that, switching on in light, with up to 460-fold induction. Spatial control works down to the 20 µm scale." },
      n: "460-fold",
      watch: { zh: "「關」只能靠關燈，沒有主動關閉的波長，所以恢復比較慢。而且藍光穿透力最差——想做組織內或大體積的題目，這是硬傷。",
               en: "OFF means darkness only; there is no active off-wavelength, so it reverts more slowly. And blue penetrates worst of all, which is a hard limit for anything inside tissue or in a large volume." },
      cite: "Ohlendorf et al. 2012, J. Mol. Biol.", url: "https://doi.org/10.1016/j.jmb.2012.01.001" },

    { name: "EL222",
      light: { zh: "藍光", en: "Blue light" },
      does: { zh: "單組分系統：一個蛋白同時負責感光和結合 DNA，所以不用煩惱兩個蛋白的比例。動態範圍超過 100 倍，開啟不到 10 秒、關閉不到 50 秒，而且對光強度的反應幾乎是線性的。已在哺乳類細胞株和完整的斑馬魚胚胎裡做過。",
              en: "A one-component system: a single protein both senses light and binds DNA, so there is no two-protein ratio to tune. Over 100-fold dynamic range, on in under 10 seconds, off in under 50, with a near-linear response to light level. Demonstrated in several mammalian cell lines and in intact zebrafish embryos." },
      n: "<10 s on",
      watch: { zh: "快歸快，但在酵母菌裡做代謝工程的人之所以在它上面再加一層反轉線路（暗的時候才生產），正是因為擔心高密度培養時光進不去。單組分不等於沒有限制。",
               en: "Fast, but the reason yeast metabolic engineers built inverter circuits on top of it (produce in the dark) was precisely the worry that light will not reach a dense culture. One component does not mean no constraints." },
      cite: "Motta-Mena et al. 2014, Nat. Chem. Biol.", url: "https://doi.org/10.1038/nchembio.1430" },

    { name: "BphS / BphO + EB1",
      light: { zh: "近紅外光合成，藍光分解", en: "Near-infrared to make it, blue to destroy it" },
      does: { zh: "這一套不是控制基因，是控制第二信使 c-di-GMP 的濃度——而 c-di-GMP 決定細菌要游泳還是要黏下來形成生物膜。近紅外光的 BphS 合成它，藍光的 EB1 分解它（活性上調超過 30 倍）。兩個湊成一組雙色開關，可以把生物膜打開又關掉。",
              en: "This one does not control a gene — it controls the concentration of the second messenger c-di-GMP, which decides whether bacteria swim or settle into a biofilm. BphS makes it under near-infrared; EB1 destroys it under blue (more than 30-fold upregulated). Together they form a two-colour pair that switches biofilms on and off." },
      n: ">30-fold",
      watch: { zh: "EB1 的光活化依賴氧氣濃度，而且關燈後要約 6 分鐘半衰期才回到靜止態。近紅外光穿得深是最大賣點，但工具數量遠少於藍光。",
               en: "EB1's light activation depends on oxygen levels, and after the light goes out it returns to its inactive ground state with a half-life of about 6 minutes. Deep penetration is the selling point; the toolbox is far smaller than for blue." },
      cite: "Ryu et al. 2017, J. Bacteriol.", url: "https://doi.org/10.1128/JB.00014-17" },

    { name: "UirS-UirR",
      light: { zh: "紫外—紫光開，綠光關", en: "UV-violet on, green off" },
      does: { zh: "目前唯一只被紫外—紫光啟動的轉錄調控工具，也是所有可逆光開關裡波長最短的。輸出在改變光照後幾分鐘內就跟著變，所以可以用來「畫」出指定的表現量曲線。在大腸桿菌裡做的。",
              en: "The only transcriptional tool activated exclusively by UV-violet light, and the most blue-shifted photoreversible switch there is. Its output changes within minutes of a change in light, which makes it usable for programming a demanding expression curve. Built in E. coli." },
      n: "minutes",
      watch: { zh: "紫外光對細胞不友善，穿透力也最差。2024 年 ASU 隊伍把它裝進自製生物反應器，最後只量到 13% 的表現量差異——想用它的人請先看那段紀錄。",
               en: "UV is unkind to cells and penetrates worst of all. The ASU 2024 iGEM team put it in a home-built bioreactor and ended up measuring only a 13% change in expression. Read their record before choosing this one." },
      cite: "Ramakrishnan & Tabor 2016, ACS Synth. Biol.", url: "https://doi.org/10.1021/acssynbio.6b00068" }
  ],

  examples: [
    { t: { zh: "用閃爍的綠光把產量從 34.8 拉到 87.8 mg/L", en: "Blinking green light took the titre from 34.8 to 87.8 mg/L" },
      d: { zh: "把 tyrosine ammonia lyase 接在只在穩定期作用的 CcaSR-stat 下，用光的強度和節奏調它的量。固定光的最佳強度是 7 µmol/m²/s，做到 71.3 ± 2.8 mg/L 的 p-coumaric acid；換到 25 毫升反應器並改用閃爍訊號後到 87.8 mg/L，連續生產八天沒停。",
           en: "Tyrosine ammonia lyase was placed under CcaSR-stat, which only acts in stationary phase, and its level tuned by light intensity and rhythm. The best steady intensity, 7 µmol/m²/s, gave 71.3 ± 2.8 mg/L p-coumaric acid; moving to a 25 mL reactor with a pulsed signal reached 87.8 mg/L and kept producing for eight days without stalling." },
      n: "87.8 mg/L", stage: { zh: "大腸桿菌，25 毫升反應器", en: "In E. coli, 25 mL bioreactor" },
      cite: "Lazar et al. 2025, Nat. Commun.", url: "https://doi.org/10.1038/s41467-025-67829-8" },

    { t: { zh: "用紅綠光把糖解作用的流量從 0.5% 切到 50%", en: "Red and green light moved glycolytic flux from 0.5% to 50%" },
      d: { zh: "細胞分解葡萄糖有兩條路。研究者用 CcaSR 控制一個叫 pgi 的基因，就讓走第一條路（EMP）的流量在綠光下是 50%、紅光下只剩 0.5%，其餘走第二條路。關鍵不是「開得多強」：他們是靠降低質體拷貝數、再加 ssrA 降解標籤把滲漏壓下來，開關才真的有用。",
           en: "A cell has two routes for breaking down glucose. Controlling one gene, pgi, with CcaSR shifted the flux down the first route (EMP) to 50% under green light and just 0.5% under red, with the rest going the other way. The win was not in making ON stronger: they lowered the plasmid copy number and added an ssrA degradation tag to cut leakiness, and only then did the switch do anything." },
      n: "0.5% → 50%", stage: { zh: "大腸桿菌", en: "In E. coli" },
      cite: "Tandar et al. 2019, Metab. Eng.", url: "https://doi.org/10.1016/j.ymben.2019.06.002" },

    { t: { zh: "把光遺傳學細菌送進老鼠腸道治療腸炎", en: "Light-controlled bacteria sent into a mouse gut to treat colitis" },
      d: { zh: "藍光進不了老鼠的腸子，所以研究者把會感光的 E. coli Nissle 1917 包在一種上轉換微凝膠裡——那材料會把能穿透組織的近紅外光轉成藍光，在細菌旁邊就地點亮。照近紅外光後，細菌定殖並緩解了 DSS 誘導的腸炎。這是「光進不去」目前最具體的繞道方式，也是它的代價：多一層材料、效率低、長期毒性未知。",
           en: "Blue light cannot reach a mouse's gut, so the bacteria — light-responsive E. coli Nissle 1917 — were wrapped in upconversion microgels, a material that converts tissue-penetrating near-infrared into blue light right next to the cells. Under near-infrared, the bacteria colonised and eased DSS-induced colitis. This is the most concrete workaround for the penetration problem, and also its price: an extra material, low efficiency, unknown long-term toxicity." },
      n: "NIR → blue", stage: { zh: "老鼠", en: "In mice" },
      cite: "Cui et al. 2021, Cell Rep.", url: "https://doi.org/10.1016/j.celrep.2021.109690" },

    { t: { zh: "只靠燈的排程跑完一整場酵母菌發酵", en: "A whole yeast fermentation run by a lighting schedule" },
      d: { zh: "亮的時候用 OptoEXP 打開生長必需基因，暗的時候用 OptoINVRT 反轉線路打開生產基因，做出 8.49 ± 0.31 g/L 的 isobutanol。同一組人也證明這套在 5 公升的生物反應器裡、細胞密度到 OD600 50 的時候仍然可以均勻誘導——是目前規模最大的驗證之一。",
           en: "OptoEXP opens a growth-essential gene in light; the OptoINVRT inverter opens the production genes in darkness. The result was 8.49 ± 0.31 g/L isobutanol. The same group showed that induction stays uniform in a 5 L bioreactor at cell densities up to OD600 50 — one of the largest-scale demonstrations there is." },
      n: "5 L, OD600 50", stage: { zh: "釀酒酵母", en: "In S. cerevisiae" },
      cite: "Zhao et al. 2018, Nature", url: "https://doi.org/10.1038/nature26141" }
  ],

  igem: [
    { team: "ASU", year: 2024,
      t: { zh: "自製 Arduino 生物反應器加 UirS/UirR 紫外光開關。硬體做出來了，最終成本約 124 美元（寫在他們的 hardware 頁）。但光控制的結果很勉強：最後一輪的兩小時單點量測，綠光和紫外光之間只差 13% 的表現量；另一組 16 小時的時間序列裡，綠光的效果 1.5 小時後就消失。想做硬體的人務必連 engineering 頁一起讀——誠實的失敗紀錄比成功的故事有用。",
           en: "A home-built Arduino turbidostat plus the UirS/UirR UV-violet switch; their hardware page gives the final cost as about $124. The hardware got built; the light control barely worked. A two-hour single-timepoint measurement in their last cycle showed only a 13% change in expression between green and UV, and in a separate 16-hour time course the green effect was gone after 1.5 hours. If you want to build hardware, read their engineering page too — an honest failure record is worth more than a success story." },
      url: "https://2024.igem.wiki/asu/engineering" },

    { team: "UTokyo", year: 2022,
      t: { zh: "「Optopass」：用光的顏色順序當酵母菌的密碼，順序錯了就啟動自殺開關。結果是混的，而且他們寫得很清楚——基因體整合的 EL222 菌株在 420 µW/cm² 藍光下三小時後表現量約為黑暗的 3 倍，這部分成功了；但光誘導的重組在沒照光的情況下就已經發生，自殺開關他們自己寫「沒有成功」。他們的 results 頁是很好的示範：該說沒成功的時候就說沒成功。",
           en: "Optopass: a passcode made of light colours in the right order, with a kill switch if you get it wrong. The results were mixed and they said so. A genome-integrated EL222 strain reached about 3 times the dark level after 3 hours at 420 µW/cm², and that part worked. But the recombination had already progressed without any light, and of the kill switch they wrote “didn't work”. Their results page is a good model for writing up what did not work." },
      url: "https://2022.igem.wiki/utokyo/results" },

    { team: "XJTLU-CHINA", year: 2025,
      t: { zh: "藍光降解 TetR、釋放毒素 MazF 的自殺模組。他們量到的滲漏率是 84.92% 和 82.51%，自己形容為「嚴重滲漏」；生長只是暫時停住，隨後又恢復，沒有達到預期的永久停止。他們自己也補了一句：滲漏「率」高不等於滲漏「量」大，不一定代表 MazF 一直在大量表現。如果你的題目裡有 kill switch，這個數字就是你的 baseline。",
           en: "A kill module where blue light degrades TetR and releases the toxin MazF. They measured leakage rates of 84.92% and 82.51% and called it severe leakage themselves; growth was only temporarily arrested and then resumed, falling short of the permanent arrest they wanted. They add a caveat of their own: a high leakage rate is not the same as a high leakage magnitude, and does not necessarily mean MazF is being overexpressed constitutively. If your idea has a kill switch in it, that number is your baseline." },
      url: "https://2025.igem.wiki/xjtlu-china/results" }
  ],

  us: {
    can: [
      { zh: "做一台會排程的光照裝置。LPA 完全開源，零件 400 美元以下，論文明寫非專家一天可以組好並校正；更新的 LEMOS 2.0 是 3D 列印、放進一般盤式讀取儀的 32 孔版本。我們做過有感測器的生物反應器，這一段是我們的主場。",
        en: "Build a light rig that runs a schedule. The LPA is fully open source, under $400 in parts, and the paper states a non-expert can assemble and calibrate it in a day; the newer LEMOS 2.0 is a 3D-printed 32-well version that drops into an ordinary plate reader. We have built a bioreactor with sensors before. This part is our home ground." },
      { zh: "從藍光系統（pDawn/pDusk）開始。一個質體、不用加發色團、不用平衡兩個蛋白的量——在高中實驗室做出可信結果的機率最高。",
        en: "Start with a blue-light system (pDawn/pDusk). One plasmid, no chromophore to add, no two-protein ratio to balance. In a school lab, this has the best odds of producing a result anyone would believe." },
      { zh: "用螢光報導基因把倍數變化和滲漏量清楚。這本身就是一個完整、可以寫進 wiki 的結果，不需要做出任何化學品——而且這正是上面每一篇論文真正在比的數字。",
        en: "Characterise fold-change and leakiness with a fluorescent reporter. That alone is a complete result you can put on a wiki, without producing any chemical at all — and it is the number every paper above is actually competing on." },
      { zh: "把光本身量清楚。現在論文用的單位各不相同（µmol/m²/s、µW/cm²、或裝置自己的灰階值），彼此很難比較。一份誠實的校正紀錄——波長、強度、孔間漏光——對我們有用，對別的隊伍也有用。",
        en: "Measure the light itself, properly. Papers report in different units (µmol/m²/s, µW/cm², or a device's own greyscale values) and comparing them is genuinely hard. An honest calibration record — wavelength, intensity, well-to-well leakage — is useful to us and to other teams." }
    ],
    cant: [
      { zh: "做出有意義產量的化學品。Lazar 那篇的 71.3 mg/L 需要 HPLC、25 毫升的 ChiBio 反應器、加了 L-tyrosine 的 M9 培養基，還有整篇論文份量的最佳化。八個月的高中隊伍不會走到那裡，提案也不該這樣寫。",
        en: "Produce a chemical at a meaningful titre. The 71.3 mg/L in Lazar et al. took HPLC, a 25 mL ChiBio reactor, L-tyrosine-supplemented M9 and a whole paper's worth of optimisation. A high-school team in eight months will not get there, and the proposal should not pretend otherwise." },
      { zh: "任何動物實驗。老鼠不可能；就算是最溫和的替代方案（線蟲 C. elegans）也需要審查和大量顯微鏡時間。",
        en: "Any animal work. Mice are out of the question, and even the gentlest alternative, the nematode C. elegans, needs approval and a great deal of microscope time." },
      { zh: "從零建一套綠光或紅光系統。那需要把 ho1-pcyA 塞進去、調整兩個蛋白的表現量、還要防止終止子重組——有一組人花了一整篇論文處理這件事，而且是靠全質體定序才發現問題。",
        en: "Build a green- or red-light system from scratch. That means adding ho1-pcyA, balancing two proteins' expression, and guarding against terminator recombination. One lab spent an entire paper on it, and only found the problem by whole-plasmid sequencing." },
      { zh: "宣稱任何關於規模放大的事。本頁引用的最大細菌反應器是 25 毫升（酵母菌那篇是 5 公升）。我們的裝置會更小。放大的問題我們只能討論，不能聲稱解決。",
        en: "Claim anything about scale-up. The largest bacterial reactor behind any result here is 25 mL (5 L in the yeast paper). Ours will be smaller. Scale is something we can discuss, not something we can claim to have solved." }
    ],
    need: [
      { zh: "波長要對，而且要照資料表買。Lazar 那套 CcaSR 的每一個孔裡是一顆 520 nm 綠光 LED 和一顆 660 nm 紅光 LED。市面上標「綠色」的 LED 峰值可能差 10 到 20 nm，買的時候看 datasheet 的峰值波長，不要看包裝上的顏色。",
        en: "Get the wavelength right, and buy by datasheet. The CcaSR rig in Lazar et al. had one 520 nm green LED and one 660 nm red LED in every well. LEDs sold as 'green' vary by 10 to 20 nm in peak. Buy on the datasheet's peak wavelength, not the colour printed on the bag." },
      { zh: "強度要連續可調，而且要跨三個數量級。CcaSR-stat 的有效範圍是 0.1 到 100 µmol/m²/s，最佳產量出現在 7——如果你的燈只有「開」和「關」，你根本找不到那個 7。LPA 的強度正好涵蓋三個數量級。",
        en: "Intensity must be continuously adjustable across three orders of magnitude. CcaSR-stat's useful range runs from 0.1 to 100 µmol/m²/s and the best titre came at 7. If your rig only has on and off, there is no way to find that 7. The LPA's intensity control spans exactly three orders of magnitude." },
      { zh: "均勻性和孔間遮光。LEMOS 2.0 相對於上一代，寫明的改進之一就是「減少相鄰孔之間的漏光」，這樣「全黑」才能當成一個真正的條件。這件事做不好，你所有的對照組都是假的。",
        en: "Uniformity, and light-tight walls between wells. One of LEMOS 2.0's stated improvements over the previous version was reducing light leakage between adjacent microwells, so that darkness becomes a real condition. Get this wrong and every control you run is fiction." },
      { zh: "排程要能設 duty cycle，解析度要夠細。贏的那個訊號是 10 分鐘週期、70 到 85% 亮。LPA 的時間解析度到毫秒，遠超需求——重點是你的控制軟體要能設定週期和 duty cycle，不是只能設「幾點開幾點關」。",
        en: "The schedule must support duty cycles at fine resolution. The winning signal was a 10-minute period at 70 to 85% on. The LPA resolves to milliseconds, far more than needed — the real requirement is that your control software can set period and duty cycle, not just an on-time and an off-time." },
      { zh: "熱。LPA 是直接鎖在 30 °C、250 rpm 的搖床培養箱上運作的，所以 LED 的熱不能讓孔內升溫。我們沒有找到任何一篇論文給出具體的升溫數字，所以這是一個要自己量的規格：在孔裡放溫度探針，開燈前後各量一次。",
        en: "Heat. The LPA is mounted directly onto a shaking incubator running at 30 °C and 250 rpm, so the LEDs must not warm the wells. We did not find a paper that states a temperature rise in numbers, so treat this as a spec to measure yourself: put a probe in a well and read it with the lights off and on." },
      { zh: "搞清楚你的「關」是暗，還是另一個顏色。CcaSR 的紅光是主動關閉，所以 Lazar 那組在每一個孔都額外給 10 µmol/m²/s 的紅光背景；pDawn 的關就只是關燈。這兩種「關」在硬體上是完全不同的需求。",
        en: "Decide whether your OFF is darkness or another colour. For CcaSR, red is an active off, which is why every well in Lazar et al. also got a 10 µmol/m²/s red background. For pDawn, off just means the light is out. These are completely different hardware requirements." }
    ]
  },

  open: [
    { zh: "光進不去大桶子，這題還沒解。回顧直說：反轉線路、放大線路、上轉換材料這些解法「都還沒在工業級生物反應器或大型動物上測試過」。細胞越密，中間的細胞收到的光越少，而偏偏高密度才是產量來源。",
      en: "Light still does not reach into large vessels, and nobody has solved it. The review states outright that inverter circuits, amplifier circuits and upconversion materials have yet to be tested in large-scale systems like industrial bioreactors or large animals. The denser the culture, the less light reaches the middle — and density is where the yield is." },
    { zh: "生醫應用幾乎全是藍光，而藍光最穿不進去。目前的繞道是用上轉換材料把近紅外光轉成藍光，但回顧指出那些材料發光效率低、需要很強的照射、可能過熱造成脫靶效應，長期毒性與體內累積也都還是問號。直接對近紅外光有反應的細菌會是更乾淨的答案，但這類工具還很少。",
      en: "Biomedical work runs almost entirely on blue light, which penetrates worst. The workaround is upconversion material that turns near-infrared into blue, but the review notes those materials have low luminescence efficiency, need intense illumination, can overheat and cause off-target effects, and that their long-term toxicity and accumulation in the body remain open questions. Bacteria that respond to near-infrared directly would be the cleaner answer, and there are few such tools." },
    { zh: "多色同時控制幾乎沒人做。回顧把「正交的多色控制」列為最重要的未來方向，同時說這個領域「基本上還未被探索」。意思是這裡有空位——但也意味著沒有現成的食譜可以照抄。",
      en: "Multicolour control is almost untouched. The review names orthogonal multichromatic control as the most important future direction and says in the same breath that the area remains largely unexplored. That means there is room here — and also that there is no recipe to copy." },
    { zh: "控制轉錄的光開關本質上很慢。CcaSR-stat 的時間常數是 16.5 小時：對三天的發酵夠用，對任何需要快速反應的題目完全不夠。轉譯後層級的工具快得多，但細胞會一直浪費資源去做那個被關掉的蛋白。兩者目前還沒有被好好結合。",
      en: "Transcriptional light switches are inherently slow. CcaSR-stat has a time constant of 16.5 hours: fine for a three-day fermentation, useless for anything that has to react fast. Post-translational tools are far faster, but the cell keeps spending resources making the protein you are busy inactivating. Nobody has combined the two well yet." },
    { zh: "「多亮」這件事還沒有共同語言。不同論文用 µmol/m²/s、µW/cm²、或裝置自己的灰階數值。要把兩篇論文的光強度直接比較，意外地困難——這對一個想重現別人結果的隊伍是真實的障礙，也是一個可以貢獻的空缺。",
      en: "There is still no shared language for how bright. Papers report in µmol/m²/s, in µW/cm², or in a device's own greyscale values. Comparing the light intensity in two papers is surprisingly hard — a real obstacle for any team trying to reproduce a result, and a genuine gap somebody could fill." }
  ],

  more: [
    { t: { zh: "這篇回顧的免費版本（作者版，非期刊排版）", en: "A free copy of the assigned review (authors' version, not the journal's typeset one)" },
      url: "https://www.osti.gov/biblio/1900143",
      d: { zh: "期刊網站要付費。美國能源部的 OSTI 上有一份免費的作者版 PDF，內容是完整 51 頁，包含 Table 1 和所有圖說。注意它不是期刊最終排版版本，頁碼和正式版不同；引用時請用期刊頁碼 13:373-403。",
           en: "The journal site is paywalled. The US Department of Energy's OSTI repository hosts a free authors' version: the full 51 pages, including Table 1 and all the figure captions. It is not the journal's final typeset version and its page numbers differ, so cite the journal's pages, 13:373-403." } },
    { t: { zh: "Light Plate Apparatus：開源光照硬體", en: "The Light Plate Apparatus: open-source light hardware" },
      url: "https://doi.org/10.1038/srep35363",
      d: { zh: "24 孔、每孔兩個獨立光訊號、310 到 1550 nm、強度三個數量級、毫秒解析度、400 美元以下。論文本身就是規格書。想做硬體的人從這裡開始。",
           en: "24 wells, two independent signals per well, 310 to 1550 nm, three orders of magnitude of intensity, millisecond resolution, under $400. The paper doubles as the spec sheet. Hardware people start here." } },
    { t: { zh: "LPA 的逐步組裝教學", en: "Step-by-step build guide for the LPA" },
      url: "https://doi.org/10.1016/bs.mie.2019.04.018",
      d: { zh: "同一組人寫的 DIY 章節：建、寫程式、使用，每一步都寫出來。這是 400 美元的零件和一台能用的機器之間的那份文件。",
           en: "A DIY chapter by the same group: building, programming and using it, step by step. This is the document that stands between $400 of parts and a working machine." } },
    { t: { zh: "LEMOS 2.0：放進一般盤式讀取儀的 32 孔 LED 板", en: "LEMOS 2.0: a 32-well LED plate that goes inside an ordinary plate reader" },
      url: "https://doi.org/10.3791/73445",
      d: { zh: "3D 列印框架、可個別定址的 LED、充電電池、Arduino 程式、藍牙控制、PDMS 微孔，而且有影片。他們的示範實驗就是 CcaSR——綠光開、紅光關。比 LPA 更貼近我們的設備條件。",
           en: "A 3D-printed frame, individually addressable LEDs, a rechargeable battery, Arduino code, Bluetooth control, cast PDMS microwells — and it comes with video. Their demonstration experiment is CcaSR itself: green on, red off. Closer to our equipment situation than the LPA." } },
    { t: { zh: "pDawn / pDusk 的原始論文", en: "The original pDawn / pDusk paper" },
      url: "https://doi.org/10.1016/j.jmb.2012.01.001",
      d: { zh: "如果我們選藍光，這是起點。一個質體、最高 460 倍、不需要外加任何東西。先讀這篇，再決定要不要碰更複雜的系統。",
           en: "If we go blue, this is the starting point. One plasmid, up to 460-fold, nothing added from outside. Read this before deciding whether to touch anything more complicated." } },
    { t: { zh: "酵母菌光遺傳學回顧（2025）", en: "A 2025 review of optogenetics in yeast" },
      url: "https://doi.org/10.1093/femsyr/foaf064",
      d: { zh: "指定回顧的作者之一寫的新回顧，專講酵母菌。如果我們想做的是蛋白生產或代謝工程，而不是細菌本身，從這篇接著讀。",
           en: "A newer review by one of the assigned review's authors, focused on yeast. If what we want is protein production or metabolic engineering rather than bacteria as such, read this next." } }
  ]
};
