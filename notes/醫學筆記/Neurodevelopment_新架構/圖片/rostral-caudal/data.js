// 頭尾分區：內容資料。畫圖的程式在 main.js（步驟圖）、experiments.js（實驗）。
// 內容來源：Caudal-Rostral 模組（第 4 講 AP and DV Patterning 第 20–46 頁、第 3 講第 18 頁，以及模組列出的文獻）。
window.RC = window.RC || {};

// ---------- 長條上的位置（0＝最前端，1＝最後端） ----------
RC.TEL = 0.10;      // telencephalon 和 prethalamus 的交界（示意）
RC.ZLI = 0.17;      // Six3 和 Irx3 的交界
RC.MID = 0.26;      // 前腦和中腦的交界
RC.IST = 0.3825;    // isthmus
RC.SPC = 0.76;      // 後腦和脊髓的交界
RC.rh = n => ({ f: 0.46 + (n - 2) * 0.05, t: 0.46 + (n - 1) * 0.05 });   // r2–r7

// ---------- 四步：前一步的結果，是下一步的原因 ----------
RC.STEPS = [
  { title: '上游的訊號源：誰在哪裡發出訊號', short: '訊號源',
    figs: [
      { src: 'ave-signaling-centers.png', cap: '圖左是頭端；AVE（深藍）在胚胎最前端的下方，箭頭表示它的訊號往上作用在未來的 ANR（桃紅）' },
      { src: 'signal-centers-map.png', cap: '課本的總覽圖：藍色 Fgf8 在前腦最前緣和 isthmus 後側；紅色 Wnt1（Wnt 的一種）在 isthmus 前側；綠色 RA 在 somites；IsO 就是 isthmus。橘色的 Shh 屬於背腹方向' } ] },
  { title: '訊號互相影響 → 各訊號的分布', short: '訊號分布',
    figs: [
      { src: 'dkk-overexpression.png', cap: 'A：Wnt 和細胞膜上的 Frz、LRP 結合 → 中腦的發育。B：cerberus、sFRP 抓住 Wnt，Dkk 卡住 LRP → 前腦的發育。C：大量表現 Dkk 的青蛙胚胎（實驗）' },
      { src: 'hox-patterning.png', cap: '圖 A：藍色、橘色、黃色三角形分別是 Cyp26、RA、FGF，越寬的一端量越多。圖 B：RA 使 Cyp26 增加，Cyp26 使 RA 減少' } ] },
  { title: '細胞讀訊號 → 開啟不同的 TF（包括 Hox）', short: 'TF、Hox',
    figs: [
      { src: 'forebrain-patterning.png', cap: 'A：Cerberus、Dkk、sFRP 抑制 Wnt；Wnt 使 Irx3 維持；Six3 和 Irx3 互相抑制。B：Six3 在 ZLI 前面，Irx3 在 ZLI 後面' },
      { src: 'mhb-patterning.png', cap: 'isthmus 前側是 Wnt、後側是 FGF8；Otx2 在中腦，Gbx2 在 r1。右：Wnt 抑制 Otx2、促進 Gbx2；FGF8 促進 Wnt、抑制 Hox' },
      { src: 'hox-rhombomeres.png', cap: '各 Hox 在 r1–r7 的表現範圍；深色＝表現較多' },
      { src: 'hox-patterning.png', cap: '圖 A：RA 開啟 Hoxb4；FGF 開啟 cdx → Hoxb9；RA 抑制 cdx。圖 B：RA、Cyp26 這一組管 3′ 端的 Hox，FGF、Cdx 這一組管 5′ 端的 Hox' },
      { src: 'rhombomere-segmentation.png', cap: 'B：r3、r5 表現 Krox20、帶 EphA；r2、r4、r6 帶 ephrin；r5、r6 表現 Kreisler' } ] },
  { title: '界線變清楚 → 每一區長成什麼', short: '界線與結果',
    hint: '各區長成什麼推不出來，要另外記；點長條上的各區看細節',
    figs: [
      { src: 'rhombomere-segmentation.png', cap: 'A：EphA 和 ephrin A 結合，兩側都收到訊號（forward、reverse signaling）。B：EphA、ephrin 交替。C、D：缺 Krox20、缺 Kreisler（實驗）' },
      { src: 'forebrain-patterning.png', cap: 'telencephalon 長成大腦；prethalamus、thalamus 屬於 diencephalon' },
      { src: 'hox-spinal-cord.png', cap: '後腦和脊髓各段開始表現的 Hox，以及 motor column 的位置：LMC 在肢體所在的段' } ] },
];

