// Contribution board data, read by assets/board.js on attributions.html.
// This repo is public: every name, entry, level, attendance mark and hour here, and in its git history, is on the open web.
// Photos are Drive file IDs only ("ph" on an entry, "pf" = a person's photo folder). Drive checks who may see them; never share them by link.
// Shape: the "Response" object in attribution-tools/CONTRACT.md, plus "mock", "season", "ph" and "pf".
// Built by attribution-tools/core/build-core.js on 2026-12-19 from the GEMS 2027 Core Sheet. Do not edit by hand.
const BOARD_DATA = {
 "mock": false,
 "season": "2027",
 "ok": true,
 "updated": "2026-12-19T12:00:00Z",
 "weeks": [],
 "people": [
  {"id":"P001","n":"Lucas Hsieh","ini":"LH","g":null,"role":"member"},
  {"id":"P002","n":"Yui Chin","ini":"YC","g":null,"role":"member"},
  {"id":"P003","n":"Austin","ini":"A","g":null,"role":"member"},
  {"id":"P004","n":"Yu-Hsin Lin","ini":"YL","g":null,"role":"member"},
  {"id":"P005","n":"Murong","ini":"M","g":null,"role":"member"},
  {"id":"P006","n":"Rita","ini":"R","g":null,"role":"member"},
  {"id":"P007","n":"Emily Wang","ini":"EW","g":null,"role":"member"},
  {"id":"P008","n":"Christine Lin","ini":"CL","g":null,"role":"member"},
  {"id":"P009","n":"Tatum","ini":"T","g":null,"role":"member"},
  {"id":"P010","n":"Wentao Zhong","ini":"WZ","g":null,"role":"member"},
  {"id":"P011","n":"Qbi Wang","ini":"QW","g":null,"role":"member"},
  {"id":"P012","n":"Krystal","ini":"K","g":null,"role":"member"},
  {"id":"P013","n":"Jett","ini":"J","g":null,"role":"member"},
  {"id":"P014","n":"Zoe Su","ini":"ZS","g":null,"role":"member"},
  {"id":"P015","n":"Jasper Wu","ini":"JW","g":null,"role":"member"},
  {"id":"P016","n":"Jasmine","ini":"J","g":null,"role":"member"},
  {"id":"P017","n":"Celine","ini":"C","g":null,"role":"member"},
  {"id":"P018","n":"Markus","ini":"M","g":null,"role":"member"},
  {"id":"P019","n":"Sophia Hsia","ini":"SH","g":null,"role":"member"},
  {"id":"P020","n":"Anthony","ini":"A","g":null,"role":"member"},
  {"id":"P021","n":"Quentin","ini":"Q","g":null,"role":"member"},
  {"id":"P022","n":"Celestine Hsu","ini":"CH","g":null,"role":"member"},
  {"id":"P023","n":"Katelyn Lu","ini":"KL","g":null,"role":"member"},
  {"id":"P024","n":"Michael Shen","ini":"MS","g":null,"role":"member"},
  {"id":"P025","n":"Karinne Huang","ini":"KH","g":null,"role":"member"},
  {"id":"P026","n":"Elvis Yang","ini":"EY","g":null,"role":"member"},
  {"id":"P027","n":"Joey Sun","ini":"JS","g":null,"role":"member"},
  {"id":"P028","n":"Mimi","ini":"M","g":null,"role":"member"},
  {"id":"P029","n":"Daphne","ini":"D","g":null,"role":"member"},
  {"id":"P030","n":"Rannis Huang","ini":"RH","g":null,"role":"member"},
  {"id":"P031","n":"Ray Shang","ini":"RS","g":null,"role":"member"}
 ],
 "tasks": [
  {"id":"T0001","t":"主題研究與每週閱讀 Topic research and weekly reading","g":"all","area":null,"st":"todo","owner":null},
  {"id":"T0002","t":"Topic Card 與題目漏斗 Topic Cards and the topic funnel","g":"all","area":null,"st":"todo","owner":null},
  {"id":"T0003","t":"PK 與定題紀錄 Topic PK and Decision Record","g":"all","area":null,"st":"todo","owner":null},
  {"id":"T0004","t":"密集訓練與安全考 Intensive training and safety exam","g":"all","area":null,"st":"todo","owner":null},
  {"id":"T0005","t":"Roadmap v1 與範圍閘門 Roadmap v1 and the scope gate","g":"all","area":null,"st":"todo","owner":null},
  {"id":"T0006","t":"期中外部 review Mid-year external review","g":"all","area":null,"st":"todo","owner":null},
  {"id":"T0007","t":"Mock judging 三次 Mock judging ×3","g":"all","area":null,"st":"todo","owner":null},
  {"id":"T0101","t":"序列與 Construct 設計 Sequence and construct design","g":"wet","area":null,"st":"todo","owner":null},
  {"id":"T0102","t":"IDT 訂單 IDT order","g":"wet","area":null,"st":"todo","owner":null},
  {"id":"T0103","t":"選殖與定序確認 Cloning and sequence verification","g":"wet","area":null,"st":"todo","owner":null},
  {"id":"T0104","t":"表現與量測 Runs Expression and measurement runs","g":"wet","area":null,"st":"todo","owner":null},
  {"id":"T0105","t":"Safety Form v1","g":"wet","area":null,"st":"todo","owner":null},
  {"id":"T0106","t":"實驗結果與圖定稿 Results and final figures","g":"wet","area":null,"st":"todo","owner":null},
  {"id":"T0201","t":"Project Card 與模型計畫 Project Card and model plan","g":"dry","area":null,"st":"todo","owner":null},
  {"id":"T0202","t":"序列設計輸入 Sequence design input","g":"dry","area":null,"st":"todo","owner":null},
  {"id":"T0203","t":"模型 v0 Model v0","g":"dry","area":null,"st":"todo","owner":null},
  {"id":"T0204","t":"模型擬合實驗數據 Fit the model to lab data","g":"dry","area":null,"st":"todo","owner":null},
  {"id":"T0205","t":"軟體與 repo 發布 Software and repo release","g":"dry","area":null,"st":"todo","owner":null},
  {"id":"T0301","t":"HP Roadmap 與利害關係人地圖 HP roadmap and stakeholder map","g":"hp","area":null,"st":"todo","owner":null},
  {"id":"T0302","t":"訪談與紀錄 Interviews and write-ups","g":"hp","area":null,"st":"todo","owner":null},
  {"id":"T0303","t":"教育活動 Education programme","g":"hp","area":null,"st":"todo","owner":null},
  {"id":"T0304","t":"IHP 故事線 IHP storyline","g":"hp","area":null,"st":"todo","owner":null},
  {"id":"T0305","t":"同意書全數結清 All consent cleared","g":"hp","area":null,"st":"todo","owner":null},
  {"id":"T0401","t":"Wiki 站台與事實 v1 Wiki site and facts v1","g":"wiki","area":null,"st":"todo","owner":null},
  {"id":"T0402","t":"宣傳影片 Promotion video","g":"wiki","area":null,"st":"todo","owner":null},
  {"id":"T0403","t":"主視覺定稿 Key visual","g":"wiki","area":null,"st":"todo","owner":null},
  {"id":"T0404","t":"全站最後推送與 Wiki Freeze Last full push and Wiki Freeze","g":"wiki","area":null,"st":"todo","owner":null},
  {"id":"T0405","t":"簡報影片 Presentation video","g":"wiki","area":null,"st":"todo","owner":null}
 ],
 "entries": [

 ],
 "att": [

 ],
 "hours": [

 ]
};
