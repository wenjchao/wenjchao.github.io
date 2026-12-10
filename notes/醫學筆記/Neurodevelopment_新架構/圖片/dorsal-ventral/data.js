// 背腹分區（脊髓）：內容資料。畫圖的程式在 main.js（步驟圖）、experiments.js（實驗）；共用的小工具在 ../rostral-caudal/core.js。
// 內容來源：第 5 講 V2 Dorsal-ventral patterning 第 4–23 頁（含隱藏頁的課本圖說 Figure 4.2、4.4–4.7、4.13、4.15、4.19）、第 1 講第 31 頁。
// 長條：把脊髓的橫切面拉直；0＝背側中線（roof plate），1＝腹側中線（floor plate）。課本的圖上面是背側，這裡是左邊。
window.RC = window.RC || {};

// ---------- 這張圖用到的顏色（淺色／深色）；抑制改成紅色，和 Shh 的桃紅色分開 ----------
Object.assign(RC.PAL.light, {
  BMP: '#3F8A45', SHH: '#C8347F', RA: '#D07A1A', NC: '#8C6E54',
  CL1: '#3569B0', CL2: '#7B4FB5', CLA: '#2F8F8A', CLB: '#8A6A3A',
  V0: '#E07B39', V1: '#C9A227', V2: '#6E9F3A', MN: '#C0392B', V3: '#8E5E9E',
  INHIB: '#B42318' });
Object.assign(RC.PAL.dark, {
  BMP: '#79C77E', SHH: '#F07DB8', RA: '#F2A64E', NC: '#C4A688',
  CL1: '#7FA8EA', CL2: '#B596E8', CLA: '#5CC6BF', CLB: '#C9A574',
  V0: '#F29B63', V1: '#E6C555', V2: '#9FCB6A', MN: '#F07A6B', V3: '#C49AD6',
  INHIB: '#FF6B5E' });

// ---------- 長條上的位置 ----------
RC.RP = 0.04;    // roof plate 的腹側邊緣
RC.AB = 0.25;    // Class A（pd1–pd3）和 Class B（pd4–pd6）的交界
RC.SL = 0.46;    // sulcus limitans：alar plate 和 basal plate 的交界
RC.FP = 0.96;    // floor plate 的背側邊緣
RC.pd = n => ({ f: RC.RP + (n - 1) * 0.07, t: RC.RP + n * 0.07 });   // pd1–pd6
// progenitor domain：[名稱（放不下時用後面較短的）, 起, 迄]
RC.DOMAINS = [
  [['RP', ''], 0, RC.RP],
  ...[1, 2, 3, 4, 5, 6].map(n => [['pd' + n, '' + n], RC.pd(n).f, RC.pd(n).t]),
  [['p0', '0'], 0.46, 0.56], [['p1', '1'], 0.56, 0.66], [['p2', '2'], 0.66, 0.76], [['pMN', 'MN'], 0.76, 0.86], [['p3', '3'], 0.86, 0.96],
  [['FP', ''], RC.FP, 1] ];
RC.DOMAIN_POP = 'progenitor domain：產生同一類神經元的一段 progenitor（會持續分裂、還沒決定種類的細胞）\n背側 pd1–pd6 產生 dI1–dI6；腹側 p0、p1、p2、pMN、p3 產生 V0、V1、V2、motor neuron、V3\nRP：roof plate；FP：floor plate';
// 長條上方：兩半的名稱 [英文, 中文, 起, 迄, 點一下的說明]
RC.HALVES = [
  ['alar plate', '背側（感覺）', 0, RC.SL, 'alar plate（翼板）：sulcus limitans 和 roof plate 之間；產生處理感覺的 interneuron（dI1–dI6），長大後成為 dorsal horn（背角）'],
  ['basal plate', '腹側（運動）', RC.SL, 1, 'basal plate（基板）：sulcus limitans 和 floor plate 之間；產生 motor neuron 和相關的 interneuron（V0–V3），長大後成為 ventral horn（腹角）'] ];