// ---------- 待補（點圖上的 ? 出現） ----------
RC.TODO = {
  anr: 'ANR 分泌什麼、影響哪些基因，投影片的文字沒寫；課本的總覽圖上，ANR 這裡有 FGF8',
  org: 'organizer 在哪裡、是前腦的哪些細胞表現 Cerberus、Dkk、sFRP，投影片沒說',
  fgfra: 'FGF 使 RA 增加還是減少，投影片沒說清楚',
  wntnarrow: 'Wnt 縮成一窄條，發生在細胞開啟 TF（第 3 步）之前還是之後，投影片沒說',
  otx: '投影片說 Wnt 抑制 Otx2 的活性，但 Wnt 就在 isthmus 前面，Otx2 卻一直延伸到 isthmus；兩者怎麼對得上，投影片沒有解釋',
  cdx: '脊髓裡也有 RA，為什麼脊髓的 Cdx 沒有被 RA 抑制？',
  r1: '投影片沒有明說「r1 沒有 Hox」和「r1 長成小腦」之間的因果',
  krox: 'r3、r5 為什麼表現 Krox20，是不是由 RA、FGF 或 Hox 決定，投影片沒說',
  kreis: 'r5、r6 為什麼表現 Kreisler、Kreisler 怎麼維持界線，投影片沒說',
};

// ---------- 只看一區時，圖上方寫出這一區的因果（照 main.js 裡這一區亮出的箭頭寫） ----------
RC.REGION_LINES = {
  cerebrum: 'Cerberus、Dkk、sFRP 使前端的 Wnt 無法作用 → 前端保持前腦；後面的 Wnt 使 Irx3 維持，Six3｜Irx3 互相抑制 → Six3 留在最前面 → 長成大腦（AVE 分泌 FGF → 最前緣成為 ANR）',
  dien: '前端的 Wnt 被 Cerberus 等抑制 → 保持前腦；isthmus 的 FGF8 → 前面的細胞製造 Wnt → Wnt 使 Irx3 維持；Six3｜Irx3 互相抑制，交界是 ZLI → 前面（Six3）是 prethalamus，後面（Irx3）是視丘',
  mid: 'isthmus 的 FGF8 → 前面的細胞製造 Wnt；Otx2｜Gbx2 互相抑制，交界就是 isthmus → 前面表現 Otx2 的一側長成中腦',
  cbl: 'isthmus 的 FGF8 → 前面的細胞製造 Wnt → Wnt 抑制 Otx2、促進 Gbx2；Otx2｜Gbx2 互相抑制，交界就是 isthmus；FGF8 也抑制 Hox → r1 表現 Gbx2、沒有 Hox；r1 長成小腦',
  hind: 'somites 釋放 RA、Cyp26 分解前段的 RA → RA 往後越多 → 開啟的 3′ 端 Hox 也越多 → 每段組合不同；Krox20 使 r3、r5 帶 EphA、鄰段帶 ephrin → 互相排斥 → r2–r7 長成橋腦、延腦',
  spinal: '尾端的 FGF8 → 開啟 Cdx；前面的 RA 抑制 Cdx → 只有脊髓有 Cdx → Cdx 開啟 5′ 端的 Hox（例：Hoxb9）→ 各段的 Hox 組合，對應不同群的 motor neuron',
};

