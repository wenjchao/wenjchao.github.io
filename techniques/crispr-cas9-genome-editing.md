---
title: "CRISPR-Cas9 基因編輯"
type: technique-parent
field: 基因編輯
updated: 2026-07-18
---

# CRISPR-Cas9 基因編輯

> 一句話：CRISPR-Cas9 是一把「用一小段 RNA 當地址、把蛋白質剪刀帶到基因組指定位置剪一刀」的工具，你只要改那段 RNA 的字母，就能改剪任何一個基因——這就是它讓改基因從「難如登天」變成「一週能做完」的原因。

**這頁想讓你懂五件事**：這技術在解決什麼問題、它到底怎麼運作、做一次編輯你要決定哪三件事、大家實際拿它做什麼、以及什麼時候該改用別的工具。看完你應該能跟別人講清楚 CRISPR-Cas9，而不只是記得它是「基因剪刀」。

## 它在解決的問題

一個人類細胞的基因組有三十億個字母（鹼基對），而你往往只想改其中一個基因、甚至一個字母。難點從來不是「剪 DNA」——化學上剪 DNA 不難；難的是**只在你要的那一個位置剪、其他 29 億多個字母都別碰**。

CRISPR 出現之前也有基因剪刀（叫 ZFN、TALEN），但它們的「地址」是寫在蛋白質裡的——每換一個要編輯的基因，就得重新設計、重做一整個蛋白質，慢又貴。CRISPR 的突破是：**把地址從蛋白質換成一小段 RNA**。RNA 的字母可以隨手改寫，所以同一把剪刀，換個地址就能去剪別的地方。

## 核心機制：一次剪、兩種修

CRISPR-Cas9 真正的運作分成兩幕，而且**第二幕才是重點**——大部分人只記得第一幕，於是搞不懂它。

**第一幕：找到位置、剪一刀。** 三個角色：
- **嚮導 RNA（sgRNA）**：一段 20 個字母的 RNA，就是「地址」。它靠字母配對（A 對 U、G 對 C）貼上目標 DNA。你要改剪哪裡，就把這 20 個字母換成那裡的序列。
- **Cas9**：剪刀本體，一個蛋白質。它自己不認得路，是被 sgRNA 牽著去的。到了地址，它把 DNA 兩股都剪斷。
- **PAM**：目標序列**旁邊**必須有的一小段固定密碼（Cas9 這款是 `NGG` 三個字母）。這是第二道鎖——就算地址對上了，旁邊沒有 PAM，Cas9 也不剪。為什麼要這道鎖？因為基因組裡「剛好有點像」的序列到處都是，光靠地址會剪得亂七八糟；多要求一個緊鄰的密碼，能剪的位置就大幅縮小。

剪完，DNA 上就有一個雙股斷口。到這裡 Cas9 的工作就結束了——它**只負責製造斷口，不負責決定結果**。

**第二幕：細胞自己修，而你藉此控制結果。** 細胞絕不會放著斷掉的 DNA 不管，它有兩條修補路線，你要哪種編輯結果，就想辦法讓它走哪條：

- **亂接（NHEJ）**：把斷掉的兩頭直接黏回去。這條路很草率，黏的時候常常多塞或掉幾個字母，留下一個小疤（indel）。一個字母的增減就會讓整個基因讀錯、失效——所以**走亂接 = 把這個基因關掉（knockout）**。這條路隨時都能走，什麼都不用準備。
- **照抄（HDR）**：細胞會拿一份「跟斷口兩側一樣」的完整 DNA 當範本，照著把斷口補回原樣——像照影本補寫被撕掉的一頁。關鍵是：**你可以偷偷把範本換成你設計的版本**，細胞照抄，就把你要的序列精準寫進去了（knockin，可以是修正一個字、也可以是塞進一整段新基因）。但照抄有兩個前提：一，你得**提供那份範本**（HDR template）；二，細胞必須正在分裂（S/G2 期）才會啟動這條路，因為它平常拿來當範本的是「剛複製好的姊妹染色體」，只有分裂中的細胞才有。

> **這就是全部的核心**：Cas9 剪一刀，細胞用「亂接」或「照抄」來修，而你透過「給不給範本、細胞在不在分裂」來決定它走哪條、得到 knockout 還是 knockin。下面所有的變化、所有論文的差異，都是在這個骨架上調參數。

