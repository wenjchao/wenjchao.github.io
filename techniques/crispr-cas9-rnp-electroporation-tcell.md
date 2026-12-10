---
title: "CRISPR-Cas9 RNP 電穿孔（原代 T 細胞 TRAC knockin）"
type: technique-child
parent: CRISPR-Cas9 基因編輯
field: 基因編輯
updated: 2026-07-16
---

# CRISPR-Cas9 RNP 電穿孔（原代 T 細胞 TRAC knockin）

母頁：[CRISPR-Cas9 基因編輯](crispr-cas9-genome-editing.md)

> **根本問題：** 要在原代人類 T 細胞的固定位點（TRAC）非病毒地精準縫進一段外源 DNA，卻卡在三道牆：靜止 T 細胞的 HDR 幾乎不運作、Cas9 蛋白會和 DNA 模板結成大團塞不進細胞、送 Cas9 基因又會持續表達累積脫靶。如何一次繞過這三道牆，把「剪一刀＋照模板縫」做到能放大成 pooled 規模？

**摘要**
這條協議把預組好的 RNP（Cas9 蛋白＋gRNA）和 dsDNA HDR 模板，用電穿孔一起打進**已預刺激進入分裂期**的原代 T 細胞，讓 Cas9 在 TRAC exon 1 剪一刀、細胞走 HDR 照模板把外源序列縫進去。三個關鍵設計分別破三道牆：**CD3/CD28 預刺激 48–56 h** 讓細胞進 S/G2 使 HDR 活躍；**加負電高分子 PGA** 遮住 Cas9 正電、阻止它和 DNA 聚集；**送 RNP 而非 Cas9 基因**讓剪刀剪完即降解、不累積脫靶。全流程沿用 Nguyen et al. 2020 與 Roth et al. 2018 的最佳化參數。

**0. 核心名詞解釋**
- **RNP**：Cas9 蛋白與 gRNA 在試管裡預組的核糖核蛋白複合體。
- **Cas9-NLS**：尾帶進核標籤 (Nuclear Localization Signal) 的 Cas9，能被主動運入細胞核；缺它會卡在細胞質。
- **crRNA + tracrRNA**：化學合成的兩段 RNA，退火後等同 sgRNA；crRNA 提供 20 鹼基地址，tracrRNA 提供支架。
- **PGA (Poly(L-glutamic acid))**：帶負電的人工聚合物，遮蔽 Cas9 表面正電、防 Cas9–DNA 聚集，並保護模板不被核酸酶降解。
- **HDR template**：本協議用雙股 DNA，兩端帶與 TRAC 同源的同源臂當修補範本。
- **TRAC exon 1**：T 細胞受體 α 鏈基因第一外顯子，本協議的整合位點。
- **cGAS-STING**：細胞質游離 DNA 感應器，模板過量會誤觸、引發干擾素反應殺死細胞。

**1. 第一性原理**
**1a. 為什麼必須先預刺激**：HDR 用「跟斷裂處一樣的 DNA」當範本修補，預設參考是剛複製出的姊妹染色單體——只在 S/G2 期存在。靜止 (G0) T 細胞只會走 NHEJ 亂接，整合率塌到接近零。故 knockin 前必須用 CD3/CD28 把細胞叫進分裂期。
**1b. 為什麼加 PGA**：Cas9 表面帶正電、DNA 帶負電，混合易黏成大團聚集物；電穿孔靠膜上瞬開小孔讓分子通過，大團根本鑽不進去、進去也易被分解。PGA 像緩衝海綿先蓋住 Cas9 正電，讓有效進入的份量變多。
**1c. 為什麼送 RNP 而非 Cas9 基因**：基因遞送會在細胞內持續產生新 Cas9，剪刀效應被無限延長、脫靶累積、甚至整合成永久表達。RNP 進去剪一刀就被降解，作用快、停留短。
**1d. 為什麼非病毒**：病毒把 DNA 隨機塞進染色體、每細胞份數不定；電穿孔＋Cas9 讓模板精準縫在 TRAC 單一位置、每細胞一份，下游 pooled screen 的 barcode–擾動對應才不崩盤。

