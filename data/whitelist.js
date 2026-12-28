// The iGEM White List, as it applies to a high-school team. Shown on all three direction pages by assets/direction.js.
// Copied by hand from iGEM's own pages on 2026-12-28:
//   the policy   https://responsibility.igem.org/safety-policies/white-list
//   the list     https://responsibility.igem.org/guidance/white-list
// Both moved in 2026: the old technology.igem.org/safety/white-list is a 404. Check the two links above before
// each season and update `asof`; never retype this from memory, and never soften `hs` below.
//
// WHY THIS IS ON A TOPIC PAGE AND NOT ONLY IN THE HANDBOOK. For this team the White List is not paperwork, it is
// the outer edge of what any topic may contain, and knowing where that edge runs in December is worth more than
// finding it in March. It decides topics, so it sits where topics are chosen.
const WHITELIST = {
  asof: "2026-12-28",
  url: "https://responsibility.igem.org/guidance/white-list",
  policy: "https://responsibility.igem.org/safety-policies/white-list",

  t: { zh: "White List：題目的外框", en: "The White List: the edge of any topic" },
  d: { zh: "iGEM 規定：要用不在 White List 上的生物、part 或活動，必須先送 Check-In 給安全與保安委員會核准。",
       en: "iGEM's rule: you must Check In with the Safety and Security Committee before working with any organism, part or activity that is not on the White List." },

  // The one sentence that changes what this team may propose. iGEM's own words, on the list page:
  // "…or by virtue of being a high school team (and therefore unable to seek approval via Check-In Forms),
  //  you should not engage collaborators to work beyond the White List."
  hs: { zh: "但高中隊伍不能送 Check-In。所以對我們來說，這不是「送審要等」，而是一條硬邊界：清單外的東西就是不能做。而且 iGEM 寫得很清楚，不能靠找大學實驗室或廠商代做繞過去——合作對象一樣受這條限制，而且合作本身要寫進 Attributions。",
        en: "But a high-school team cannot file a Check-In. So for us this is not “approval takes time”, it is a hard edge: anything off the list is simply out. iGEM also says plainly that you cannot route around it by having a university lab or a vendor do the work — a collaborator is held to the same limit, and the collaboration itself must be declared in your Attributions." },

  // What a topic may contain with nothing to ask for.
  ok: [
    { t: { zh: "Risk Group 1 的微生物", en: "Risk Group 1 microorganisms" }, d: { zh: "例如 E. coli K-12、B. subtilis、Lactobacillus。這是絕大多數 iGEM 題目的底盤。", en: "E. coli K-12, B. subtilis, Lactobacillus and the like. This is the chassis of most iGEM projects." } },
    { t: { zh: "酵母菌 S. cerevisiae 和 Pichia pastoris", en: "The yeasts S. cerevisiae and Pichia pastoris" }, d: { zh: "2025/4/15 才加進清單的，可以表現真核蛋白。但它們在缺氮缺碳時會形成孢子，隊伍必須先有一套避免和處理孢子的做法。", en: "Added on 15 Apr 2025, and useful for expressing eukaryotic proteins. They form spores under nitrogen or carbon starvation, so a team must have a plan to avoid and handle that." } },
    { t: { zh: "Registry 裡沒有被標紅旗的 part", en: "Any Registry part without a Red Flag" }, d: { zh: "紅旗是安全委員會標的，有一份完整清單。沒有紅旗就可以直接用。", en: "Red Flags are placed by the Safety Committee and listed in full. Without one, a part is free to use." } },
    { t: { zh: "動物、植物、RG1／RG2 微生物來的蛋白質和基因", en: "Proteins and protein-coding genes from animals, plants and RG1/RG2 microbes" }, d: { zh: "但下面那串「危險類別」除外，那幾類是整個題目會不會被擋下來的關鍵。", en: "Except the dangerous categories below, which are what actually stops a project." } },
    { t: { zh: "不轉譯成蛋白的 part", en: "Non-protein-coding parts" }, d: { zh: "啟動子、RBS、終止子、各種結合位、適體和催化型 RNA，以及不針對人類基因的 gRNA、miRNA、siRNA、shRNA。", en: "Promoters, RBSs, terminators, binding sites, aptamers and catalytic RNAs, and guide, micro, small interfering and short hairpin RNAs that do not target human genes." } },
    { t: { zh: "噬菌體 T2、T4、T7、M13、P1、ΦX174、λ", en: "Bacteriophages T2, T4, T7, M13, P1, ΦX174 and λ" }, d: { zh: "前提是不帶毒力因子。phagemid 也可以。", en: "As long as they carry no virulence factor. Phagemids too." } },
    { t: { zh: "經過認證、不帶已知病原的細胞株", en: "Cell lines certified free of known pathogens" }, d: { zh: "人類和靈長類細胞株要向廠商確認認證；植物、真菌和非靈長類動物的細胞株（例如 CHO）可以用。", en: "For human and primate lines, ask the vendor about certification. Plant, fungal and non-primate animal lines such as CHO are fine." } },
    { t: { zh: "C. elegans、小立碗蘚、阿拉伯芥、菸草屬", en: "C. elegans, Physcomitrella patens, Arabidopsis and Nicotiana" }, d: { zh: "清單上就這幾種多細胞模式生物，而且還是要符合在地法規。", en: "These are the multicellular model organisms on the list, and local and institutional rules still apply." } },
    { t: { zh: "商業上已經去毒的植物病原株", en: "Commercially available disarmed plant-pathogen strains" }, d: { zh: "例如用來轉殖植物的 Agrobacterium tumefaciens。野生株不行，自己做的去毒株也不行。", en: "Such as Agrobacterium tumefaciens for transfecting plants. Wildtype strains are not on the list, and neither is a disarmed strain a team prepared itself." } }
  ],

  // Off the list. For a team that can file a Check-In this means "ask first"; for this team it means "no".
  no: [
    { t: { zh: "需要 BSL-2 以上的任何東西", en: "Anything needing BSL-2 or above" }, d: { zh: "Risk Group 2 的生物、植物病原，或任何外洩會造成風險的生物。", en: "Risk Group 2 organisms, plant pathogens, or anything that would pose a risk if released." } },
    { t: { zh: "從環境或非正規來源拿到的生物", en: "Organisms from the environment or non-traditional suppliers" }, d: { zh: "自己去土裡、水裡、食品裡分離出來的菌，都要先送審。想做「從某處篩出一株菌」的題目，這一條直接擋住。", en: "Anything isolated from soil, water or food. A project built on “we screened a strain from somewhere” is stopped right here." } },
    { t: { zh: "其他多細胞生物：動物、植物、昆蟲", en: "Other multicellular organisms: animals, plants, insects" }, d: { zh: "脊椎動物和社會性昆蟲（例如蜜蜂）還要另外送 Animal Use Form。想在活體動物身上測的題目，現階段不用考慮。", en: "Vertebrates and social insects such as bees also need an Animal Use Form. A project that must be tested in a live animal is out of reach for now." } },
    { t: { zh: "會形成孢子的真菌", en: "Spore-forming fungi" }, d: { zh: "連 Risk Group 1 的也算，只有 S. cerevisiae 和 P. pastoris 例外。", en: "Including Risk Group 1 ones; only S. cerevisiae and P. pastoris are excepted." } },
    { t: { zh: "被標紅旗的 Registry part", en: "Registry parts with a Red Flag" }, d: { zh: "用之前先查那份紅旗清單。", en: "Check the Red Flag list before you build on a part." } },
    { t: { zh: "那幾個危險類別的蛋白質", en: "Proteins in the dangerous categories" }, d: { zh: "毒力因子；幫病原逃避或關掉免疫系統的；讓宿主停止複製、轉錄或轉譯的；調控免疫系統的（細胞激素、干擾素）；對人、動物或植物有毒的蛋白；會做出毒性分子的酵素；以及會增加水平基因轉移的 part。", en: "Virulence factors; factors that help a pathogen evade or shut down the immune system; factors that halt the host's replication, transcription or translation; immune regulators such as cytokines and interferons; proteins toxic to humans, animals or plants; enzymes that make a toxic molecule; and parts that raise the chance of horizontal gene transfer." } },
    { t: { zh: "針對人類基因的 siRNA、shRNA、miRNA、gRNA", en: "siRNA, shRNA, miRNA and gRNA that target human genes" }, d: { zh: "不針對人類基因的可以。這一條決定了「用 RNAi 治療某個人類疾病」這類題目能不能做。", en: "The same RNAs are fine when they do not target human genes. This decides whether an “RNAi against a human disease” topic is possible at all." } },
    { t: { zh: "非蛋白質的毒素和生物活性胜肽", en: "Non-proteinaceous toxins and bioactive peptides" }, d: { zh: "對人、動物或植物有害的非蛋白成分都算。", en: "Any non-protein component harmful to humans, animals or plants." } },
    { t: { zh: "病毒、SARS-CoV-2 的任何片段、哺乳類朊蛋白、RG3 生物的任何 part", en: "Viruses, any fragment of SARS-CoV-2, mammalian prions, and any part from a Risk Group 3 organism" }, d: { zh: "清單上那幾支噬菌體以外的病毒都要送審。酵母等非哺乳類的朊蛋白則可以用。", en: "Every virus but the phages on the list needs a Check In. Non-mammalian prions, such as yeast ones, are allowed." } }
  ],

  // Not even with a Check In.
  never: [
    { zh: "Risk Group 3 的完整生物", en: "Whole organisms from Risk Group 3" },
    { zh: "Risk Group 4 的完整生物", en: "Whole organisms from Risk Group 4" },
    { zh: "Risk Group 4 生物來的 part", en: "Parts from Risk Group 4 organisms" },
    { zh: "高濃度或大體積的 SARS-CoV-2 病毒", en: "High concentrations or large volumes of SARS-CoV-2 virus" }
  ],

  end: { zh: "撞到清單的題目不必整個丟掉。iGEM 自己給的建議是換一個比較安全的替身：同一個問題、同一個機制，換一個在清單上的生物或 part 去證明它。很多拿獎的題目就是這樣做的。",
         en: "A topic that hits the list does not have to be thrown away. iGEM's own advice is to redesign around a safer substitute: the same problem and the same mechanism, demonstrated in an organism or part that is on the list. Plenty of award-winning projects are exactly that." }
};