## 做一次編輯，你要決定的三件事（選型重點）

理解了機制，一個真實實驗的所有選擇就收斂成三個問題。這三個軸也是後面比較各篇論文的維度。

**1. 剪刀怎麼送進細胞？（遞送形式）** DNA 剪不了自己送進去。有三種送法，差別在「剪刀在細胞裡待多久」：
- 送**蛋白＋RNA 預組好的成品（RNP）**：進去剪一刀，幾小時後就被細胞分解——待得短，剪錯地方（脫靶）的機會少，最乾淨。
- 送 **mRNA**（Cas9 的「施工圖」，細胞讀了自己做蛋白）：做完蛋白、mRNA 也很快分解，比 RNP 便宜、適合大量做。
- 送 **DNA 質體**（更上游的圖紙，會持續生產 Cas9）：剪刀源源不絕地做出來，待最久——效率可能高，但**脫靶隨時間累積**，DNA 還可能自己卡進基因組。
- 也可以用**病毒**當貨車（lentivirus、AAV）：送得進去且效率高，但病毒把貨隨機丟在基因組某處、每顆細胞拿幾份還不一定——需要「每顆細胞剛好一份、位置固定」時就不能用。（AAV、lentivirus、VSV 各自的整合風險與適用場景差很多，未來會各拆一頁 delivery 子頁。）

**2. 用哪個版本的剪刀？（核酸酶版本）**
- **野生型 SpCas9**：最通用，效率高，但比較容易剪錯。
- **高保真版**（如 eSpCas9、HiFi Cas9）：改過的 Cas9，地址只要對得不夠完美就自動變鈍——脫靶少很多，適合「不能剪錯」的場合。
- **Cas12a / enCas12a**：另一族剪刀，認的 PAM 不同（`TTTV`）、切口形狀不同；enCas12a 是高活性改良版，常配 mRNA 用。

**3. 要關掉、還是精準改寫？（修復路徑與範本）** 這其實就是第二幕的選擇：不給範本 → 走亂接 → knockout；給範本 → 走照抄 → knockin。範本又分短的（**ssODN**，適合改一兩個字）和長的（**雙股 DNA 或質體**，適合塞一整段基因）。

## 大家實際拿它做什麼（使用場景）

四種最常見的用途，正好對應本庫收錄的四篇論文——先講用途，再對到論文：

- **關掉一個基因、看它原本在幹嘛**：最基本的用法，走亂接即可。
- **塞進一個新功能**：例如做 CAR-T 抗癌細胞，把一個「認得癌細胞」的新受體 knockin 進 T 細胞。（→ pooled-knockin、crispr-all 兩篇）
- **精準修正一個致病突變、做疾病模型**：把病人細胞裡的錯字改回正確、或反過來把同一個錯字塞進健康細胞當對照。（→ engineered-cardiac 一篇）
- **改造剪刀本身，讓它更少剪錯**：研究對象不是某個基因，而是 Cas9 這把刀。（→ rationally-engineered-cas9 一篇）

## 什麼時候該改用別的工具（替代方案與邊界）

「學弟該不該用 CRISPR-Cas9」的判斷，比會操作更重要：

- **只想改一兩個字母、又怕剪斷 DNA 出亂子** → 考慮**鹼基編輯（base editing）或先導編輯（prime editing）**。它們把 Cas9 改成「不真的剪斷、只在原地改字」，避開了雙股斷口帶來的隨機亂接風險。代價是能改的範圍較窄。
- **細胞不會分裂**（例如成熟神經元、心肌細胞） → 照抄（HDR）在這種細胞幾乎不啟動，knockin 會失敗。要嘛改用不依賴 HDR 的方法，要嘛只做 knockout。
- **目標旁邊剛好沒有 PAM** → 這個位置 Cas9 剪不了；改用認別種 PAM 的 Cas 變體（如 Cas12a）或工程版。
- **要編輯的位置對脫靶零容忍**（往臨床走） → 用高保真版剪刀、送 RNP 縮短停留、並做全基因組脫靶檢測。
- **想在活人身上做治療** → 這頁講的都是研究層級；臨床遞送（常用 AAV 或脂質奈米粒）另有一整套安全與法規問題，見下方安全邊界。

## 四篇論文怎麼用它（同一技術、不同組合）

看懂機制後，再看真實研究怎麼在三個軸上各選各的，就會很有感。每篇的具體協議都能點進 method 檔核對。

