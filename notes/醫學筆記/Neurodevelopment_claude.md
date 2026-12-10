# Neurodevelopment：共用機制與各部位的代換（claude 試寫）

## 內文

這門課的投影片反覆走同一條路線：**細胞外的訊號（input，例如 morphogen）→ 細胞內的訊號傳遞 → transcription factor（TF，output）→ 調控分子互相作用，組成 gene regulatory network（GRN）→ 細胞命運。** Morphogen 由分泌它的細胞往外形成濃度梯度，決定周圍組織的 morphogenesis；TF 是結合 DNA、影響哪些基因被轉錄的蛋白，其中 pioneer TFs（例：NGN2、ASCL1）連 closed chromatin 都能進入。老師的提問也反覆用同一種設計：先給機制，再問「改變某個條件會怎樣？」來源：morphogen 為 L4，12，圖說在隱藏頁 13；TF 為 L4，15–16；GRN 與 input／output 為 L4，17–18；takeaway「Gene regulatory networks direct cell fate」在 L4，47。

讀法：每一節先用一個例子把機制講完整；同一機制在別處再出現時，只交代換上了哪些分子、與第一個例子哪裡不同。課堂提問依「做了什麼操作」分組，答案由機制推出。推不出來的名稱與配對，列在各節最後。來源寫成「L5，21；隱藏頁 22」，表示 L5 這份投影片的第 21 頁，以及只在隱藏頁 22 出現的圖說；各份投影片的名稱在文末。

### 一、四條訊號路徑：同一副骨架，把 input 接到 TF

| ==路徑 | Ligand | Receptor | 沒有訊號時 | 有訊號時 | 本課的操作打在哪裡 |
|---|---|---|---|---|---|
| **Hedgehog** | Hh；本課是 Shh（Sonic hedgehog） | PTC（Patched）與 SMO（Smoothened） | PTC 抑制 SMO；Gli 成為抑制型 GliR，抑制 Hh target genes（PTCH1、Gli1） | Hh 抑制 PTC → SMO 使 Gli 成為活化型 GliA → 活化同一批 target genes | Shh 抗體擋 ligand；purmorphamine 活化 SMO；cyclopamine 抑制 SMO |
| **BMP／TGFβ** | BMPs、GDFs；TGFβs、activins、nodal | Type I 與 type II receptors | 投影片未交代 | BMPs／GDFs → SMAD1／5／8；TGFβs／activins／nodal → SMAD2／3；兩支都與 SMAD4 進核，和 DNA-binding cofactors 調控轉錄 | 本課沒有操作這條路徑的藥物 |
| **Wnt** | Wnt | Frizzled 與 LRP 組成的 receptor complex | GSK-3β／CKIα／Axin／APC 使 β-catenin 被磷酸化、走向 ubiquitin-mediated proteolysis；沒有轉錄 | Wnt → Dishevelled 抑制上述 complex → β-catenin 進核，與 TCF／LEF 啟動 gene transcription | Cerberus、sFRP 使 Wnt 無法結合 receptor complex；Dkk（Dickkopf）結合 LRP |
| **Notch** | 5 個：Jag1、Jag2、DLL1、DLL3、DLL4（鄰細胞膜上） | 4 個：Notch1–4 | RBPJ 與 co-repressor（CoR）位於 DNA 上 | ADAM 做 S2 cleavage → γ-secretase 做 S3／S4 cleavage → 釋出 NICD（Notch intracellular domain）→ NICD 進核，RBPJ 上的 CoR 換成 co-activator（CoA）→ 轉錄 Hes／Hey | 抑制 human OSVZ progenitors 的 Notch signaling，見第三節第 1 點；投影片未指明抑制哪一步 |

- **共同點**：四條路徑都是 ligand 結合 receptor 後，讓一個蛋白進核、改變轉錄（GliA；SMADs 與 SMAD4；β-catenin；NICD）。Hedgehog 與 Wnt 的 ligand 都是抑制一個抑制者：Hh 抑制 PTC，PTC 原本抑制 SMO；Wnt 經 Dishevelled 抑制降解 complex，complex 原本使 β-catenin 被降解。Hedgehog 與 Notch 在沒有訊號時，同一批 target genes 上是抑制者（GliR；RBPJ＋CoR），有訊號時換成活化者（GliA；RBPJ＋CoA）；Notch 的圖明確畫出 RBPJ 留在 DNA 上、只換 cofactor。Wnt 的圖也把 TCF／LEF 畫在 DNA 上：沒有 β-catenin 時標 No gene transcription，β-catenin 進核後標 Gene transcription。
- **推導操作題的固定步驟**：操作打在哪一格 → 這條路徑變強或變弱 → 命運往哪一側偏。第二節的 Shh 抗體、purmorphamine、cyclopamine、Dkk 都用這三步。
- L5，31 的標題：「Notch is a conserved signaling cascade that regulates development across tissues」。

![沒有 Hh 時 PTC 抑制 SMO、Gli 成為 GliR；有 Hh 時 Gli 成為 GliA](Neurodevelopment_claude/圖片/hedgehog-pathway.png)

來源：Hedgehog 為 L5，13 與 L7，5；BMP／TGFβ 為 L5，19–20；Wnt 為 L4，26–27，圖說在隱藏頁 28；Notch 為 L5，30–31 與 L7，10。

### 二、對立的訊號與對立的 TF，劃出區域的界線

老師在前後軸的「Boundary formation」投影片寫：「There are opposing signals that set up the boundaries」（L4，21）。背腹軸的總結是同一件事：BMP 與 Shh 各自形成濃度梯度，而且互相拮抗，一方提高的基因會被另一方抑制（圖說在 L5 隱藏頁 24）；老師的 takeaway 是「Dorsal-ventral patterning is dependent on Shh and TGFβ signaling」（L5，49）。