// ---------- 點左邊的分子名稱時，圖上方寫出這個分子是什麼、做什麼（上下游看圖）；「：」前面是名稱 ----------
// 內容取自各列的說明（ROWS 的 pop、gloss）和圖裡的箭頭、說明；完整的說明點色塊看。Hox 各列共用 hox
RC.ROW_LINES = {
  fgf: 'FGF：一群訊號分子，FGF8 是其中一種；從前往後有三個來源：最前端的 AVE、isthmus、胚胎尾端正在延長的地方',
  inh: 'Cerberus、Dkk、sFRP：都是 Wnt 的抑制物；最早在 organizer（胚胎早期的一群細胞）表現，課本也稱它們是「來自前腦區域的訊號」',
  cyp: 'Cyp26：分解 RA 的酵素，後腦前段最多；RA 反過來使 Cyp26 增加',
  som: 'somites：neural tube 兩旁成對的組織塊，釋放 RA',
  wnt: 'Wnt：使細胞發育成比較後面的部位（前腦的組織碰到 Wnt → 變得像中腦）；起初在大半個中腦，之後只剩 isthmus 前面一窄條，課本也稱為「isthmus 的 Wnt」',
  ra: 'RA：retinoic acid；兩旁的 somites 釋放，Cyp26 分解前段的 RA → 往後越來越多，後腦和脊髓的交界最多；開啟 3′ 端的 Hox、抑制 Cdx',
  six: 'Six3｜Irx3：一對 TF（開啟或關閉基因的蛋白質），互相抑制 → 每個細胞只表現其中一個，兩區的界線因此清楚；交界叫 ZLI',
  otx: 'Otx2｜Gbx2：Otx2 在前腦和中腦表現，Gbx2 在後腦前段表現；兩者互相抑制，交界決定 isthmus 長在哪裡（證據見實驗）',
  cdx: 'Cdx：只在脊髓表現的 TF；尾端的 FGF8 開啟 Cdx，RA 抑制 Cdx；Cdx 開啟 5′ 端的 Hox',
  hox: 'Hox：一群 TF；每一段表現的 Hox 組合，決定這一段之後產生哪些神經元；越往後，同時表現的 Hox 越多',
  krox: 'Krox20：一種 TF，在 r3、r5 表現，使 r3、r5 帶 EphA；維持 rhombomere 的界線需要它',
  kreis: 'Kreisler：r5、r6 的 TF；維持 rhombomere 的界線需要它',
  eph: 'EphA｜ephrin：EphA 是一種受體，ephrin 是它的 ligand；兩者都固定在細胞表面、不會擴散，只有相鄰的細胞碰到時才作用',
};