| 論文 | 想做的事 | 遞送(軸1) | 剪刀(軸2) | 結果(軸3) | 細胞 | method 來源 |
| --- | --- | --- | --- | --- | --- | --- |
| [弱化 Cas9 凹槽讓它不再剪錯](../papers/rationally-engineered-cas9-nucleases/rationally-engineered-cas9-nucleases.html) | 改造剪刀本身提升專一性 | 質體轉染 | 自製 **eSpCas9** | 純切割測脫靶(不修) | HEK293 | [nt-groove-structure](../papers/rationally-engineered-cas9-nucleases/method/nt-groove-structure.md) · [ngs-indel-deep-seq](../papers/rationally-engineered-cas9-nucleases/method/ngs-indel-deep-seq.md) |
| [把腫瘤煞車改寫成 T 細胞油門](../papers/pooled-knockin-cellular-immunotherapy/pooled-knockin-cellular-immunotherapy.html) | 一次篩 36 種外掛基因 | **RNP** 電穿孔 | 野生型 Cas9 | knockin(雙股 DNA 範本) | 原代 T 細胞 | [rnp-cas9-grna-pga](../papers/pooled-knockin-cellular-immunotherapy/method/rnp-cas9-grna-pga.md) · [primary-t-cell-electroporation-knockin](../papers/pooled-knockin-cellular-immunotherapy/method/primary-t-cell-electroporation-knockin.md) |
| [四種改基因工具合一(CRISPR-All)](../papers/crispr-all-genetic-perturbation-language/crispr-all-genetic-perturbation-language.html) | 塞進超大構築 | **mRNA**＋質體範本 電穿孔 | **enCas12a** | knockin(大構築) | 原代 T 細胞 | [encas12a-trac-knockin](../papers/crispr-all-genetic-perturbation-language/method/encas12a-trac-knockin.md) |
| [心肌病 iPSC 疾病模型](../papers/engineered-cardiac-tissue-rcm/engineered-cardiac-tissue-rcm.html) | 精準修正/塞入一個突變 | RNP 電穿孔 | **HiFi Cas9** | knockin(短 ssODN 範本) | iPSC | [crispr-isogenic-editing](../papers/engineered-cardiac-tissue-rcm/method/crispr-isogenic-editing.md) |

一眼看出的規律：**要做 knockin 的三篇都避開了「持續表達」的質體遞送**（改用 RNP 或 mRNA），因為它們都在意脫靶；唯一用質體轉染的那篇，目的本來就是量脫靶、不做 knockin。這就是三個軸互相牽動的實例。

## 常見失敗與選型陷阱

- **想 knockin 卻用了不分裂的細胞** → 照抄不啟動、整合率接近零。凡 knockin 先確認細胞在分裂期。
- **在意脫靶卻用質體送 Cas9** → 剪刀持續生產、脫靶累積；改 RNP 或 mRNA。
- **大構築硬用 RNP＋短範本** → 塞不進去；大構築要走質體範本（見 enCas12a 子頁）。
- **需要「每細胞一份、位置固定」卻用病毒** → 隨機整合、份數不定，下游定量崩盤；改非病毒定點 knockin。

## 安全與適用邊界

本頁與所有子頁描述的都是**研究用途、非臨床操作**。實際執行前：需經所屬機構的生物安全（biosafety）審核；涉及人體細胞或動物需 IRB／IACUC 核准；任何協議都必須**先依原始論文與來源 protocol 驗證**過再上手，本頁不能取代原始文獻與安全訓練。

## 想更深入（可實操子頁）

- [CRISPR-Cas9 RNP 電穿孔（原代 T 細胞 TRAC knockin）](crispr-cas9-rnp-electroporation-tcell.md) — 含確切試劑、體積、參數、失敗排錯
- enCas12a TRAC knockin（大構築，mRNA＋質體範本）— 待建
- HDR 照抄修復（範本設計與為什麼只在分裂期）— 待建
- AAV / lentivirus / VSV 遞送（各自的整合風險與適用場景）— 待建

## 相關技術

- Pooled 基因擾動篩選 — 待建
- iPSC 分化與疾病建模 — 待建
- 鹼基編輯 / 先導編輯（不剪斷的替代路線）— 待建

---
#技術庫 #基因編輯 #CRISPR #母頁