RC.SL_POP = 'sulcus limitans：neural tube 內面的一條縱溝，分開 alar plate 和 basal plate；長大後多半看不出來';
RC.RP_POP = 'roof plate：neural tube 背側中線的一排細胞';
RC.FP_POP = 'floor plate：neural tube 腹側中線的一排細胞，在 notochord 正上方';

// ---------- 四步：前一步的結果，是下一步的原因 ----------
RC.STEPS = [
  { title: '上游的訊號源：誰在哪裡發出訊號', short: '訊號源',
    figs: [
      { src: 'dv-opposing-gradients.png', cap: '課本的總覽圖（圖的上面是背側，在步驟圖是左邊）：表皮（黃）在背側上方，分泌 BMP；notochord（棕）在腹側下方，分泌 Shh' },
      { src: 'roof-plate-deletion.png', cap: 'A：兩旁的 paraxial mesoderm 分泌 RA（橘），在 dI6、V0、V1 旁邊' } ] },
  { title: '背、腹中線變成第二個訊號源 → 各訊號的分布', short: '訊號分布',
    figs: [
      { src: 'dorsal-patterning.png', cap: '表皮分泌 BMP4、BMP7；roof plate 成為第二個訊號源，分泌 dorsalin-1、BMP、activin、GDF7（都屬 TGF-β 家族）' },
      { src: 'notochord-removal-graft.png', cap: 'A：notochord 的訊號（大箭頭）使 floor plate 和旁邊的 motor neuron 形成；floor plate 形成後，成為主要的訊號源（小箭頭）。B、C 是實驗' },
      { src: 'dv-opposing-gradients.png', cap: '左邊兩個三角形：BMP 等訊號越靠背側越多，Shh 越靠腹側越多' } ] },
  { title: '細胞讀訊號 → 開啟不同的 TF', short: 'TF',
    figs: [
      { src: 'ventral-patterning.png', cap: '由左到右四對 TF：上面（背側）是 Class I，下面是 Class II，⊥T 表示互相抑制；四對的交界一對比一對靠腹側。右邊：p0–p3、pMN 產生 V0–V3、motor neuron（MN）' },
      { src: 'roof-plate-deletion.png', cap: 'A：roof plate 的訊號作用在 dI1–dI3（Class A）；dI4–dI6（Class B）不需要，較依賴 RA。B 是實驗' },
      { src: 'hedgehog-pathway.png', cap: 'Hedgehog 訊號。a 沒有 Hh：PTC 抑制 SMO，Gli 成為抑制型（GliR）。b 有 Hh：Hh 抑制 PTC，SMO 使 Gli 成為活化型（GliA），開啟目標基因' } ] },
  { title: '界線變清楚 → 每一區長成什麼', short: '界線與結果',
    hint: '每一區產生哪一種神經元，要另外記；點長條上的各區看細節',
    figs: [
      { src: 'ventral-patterning.png', cap: '右邊：p0、p1、p2、pMN、p3 各產生 V0、V1、V2、motor neuron（MN）、V3' },
      { src: 'spinal-domain-markers.png', cap: '第 1 講的圖：左半邊由背到腹是各 progenitor domain，右邊是各區的 marker（用來辨認細胞的分子）。這張圖在 pd4、pd5 之間多一區 pdIL，p1 也列了 Nkx6.1，和第 5 講課本的圖不同' },
      { src: 'alar-basal-plates.png', cap: 'A：胚胎的 alar plate（綠）和 basal plate（紅），以 sulcus limitans 分開。B：長大後，alar plate 成為 dorsal horn（感覺），basal plate 成為 ventral horn（運動）' } ] },
];

// ---------- 待補（點圖上的 ? 出現） ----------
RC.TODO = {
  antag: 'BMP 和 Shh 各開啟、抑制哪些基因，投影片沒有舉例',
  dorsaltf: '背側的訊號（BMP 等）經哪些 TF 分出 pd1–pd6，第 5 講的投影片沒說；第 1 講第 31 頁的圖只列出各區的 marker',
  ra: 'RA 作用在哪些 TF、怎麼影響 Class B 和 V0、V1，投影片沒說',
};