1. **機制：spinal cord 的背腹軸，腹側與背側互為鏡像**

   看的是 neural tube 的橫切面：背側貼著 epidermal ectoderm，腹側下方是 notochord，神經元都產生在管壁。

   | ==比較 | 腹側 | 背側 |
   |---|---|---|
   | **管外的起始來源** | Notochord | Epidermal ectoderm |
   | **起始訊號** | Shh | BMP4、BMP7 |
   | **接力的第二棒：被誘導出的管內 signaling center** | Floor plate；形成後自己分泌 Shh，成為誘導 motor neurons 的主要來源 | Roof plate；形成後分泌 dorsalin-1、BMPs、activin、GDF7，都屬 TGFβ superfamily |
   | **梯度** | Shh 腹側高、背側低 | BMP 與其他 TGFβ 類訊號背側高、腹側低 |
   | **產物，由背到腹** | Ventral interneurons V0、V1、V2，motor neurons（MN），V3 | Dorsal interneurons dI1 到 dI6 |
   | **產物取決於什麼** | Shh 的濃度經 Class I／II TFs 劃出 progenitor domains p0、p1、p2、pMN、p3，見第 2 點。Class I／II 是 TF 的分類。 | 是否依賴第二棒：Class A（dI1–dI3）依賴 roof plate 的訊號；Class B（dI4–dI6）不依賴，較依賴 retinoic acid（RA）；RA 來自 neural tube 兩旁的 paraxial mesoderm，L4，44 稱為 adjacent somites。Class A／B 是 interneurons 的分類。 |

   鏡像不成立的地方：背側多了 RA 這個來自管外的第三種訊號，RA 也參與 V0、V1。（待補 by claude：背側的梯度如何經 TF 讀出，投影片未交代。）

   ![背側的 BMP／TGFβ 類訊號與腹側的 Shh 形成相反方向的梯度](Neurodevelopment_claude/圖片/dv-opposing-gradients.png)

   讀圖時先看左側兩個方向相反的梯度，再看兩端各自的接力：epidermal ectoderm → roof plate → dI1–dI3；notochord → floor plate → 腹側各型神經元。來源：腹側為 L5，8、13、14，圖說在隱藏頁 9、15；背側為 L5，17、21，圖說在隱藏頁 18、22；總圖為 L5，23。