// ---------- 每一列：一種分子（或一對 TF）；phase：第 3 步裡出現的先後 ----------
// prof：flat 平均、up 往後越多、down 往後越少、peak 中間最多、fade 往後變淡、ghost 虛線框
{
  const { ZLI, rh, SPC } = RC;
  const HOXPOP = 'Hox 是一群 TF；每一段表現的 Hox 組合，決定這一段之後產生哪些神經元。\n演化中基因重複 → Hox 有 a、b、c、d 四組，字母表示在哪一條 chromosome 上；編號越小，負責越前面。\n同一組裡，越靠 3′ 端的 Hox 越早表現、負責越前面；5′ 端的較晚表現，負責比較後面的脊髓。\nRA 越多的地方，開啟越後面各段需要的 Hox：後腦前段開啟最靠 3′ 端的 Hox；r6、r7 附近開啟 Hoxb4。';
  const lane = (n, extra) => Object.assign({ prof: 'flat' }, rh(n), extra);
  const EPHPOP = 'EphA（一種受體）和 ephrin（EphA 的 ligand）都固定在細胞表面，不會擴散；只有相鄰的細胞碰到時才作用';
  RC.ROWS = [
    { id: 'fgf', step: 1, label: 'FGF', gloss: '一群訊號分子', c: 'FGF',
      pop: 'FGF 是一群訊號分子，FGF8 是其中一種',
      segs: [
        { f: 0, t: 0.035, prof: 'flat', pop: 'AVE（anterior visceral endoderm）：小鼠胚胎前端下方的組織，是胚胎外的組織，不會變成胚胎本身；AVE 分泌的是哪一種 FGF，投影片只寫「FGFs」' },
        { f: 0.385, t: 0.405, prof: 'flat', pop: 'isthmus：中腦和後腦交界的窄縮處' },
        { f: 0.76, t: 1, prof: 'up', pop: '胚胎尾端正在延長的地方（新的脊髓從這裡往後長出來）有 FGF8：尾端最多、越往前越少' } ] },
    { id: 'inh', step: 1, label: ['Cerberus、', 'Dkk、sFRP'], c: 'INH', mech: 'wnt',
      pop: 'Cerberus、Dkk、sFRP 都是 Wnt 的抑制物；最早在 organizer（胚胎早期的一群細胞）表現，課本也稱它們是「來自前腦區域的訊號」。'
        + '\n人類胚胎（資料少，多半只測到 mRNA）：早期由胚胎盤下方的 hypoblast 和前端的 endoderm 表現；到 neural tube 形成時，前腦自己的細胞也表現 sFRP。和課本的說法大致對得上。',
      segs: [ { f: 0, t: 0.22, prof: 'down' } ] },
    { id: 'cyp', step: 1, label: 'Cyp26', gloss: '分解 RA 的酵素', c: 'CYP', segs: [ { f: 0.385, t: 0.76, prof: 'down' } ] },
    { id: 'som', step: 1, label: 'somites', gloss: '釋放 RA', c: 'RA', pop: 'somites：neural tube 兩旁成對的組織塊', blocks: [0.62, 1] },
    { id: 'wnt', step: 2, label: 'Wnt', gloss: '使細胞往後面發育', c: 'WNT',
      pop: 'Wnt 使細胞發育成比較後面的部位：前腦的組織碰到 Wnt → 變得像中腦。\nisthmus 前面這一窄條 Wnt，課本也稱為「isthmus 的 Wnt」',
      wnt: { early: [0.28, 0.38], late: [0.362, 0.38] }, segs: [ { f: 0, t: 0.17, prof: 'ghost', txt: '被抑制' } ] },
    { id: 'ra', step: 2, label: 'RA', gloss: 'retinoic acid', c: 'RA', mech: 'rar', pop: 'RA：retinoic acid', segs: [
      { f: 0.385, t: 0.5, prof: 'ghost', txt: '被分解' },   // Cyp26 分解 RA
      { f: 0.5, t: 1, prof: 'peak', peak: 0.75, end: 0.45 } ] },
    { id: 'six', step: 3, phase: 1, label: 'Six3｜Irx3', gloss: '成對的 TF', pair: ['TFA', 'TFB'],
      pop: 'TF：開啟或關閉基因的蛋白質。\nSix3 和 Irx3 互相抑制：每個細胞只表現其中一個，兩區的界線因此清楚；交界叫 ZLI（zona limitans intrathalamica）。\nIrx3 從前腦後段一直延伸到中腦。\nprosomere 是前腦發育時暫時的分節，p1 最靠近中腦；Six3 在 p3–p6，Irx3 在 p1、p2',
      segs: [ { f: 0, t: ZLI, prof: 'flat', c: 'TFA', txt: 'Six3' }, { f: ZLI, t: 0.34, prof: 'flat', c: 'TFB', txt: 'Irx3' } ] },
    { id: 'otx', step: 3, phase: 1, label: 'Otx2｜Gbx2', gloss: '成對的 TF', pair: ['TFA', 'TFB'],
      pop: 'Otx2 在前腦和中腦表現，Gbx2 在後腦前段表現；兩者互相抑制，交界決定 isthmus 長在哪裡（證據見實驗）',
      segs: [ { f: 0.26, t: 0.38, prof: 'flat', c: 'TFA', txt: 'Otx2' }, { f: 0.385, t: 0.46, prof: 'flat', c: 'TFB', txt: 'Gbx2', txtAt: 'after' } ] },
    { id: 'cdx', step: 3, phase: 1, label: 'Cdx', gloss: '只在脊髓的 TF', c: 'CDX', segs: [
      { f: 0.46, t: SPC, prof: 'ghost', txt: '被抑制' },   // 後腦的 RA 抑制 Cdx
      { f: SPC, t: 1, prof: 'up' } ] },
    // Hox：依編號排成階梯（照課本的圖：Hoxb1 只在 r4；Hoxa2 從 r2、Hoxb2 從 r3；編號 3 從 r5；編號 4 從 r7）
    { id: 'h1', step: 3, phase: 2, label: 'Hox1', hox: true, c: 'HOX', pop: HOXPOP, segs: [ lane(4) ] },
    { id: 'h2', step: 3, phase: 2, label: 'Hox2', hox: true, c: 'HOX', pop: HOXPOP, segs: [ lane(2, { a: 0.45 }), { f: rh(3).f, t: SPC, prof: 'flat' } ] },
    { id: 'h3', step: 3, phase: 2, label: 'Hox3', hox: true, c: 'HOX', pop: HOXPOP, segs: [ { f: rh(5).f, t: SPC, prof: 'flat' } ] },
    { id: 'h4', step: 3, phase: 2, label: 'Hox4', hox: true, c: 'HOX', pop: HOXPOP, segs: [ { f: rh(7).f, t: SPC, prof: 'flat' } ] },
    { id: 'h5', step: 3, phase: 2, label: 'Hox5–13', hox: true, c: 'HOX', pop: HOXPOP, segs: [ { f: SPC, t: 1, prof: 'up' } ] },
    { id: 'krox', step: 3, phase: 3, label: 'Krox20', gloss: 'TF', c: 'KROX', small: true, q: 'krox',
      pop: 'Krox20 是一種 TF；維持 rhombomere 的界線需要它', segs: [ lane(3), lane(5) ] },
    { id: 'kreis', step: 3, phase: 3, label: 'Kreisler', gloss: 'TF', c: 'KREIS', small: true, q: 'kreis',
      pop: 'Kreisler 是 r5、r6 的 TF；維持 rhombomere 的界線需要它', segs: [ lane(5), lane(6) ] },
    // EphA、ephrin 和 Six3｜Irx3 一樣，一段一段輪流出現，放在同一排：r2、r4、r6 帶 ephrin，r3、r5 帶 EphA
    { id: 'eph', step: 3, phase: 4, label: 'EphA｜ephrin', gloss: '受體｜ligand', pair: ['EPHA', 'EPHRIN'], small: true, pop: EPHPOP, mech: 'eph',
      segs: [ lane(2, { c: 'EPHRIN' }), lane(3, { c: 'EPHA' }), lane(4, { c: 'EPHRIN' }), lane(5, { c: 'EPHA' }), lane(6, { c: 'EPHRIN' }) ] },
  ];
}