// ---------- 只看一區時，圖上方寫出這一區的因果（照 main.js 裡這一區亮出的箭頭寫） ----------
RC.REGION_LINES = {
  dA: '表皮分泌 BMP4、BMP7 → 背側中線變成 roof plate → roof plate 分泌 dorsalin-1、BMP、activin、GDF7，背側最多 → pd1–pd3 需要這些訊號（Class A）→ dI1、dI2、dI3',
  dB: '兩旁的 paraxial mesoderm 分泌 RA → pd4–pd6 較依賴 RA、不需要 roof plate 的訊號（Class B）→ dI4、dI5、dI6',
  v0: 'notochord 使腹側中線變成 floor plate，floor plate 的 Shh 往背側越來越少 → p0 離得最遠、Shh 最少，四個 Class I 都在 → V0；RA 也參與',
  v1: 'floor plate 的 Shh 往背側越來越少 → p1 的 Shh 多一些，Dbx1 被 Nkx6.2 取代，其他三個 Class I 仍在 → V1；RA 也參與',
  v2: 'floor plate 的 Shh 往背側越來越少 → p2 的 Shh 再多一些，Dbx2 也被 Nkx6.1 取代，Irx3、Pax6 仍在 → V2',
  mn: 'floor plate 的 Shh 往背側越來越少 → pMN 的 Shh 更多，Irx3 也被 Olig2 取代，只剩 Pax6 → motor neuron',
  v3: 'floor plate 的 Shh 往背側越來越少 → p3 最靠近 floor plate、Shh 最多，Pax6 也被 Nkx2.2 取代 → V3',
};

// ---------- 點左邊的名稱時，圖上方寫出它是什麼、做什麼（上下游看圖）；「：」前面是名稱 ----------
RC.ROW_LINES = {
  bmp: 'BMP4、BMP7（表皮分泌）：訊號分子，都屬 TGF-β 家族；表皮蓋在 neural tube 背側上方，它的 BMP 使背側中線的細胞變成 roof plate',
  shh: 'Shh（notochord 分泌）：Sonic hedgehog，訊號分子；notochord 是 neural tube 腹側下方的桿狀組織，直接接觸使腹側中線的細胞變成 floor plate',
  ra: 'RA（paraxial mesoderm 分泌）：retinoic acid；paraxial mesoderm 在 neural tube 兩旁；pd4–pd6（Class B）較依賴它，它也參與 V0、V1 的發育',
  rp: 'dorsalin-1、BMP、activin、GDF7（roof plate 分泌）：都屬 TGF-β 家族；roof plate 是背側中線的細胞；pd1–pd3 需要這些訊號',
  fp: 'Shh（floor plate 分泌）：floor plate 是腹側中線的細胞，形成後成為腹側 Shh 的主要來源；Shh 抑制 Class I、開啟 Class II 的 TF',
  cls: 'Class A、B：背側的 progenitor 依需不需要 roof plate 的訊號分成兩類；Class A（pd1–pd3）需要，Class B（pd4–pd6）不需要、較依賴 RA',
  tf1: 'Dbx1｜Nkx6.2：一對 TF（開啟或關閉基因的蛋白質），互相抑制；Shh 抑制 Dbx1（Class I）、開啟 Nkx6.2（Class II）；交界是 p0 和 p1 的界線',
  tf2: 'Dbx2｜Nkx6.1：一對 TF（開啟或關閉基因的蛋白質），互相抑制；Shh 抑制 Dbx2（Class I）、開啟 Nkx6.1（Class II）；交界是 p1 和 p2 的界線',
  tf3: 'Irx3｜Olig2：一對 TF（開啟或關閉基因的蛋白質），互相抑制；Shh 抑制 Irx3（Class I）、開啟 Olig2（Class II）；交界是 p2 和 pMN 的界線',
  tf4: 'Pax6｜Nkx2.2：一對 TF（開啟或關閉基因的蛋白質），互相抑制；Shh 抑制 Pax6（Class I）、開啟 Nkx2.2（Class II）；交界是 pMN 和 p3 的界線',
};