2. **Shh 的梯度如何變成分開的 progenitor domains**

   1. Shh 腹側高、背側低，作用依濃度而定。
   2. Shh 抑制 **Class I** TFs、活化 **Class II** TFs。
   3. 一個 Class I 與一個 Class II 配對，互相抑制對方的表現（cross-repression）：同一個細胞在同一時間只有其中一個被活化，Shh 的梯度協助決定該位置由哪一個佔優勢。
   4. 四對的界線畫在不同的背腹高度，所以每個 domain 帶有不同的 TF 組合，產生對應的神經元。

   課堂提問「Which TFs are class II?」先看圖：每一對 TF 上下相疊，哪一個在腹側？

   | ==由背到腹 | 背側一方 | 腹側一方 |
   |---|---|---|
   | 第 1 對 | Dbx1 | Nkx6.2 |
   | 第 2 對 | Dbx2 | Nkx6.1 |
   | 第 3 對 | Irx3 | Olig2 |
   | 第 4 對 | Pax6 | Nkx2.2 |

   答案：腹側一方靠近 Shh，就是被 Shh 活化的 Class II（Nkx6.2、Nkx6.1、Olig2、Nkx2.2）；背側一方是被 Shh 抑制的 Class I。由 p0 往腹側，每跨過一對 TF 的交界，就有一對由背側一方換成腹側一方；若再依下面課外的對應，把每一對的交界對到一條 domain 界線，五個 domains 的 TF 組合可以由此排出來。（待補 by claude：四對的交界為何落在不同高度，投影片只說 Shh 的梯度協助決定哪一個佔優勢。）

   ![Shh 梯度、四對互相抑制的 TF 與 progenitor domains](Neurodevelopment_TF_signaling/圖片/ventral-patterning.png)

   圖中只有 Pax6｜Nkx2.2 畫在 pMN｜p3 的交界上；Dbx1｜Nkx6.2 略低於 p0｜p1，Dbx2｜Nkx6.1 畫在 p2 中段，Irx3｜Olig2 畫在 pMN 上段；Nkx6.2 與 Olig2 也沒有一路畫到最腹側。課外：文獻中第 1 到第 4 對的界線，依序是 p0｜p1、p1｜p2、p2｜pMN、pMN｜p3，圖中的高度只是示意（[Briscoe 2000](https://pubmed.ncbi.nlm.nih.gov/10830170/)、[Novitch 2001](https://pubmed.ncbi.nlm.nih.gov/11567616/)、[Vallstedt 2001](https://pubmed.ncbi.nlm.nih.gov/11567614/)）。來源：L5，14；圖說在隱藏頁 15。

3. **同一邏輯在其他部位：換上當地的訊號與 TF**

   | ==部位與方向 | 一端：訊號 → TF | 另一端：訊號 → TF | 兩個 TF 之間 | 界線 | 與 spinal cord 不同之處 |
   |---|---|---|---|---|---|
   | **Spinal cord，背腹** | 腹側：Shh → Class II | 背側：BMP／TGFβ 類訊號；Class I 被 Shh 抑制，投影片未交代由誰活化 | 圖中畫出互相抑制 | 四對 TF 各自的交界，畫在不同的背腹高度 | 第一個例子 |
   | **Forebrain，前後** | 後方：Wnt → **Irx3**（prosomere 1、2 與更後方）。Wnt 畫在 isthmus／MHB（midbrain–hindbrain boundary）上。 | 前方：**Six3**（prosomere 3–6） | 圖中畫出互相抑制 | ZLI，位於 prosomere 3｜2 之間，也就是 prethalamus｜thalamus | 圖中 Six3 的上游沒有畫出訊號；與後方 Wnt 對立的，是 Wnt 的拮抗者 Cerberus、sFRP、Dkk。Wnt 開啟 → patterning of midbrain structures；Wnt 被擋下 → patterning of forebrain structures，避免 anterior 區域的 posteriorization。 |
   | **Midbrain｜hindbrain，前後** | 後方：Wnt → **Gbx2**（r1，rhombomere 1） | 前方：Wnt 抑制 **Otx2** 的作用；Otx2 由 forebrain 延伸到 mesencephalon，後界在 isthmus | 投影片沒有畫。課外：chick 過度表現實驗中兩者互相抑制（[Katahira 2000](https://pubmed.ncbi.nlm.nih.gov/10704829/)） | Isthmus／MHB | 訊號來源就位於界線上，對前後兩側作用相反。FGF8 另外活化 Wnt、抑制 r1 的 Hox；r1 形成 cerebellum。這張圖只在隱藏頁。 |
   | **Eye，背腹** | 腹側：Shh → **Vax** | 背側：BMP4 → **Tbx5** | 圖中畫出互相抑制 | 圖中標「D-V boundary?」 | 與 spinal cord 同樣是背側 BMP、腹側 Shh；圖中 BMP4 與 Shh 之間的互相抑制標「?」。 |

   這裡的 prosomere 是 forebrain 的分節，編號由後往前，prosomere 1 最靠近 mesencephalon；它與 spinal cord 的 progenitor domain p0–p3 無關，投影片兩處都縮寫成 p。ZLI 在投影片只出現縮寫（課外全名：zona limitans intrathalamica）。來源：forebrain 為 L4，27、29，隱藏頁 25、28、30；midbrain｜hindbrain 為 L4，33，隱藏頁 31；eye 為 L7，7。

   - **跨部位的規律（整理，非投影片原句）**：Shh 在 spinal cord 與 eye 都在腹側，並沿腹側中線延伸到 forebrain；例外是 ZLI，L7，7 左圖把它畫成由腹側 Shh 區往背側伸出的細帶。BMP 在 spinal cord 與 eye 都在背側。Wnt 總是增強一對中較後方的 TF（forebrain 的 Irx3、midbrain｜hindbrain 的 Gbx2）；前方的處理兩處不同：forebrain 靠拮抗者 Cerberus、sFRP、Dkk 擋下 Wnt，midbrain｜hindbrain 沒有畫拮抗者，是 Wnt 自己抑制前方 Otx2 的作用。Pax6 在 spinal cord 是被 Shh 抑制的 Class I，在 eye 被 Shh → Vax 抑制，兩處都站在被 Shh 壓低的一方。
   - **Eye 的下游**：Tbx5 → ephrin B1／B2，並抑制 EphB2／B3；Vax → EphB2／B3、Pax2，並抑制 ephrin B1／B2 與 Pax6／Rx。背腹兩側因此各帶一組 Eph／ephrin；Eph／ephrin 的排斥作用見第四節。課外：腹側高的 EphB 與背側高的 ephrin B，使 retinal ganglion cell 的 axons 依 retina 的背腹位置，投射到 superior colliculus／tectum 的對應位置（[Hindges 2002](https://pubmed.ncbi.nlm.nih.gov/12165470/)）。
   - **Forebrain 的起始來源**：anterior visceral endoderm（AVE）釋出 FGFs，指定 forebrain 與 anterior neural ridge（ANR）；ANR 再成為 forebrain 發育的局部訊號來源（L4，23）。（待補 by claude：ANR 分泌什麼訊號，投影片沒有文字交代。）
   - **各個 signaling centers 在胚胎上的位置**（L7，7 左圖）：Shh 在 notochord、floor plate，並沿腹側中線延伸到 forebrain；ZLI 畫成 Shh 的細帶；IsO 的位置對應 L4 的 isthmus／MHB，是 Wnt1 在前、Fgf8 在後（課外全名：isthmic organizer）；roof plate 另畫了 Wnt1；RA 畫在 somites 上；forebrain 最前端也畫了 Fgf8。圖中 MB 是 midbrain、SC 是 spinal cord、RP 是 roof plate、FP 是 floor plate、NC 是 notochord。

   ![胚胎上 Shh、Wnt1、Fgf8、RA 的分布，以及 ZLI、IsO、roof plate、floor plate 的位置](Neurodevelopment_claude/圖片/signal-centers-map.png)

   ![Six3 與 Irx3 互相抑制；isthmus／MHB 的 Wnt 增強 Irx3](Neurodevelopment_TF_signaling/圖片/forebrain-patterning.png)

   ![眼部背腹兩側的訊號、TF 與 Eph／ephrin](Neuro%20development/圖片/eye-dv-signals.png)

4. **課堂提問：依操作分組，由機制推出答案**

   - **移除訊號來源 → 依賴它的產物不形成。**
     - 移除 notochord → floor plate 與 motor neurons 都不形成（L5，8 的 B 圖；隱藏頁 9）。
     - 「Which class of neurons are responsive to roof plate signals?」→ Class A。
     - 「What would happen if you delete the roof plate?」Mouse 以 diphtheria toxin gene 取代 GDF7。GDF7 只在 roof plate 表現，所以只有 roof plate 細胞退化，epidermal ectoderm 的 BMP 不受影響；這個設計專門測第二棒是否必要。結果：雖然 ectoderm 的 BMP 仍在，dI1–dI3 仍不形成，表示單靠 ectoderm 的 BMP 不足以產生 dI1–dI3，dI1–dI3 需要 roof plate 這一棒的訊號；投影片交代的 ectoderm BMP 的角色是誘導出 roof plate。dI4 不受 roof plate 訊號影響，正常發育，並擴張到原本 dI1–dI3 的背側區域（L5，21；隱藏頁 22）。

     ![Class A 依賴 roof plate；roof plate 缺失時 dI1–dI3 消失、dI4 往背側擴張](Neuro%20development/圖片/roof-plate-deletion.png)

   - **在別處增加訊號來源 → 該處長出同一套產物，包括接力的第二棒。** 每一組都有組織版與分子版。
     - 組織版：「What will happen?」在 neural tube 側方 graft 一個額外的 notochord → 側方出現異位的 floor plate，兩旁出現 motor neurons；原本的構造仍在（L5，8 的 C 圖；隱藏頁 9）。分子版是下一組的 Shh-producing COS cells。
     - 組織版：「Can you predict the result?」把 quail 的 mesencephalon 組織轉 180°，移入 chick 的 telencephalon；quail 細胞可用染色與 chick 細胞區分。結果多出一個異位 midbrain，並誘導出異位 cerebellum，前後順序與正常構造成鏡像，表示 midbrain 帶有自己的 signaling center（L4，21；隱藏頁 22）。
     - 分子版：在 posterior forebrain 的 mesencephalon｜prosomere 1 交界放 FGF8-coated bead → 出現兩個異位的 midbrain 區域與 cerebellar-like tissue，兩個異位 midbrain 區域的方向彼此相反（L4，隱藏頁 32）。FGF8 是 isthmus 表現的訊號（隱藏頁 31），r1 形成 cerebellum（L4，33），所以異位組織包含 cerebellum。

     ![正常、移除 notochord、側方 graft 額外 notochord 的比較](Neurodevelopment_claude/圖片/notochord-removal-graft.png)

     ![B：quail mesencephalon 轉向後移入 chick telencephalon；C：上為移植後、下為正常發育，Tel 是 telencephalon、mb 是 midbrain、cb 是 cerebellum](Neurodevelopment_claude/圖片/quail-midbrain-graft.png)

   - **訊號靠接觸還是可擴散？把來源與接收組織隔開來測。**
     - Think-pair-share：「How would you determine if the signals coming from the notochord are transduced through cell-cell contact or if they are diffusible?」做法：把表現 Shh 的 COS cells 與 neural tube explant 共培養；COS cells 是來自猴腎的 fibroblast-like cell line，用來表現指定的蛋白。直接接觸 → floor plate 與 motor neurons 都形成；用 filter membrane 隔開或分開放 → 只形成 motor neurons；加入 Shh 抗體 → 兩者都不形成，確認作用來自 Shh。這裡 COS cells 直接供應 Shh，取代 notochord 這個來源；圖說的標題是 Shh 能模擬 notochord 的作用。隔開後仍能誘導 motor neurons，老師的結論是「Demonstrated that Shh is a diffusible factor」（L5，10–11；隱藏頁 12）。（待補 by claude：floor plate 的誘導為何需要接觸，投影片未交代。）

     ![Shh-producing COS cells 與 explant 的接觸、隔膜、分離及抗體比較](Neuro%20development/圖片/shh-cos-experiment.png)

   - **改變訊號強度 → 改變產物的比例。** 用第一節的三步推。
     - 「What do you think would happen if you overexpress Dkk?」Dkk 結合 LRP → Wnt 路徑變弱 → 走向 forebrain patterning。結果：Xenopus 注入過量 Dkk 後，head 與 brain 區域變大，延伸到原本 midbrain 的範圍（L4，27；隱藏頁 28）。下圖 C 就是這個胚胎，op 是 olfactory placode、ey 是 eye。
     - 「How could we control the relative abundance of V0 and V2a interneurons?」Purmorphamine（Pur）是 Shh agonist，活化 SMO → Hedgehog 路徑變強 → 命運往腹側偏。Human induced pluripotent stem cells（iPSCs）分化時，Pur 由 100 nM 提高到 1 μM：LHX5-positive（V0）約 36% → 3%，CHX10-positive（V2a，p2 的產物之一）約 5% → 23%（L5，16）。p2 比 p0 靠近 Shh 的來源，所以 V2a 需要較強的刺激；刺激較弱時以 V0 為主。培養皿裡沒有位置的差別，只改濃度就改變了比例。
     - 「Why does cyclopamine lead to 1 eye?」Cyclopamine 抑制 SMO → Hedgehog 路徑變弱。投影片給的線索：Shh 沿腹側中線延伸到 forebrain；在眼部，Shh → Vax → Pax2，Vax 並抑制 Pax6／Rx（L7，5–7）。（待補 by claude：Shh 訊號消失如何導致單眼；投影片沒有給答案，這一題目前無法由機制推出。）

     ![A：Wnt 結合 LRP 與 Frizzled；B：Cerberus、sFRP、Dkk 擋下 Wnt；C：注入過量 Dkk 的 Xenopus 胚胎](Neurodevelopment_TF_signaling/圖片/dkk-overexpression.png)

     ![100 nM 與 1 μM Pur 下 CHX10、LHX5-positive 細胞的比例](Neuro%20development/圖片/purmorphamine-dose.png)

   - **移除決定某種細胞的 TF → 該種細胞減少，另一種增加。** 課堂的例子是 retina 的 knockout，見第三節第 5 點；那張圖沒有畫 TF 之間的抑制。課外自測：mouse 的 Pax6 缺失 → 同一對的 Nkx2.2 往背側擴張，V3 增加、motor neurons 減少（[Ericson 1997](https://pubmed.ncbi.nlm.nih.gov/9230312/)）；其餘例子在 [[Neurodevelopment 課外文獻補充|標題]]。

5. **無法由機制推導的項目**

   - 路徑的名稱：PTC、SMO、GliR／GliA、PTCH1、Gli1；type I 與 type II receptors，SMAD1／5／8 接 BMPs／GDFs，SMAD2／3 接 TGFβs／activins／nodal，SMAD4 共用，進核後與 DNA-binding cofactors 作用；Frizzled、LRP、Dishevelled、GSK-3β／CKIα／Axin／APC、β-catenin、TCF／LEF。
   - 操作用的分子與作用點：Shh 抗體；purmorphamine 活化 SMO、cyclopamine 抑制 SMO；Cerberus、sFRP 擋 Wnt，Dkk 結合 LRP；FGF8-coated bead；diphtheria toxin gene 取代 GDF7。
   - 實驗的設計與數字：quail 的 mesencephalon 轉 180° 移入 chick 的 telencephalon，結果成鏡像；FGF8 bead 放在 mesencephalon｜prosomere 1 交界；COS cells 來自猴腎，用 filter membrane 或分開放來隔開，隔開後只有 motor neurons，floor plate 需要接觸；Xenopus 注入 Dkk；human iPSCs 的 Pur 由 100 nM 到 1 μM，LHX5 約 36% → 3%、CHX10 約 5% → 23%；roof plate 缺失時擴張的是 dI4；cyclopamine 造成單眼。
   - 背腹軸的名稱：BMP4、BMP7；roof plate 的 dorsalin-1、BMPs、activin、GDF7；Class A 是 dI1–dI3、Class B 是 dI4–dI6 加 RA；RA 來自 paraxial mesoderm，也參與 V0、V1。
   - 腹側產物的順序：V0、V1、V2、MN、V3，MN 夾在 V2 與 V3 之間。四對 TF 由背到腹，Class I 恰好照字母順序排列：Dbx1、Dbx2、Irx3、Pax6；Class II 除了 Olig2 都是 Nkx，編號遞減：Nkx6.2、Nkx6.1、Olig2、Nkx2.2。Olig2 這個命名例外所在的 pMN，產物也是唯一不叫 V 的 MN。
   - 實驗讀取用的 markers：LHX5 讀 V0，CHX10 讀 V2a。
   - 其他部位的配對與位置：Six3 在前（prosomere 3–6）｜Irx3 在後（prosomere 1、2 與更後方），ZLI 在 prosomere 3｜2；Otx2 在前｜Gbx2 在後（r1），isthmus，FGF8 活化 Wnt 並抑制 r1 的 Hox，r1 形成 cerebellum；Tbx5 在背側｜Vax 在腹側，ephrin B1／B2 在背側、EphB2／B3 在腹側，Pax2、Pax6／Rx；AVE、FGFs、ANR。
   - Signaling centers 的圖：ZLI 是 Shh 的細帶；IsO 是 Wnt1 在前、Fgf8 在後；roof plate 畫 Wnt1；RA 在 somites；Shh 沿腹側中線延伸到 forebrain。
   - Irx3 出現在兩個部位，上游不同：forebrain 由 Wnt 增強，spinal cord 被 Shh 抑制。

### 三、相鄰細胞分配命運：Notch On 維持 progenitor，Off 分化，之後 On 促成 maturation

老師對 Notch 的總結（L5，34）：**Notch On → progenitor maintenance；Notch Off → differentiation；Later，Notch On → maturation。** 同一群細胞產生兩種命運的方式，本課教了兩種：分裂時細胞內的 determinants 不均等分配，以及相鄰細胞之間以 Notch 互相抑制。

1. **分裂方式決定留下多少 progenitors**

   **Symmetric division → grow the progenitor pool**：兩個後代都是 stem cells。**Asymmetric division → differentiate neurons**：cytoplasmic cell fate determinants 不均等分配，得到一個 stem cell 與一個開始分化的細胞（L5，29）。老師在 takeaways 再列一次：symmetric → proliferation，asymmetric → differentiation（L5，49）。

   | ==階段 | 分裂的細胞 | 後代 | 組織的變化 |
   |---|---|---|---|
   | **Expansion phase** | Neuroepithelial cell（NE） | Symmetric：NPC＋NPC | Lateral expansion |
   | **Neurogenic phase** | Radial glia（RG） | Asymmetric：NPC＋neuron 是 direct neurogenesis；NPC＋neuronal progenitor（NP）是 indirect neurogenesis，NP 再產生 neurons | Radial expansion |
   | **Astrogenic／gliogenic phase** | Radial glia | Astrocyte | —（圖中未列） |

   NPC（neural progenitor cell）是總稱，早期是 NE，之後是 RG。圖中 expansion phase 標 lateral expansion，neurogenic phase 標 radial expansion，neuron 畫在 radial glia 的 fiber 上。順序是 neurons 先出現、astrocytes 後出現（L5，28）。

   - **Human 的 outer radial glia（oRG）是 indirect neurogenesis 搬到外側**：oRG 位於 outer subventricular zone（OSVZ），促成 human cortex 的擴大。GW15 的縮時影像中，oRG 反覆分裂，留下一個 oRG，另一個後代（圖中標 IP）再分裂；GW 是 gestational week。（待補 by claude：L7 的 IP 與 L5 的 NP 是否指同一種細胞，投影片未交代。）投影片上的論文摘要寫到：抑制 OSVZ progenitors 的 Notch signaling → neuronal differentiation，也就是 Notch Off → differentiation（L7，10–11）。
   - **Human late second trimester 的 tripotential intermediate progenitor cells（Tri-IPCs）**：由 radial glia 產生，在局部產生 GABAergic neurons、oligodendrocyte precursor cells（OPCs）與 astrocytes（L7，12）。

   ![分裂後代由保留 progenitors 轉向產生 neurons 與 glia](Neuro%20development/圖片/neurogenesis-phases.png)

2. **Lateral inhibition：以 neural progenitors 為例**

   1. Proneural genes 促成 neural differentiation，同時增加同一個細胞膜上的 **Delta**。Delta 就是第一節的 DLL（Delta-like）這類 ligand。
   2. Delta 活化鄰細胞的 Notch → NICD 進核、轉錄 Hes／Hey（L5，31），最終抑制鄰細胞的 proneural genes（L5，32）→ 鄰細胞的 Delta 也減少。
   3. 鄰細胞回送的抑制變弱 → 原細胞的 proneural genes 更能維持。起初相同的細胞之間，小差異被放大成兩種互斥的命運。
   4. **Signal-sending cells（Delta 高）成為 neurons；signal-receiving cells（Notch signaling 高）留下來，當作後續幾輪 neurogenesis 的 precursor pool。**

   ![A：同一個細胞既被鄰細胞的 Delta 抑制，也由 proneural genes 送出 Delta；B：隨時間一方的 Delta 佔優勢，成為 neuron；C：深色是被選為 neuron 的細胞，白色是留下的 precursors](Neuro%20development/圖片/lateral-inhibition.png)

   來源：L5，32；圖說在隱藏頁 33。

3. **同一迴路在 cochlea：只換分子與產物**

   Cochlea 來自 otic placode；placode 是 ectoderm 增厚的區域，organ of Corti 是其中的感覺組織（L6，13、15）。Sox2-positive 的細胞構成 prosensory region，這個區域的細胞有能力分化成 hair cells 與 supporting cells。

   老師的說明（L6，17）：「Atoh1 (Math1) is necessary for hair cell development」→ Atoh1 增加 delta ligands → 促進鄰細胞的 Notch signaling → Notch 壓低 Atoh1，鄰細胞成為 supporting cell。

   | ==比較 | Neural progenitors | Cochlea 的 prosensory cells |
   |---|---|---|
   | **推動分化的因子** | Proneural genes | Atoh1（Math1） |
   | **送給鄰細胞的 ligand** | Delta | Dll1、Jag2，即第一節的 DLL1、Jag2 |
   | **鄰細胞內的抑制** | NICD → Hes／Hey，最終抑制 proneural genes | NICD 活化 Hes，Hes 抑制 Atoh1 |
   | **Sending cell 的去向** | Neuron | Hair cell |
   | **Receiving cell 的去向** | 留下來當 progenitor | Supporting cell |
   | **另一個抑制者** | — | Id（inhibitors of differentiation）：Id 高 → 抑制 Atoh1 → Dll1／Jag2 減少，成為 supporting cell；Id 低 → Atoh1 得以維持，成為 hair cell |

   ![A：Sox2-positive 的 prosensory region；B：Atoh1、Dll1／Jag2 與鄰細胞的 Notch／Hes／Id](Neuro%20development/圖片/hair-cell-notch.png)

   課外（代換表為何成立）：Math 是 mouse atonal homolog 的縮寫，Math1＝Atoh1、Math5＝Atoh7、Math3＝Neurod4、NeuroD＝Neurod1；它們與 NGN2、ASCL1 都是 proneural bHLH（basic helix-loop-helix）TFs（[NCBI Gene](https://www.ncbi.nlm.nih.gov/gene/11921)、[Akazawa 1995](https://pubmed.ncbi.nlm.nih.gov/7721778/)）。Lateral inhibition 圖中的 proneural genes、cochlea 的 Atoh1、第 5 點 retina 的 Math5／NeuroD／Math3，是同一類分子在不同組織的成員。Hes 是抑制這類 TF 的 bHLH repressor（[Ishibashi 1995](https://pubmed.ncbi.nlm.nih.gov/8543157/)）；Id 與 bHLH 蛋白形成無法結合 DNA 的 dimer（[Benezra 1990](https://pubmed.ncbi.nlm.nih.gov/2156629/)）。所以 Hes 與 Id 都能壓低 Atoh1。

   由機制推：沒有 Atoh1 → 沒有細胞能啟動 hair cell 的分化 → hair cells 不形成，也就是老師說的 necessary。（待補 by claude：Id 的高低由什麼決定，投影片未交代。）來源：L6，17；Sox2 與圖說在隱藏頁 18。

4. **Notch 路線圖：每個分岔，一支標 Notch、一支標 Off**

   圖中的標記來自 mouse 突變的分析：標 Notch 表示該步驟可能有 Notch signaling 參與，標 Off 表示可能需要 Notch 下調（隱藏頁 35）。

   | ==分岔點 | 標 Notch 的去向 | 標 Off 的去向 |
   |---|---|---|
   | **Multipotent CNS progenitor** | 自我更新；→ adult neural stem cell；→ glioblast | → neuroblast |
   | **Neuroblast** | 自我更新 | → early neuronal differentiation |
   | **Adult neural stem cell** | 自我更新 | → adult neurogenesis |
   | **Glioblast** | → astrocytes | → oligodendrocytes |
   | **之後** | Early neuronal differentiation 與 adult neurogenesis → neuronal maturation and function | — |

   ![Notch 在 CNS 各細胞階段的狀態](Neurodevelopment_TF_signaling/圖片/gliogenesis.png)

   - **對應老師的總結**：各個自我更新是 On → progenitor maintenance；右欄是 Off → differentiation；最後一列是 Later，On → maturation。三句與箭頭的對應是本筆記的整理，投影片只把三句放在圖的左側。總結沒有直接涵蓋的是另外三個標 Notch 的箭頭：progenitor → adult neural stem cell、progenitor → glioblast、glioblast → astrocytes。Glioblast 的分岔重演 progenitor 的分岔：一支標 Notch（astrocytes），一支標 Off（oligodendrocytes）。
   - **整理（非投影片原句）：Notch 高的去向是留下的 progenitor、supporting cell、astrocyte；Notch 低的去向是 neuron、hair cell、oligodendrocyte。** 這裡的 neuron 只指開始分化的那一步；neuron 之後的 maturation 又標 Notch。課外：先形成的 neurons 以 Notch ligands 活化鄰近 progenitors 的 Notch，Notch 經 NFIA 使 astrocyte 基因的 promoters demethylation，這些 progenitors 才能回應後續的 gliogenic 訊號（[Namihira 2009](https://pubmed.ncbi.nlm.nih.gov/19217426/)）；所以被 Notch 留下來的 progenitors，接著取得成為 astrocytes 的能力，這也是第 1 點 neurons 先、astrocytes 後的原因之一。
   - **小腦 external granule cell layer（EGL）的第一階段也是 On → maintenance**：

     | ==階段 | 位置 | 細胞與 markers |
     |---|---|---|
     | A | EGL 最外排 | Proliferating granule cells；Notch receptor 高，得以持續增殖 |
     | B | EGL 內排 | Premigratory granule cells；表現 Math1，代表已決定 granule cell fate，Math1 並誘導 Zic1、Zic2 |
     | C | Internal granule cell layer（IGL） | Mature granule cells；表現 GABAα6r。遷移途中需要外來訊號：FGFs、Wnts、BMPs、BDNF、Shh |

     細胞由 rhombic lip 沿表面到 EGL，再沿 Bergmann glia 穿過 Purkinje cell layer 到 IGL，見第四節。（待補 by claude：EGL 中 Notch 與 Math1 的關係，投影片未畫。）

     ![Granule cells 三個階段的位置與 markers](Neurodevelopment_TF_signaling/圖片/granule-cell-differentiation.png)

   來源：Notch 路線圖為 L5，34，圖說在隱藏頁 35；EGL 為 L5V2，53，圖說在隱藏頁 52、54。

5. **TF 決定細胞類型**

   老師的 takeaway（L6，44）：「Transcription factors are critical to neuronal cell type specification」，底下列兩個例子：「Atoh1 in hair cells」與「Math 5 in the retina」。

   - **表現 Atoh1（Math1）的細胞**：spinal cord 最背側、緊鄰 roof plate 的 pd1（圖譜 Progenitor 欄最背側的 domain），progenitor marker 是 Atoh1，pd1 → dI1（L1，31）；小腦的 premigratory granule cells 表現 Math1，代表已決定 granule cell fate（L5V2，53；隱藏頁 54）；cochlea 的 hair cells，投影片明說 necessary 的只有這一處（L6，17）。pd1 產生的 dI1 屬於依賴 roof plate 的 Class A，與第二節相接。
   - **Retina：同一群 progenitors，依時間先後產生不同細胞。** 所有 retinal cells 來自同一群 retinal progenitor cells（RPCs），類型主要取決於產生的先後：early-generated 是 ganglion、horizontal、cone、amacrine；late-generated 是 rod、bipolar、Müller glial cell（L6，28；圖說在隱藏頁 29）。Glia 最後產生，與第 1 點 neurons 先、astrocytes 後一致。
   - **課堂提問「What happens in these knock out experiments?」** Wild type 的 retinal ganglion cells（RGCs）表現 Math5，amacrine cells 表現 NeuroD 與 Math3；兩者都是 early-born。Mouse Math5 缺失 → RGCs 減少、amacrine cells 增加；NeuroD 與 Math3 同時缺失 → amacrine cells 減少、RGCs 增加；第二個結果是第一個的鏡像。投影片只給數量的此消彼長，減少的一方仍有形成；可解讀為 progenitors 改走另一種 early-born 命運。（待補 by claude：Math5 與 NeuroD／Math3 是否互相抑制，以及為何增加的是 amacrine cells，圖中未畫。）與 Atoh1 對照：Atoh1 是 necessary，缺失時 hair cells 不形成；Math5 缺失時 RGCs 只是減少。來源：L6，30，白框先蓋住兩個 knockout 的結果，點擊後露出；圖說在隱藏頁 31。
   - **Think/Pair/Share（L6，32；投影片沒有附答案）**：「How does retinal development compare to the development of other systems we have discussed? What are some common themes?」由本節可答的共同點（整理，非投影片原句）：同一群 progenitors 依時間先後產生不同細胞，neurons 先、glia 後；TF 決定細胞類型。
   - 課外（同一個 Atoh1 為何接到不同產物）：與 Atoh1 能結合到哪些調控區有關；開頭提過 pioneer TFs 能進入 closed chromatin。Mouse embryonic stem cells 只表現 Atoh1 → neuronal differentiation；同時表現 Atoh1、Pou4f3、Gfi1 → 類似 hair cell 的細胞；Pou4f3 讓 Atoh1 結合到更多 sensory 基因的調控區，Gfi1 抑制 neuronal 基因（[Costa 2022](https://pmc.ncbi.nlm.nih.gov/articles/PMC9676683/)）。

   ![Wild type、Math5 knockout 與 NeuroD／Math3 double knockout；圓圈數目代表相對數量，粉色是 amacrine cells、藍色是 RGCs、黃色是 RPCs](Neurodevelopment_TF_signaling/圖片/retinal-cell-differentiation.png)

6. **無法由機制推導的項目**

   - Notch pathway 的名稱：Jag1、Jag2、DLL1、DLL3、DLL4；Notch1–4；ADAM 做 S2、γ-secretase 做 S3／S4；NICD、RBPJ、CoR 換成 CoA、Hes／Hey。
   - 各組織的 ligand 與因子：neural progenitors 的圖用 Delta 與 proneural genes；cochlea 是 Dll1／Jag2、Atoh1、Hes、Id、Sox2-positive 的 prosensory region、otic placode、organ of Corti。Cochlea 的 receiving cell 是分化成 supporting cell，不是留作 progenitor。
   - 階段與細胞的名稱：expansion、neurogenic、astrogenic／gliogenic phase；NE、RG、NPC、NP；direct 與 indirect neurogenesis；oRG、OSVZ、GW15、IP；Tri-IPCs 由 radial glia 產生，產物是 GABAergic neurons、OPCs、astrocytes，時間是 late second trimester。
   - Notch 路線圖中總結未涵蓋的箭頭：progenitor → adult neural stem cell、progenitor → glioblast、glioblast → astrocytes 都標 Notch。
   - EGL 的位置與 markers：A 在 EGL 最外排，Notch；B 在 EGL 內排，Math1、Zic1、Zic2；C 在 IGL，GABAα6r；外來訊號是 FGFs、Wnts、BMPs、BDNF、Shh；路徑是 rhombic lip → EGL → 沿 Bergmann glia 穿過 Purkinje cell layer → IGL。
   - 表現 Atoh1 的三處：pd1 → dI1、premigratory granule cells、hair cells。
   - Retina 的配對：Math5 對 RGC；NeuroD、Math3 對 amacrine。出生順序：early 是 G、H、C、A；late 是 R、B、M。Knockout 的結果：Math5 缺失時增加的是 amacrine cells，RGCs 只是減少；相對地 Atoh1 缺失時 hair cells 不形成。Pioneer TFs 是 NGN2、ASCL1。

### 四、排斥、黏附與遷移：把細胞身分落實成界線、路徑與層序

（待補 by claude：Hox code 與 RA 的前後指定，L4，39–46；growth cone 的 actin polymerization 與 depolymerization，L6，34–37。這兩段尚未轉入，完整敘述仍在 Neurodevelopment_reorg。）

1. **排斥訊號：帶 receptor 的細胞或 axons，不進入 ligand 所在的區域**

   第一個例子是 hindbrain：老師的說明是「The binding of Ephrin ligands and EphA receptors in adjacent cells repulse each other」（L4，37）。其他部位只要填「ligand 在哪裡、誰帶 receptor」。

   | ==部位 | Ligand 在哪裡 | 誰帶 receptor | 正常的結果 |
   |---|---|---|---|
   | **Hindbrain 的 rhombomeres** | Ephrin 在偶數 r2、r4、r6 | EphA 在奇數 r3、r5；Krox20 是製造 EphA 所需的 TF，也表現在 r3、r5 | 奇數與偶數 rhombomeres 的細胞不混合，維持分節 |
   | **Limb** | Ephrin A 在 ventral limb bud | Lateral motor column（LMC）中表現 EphA 的 motor axons | 這些 axons 不進入 ventral pathway；EphA–ephrin 的排斥把 motor pools 分開 |
   | **Midline**（Drosophila） | Slit 在 midline | Axons 帶 Robo（roundabout）receptors：contralateral neurons 只表現 Robo1；ipsilateral neurons 表現 Robo1 與 Robo2 | Contralateral axons 跨越中線一次後不再跨回；ipsilateral axons 留在同側 |

   課堂提問與圖中的突變結果，都屬於「移除或改變排斥 → 細胞或 axons 進入原本不進入的區域」：

   - 「What would happen if you mix rhombomere location?」把奇數與偶數放在相鄰位置 → 一邊 EphA、一邊 ephrin → 不混合；偶數與偶數、奇數與奇數相鄰 → 沒有排斥 → 細胞混合（L4，35；隱藏頁 36）。
   - 「What happens without Krox20?」沒有 Krox20 → 沒有 EphA。結果：r3、r5 無法維持，剩下的 r2、r4、r6 相接，hindbrain 變短；缺少 Kreisler 則 r5、r6 融合（L4，37；隱藏頁 38）。（待補 by claude：沒有 EphA 到 r3、r5 無法維持之間的步驟，投影片未交代。）
   - L6，38 老師問在哪裡還見過 EphA 與 ephrin → hindbrain 的 rhombomeres。同一組分子，一處分開細胞群，一處分開 axons；eye 用的則是 EphB 與 ephrin B。
   - 圖中的突變結果，不是課堂提問：沒有 Robo（robo mutant）→ axons 繞著中線反覆跨越（L6，40 的 A 圖）；隱藏頁 41 的圖說另外提到，Robo1 與 Robo2 都缺失 → ipsilateral projections 靠向中線並 collapse。（待補 by claude：contralateral axons 帶 Robo1，為何仍能跨越一次。）

   來源：rhombomeres 為 L4，33–38；limb 為 L6，38，隱藏頁 39；midline 為 L6，40，隱藏頁 41。

2. **黏附：NCAM 是否帶 PSA，決定 axons 成束或分枝**

   L1 與沒有 polysialic acid（PSA）的 NCAM 使 axons 黏附成束（fasciculation）；老師的說法是「NCAM keeps the bundle together」。接近肌肉時 NCAM 帶大量 PSA，干擾 NCAM 之間的 homophilic binding → fasciculation 下降，axons 在肌肉表面分枝。同一個分子，改變修飾就得到相反的結果。來源：L6，38；機制在隱藏頁 39。

3. **遷移：cortex 由內往外，cerebellum 的 granule cells 由外往內；cortex 的停止位置由 Reelin 這個 stop signal 決定**

   | ==比較 | Cerebral cortex | Cerebellum 的 granule cells |
   |---|---|---|
   | **Progenitors 在哪裡** | 內側的 ventricular zone（VZ） | 最外面的 EGL |
   | **遷移方向** | 往外 | 往內，老師提醒是 outside-in |
   | **沿著什麼移動** | 早期靠 somal translocation，後期沿 radial glia | Bergmann radial glia，也就是小腦的 radial glia |
   | **層序** | Inside-out：後生的 neurons 越過先前各層，落在更外側 | EGL → molecular layer → Purkinje cell layer → IGL |

   整理（非投影片原句）：兩處的 progenitors 分別在最內側的 VZ 與最外側的 EGL，遷移方向都是離開 progenitors 所在的一側。（待補 by claude：cerebellum 的 granule cells 由什麼訊號決定停止位置，投影片未交代。）

   - **Reelin 是 stop signal**：cortex 由外到內是 marginal zone（MZ）、cortical plate（CP）、subplate（SP）、intermediate zone、subventricular zone、VZ。MZ 的 Cajal–Retzius cells 分泌 Reelin，使 neurons 停在 MZ 之下、離開 radial glia、落在正確的層。CP 持續長大，把 MZ 與 Reelin 的來源往外推，所以層序是 inside-first、outside-last。
   - 「What do you think happened to the cortical layers without Reelin?」→ 層序倒置。Reeler mouse 的 Cajal–Retzius cells 不產生 Reelin → 細胞盡可能往外移動，subplate cells 與 Cajal–Retzius cells 混成 super plate；最早的 future layer VI 被擋在 super plate 下方，之後每一層依序堆在前一層下方，變成 outside-first、inside-last。Reeler 這個名字來自步態異常的 mouse。（待補 by claude：沒有 Reelin 時，後生的 neurons 為何無法越過先到的各層。）

   來源：cortex 為 L5，38、40、42，「後生的 neurons 越過先前各層」在隱藏頁 43 的圖說；Reelin 為 L5，44，隱藏頁 45；cerebellum 為 L5V2，47 的各層名稱、51 與 53 的 EGL 最外排 proliferating granule cells、55 的 Bergmann radial glia 與 outside-in。

4. **無法由機制推導的項目**

   - 排斥訊號的位置：EphA 在 r3、r5，ephrin 在 r2、r4、r6；Krox20 在 r3、r5，Kreisler 與 r5、r6 有關；limb 的 ephrin A 在 ventral limb bud，LMC；Slit 在 midline，Robo 是 roundabout；只有 Robo1 是 contralateral，Robo1 加 Robo2 是 ipsilateral；midline 的例子是 Drosophila。
   - 黏附的名稱：L1、NCAM、PSA、homophilic binding、fasciculation。
   - 遷移的名稱：somal translocation 在早期、沿 radial glia 在後期；Bergmann radial glia；MZ、CP、SP、VZ 的順序；Cajal–Retzius cells、Reelin、Reeler mouse、super plate、future layer VI。

### 來源

- 課堂投影片在 `本地/3_Lecture Slides`：L1 Course Overview、L2 Neural Development Overview、L4 AP and DV Patterning、L5 DV Patterning and Cell Fate、L5V2 同名的 V2、L6 PNS and Axon Guidance、L7 Rapid Fire。頁碼含隱藏頁；L5 與 L5V2 的 1–45 頁相同。
- 標「隱藏頁」的內容只出現在隱藏頁：多數是教科書圖說；L4 隱藏頁 25、31、32 連圖也只在隱藏頁。
- 主要內容都來自投影片。投影片沒有交代、由文獻補上的句子以「課外：」開頭並附連結；其餘課外結果收在下面的補充模組。依時間順序的完整敘述見 [[Neurodevelopment_reorg|標題]]。

[[Neurodevelopment 課外文獻補充]]