**2. 完整協議**
```mermaid
graph TD
    A["2a. 分離原代 T 細胞<br/>PBMC → 負選"] --> B["2b. 預刺激 48–56 h<br/>CD3/CD28 + IL-2/7/15"]
    C["2c. 退火 gRNA<br/>crRNA+tracrRNA 37°C 30min"] --> D["2d. 組 RNP<br/>gRNA:PGA:Cas9 + 37°C 15min"]
    B --> E["2e. 電穿孔<br/>Lonza 4D EH115"]
    D --> E
    E --> F["2f. 恢復<br/>+XVivo15/IL-2，靜置 15min"]
    F --> G["下游 pooled screen / 注射"]
```
**2a. 分離 T 細胞**：健康捐血者血液以 Lymphoprep + SepMate 離心分層，取中間 PBMC 層；用 EasySep Human T Cell Isolation Kit 做**負選**（抗體黏走非 T 細胞、磁柱拉走，留下未被抗體接觸的乾淨 T 細胞）。不用正選，因正選抗體會佔住 CD3/TCR 干擾下一步活化。
**2b. 預刺激**：anti-CD3/CD28 Dynabeads（ThermoFisher 40203D）以 **1:1** 與 T 細胞混合，加 **IL-2 500 U/mL、IL-7 5 ng/mL、IL-15 5 ng/mL**，培養 **48–56 h** 使細胞大量進入分裂期。
**2c. 退火 gRNA**：crRNA 與 tracrRNA 各配 **160 µM**，**1:1 體積**混勻，**37 °C 30 min** 退火 → **80 µM** 功能型 gRNA。
**2d. 組 RNP**：Cas9-NLS（UC Berkeley）＋ gRNA ＋ PGA（Sigma，15–50 kDa，100 mg/mL）依 **體積比 gRNA : PGA : Cas9 = 1 : 0.8 : 1**、**gRNA:Cas9 莫耳比 2:1**（確保每個 Cas9 都帶 gRNA、無空手）混合，**37 °C 15 min** 完成組裝 → 約 **14.3 µM RNP**，立即使用。
**2e. 電穿孔**：Lonza 4D 96 孔機台、脈衝碼 **EH115**；每孔 **P3 buffer 20 µL** 含 **75 萬–100 萬細胞 + 3.5 µL RNP（50 pmol）+ 1–3 µg HDR template**（電穿孔前先磁鐵移除 Dynabeads）。
**2f. 恢復**：脈衝後立即加 **80 µL 預溫 XVivo15 + IL-2 500 U/mL**，靜置 **15 min** 讓膜封口，再轉培養盤；後續每 2–3 天補新鮮 IL-2。

**3. 關鍵參數與其理由**

| 參數 | 值 | 為什麼是這個值 |
| --- | --- | --- |
| 預刺激時間 | 48–56 h | 進 S/G2 使 HDR 活躍；跳過則整合率≈0 |
| gRNA:Cas9 莫耳比 | 2:1 | 飽和組裝、無空手 Cas9，又不浪費 gRNA |
| gRNA:PGA:Cas9 體積比 | 1:0.8:1 | PGA 剛好遮住正電、又不把 RNP 稀釋過度 |
| RNP 終濃度 | ~14.3 µM | 上述比例＋37 °C 15 min 組裝的結果 |
| 每孔 RNP | 3.5 µL / 50 pmol | Roth/Nguyen 最佳化的效率–存活折衷 |
| HDR 模板量 | 1–3 µg | 太少整合率掉；太多觸發 cGAS-STING 干擾素致死＋汙染下游 PCR |
| 脈衝碼 | EH115 | Roth 2018 在原代 T 細胞比過、效率–存活最佳 |
| 細胞數/孔 | 0.75–1×10⁶ | 該 buffer 體積下的密度窗口 |

**4. 失敗點與 Troubleshooting**

| 症狀 | 成因 | 對策 |
| --- | --- | --- |
| 整合率接近零、只看到 indel | 細胞仍在 G0、HDR 不活躍 | 確認 CD3/CD28 預刺激 48–56 h，電穿孔時細胞正旺盛分裂 |
| 電穿孔後大量死亡 | HDR 模板過量（~10 µg 級）觸發 cGAS-STING 干擾素 | 模板降到 1–3 µg 窗口 |
| 效率忽高忽低、下游 PCR 有雜訊 | Cas9–DNA 聚集成團，或游離模板汙染 | 確認加了 PGA、比例正確；模板不過量 |
| 切割效率低 | 存在「空手」Cas9（無 gRNA） | 確保 gRNA:Cas9 = 2:1、退火完全 |
| 活化不良、細胞不分裂 | 用了正選（抗體佔住 CD3/TCR） | 改負選（EasySep）保留未受刺激的乾淨 T 細胞 |
| 脫靶訊號隨時間累積 | 誤用 Cas9 基因/質體遞送 | 改送預組 RNP，剪完即降解 |

**5. 不適用場景**
- **靜止／不分裂細胞的 knockin**：HDR 需 S/G2；此類細胞請改策略或先驅動分裂。
- **極大構築插入（≥ 數 kb、多 element + barcode array）**：RNP＋dsDNA 有效率上限；改走 [enCas12a TRAC knockin（plasmid HDRT）](crispr-cas9-genome-editing.md)（待建子頁）。
- **需要長期或可誘導 Cas 活性**：RNP 是一次性，剪完即消。
- **對電穿孔極敏感、存活率過低的細胞型**：需改病毒遞送或重新優化脈衝參數。
- **只要 knockout（不插入）**：不必備 HDR 模板與 PGA，放任 NHEJ 即可，此協議過度複雜。

**來源 method 檔**
- [pooled-knockin ／ rnp-cas9-grna-pga](../papers/pooled-knockin-cellular-immunotherapy/method/rnp-cas9-grna-pga.md)（RNP＋PGA 組裝）
- [pooled-knockin ／ primary-t-cell-electroporation-knockin](../papers/pooled-knockin-cellular-immunotherapy/method/primary-t-cell-electroporation-knockin.md)（分離、預刺激、電穿孔、恢復）
- [pooled-knockin ／ barcoded-hdr-template-library](../papers/pooled-knockin-cellular-immunotherapy/method/barcoded-hdr-template-library.md)（HDR 模板與 barcode 設計）

---
#技術庫 #基因編輯 #CRISPR #RNP #電穿孔 #子頁 #可實操