// ---------- 每一列：一種訊號（第 1、2 步；名稱下面的小字寫由誰分泌）、一對 TF 或一群 progenitor（第 3 步） ----------
// 兩步都是背側（BMP）在前；roof plate 分泌的四個訊號那一列名稱有兩行，main.js 窄的時候把左邊那一欄加寬，步驟圓圈才不會壓到字
// prof：flat 平均、up 往腹側越多、down 往腹側越少
{
  const { RP, AB, SL, FP } = RC;
  const TFPOP = 'TF：開啟或關閉基因的蛋白質。\nClass I（藍：Dbx1、Dbx2、Irx3、Pax6）被 Shh 抑制；Class II（紫：Nkx6.2、Nkx6.1、Olig2、Nkx2.2）被 Shh 開啟。\n成對的兩個互相抑制 → 每個細胞只表現其中一個，交界因此清楚。\n好記：Class I 依字母排（Dbx1、Dbx2、Irx3、Pax6）；Class II 除了 Olig2 都是 Nkx，編號遞減';
  // 四對 TF：Class I 從 p0 畫到交界，Class II 從交界畫起（照課本的圖；Nkx6.2 到 p2 的大半）
  // tx：色條裡的字寫在哪（預設置中）；Nkx6.2 的字放在 p1，第 4 步 p1｜p2 的界線才不會穿過字
  const pair = (id, a, b, cut, endB, tx) => ({ id, step: 3, label: `${a}｜${b}`, pair: ['CL1', 'CL2'], pop: TFPOP,
    segs: [ { f: SL, t: cut, prof: 'flat', c: 'CL1', txt: a }, { f: cut, t: endB, prof: 'flat', c: 'CL2', txt: b, tx } ] });
  RC.ROWS = [
    { id: 'bmp', step: 1, label: 'BMP4、BMP7', gloss: '表皮分泌', c: 'BMP',
      pop: 'BMP4、BMP7：訊號分子，都屬 TGF-β 家族；由表皮（epidermal ectoderm，蓋在 neural tube 背側上方的外胚層）分泌',
      segs: [ { f: 0, t: RP, prof: 'flat' } ] },
    { id: 'shh', step: 1, label: 'Shh', gloss: 'notochord 分泌', c: 'SHH',
      pop: 'Shh（Sonic hedgehog）：訊號分子；由 notochord（neural tube 腹側下方的桿狀組織）分泌',
      segs: [ { f: FP, t: 1, prof: 'flat' } ] },
    { id: 'ra', step: 1, label: 'RA', gloss: 'paraxial mesoderm 分泌', c: 'RA',
      pop: 'RA：retinoic acid；由 neural tube 兩旁的 paraxial mesoderm 分泌（第 1 章的 somites 由 paraxial mesoderm 形成）。課本的圖把它畫在 dI6、V0、V1 旁邊',
      segs: [ { f: AB, t: 0.66, prof: 'flat', a: 0.55 } ] },
    { id: 'rp', step: 2, label: ['dorsalin-1、BMP、', 'activin、GDF7'], gloss: 'roof plate 分泌', c: 'BMP', tall: true,
      pop: 'dorsalin-1、BMP、activin、GDF7：都屬 TGF-β 家族，由 roof plate 分泌，越靠背側越多。\nroof plate：neural tube 背側中線的一排細胞。表皮的 BMP 使它們變成 roof plate，之後自己也分泌這些訊號（第二個訊號源）。\nGDF7 只在 roof plate 表現（實驗用到這一點）',
      segs: [ { f: 0, t: SL, prof: 'down' } ] },
    { id: 'fp', step: 2, label: 'Shh', gloss: 'floor plate 分泌', c: 'SHH', mech: 'shh',
      pop: 'Shh：由 floor plate 分泌，越靠腹側越多。\nfloor plate：neural tube 腹側中線的一排細胞，在 notochord 正上方。notochord 的 Shh 直接接觸，使它們變成 floor plate；之後自己也分泌 Shh，成為腹側 Shh 的主要來源',
      segs: [ { f: SL, t: 1, prof: 'up' } ] },
    { id: 'cls', step: 3, label: 'Class A、B', gloss: '背側的 progenitor', c: 'CLA', q: 'dorsaltf',
      pop: '背側的 progenitor 依需不需要 roof plate 的訊號，分成兩類：Class A（pd1–pd3 → dI1–dI3）需要；Class B（pd4–pd6 → dI4–dI6）不需要，較依賴 RA。\nroof plate 的 BMP，量和作用的時間都會影響產生哪一種細胞',
      segs: [ { f: RP, t: AB, prof: 'flat', c: 'CLA', txt: 'Class A' }, { f: AB, t: SL, prof: 'flat', c: 'CLB', txt: 'Class B' } ] },
    pair('tf1', 'Dbx1', 'Nkx6.2', 0.56, 0.74, 0.61),
    pair('tf2', 'Dbx2', 'Nkx6.1', 0.66, FP),
    pair('tf3', 'Irx3', 'Olig2', 0.76, 0.86),
    pair('tf4', 'Pax6', 'Nkx2.2', 0.86, FP),
  ];
}

