// Topic proposal (proposal.html): what each group hands in before the topic is fixed. Read by assets/proposal.js.
// Edited by hand. After every edit run:  node tools/check-proposal.js
// PUBLIC and the students are minors: no student names, schools, contacts or meeting links.
// The worked example below is the team's 2026 project. Nobody outside the team is named in it, and nobody should be:
// the people interviewed are written as roles ("a plant physiologist", "a research station"), never by name.
// Text is { zh: "…", en: "…" }, or one plain string when it reads the same in both languages.
//
// due        milestone ID in data/season.js for the hand-in day. The page reads the date from there; never write a date here.
// announce   milestone ID for the day the final topic is announced.
// intro      two or three sentences: what this page is for.
// sections   the written part of the proposal, in order.   { id: "S1", t: {zh,en}, d: {zh,en} }
// rows       the rubric table, in order.                   { id: "R01", t: "English label", zh: "中文標題", ask: {zh,en} }
//            t is the label as it appears on the rubric sheet and is NOT translated. ask = what this row is asking for.
// directions topics students may pick from.                { id: "D1", t: {zh,en}, ref: "https://…", note: {zh,en} }
//            ref is optional. A direction with no ref is a free choice.
// example    one filled-in rubric, to show how much detail is enough.
//            { note: {zh,en}, link: "https://…", linkText: {zh,en}, cells: [ { row: "R01", v: {zh,en} } ] }
//            Every cell's `row` must be an ID in `rows`, and every row should have a cell.
//
// IDs (S1, R01, D1) must be unique and should never be reused: other pages link to proposal.html#R01.
const PROPOSAL = {
  due: "N04",
  announce: "N04r",

  intro: {
    zh: "定題前，每一組交一份題目提案：這組想做什麼、為什麼值得做、要怎麼做。提案分兩部分，一份寫出來的說明，和一張 rubric 表格。交齊之後，所有提案會和老師的構想放在一起橫向比較，整合成這一季真正要做的題目。",
    en: "Before the topic is fixed, each group hands in one proposal: what the group wants to do, why it is worth doing, and how it would do it. It has two parts, a written case and a filled-in rubric. Once they are all in, every proposal is compared side by side with the mentors' own ideas and merged into the project this season actually runs."
  },

  dirNote: {
    zh: "有兩種起手式。一種是從下面兩個技術方向開始，技術定了，力氣就能放在真正的問題上。另一種是帶自己的想法來，題目不一定要用這兩個技術，愈早來談愈好。不管走哪一種，都從你在意的問題開始，再找一篇講那個問題的論文，其他格會好寫很多。卡住的那一格先留白，直接來問。第一天不需要全部答得出來。",
    en: "There are two ways to start. One is to begin with a technology below: once the technique is settled, your energy can go into the real problem. The other is to bring your own idea, which does not have to use either technology — come and talk to us as early as you can. Either way, start from a problem you care about and find one paper about it; the other rows get much easier. Leave a row blank if it has you stuck, and come and ask. You do not need every answer on day one."
  },

  sections: [
    {
      id: "S1",
      t: { zh: "Problems 問題", en: "Problems" },
      d: {
        zh: "什麼還沒解決？現有的做法為什麼不夠？寫出具體的缺口，不要只說某個領域很重要。",
        en: "What is still unsolved, and why do current approaches fall short? Name the specific gap, not that the field matters."
      }
    },
    {
      id: "S2",
      t: { zh: "Aims 目標", en: "Aims" },
      d: {
        zh: "你想達成什麼？一到三個目標，每個都要能判斷有沒有做到。",
        en: "What do you want to achieve? One to three aims, each one you could say yes or no to at the end."
      }
    },
    {
      id: "S3",
      t: { zh: "Rationale 核心想法", en: "Rationale" },
      d: {
        zh: "你的核心想法是什麼，為什麼它能解決前面那個問題？這一段是整份提案的重心。",
        en: "What is your core idea, and why would it solve that problem? This is the heart of the proposal."
      }
    },
    {
      id: "S4",
      t: { zh: "Methods 做法", en: "Methods" },
      d: {
        zh: "實際上要做出什麼、量什麼？怎麼知道成功了？寫到別人看得懂要動手做哪些事的程度。",
        en: "What will you actually make and measure, and how will you know it worked? Detailed enough that someone else could see what to do."
      }
    },
    {
      id: "S5",
      t: { zh: "Key literature 主要文獻", en: "Key literature" },
      d: {
        zh: "哪些論文支持你說的問題和核心想法？要原始研究論文，不要只放綜述或新聞。",
        en: "Which papers support your problem and your rationale? Original research articles, not only reviews or news."
      }
    }
  ],

  rows: [
    {
      id: "R01",
      t: "Topic",
      zh: "題目",
      ask: {
        zh: "一句話的題目。看得出做什麼、用什麼方法、給誰用。",
        en: "The topic in one line. It should show what you make, how, and who it is for."
      }
    },
    {
      id: "R02",
      t: "White List",
      zh: "白名單",
      ask: {
        zh: "要用哪些生物？在 iGEM 白名單內嗎？有沒有野外測試？",
        en: "Which organisms? Are they on the iGEM white list? Any field testing?"
      }
    },
    {
      id: "R03",
      t: "Project Roadmap",
      zh: "專案路線",
      ask: {
        zh: "從設計到測試的主要階段，照順序列出來。每個階段一行就好。",
        en: "The main stages from design to testing, in order. One line each."
      }
    },
    {
      id: "R04",
      t: "Key technique/experiment",
      zh: "關鍵技術與實驗",
      ask: {
        zh: "這個題目成立與否，取決於哪幾個技術和實驗？寫出具體的方法名稱。",
        en: "Which techniques and experiments decide whether this works? Name the actual methods."
      }
    },
    {
      id: "R05",
      t: "Key Equipment / Labs to borrow from",
      zh: "關鍵設備或要借的實驗室",
      ask: {
        zh: "需要什麼設備？哪些要買、哪些自己做、哪些要向別的實驗室借？借不到就做不下去的，特別標出來。",
        en: "What equipment do you need? What to buy, what to build, what to borrow and from whom. Mark anything the project dies without."
      }
    },
    {
      id: "R06",
      t: "Academic novelty",
      zh: "學術新穎性",
      ask: {
        zh: "和已經發表的研究比，新的是哪一點？",
        en: "Against the published literature, what exactly is new?"
      }
    },
    {
      id: "R07",
      t: "iGEM novelty",
      zh: "iGEM 新穎性",
      ask: {
        zh: "和歷年 iGEM 隊伍比，新的是哪一點？先去 iGEM 的歷年專案查過再寫。",
        en: "Against past iGEM teams, what is new? Search the iGEM project archive before you answer."
      }
    },
    {
      id: "R08",
      t: "Partial success or backup plan",
      zh: "保底成果與備案",
      ask: {
        zh: "如果關鍵實驗失敗，還剩下什麼？8 月底前高機率能做到的是哪幾項？備案是什麼？",
        en: "If the key experiment fails, what is left? What will almost certainly be done by the end of August? What is the backup plan?"
      }
    },
    {
      id: "R09",
      t: "Special Prize Target and Edge",
      zh: "特別獎目標與優勢",
      ask: {
        zh: "想拿哪幾個特別獎？每個獎寫一句話，說明我們的做法憑什麼比別人強。",
        en: "Which special prizes are you aiming at? One line each on why our approach would stand out."
      }
    },
    {
      id: "R10",
      t: "Human Practice Potential",
      zh: "HP 潛力",
      ask: {
        zh: "有沒有真實的使用者可以去談？談完之後，有什麼是可能會改變設計的？",
        en: "Is there a real user to talk to? And could what they say actually change the design?"
      }
    },
    {
      id: "R11",
      t: "The main reference",
      zh: "主要文獻",
      ask: {
        zh: "一到兩篇原始研究論文，附連結。這幾篇要能支撐整個題目。",
        en: "One or two original research articles, with links. They have to carry the whole topic."
      }
    },
    {
      id: "R12",
      t: "What impact can this project bring?",
      zh: "影響力",
      ask: {
        zh: "做成了，誰的處境會變好？好多少？",
        en: "If it works, whose situation gets better, and by how much?"
      }
    },
    {
      id: "R13",
      t: "Potential to realize in real world",
      zh: "落地可能性",
      ask: {
        zh: "離真的能用還差多遠？卡在哪裡？這一格誠實寫，不扣分。",
        en: "How far is this from real use, and what blocks it? An honest answer costs you nothing here."
      }
    }
  ],

  directions: [
    {
      id: "D1",
      t: { zh: "De novo 蛋白質設計", en: "De novo protein design" },
      note: {
        zh: "在電腦上設計一個全新的蛋白，讓細胞做出來，再測它有沒有用。沒有一把舊鑰匙開得了這個鎖，就重新配一把。論文裡已經做到的三件事：打開一個免疫感測器、只在兩個指定標記同時出現時才認出那顆細胞、切開一個測試分子。技術是支架，鎖由你選。",
        en: "Design a new protein on a computer, let cells make it, then test whether it works. When none of the old keys fits the lock, you cut a new one. Three things papers have already shown in lab studies: switching on an immune sensor, picking out a cell only when two chosen markers are both on it, and cutting a test molecule. The technique is scaffolding; you choose the lock."
      },
      fig: "assets/fig-denovo.svg",
      figAlt: {
        zh: "四個步驟：選一個目標、設計一個蛋白、讓細菌做出來、測它合不合。下面三張卡：打開免疫感測器 TLR3、兩個標記同時出現才認出細胞、AI 設計的酶切開一個測試分子。",
        en: "Four steps: pick a target, design a protein, bacteria make it, test the fit. Below, three cards: switching on the immune sensor TLR3; a switch that needs two markers on one cell; AI-designed enzymes cutting a test molecule."
      },
      ref: "https://www.nature.com/articles/s41586-026-10328-7"
    },
    {
      id: "D2",
      t: { zh: "光遺傳學的開發與應用", en: "Optogenetic development and application" },
      note: {
        zh: "用光控制細胞。光可以指定時間和位置、可以調強弱、關掉之後還能再開，而且不干擾細胞原本的訊號。這篇回顧整理微生物工程裡已經做出來的應用：化學品和蛋白生產、細胞生理研究、細菌療法。",
        en: "Control cells with light. Light can be aimed in time and space, turned up or down, and switched off and on again, without crossing the cell's own signals. This review collects what has already been built in microbial engineering: chemical and protein production, studies of cell physiology, and bacterial therapeutics."
      },
      fig: "assets/fig-opto.svg",
      figAlt: {
        zh: "四個步驟：照光、細胞裡的感光蛋白反應、基因打開、再關掉。下面三張卡：生產化學品和蛋白、研究細胞生理、細菌療法與微生物和宿主的互動。",
        en: "Four steps: shine light, a photoreceptor responds, genes switch on, switch it off again. Below, three cards: chemical and protein production; studies of cell physiology; bacterial therapeutics and microbe–host interactions."
      },
      ref: "https://www.annualreviews.org/content/journals/10.1146/annurev-chembioeng-092120-092340"
    },
    {
      id: "D3",
      t: { zh: "自由題目", en: "Free topic" },
      note: {
        zh: "不限方向，但 rubric 的每一格都要填得一樣紮實。",
        en: "Anything you like, as long as every row of the rubric is just as solid."
      }
    }
  ],

  example: {
    note: {
      zh: "這是 2026 年隊伍的專案，放在這裡只是示範一份提案要寫到什麼程度，不是 2027 年的題目，也不要照抄。內容寫成提案當時的樣子，所以講的是「打算做什麼」，不是後來的結果。",
      en: "This is the 2026 team's project. It is here to show how much detail a proposal needs, not as a topic for 2027, and not to copy. It is written as the proposal would have been written at the start, so it says what the team planned to do, not how it turned out."
    },
    link: "https://2026.igem.wiki/gems-taiwan/",
    linkText: {
      zh: "2026 年的完整 wiki",
      en: "The full 2026 wiki"
    },
    cells: [
      {
        row: "R01",
        v: {
          zh: "ReLEAF：逆境反應式光控生物反應器，用於精準植物保護。",
          en: "ReLEAF — A Stress-Responsive Optogenetic Bioreactor for Precision Plant Protection."
        }
      },
      {
        row: "R02",
        v: {
          zh: "Bacillus subtilis 168 和 WB800（WB800 缺蛋白酶，用來帶光控線路），選殖用 E. coli DH5α，都在 iGEM 白名單內。菌只在密閉反應器裡培養，不野放，不做田間測試。",
          en: "Bacillus subtilis 168 and WB800 (WB800 is protease-deficient and carries the light circuit), with E. coli DH5-alpha for cloning. All on the iGEM white list. The bacteria stay inside a closed reactor: no release, no wild-field testing."
        }
      },
      {
        row: "R03",
        v: {
          zh: "蛋白質設計：密碼子最佳化與突變設計。\n蛋白質生產：光控分泌與組成型分泌兩條路線。\n反應器：自製生物反應器，寫控制程式並組裝。\n植物測試：純化後的保護劑或直接使用，野生型與突變型都測。",
          en: "Protein design: codon optimisation and mutations.\nProtein production: light-induced secretion and constitutive secretion, as two routes.\nBioreactor: build the unit, write its control software, assemble it.\nPlant testing: purified protectant or direct use, wildtype and mutant versions."
        }
      },
      {
        row: "R04",
        v: {
          zh: "植物模式：阿拉伯芥 Col-0 種在 1/2 MS 洋菜膠上，施用保護劑後量根長和鮮重，先測熱逆境和鹽逆境。\n保護劑施用：蛋白質純化、濃縮或直接使用。\n選殖：用 B. subtilis 工具組做 Golden Gate 組裝、電穿孔、B. subtilis 與 E. coli 培養。\n硬體：做出一台真的跑得動的生物反應器。\n量測：DNPH 活性測定、葉綠素萃取、光度計讀值、生長曲線、24 孔光照板、抗 His 標籤的西方墨點法與競爭型 ELISA。",
          en: "Plant model: Arabidopsis Col-0 on half-strength MS agar; after treatment, measure root length and fresh weight, starting with heat and salt stress.\nProtectant application: protein purification, concentration or direct use.\nCloning: Golden Gate assembly with a B. subtilis toolkit, electroporation, B. subtilis and E. coli culture.\nHardware: build a bioreactor that actually runs.\nMeasurement: DNPH activity assay, chlorophyll extraction, photometer readings, growth curves, a 24-well light plate apparatus, anti-His Western blot and competitive ELISA."
        }
      },
      {
        row: "R05",
        v: {
          zh: "要買：可控溫控光的植物生長箱。\n要自己做：中空纖維灌流式生物反應器、光照板、在線光度計、水耕箱，以及田間的葉片感測器（葉溫、葉面濕度）和空氣感測器。\n要借：蛋白質純化與分析的儀器時段，以及一台可當對照基準的桌上型光度計。借不到對照儀器，量測這條線就沒有可信度。",
          en: "To buy: a plant growth chamber with temperature and light control.\nTo build: a hollow-fibre perfusion bioreactor, the light plate apparatus, an in-line photometer, a hydroponics box, and the field sensors for leaf temperature, leaf wetness and air.\nTo borrow:instrument time for protein purification and analysis, and a benchtop photometer to calibrate against. Without that reference instrument the whole measurement line loses its footing."
        }
      },
      {
        row: "R06",
        v: {
          zh: "突變型保護劑：針對活性或穩定性改造，和野生型蛋白並列比較。",
          en: "Mutant protectants, engineered for higher activity or better stability and compared side by side with the wildtype proteins."
        }
      },
      {
        row: "R07",
        v: {
          zh: "小型、就地、隨需生產的生物反應器：保護劑在使用的地方現做，不用運送和保存。查過歷年做作物逆境的隊伍，看到的多半是改造植物本身，或直接施用一種菌劑；把感測、預測、生產和圍堵接成同一套在田邊運作的系統，目前還沒找到。",
          en: "A small, on-site, on-demand bioreactor: the protectant is made where it is used, instead of being shipped and stored. Searching past iGEM teams on crop stress, what we found was mostly engineering the plant itself, or applying one microbial product directly; we have not found sensing, prediction, production and containment joined into one system that runs at the edge of the field."
        }
      },
      {
        row: "R08",
        v: {
          zh: "保底成果，由穩到難：\n1. 反應器能在組成型線路下運作。\n2. 光感測線路做出來，功能測試完成。\n3. 光感測線路最佳化。\n4. 新的保護劑在植物上測過。\n備案：改用更簡單的光感測線路，題目從「光控生物反應器」轉成「新型植物保護劑的開發」。",
          en: "Partial results, from safest to hardest:\n1. The reactor runs with a constitutive circuit.\n2. The light-sensing circuit is built and functionally tested.\n3. The light-sensing circuit is optimised.\n4. The new protectants are tested on plants.\nBackup plan: fall back to a simpler light-sensing circuit and move the topic from \"a light-controlled bioreactor\" to \"developing new plant protectants\"."
        }
      },
      {
        row: "R09",
        v: {
          zh: "目標：Best Measurement、Best Composite Part、Best Hardware、Best Integrated Human Practices。\nMeasurement：量測數量大，每一項至少三重複，並和桌上型儀器對照校正。\nComposite Part：用現成的 B. subtilis 工具組整合並最佳化光感測線路，每種保護劑都做野生型與突變型兩個版本。\nHardware：反應器要能把工程菌留在裡面、讓產物出得來。\nIntegrated Human Practices：整季訪談 30 位以上的利害關係人（農民、農業改良場、產業界、植物生理學者），辦一場公開論壇，並且讓回饋真的改到設計：原本想把工程菌直接施到土裡，改成全部留在密閉反應器內；安全機制也從 kill switch 改成物理圍堵。",
          en: "Targets: Best Measurement, Best Composite Part, Best Hardware, Best Integrated Human Practices.\nMeasurement: a large number of measurements, at least three replicates each, calibrated against a benchtop instrument.\nComposite Part: integrate and optimise the light-sensing circuit using an existing B. subtilis toolkit, and make a wildtype and a mutant version of each protectant.\nHardware: a reactor that keeps the engineered bacteria in and lets the product out.\nIntegrated Human Practices: interview 30 or more stakeholders across the season (farmers, agricultural research stations, industry, plant physiologists), hold one public forum, and let what they say actually change the design: the plan to apply engineered bacteria to the soil becomes keeping everything inside a closed reactor, and the safety mechanism moves from a kill switch to physical containment."
        }
      },
      {
        row: "R10",
        v: {
          zh: "使用者是小農：台灣 99.2% 的農場不到兩公頃，找得到人談，而且談出來的東西會直接影響施用方式和安全設計。敘事完整，HP 潛力高。",
          en: "The users are smallholders: 99.2% of Taiwan's farms are under two hectares. There are real people to talk to, and what they say feeds straight into how the protectant is applied and how the system is contained. The story holds together, so the human-practices potential is high."
        }
      },
      {
        row: "R11",
        v: {
          zh: "https://pmc.ncbi.nlm.nih.gov/articles/PMC6629627/\nhttps://www.sciencedirect.com/science/article/pii/S0167779925000411",
          en: "https://pmc.ncbi.nlm.nih.gov/articles/PMC6629627/\nhttps://www.sciencedirect.com/science/article/pii/S0167779925000411"
        }
      },
      {
        row: "R12",
        v: {
          zh: "降低農民購買生物刺激劑的支出、提高可用性，減少極端氣候造成的作物損失。",
          en: "Lower what farmers spend on bio-stimulants and make them easier to use, cutting crop losses from extreme weather."
        }
      },
      {
        row: "R13",
        v: {
          zh: "短期內不容易落地。主要卡在生物安全：工程菌不能野放，所有東西都得留在反應器裡，這也限制了規模；長期的圍堵、基因穩定性和法規都還沒有答案。成本和操作也要簡單到小農自己用得起。一般水田的情境則不成立。",
          en: "Hard to deploy as it stands. Biosafety is the main obstacle: engineered bacteria cannot be released, so everything has to stay inside the reactor, which caps the scale, and long-term containment, genetic stability and regulation are all unanswered. Cost and handling also have to come down far enough for a smallholder to run it. It does not hold up for an ordinary open paddy field."
        }
      }
    ]
  }
};