// FGF8 抑制 Hox：r1 沒有 Hox，在各 Hox 列的 r1 畫虛線框
RC.HOX_GHOST = { f: 0.385, t: 0.46, txt: '被抑制' };

// ---------- 每一步的因果箭頭；lab 寫在箭頭旁；q：連到哪一條待補；mech：點一下看機制小圖 ----------
// type：promote 促進／開啟、inhibit 抑制、unknown 投影片沒說清楚、up 往上的促進（回饋）、
//       mutual 互相抑制、boundary 界線、segb 後腦各段的界線
// 「只看一條路徑」把每條箭頭當成一條因果（a 那一列 → b 那一列）；因果的起點、終點和畫出來的位置不同時，寫在 src、dst：
//   Wnt 分兩部分：'wnt:front' 是前端被抑制的部分，'wnt:strip' 是 isthmus 前面的一窄條。
//   Six3｜Irx3 受整個 Wnt 的分布影響（前端沒有 Wnt、後面有 Wnt）；Otx2｜Gbx2 只受那一窄條影響，所以 Cerberus 等不會一路連到 Otx2｜Gbx2。
//   開啟 3′ 端 Hox 的箭頭畫到 Hox1，因果是 Hox1–4；FGF8 抑制 Hox 的因果是 r1 那一格虛線框（hoxghost）。
{
  const { ZLI, IST } = RC;
  RC.ARROWS = [
    { step: 2, type: 'inhibit', a: ['inh', 0.04], b: ['wnt', 0.04], dst: 'wnt:front', lab: '使 Wnt 無法作用 → 前端保持前腦', mech: 'wnt' },
    { step: 2, type: 'promote', a: ['fgf', 0.395], b: ['wnt', 0.372], dst: 'wnt:strip', lab: '使前面的細胞製造 Wnt' },
    { step: 2, type: 'inhibit', a: ['cyp', 0.47], b: ['ra', 0.47], lab: '分解 RA' },
    { step: 2, type: 'up', a: ['ra', 0.6], b: ['cyp', 0.6], lab: 'RA 使 Cyp26 增加' },
    { step: 2, type: 'promote', a: ['som', 0.745], b: ['ra', 0.745], lab: '釋放 RA' },
    { step: 2, type: 'unknown', a: ['fgf', 0.9], b: ['ra', 0.9], lab: '也影響 RA 的合成', q: 'fgfra' },
    { step: 3, phase: 1, type: 'promote', a: ['wnt', 0.30], b: ['six', 0.30], lab: '使 Irx3 維持 → Six3 不往後擴張' },
    { step: 3, phase: 1, type: 'mutual', row: 'six', x: ZLI, lab: '互相抑制' },
    { step: 3, phase: 1, type: 'inhibit', a: ['wnt', 0.362], b: ['otx', 0.362], src: 'wnt:strip', lab: '抑制 Otx2 的活性', q: 'otx' },
    { step: 3, phase: 1, type: 'promote', a: ['wnt', 0.376], b: ['otx', 0.44], src: 'wnt:strip', lab: '促進 Gbx2' },
    { step: 3, phase: 1, type: 'mutual', row: 'otx', x: IST, lab: '互相抑制 → 交界就是 isthmus' },
    { step: 3, phase: 1, type: 'promote', a: ['fgf', 0.93], b: ['cdx', 0.93], lab: '開啟 Cdx' },
    { step: 3, phase: 1, type: 'inhibit', a: ['ra', 0.70], b: ['cdx', 0.70], lab: '抑制 Cdx → 只有脊髓有 Cdx', q: 'cdx' },
    { step: 3, phase: 2, type: 'inhibit', a: ['fgf', 0.40], b: ['h1', 0.42], dst: 'hoxghost', lab: 'FGF8 抑制 Hox → r1 沒有 Hox', q: 'r1' },
    { step: 3, phase: 2, type: 'promote', a: ['ra', 0.645], b: ['h1', 0.645], dst: ['h1', 'h2', 'h3', 'h4'], lab: '開啟 3′ 端的 Hox', mech: 'rar' },
    { step: 3, phase: 2, type: 'promote', a: ['cdx', 0.96], b: ['h5', 0.96], lab: '開啟 5′ 端的 Hox（例：Hoxb9）' },
    { step: 3, phase: 4, type: 'promote', a: ['krox', 0.535], b: ['eph', 0.535], lab: '使 r3、r5 帶 EphA' },
    { step: 3, phase: 4, type: 'promote', a: ['krox', 0.635], b: ['eph', 0.635] },
    { step: 4, type: 'boundary', x: ZLI, to: 'six', sub: 'Six3 和 Irx3 的交界' },
    { step: 4, type: 'boundary', x: IST, to: 'otx', sub: 'Otx2 和 Gbx2 的交界' },
    { step: 4, type: 'segb', xs: [0.51, 0.56, 0.61, 0.66], rows: ['eph', 'eph'], lab: '一側 EphA、一側 ephrin → 兩側互相排斥 → 相鄰段不混合', mech: 'eph' },
  ];

  // 寫在色條旁邊的說明（rows：跨好幾列的說明，寫在這幾列的左邊空白處）
  RC.NOTES = [
    { step: 1, row: 'fgf', seg: [0, 0.035], lab: 'AVE 分泌 FGF → 最前緣成為 ANR', q: 'anr' },
    { step: 1, row: 'fgf', seg: [0.385, 0.405], lab: 'isthmus 分泌 FGF8' },
    { step: 1, row: 'fgf', seg: [0.76, 1], lab: '胚胎尾端的 FGF8：越往尾端越多' },
    { step: 1, row: 'inh', seg: [0, 0.22], lab: '前端的 Wnt 抑制物', q: 'org' },
    { step: 1, row: 'cyp', seg: [0.385, 0.76], lab: '後腦前段最多' },
    { step: 1, row: 'som', seg: [0.62, 1], lab: '兩旁的 somites 釋放 RA' },
    { step: 2, row: 'wnt', seg: [0.28, 0.38], lab: '起初：大半個中腦 → 之後：isthmus 前面一窄條', q: 'wntnarrow' },
    { step: 2, row: 'ra', seg: [0.5, 1], lab: '往後越來越多，後腦和脊髓的交界最多' },
    { step: 3, phase: 2, rows: ['h1', 'h5'], seg: [0.385, 0.76], lab: '編號越大，從越後面開始 → 越往後，同時表現的 Hox 越多（r2 一個，r7 八個）→ 每一段的組合都不同' },
    { step: 3, phase: 2, row: 'h1', seg: [0.56, 0.61], lab: 'Hoxb1 只在 r4' },
    { step: 3, phase: 4, row: 'eph', seg: [0.46, 0.71], lab: 'r2、r4、r6 帶 ephrin' },
  ];

  // ---------- 第 4 步：長條上寫長成什麼；點一下看細節 ----------
  RC.RESULT = [   // [英文, 中文（放不下時用後面較短的）, 起, 迄, 顏色, 點一下的說明]
    ['cerebrum', ['大腦'], 0, RC.TEL, 'TFA', '前腦最前面（表現 Six3），胚胎時叫 telencephalon（端腦）\n→ 大腦（cerebrum）：兩側的大腦半球，包括大腦皮質、basal ganglia、海馬、嗅球\n眼睛的視網膜也來自前腦：前腦向外長出 optic cup，之後形成視網膜'],
    ['diencephalon', ['間腦：視丘等', '間腦'], RC.TEL, RC.MID, 'TFB', '前腦的後半，胚胎時叫 diencephalon（間腦），以 ZLI 分成兩區：\nZLI 前面（表現 Six3）是 prethalamus → zona incerta、thalamic reticular nucleus\nZLI 後面（表現 Irx3）是 thalamus → 視丘（thalamus）：把感覺訊息轉送到大腦皮質'],
    ['midbrain', ['中腦'], RC.MID, 0.38, 'TFA', '中腦（midbrain，表現 Otx2），胚胎時叫 mesencephalon\n→ 中腦；背側的 tectum 長成上丘、下丘'],
    ['cerebellum', ['小腦'], 0.385, 0.46, 'TFB', 'r1（表現 Gbx2、沒有 Hox），是 metencephalon 的最前段\n→ 小腦（cerebellum）'],
    ['pons、medulla', ['橋腦、延腦'], 0.46, RC.SPC, 'HOX', 'r2–r7（每一段的 Hox 組合不同）→ 橋腦（pons）、延腦（medulla）\n各段產生不同腦神經的 motor neuron（控制肌肉的神經元），見長條下面的羅馬數字'],
    ['spinal cord', ['脊髓'], RC.SPC, 1, 'CDX', '脊髓（spinal cord；表現 Cdx、5′ 端的 Hox）\n→ 各段的 Hox 組合，對應不同群的 motor neuron（motor column）；例：肢體所在的段，有投射到肢體的 LMC（lateral motor column）'],
  ];
  RC.NERVES = [[2, ['V']], [3, ['V']], [4, ['VII']], [5, ['VII', 'VI']], [6, ['VI', 'IX']], [7, ['IX', 'X']]];
  RC.NERVE_LEGEND = '腦神經的 motor neuron：V trigeminal、VI abducens、VII facial、IX glossopharyngeal、X vagus';
}