// ---------- 每一步的因果箭頭；lab 寫在箭頭旁；q：連到哪一條待補；mech：點一下看機制小圖 ----------
// type：promote 促進／開啟、inhibit 抑制、mutual 一對 TF 互相抑制、antag 兩列互相拮抗、boundary 界線
// 「只看一條路徑」把每條箭頭當成一條因果（a 那一列 → b 那一列）；因果的終點和畫出來的位置不同時，寫在 dst：
//   Class A、B 是同一列的兩段（'cls:A'、'cls:B'），RA 只連到 Class B；
//   Shh 抑制 Class I、開啟 Class II 的兩條箭頭畫到第一對，因果是四對。
{
  const { SL } = RC;
  RC.ARROWS = [
    { step: 2, type: 'promote', a: ['bmp', 0.02], b: ['rp', 0.02], lab: '背側中線變成 roof plate，再分泌這些訊號' },
    { step: 2, type: 'promote', a: ['shh', 0.98], b: ['fp', 0.98], lab: '直接接觸 → 腹側中線變成 floor plate，也分泌 Shh' },
    { step: 2, type: 'antag', rows: ['rp', 'fp'], x: SL, lab: 'BMP 和 Shh 互相拮抗：一方開啟的基因，另一方抑制', q: 'antag' },
    // RA 那一條先放說明：它的右邊被 floor plate 的色條擋住，只能放左邊；roof plate 那一條再放到自己的左邊
    { step: 3, type: 'promote', a: ['ra', 0.40], b: ['cls', 0.40], dst: 'cls:B', lab: '不需要 roof plate，較依賴 RA' },
    { step: 3, type: 'promote', a: ['rp', 0.20], b: ['cls', 0.20], dst: 'cls:A', lab: '需要 roof plate 的訊號', mech: 'bmp' },
    { step: 3, type: 'inhibit', a: ['fp', 0.52], b: ['tf1', 0.52], dst: ['tf1', 'tf2', 'tf3', 'tf4'], lab: '抑制 Class I（藍）' },
    { step: 3, type: 'promote', a: ['fp', 0.70], b: ['tf1', 0.70], dst: ['tf1', 'tf2', 'tf3', 'tf4'], lab: '開啟 Class II（紫）', mech: 'shh' },
    { step: 3, type: 'mutual', row: 'tf1', x: 0.56 },
    { step: 3, type: 'mutual', row: 'tf2', x: 0.66 },
    { step: 3, type: 'mutual', row: 'tf3', x: 0.76 },
    { step: 3, type: 'mutual', row: 'tf4', x: 0.86 },
    { step: 4, type: 'boundary', x: 0.56, to: 'tf1' },
    { step: 4, type: 'boundary', x: 0.66, to: 'tf2' },
    { step: 4, type: 'boundary', x: 0.76, to: 'tf3' },
    { step: 4, type: 'boundary', x: 0.86, to: 'tf4' },
  ];

  // 寫在色條旁邊的說明（rows：跨好幾列的說明，寫在這幾列左邊的空白處）；id：「只看一區」用來指名
  RC.NOTES = [
    { id: 'bmp', step: 1, row: 'bmp', seg: [0, RC.RP], lab: '表皮蓋在 neural tube 背側上方' },
    { id: 'shh', step: 1, row: 'shh', seg: [RC.FP, 1], lab: 'notochord 在 neural tube 腹側下方' },
    { id: 'ra', step: 1, row: 'ra', seg: [RC.AB, 0.66], lab: 'paraxial mesoderm 在 neural tube 兩旁' },
    { id: 'fp', step: 2, row: 'fp', seg: [SL, RC.FP], lab: 'floor plate 形成後，成為主要的 Shh 來源' },
    { id: 'raV', step: 3, row: 'ra', seg: [SL, 0.66], lab: '也參與 V0、V1 的發育', q: 'ra' },
    { id: 'tfs3', step: 3, rows: ['tf1', 'tf4'], seg: [SL, RC.FP], lab: '每一對換成紫色（Class II）需要的 Shh 量不同 → 越往腹側、Shh 越多，藍色（Class I）一個接一個被換掉' },
    { id: 'tfs4', step: 4, rows: ['tf1', 'tf4'], seg: [SL, RC.FP], lab: '四對 TF 的交界，就是 p0、p1、p2、pMN、p3 之間的界線 → 每一區各產生一種神經元' },
  ];

  // ---------- 第 4 步：長條上寫長成什麼；點一下看細節 ----------
  RC.RESULT = [   // [名稱（放不下時用後面較短的）, 起, 迄, 顏色, 點一下的說明]
    [['dI1–dI3', 'dI1–3'], RC.RP, RC.AB, 'CLA', 'pd1–pd3（Class A，需要 roof plate 的訊號）→ dI1、dI2、dI3\n處理感覺的 interneuron，之後在 dorsal horn\nroof plate 的 BMP，量和作用的時間決定產生哪一種'],
    [['dI4–dI6', 'dI4–6'], RC.AB, SL, 'CLB', 'pd4–pd6（Class B，不需要 roof plate 的訊號，較依賴 RA）→ dI4、dI5、dI6\n處理感覺的 interneuron，之後在 dorsal horn'],
    [['V0'], SL, 0.56, 'V0', 'p0 → V0 interneuron：和 motor neuron 相關的 interneuron，之後在 ventral horn\nRA 也參與 V0 的發育；purmorphamine 實驗用 LHX5 辨認 V0'],
    [['V1'], 0.56, 0.66, 'V1', 'p1 → V1 interneuron：和 motor neuron 相關的 interneuron，之後在 ventral horn\nRA 也參與 V1 的發育'],
    [['V2'], 0.66, 0.76, 'V2', 'p2 → V2 interneuron，分成 V2a（表現 Chx10）和 V2b（表現 Gata2）；之後在 ventral horn'],
    [['motor neuron', 'MN'], 0.76, 0.86, 'MN', 'pMN（表現 Olig2）→ motor neuron（表現 Hb9、Isl1/2）：控制肌肉的神經元，之後在 ventral horn'],
    [['V3'], 0.86, RC.FP, 'V3', 'p3 → V3 interneuron：和 motor neuron 相關的 interneuron，之後在 ventral horn'],
  ];
  RC.RESULT_LEGEND = 'dI：dorsal interneuron；V：ventral interneuron；interneuron：連接其他神經元的神經元；motor neuron：控制肌肉的神經元';
}
