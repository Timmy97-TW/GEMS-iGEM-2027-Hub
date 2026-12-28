// The iGEM White List, as it applies to a high-school team. Shown on all three direction pages by assets/direction.js.
// Copied by hand from iGEM's own pages on 2026-12-28:
//   the policy   https://responsibility.igem.org/safety-policies/white-list
//   the list     https://responsibility.igem.org/guidance/white-list
// Both moved in 2026: the old technology.igem.org/safety/white-list now renders a 404 page (it answers HTTP 200
// with an empty app shell, so do not "correct" this after seeing a 200). Check the two links above before each
// season and update `asof`; never retype this from memory, and never soften `hs` below.
//
// WHY THIS IS ON A TOPIC PAGE AND NOT ONLY IN THE HANDBOOK. For this team the White List is not paperwork, it is
// the outer edge of what any topic may contain, and knowing where that edge runs in December is worth more than
// finding it in March. It decides topics, so it sits where topics are chosen.
//
// THE SHAPE OF THE RULE, which is easy to get backwards. Organisms and Parts are ALLOWLISTS: iGEM's tables end
// with "Any organism not explicitly white listed" and "Any part not explicitly white listed — Check In Required".
// Activities are the inverse: "All activity, except those explicitly listed as requiring a check in". So `ok` and
// `no` below are not a complete catalogue of yes and no — anything absent from `ok` falls to Check In, while an
// activity absent from `acts` is fine.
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

  // How to read the two tables below. Getting this backwards is the most expensive mistake a student can make here.
  how: { zh: "生物和 part 是「允許清單」：iGEM 的表格最後一列寫的是「任何沒有被明確列在清單上的生物／part」都要送審。所以下面「可以直接用」那一欄不是建議，是範圍——你的想法如果不在裡面，預設就是要送審，對我們來說就是不能做。「清單外」那一欄只是常見的例子，不是完整的禁止清單。活動剛好相反：除了下面明確列出的那幾種，其他活動都不用送審。",
         en: "Organisms and parts are an allowlist: iGEM's tables close with “any organism not explicitly white listed” and “any part not explicitly white listed — Check In Required”. So the “free to use” column below is not a suggestion, it is the boundary — if your idea is not in it, the default is a Check In, which for us means no. The “off the list” column is a set of common examples, not a complete list of what is forbidden. Activities work the other way round: everything is fine except the few listed below." },

  // What a topic may contain with nothing to ask for.
  ok: [
    { t: { zh: "Risk Group 1 的微生物", en: "Risk Group 1 microorganisms" }, d: { zh: "例如 E. coli K-12、B. subtilis、Lactobacillus。這是絕大多數 iGEM 題目的底盤。", en: "E. coli K-12, B. subtilis, Lactobacillus and the like. This is the chassis of most iGEM projects." } },
    { t: { zh: "酵母菌 S. cerevisiae 和 Komagataella（Pichia）pastoris", en: "The yeasts S. cerevisiae and Komagataella (Pichia) pastoris" }, d: { zh: "2025/4/15 才加進清單的，可以表現真核蛋白。但 iGEM 提醒：它們在缺氮缺碳這種逆境下「有可能」形成孢子，隊伍必須先有一套降低孢子風險的做法，並避開會長孢子的條件。孢子對免疫力低的人有風險、可能引起過敏，而且很難收乾淨。", en: "Added on 15 Apr 2025, and useful for expressing eukaryotic proteins. iGEM warns that they have the potential to form spores under stressful conditions like nitrogen or carbon starvation, so a team must have a plan to mitigate that risk and avoid those conditions. Spores can harm immunocompromised people, cause allergic reactions, and are hard to contain." } },
    { t: { zh: "Registry 裡沒有被標紅旗的 part", en: "Any Registry part without a Red Flag" }, d: { zh: "紅旗是安全委員會標的，有一份完整清單。沒有紅旗就可以直接用。", en: "Red Flags are placed by the Safety Committee and listed in full. Without one, a part is free to use." } },
    { t: { zh: "動物、植物、RG1／RG2 微生物來的蛋白質和基因", en: "Proteins and protein-coding genes from animals, plants and RG1/RG2 microbes" }, d: { zh: "但下面那串「危險類別」除外，那幾類是整個題目會不會被擋下來的關鍵。", en: "Except the dangerous categories below, which are what actually stops a project." } },
    { t: { zh: "不轉譯成蛋白的 part", en: "Non-protein-coding parts" }, d: { zh: "啟動子、RBS、終止子、各種結合位、適體和催化型 RNA，以及不針對人類基因的 gRNA、miRNA、siRNA、shRNA。", en: "Promoters, RBSs, terminators, binding sites, aptamers and catalytic RNAs, and guide, micro, small interfering and short hairpin RNAs that do not target human genes." } },
    { t: { zh: "非哺乳類來的朊蛋白", en: "Prions from non-mammalian organisms" }, d: { zh: "例如酵母的朊蛋白可以用；哺乳類的（例如人的 PrP）要送審。", en: "A yeast prion, for instance, is fine; a mammalian one such as human PrP needs a Check In." } },
    { t: { zh: "噬菌體 T2、T4、T7、M13、P1、ΦX174、λ", en: "Bacteriophages T2, T4, T7, M13, P1, ΦX174 and λ" }, d: { zh: "前提是不帶毒力因子。phagemid 也可以。", en: "As long as they carry no virulence factor. Phagemids too." } },
    { t: { zh: "經過認證、不帶已知病原的細胞株", en: "Cell lines certified free of known pathogens" }, d: { zh: "人類和靈長類細胞株要向廠商確認認證；植物、真菌和非靈長類動物的細胞株（例如 CHO）可以用。注意：直接從生物體取下來的原代細胞不在清單上。", en: "For human and primate lines, ask the vendor about certification. Plant, fungal and non-primate animal lines such as CHO are fine. Note that primary cells taken straight from an organism are not on the list." } },
    { t: { zh: "C. elegans、小立碗蘚、阿拉伯芥、菸草屬", en: "C. elegans, Physcomitrella patens, Arabidopsis and Nicotiana" }, d: { zh: "清單上就這幾種多細胞模式生物，而且還是要符合在地法規。", en: "These are the multicellular model organisms on the list, and local and institutional rules still apply." } },
    { t: { zh: "商業上已經去毒的植物病原株", en: "Commercially available disarmed plant-pathogen strains" }, d: { zh: "例如用來轉殖植物的 Agrobacterium tumefaciens。野生株不行，自己做的去毒株也不行。", en: "Such as Agrobacterium tumefaciens for transfecting plants. Wildtype strains are not on the list, and neither is a disarmed strain a team prepared itself." } }
  ],

  // Off the list. For a team that can file a Check-In this means "ask first"; for this team it means "no".
  // These are iGEM's own examples, not a complete list: anything missing from `ok` lands here by default.
  no: [
    { t: { zh: "任何沒有被明確列在清單上的生物或 part", en: "Any organism or part not explicitly white listed" }, d: { zh: "這是兩張表的最後一列，也是最重要的一列。想不到它屬於哪一類，預設就是要送審。", en: "This is the last row of both tables and the one that matters most. If you cannot place your idea in the allowed column, the default is a Check In." } },
    { t: { zh: "需要 BSL-2 以上的任何東西", en: "Anything needing BSL-2 or above" }, d: { zh: "Risk Group 2 的生物、植物病原，或任何外洩會造成風險的生物。", en: "Risk Group 2 organisms, plant pathogens, or anything that would pose a risk if released." } },
    { t: { zh: "從環境或非正規來源拿到的生物，以及原代細胞", en: "Organisms from the environment or non-traditional suppliers, and primary cells" }, d: { zh: "自己去土裡、水裡、食品裡分離出來的菌都要送審；直接從多細胞生物身上取下來的原代細胞也是。想做「從某處篩出一株菌」的題目，這一條直接擋住。", en: "Anything isolated from soil, water or food, and any primary cell taken directly from a multicellular organism. A project built on “we screened a strain from somewhere” is stopped right here." } },
    { t: { zh: "其他多細胞生物：動物、植物、昆蟲", en: "Other multicellular organisms: animals, plants, insects" }, d: { zh: "另外，脊椎動物（老鼠、魚、兩棲類…）、社會性昆蟲（蜜蜂、蟑螂）、頭足類（章魚、烏賊）、十足目甲殼類（螃蟹、龍蝦、蝦），以及超過物種發育門檻的胚胎（例如受精雞蛋），都還要再送一份 Animal Use Form。想在活體動物身上測的題目，現階段不用考慮。", en: "On top of that, vertebrates (rats, fish, amphibians…), social insects (bees, cockroaches), cephalopod molluscs (octopus, squid), decapod crustaceans (crabs, lobster, shrimp) and embryos past species-specific thresholds (such as fertilised chicken eggs) each need an Animal Use Form as well. A project that must be tested in a live animal is out of reach for now." } },
    { t: { zh: "會形成孢子的真菌", en: "Spore-forming fungi" }, d: { zh: "連 Risk Group 1 的也算，只有 S. cerevisiae 和 P. pastoris 例外。", en: "Including Risk Group 1 ones; only S. cerevisiae and P. pastoris are excepted." } },
    { t: { zh: "被標紅旗的 Registry part", en: "Registry parts with a Red Flag" }, d: { zh: "用之前先查那份紅旗清單。", en: "Check the Red Flag list before you build on a part." } },
    { t: { zh: "那幾個危險類別的蛋白質", en: "Proteins in the dangerous categories" }, d: { zh: "毒力因子；幫病原逃避或關掉免疫系統的；讓宿主停止複製、轉錄或轉譯的；調控免疫系統的（細胞激素、干擾素）；對人、動物或植物有毒的蛋白；會做出毒性分子的酵素；以及會增加水平基因轉移的 part（蛋白端例如轉移酶，非蛋白端例如 oriT 轉移起點）。", en: "Virulence factors; factors that help a pathogen evade or shut down the immune system; factors that halt the host's replication, transcription or translation; immune regulators such as cytokines and interferons; proteins toxic to humans, animals or plants; enzymes that make a toxic molecule; and parts that raise the chance of horizontal gene transfer (a transferase on the protein side, an origin-of-transfer sequence on the non-protein side)." } },
    { t: { zh: "針對人類基因的 siRNA、shRNA、miRNA、gRNA", en: "siRNA, shRNA, miRNA and gRNA that target human genes" }, d: { zh: "不針對人類基因的可以。這一條決定了「用 RNAi 治療某個人類疾病」這類題目能不能做。", en: "The same RNAs are fine when they do not target human genes. This decides whether an “RNAi against a human disease” topic is possible at all." } },
    { t: { zh: "非蛋白質的毒素和生物活性胜肽", en: "Non-proteinaceous toxins and bioactive peptides" }, d: { zh: "對人、動物或植物有害的非蛋白成分都算，包括非蛋白胺基酸。", en: "Any non-protein component harmful to humans, animals or plants, including non-protein amino acids." } },
    { t: { zh: "病毒、SARS-CoV-2 的任何片段、哺乳類朊蛋白、RG3 生物的任何 part", en: "Viruses, any fragment of SARS-CoV-2, mammalian prions, and any part from a Risk Group 3 organism" }, d: { zh: "清單上那幾支噬菌體以外的病毒都要送審。iGEM 把完整的病毒基因體也算成「完整生物」，不算 part。", en: "Every virus but the phages on the list needs a Check In. iGEM counts an intact viral genome as a whole organism, not as a part." } },
    { t: { zh: "Australia Group 名單上病原的基因", en: "Genes from pathogens on the Australia Group lists" }, d: { zh: "三條分開的規定：任何可能賦予或增強致病性、或本身有重大健康危害的細菌／真菌／植物病原基因；任何來自名單上人類或動物病毒病原的基因；以及任何轉譯出名單上毒素的基因。想從某個有名的病原身上借一個「聽起來無害」的基因，這一條就是用來擋的。", en: "Three separate rows: any gene that could endow or enhance pathogenicity, or is itself a significant health hazard, from a listed bacterial, fungal or plant pathogen; any gene from a listed human or animal viral pathogen; and any gene coding for a listed toxin. This is the row that catches borrowing one harmless-sounding gene from a named pathogen." } }
  ],

  // Activities are the inverse: everything is allowed except these. iGEM's wording is
  // "All activity, except those explicitly listed as requiring a check in".
  acts: [
    { t: { zh: "把基改生物的產物帶出實驗室", en: "Bringing a product of a GMO outside the lab" }, d: { zh: "Release beyond containment 政策。任何「做出來拿到田裡、水裡、土裡用」的題目都會撞到這一條——而我們送不了審。要在提案階段就想清楚。", en: "The release-beyond-containment policy. Any topic that ends with something being used in a field, a pond or the soil hits this row — and we cannot Check In. Think it through at the proposal stage." } },
    { t: { zh: "用人體檢體做實驗，包含隊員自己的", en: "Lab experiments on human samples, including your own team's" }, d: { zh: "血液、DNA、其他體液檢體，以及健康或心理方面的結果。iGEM 特別寫了「including from members of the team」——拿自己的樣本一樣要送審。", en: "Blood, DNA, other bodily specimens, and health or psychological outcomes. iGEM writes “including from members of the team” — using your own samples needs a Check In too." } },
    { t: { zh: "和動物或動物檢體有關的工作", en: "Working with animals or samples from animals" }, d: { zh: "iGEM 定義的「動物」是脊椎動物和較高等的無脊椎動物（章魚、蜜蜂那類）。另有 Animal use 政策。", en: "In iGEM, “animals” means vertebrates and higher-order invertebrates such as octopus and bees. There is a separate animal-use policy." } },
    { t: { zh: "可能增加抗藥性的實驗", en: "Experiments likely to increase antimicrobial resistance" }, d: { zh: "包括：提高任何人類、動物或植物病原的抗藥性；做出新的抗藥性因子；把某個抗生素的抗性賦予一個以前從來沒有過的菌（例如讓某個細菌第一次對萬古黴素有抗性）；以及使用host 單位平常不用的抗藥性因子。想做抗藥性題目的人，這一條要先讀。", en: "Raising the antimicrobial resistance of any human, animal or plant pathogen; creating novel resistance factors; conferring resistance to an antimicrobial not previously conferred to that organism (giving a bacterium vancomycin resistance for the first time, say); and using resistance factors not in common use at the host institution. Read this first if your topic is about resistance." } },
    { t: { zh: "基因驅動，或任何偏移遺傳頻率的設計", en: "Gene drives, or anything that biases inheritance" }, d: { zh: "讓某個遺傳標記在後代出現的頻率被偏移的實驗。", en: "Experiments likely to bias how often a genetic marker appears in an organism's progeny." } },
    { t: { zh: "讓危害性生物製劑更危險，或做出一個新的", en: "Making a hazardous agent more hazardous, or creating a new one" }, d: { zh: "增強毒性或傳播力、改變宿主範圍；把非病原變成有毒力的；或者賦予「破壞或降解重要材料（例如電子產品、塑膠等）」的能力；以及讓某個製劑或毒素更適合被當成武器。注意中間那一條：做降解材料的題目之前，先和老師確認落在哪一邊。", en: "Enhancing virulence or transmissibility, altering host range; rendering a non-pathogen virulent; conferring the ability to damage or degrade important materials such as electronics or plastics; or making an agent or toxin more suitable as a weapon. Note the middle one: before building a materials-degrading project, check with an instructor which side of this row it falls on." } },
    { t: { zh: "可能干擾免疫、讓疫苗失效，或躲過檢測", en: "Disrupting immunity, defeating a vaccine, or evading detection" }, d: { zh: "可能干擾免疫或免疫功能的；可能讓某個疫苗失效的；可能讓危害性生物製劑躲過常見診斷或偵測工具的。", en: "Potentially disrupting immunity or immune function; potentially rendering a vaccine ineffective; potentially enabling a hazardous agent to evade common diagnostic or detection tools." } }
  ],

  // Not even with a Check In.
  never: [
    { zh: "Risk Group 3 的完整生物", en: "Whole organisms from Risk Group 3" },
    { zh: "Risk Group 4 的完整生物", en: "Whole organisms from Risk Group 4" },
    { zh: "Risk Group 4 生物來的 part", en: "Parts from Risk Group 4 organisms" },
    { zh: "高濃度或大體積的 SARS-CoV-2 病毒", en: "High concentrations or large volumes of SARS-CoV-2 virus" }
  ],

  end: { zh: "兩個比較讓人安心的點。第一，iGEM 說清單只會增加，一直到該年 Jamboree 結束前都不會把東西從清單上拿掉——現在在上面的，整季都在。第二，iGEM 對那四個完全禁止的項目給的建議是：改設計，換一個比較安全的替代品，並且去問你的 advisor。我們自己的做法是把它往前推一步：題目撞到清單的時候，先問同一個問題、同一個機制，能不能用清單上的生物或 part 證明一次。不確定的時候，就是去問老師的時候。",
         en: "Two things that help. First, iGEM says the list only grows: nothing is removed from it until after that year's Jamboree, so whatever is on it now stays on it all season. Second, for the four outright-banned items iGEM's own advice is to redesign around a safer substitute and to consult your advisor. Our own extension of that: when a topic hits the list, ask whether the same problem and the same mechanism could be shown with an organism or part that is on it. When you are unsure, that is the moment to ask an instructor." }
};
