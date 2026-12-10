# Neurodevelopment：把共用的因果一起記（草稿）

## 內文

Neural plate 閉合成 neural tube 後，周圍組織與管內細胞持續互相影響。局部訊號改變細胞的基因表現；不同位置、不同階段的細胞，因而產生不同後代。**同一種訊號會在多個部位重複使用，具體結果要連同接收細胞的區域身分與發育階段理解。**

### 局部訊號建立區域身分；同一訊號的結果，要連同所在區域理解

1. **先由周圍組織誘導，再由管內的局部中心繼續傳訊。**

   - **腹側：notochord → floor plate。** Notochord 的 **Shh（Sonic hedgehog）** 誘導 floor plate；floor plate 本身再提供 Shh，影響附近 neural progenitors。
   - **背側：epidermal ectoderm → roof plate。** Epidermal **BMP4／BMP7（bone morphogenetic proteins）** 誘導 roof plate；roof plate 再提供 BMPs、GDF7（growth differentiation factor 7）、dorsalin-1、activin，影響背側細胞。
   - **前端：AVE → ANR。** **Anterior visceral endoderm（AVE）** 的 **FGFs（fibroblast growth factors）** 參與前腦與 **anterior neural ridge（ANR）** 的指定；ANR 隨後成為前端的局部訊號中心。

   初始來源與新形成的訊號中心，各有自己的作用。**移除 roof plate，即使 epidermal BMP 還在，依賴 roof plate 的 dI1–dI3 仍不形成；較不依賴它的 dI4 則保留，並向背側擴張。** Class A 的 dI1–dI3 與 Class B 的 dI4–dI6，就依這個依賴條件分開；後者與 paraxial mesoderm 的 **RA（retinoic acid）** 有關。

   這群 roof-plate ligands 同屬 TGF-β superfamily，傳入細胞後卻分兩支：**BMP／GDF 接 SMAD1／5／8，TGF-β／activin／nodal 接 SMAD2／3；兩支再與 SMAD4 及協助因子調控轉錄。** 因此 BMP 與 activin 雖同在背側來源，仍要保留這個分支差異。

2. **來源在哪裡，會影響在哪裡誘導組織。**

   正常 notochord 位於腹側，所以 floor plate 出現在腹側；把 notochord 移到 neural tube 側方，側方就出現異位 floor plate，附近也出現 motor neurons。

   **Midbrain–hindbrain boundary（MHB）** 的 FGF8 也有局部誘導作用。在 posterior forebrain 放 FGF8-coated bead，可誘導額外的 midbrain 與 cerebellar-like tissue。前一例移動整個訊號來源，後一例增加局部訊號；都可從「哪裡開始接收誘導」理解組織位置為何改變。

3. **大腦、中腦、脊髓共享背腹指定的部分機制，產物依接收區域而異。**

   **Shh 反覆參與腹側指定。** 在 spinal cord，它參與 floor plate、motor neurons 與腹側 interneuron domains 的形成；在中腦，Shh 可在 chick mesencephalic explants 誘導 dopaminergic neurons 等腹側產物。共同的是腹側指定，具體反應取決於接收細胞，不能只把 Shh 記成「製造 motor neurons」。[中腦 Shh 實驗](https://pubmed.ncbi.nlm.nih.gov/7584992/)

   **BMP 反覆參與背側區域指定。** 脊髓由 roof plate 訊號影響 dorsal interneurons；在 telencephalon，roof plate 的 BMP 訊號參與 dorsal midline 的形成與鄰近組織的 patterning。共同的是局部背側來源改變鄰近細胞的身分，各區所形成的組織不同。[前腦 roof plate／BMP 實驗](https://pmc.ncbi.nlm.nih.gov/articles/PMC6674267/)

   因此，**anterior–posterior（AP）的區域身分，與 dorsal–ventral（DV）的訊號條件，要一起看。** 它們可以交錯建立；同樣接收腹側訊號，不代表大腦、中腦、脊髓會產生同一種細胞。

4. **前後身分由基因組合指定：Hox code 同時用於 hindbrain 與 spinal cord。**

   一個區段可同時表現多個 Hox genes，身分對應的是組合與表現量。**Hox cluster 的 3′ → 5′，對應較前 → 較後，也通常對應較早 → 較晚表現。** 這是可共同記住的排列規律，各基因的精確邊界與表現強弱再放回其中。

   RA 經 **RAR（retinoic acid receptor）** 作用於 DNA 上的 **RARE（RA-response element）**，改變 Hox transcription。在 hindbrain，較高 RA 可誘導 Hoxb4 這類較靠 3′ 的 Hox，也抑制 Cdx；在 spinal cord，FGF 經 Cdx 影響 Hoxb9 這類較靠 5′ 的 Hox。這裡的 FGF 要連同 spinal cord 的條件理解，不能因此把 AVE 的 FGFs 也一律記成後方化。

### 訊號改變 TF 表現；相互抑制使相鄰區域取得不同身分

**Transcription factors（TFs）** 調節基因轉錄。位置訊號先使不同細胞偏向不同的 TF 組合；對立的 TF 再互相抑制，限制彼此的表現範圍。這個關係同時出現在前後分區、脊髓背腹分區與眼部。

1. **前腦：限制後方化訊號，也限制較後方的基因表現。**

   Wnt 在這裡促進較後方身分，因此前方組織除了接受局部誘導，也需要限制 Wnt。**Cerberus、sFRP、Dkk** 都歸在這個作用下：Cerberus／sFRP 阻擋 Wnt 與 receptor complex 的作用，Dkk 作用於 LRP。Xenopus 過量 Dkk 後，Wnt 受限，head／brain 區域便擴大到原本較後方的範圍。

   細胞內則是 **前方 Six3 與較後方 Irx3 互相抑制**；MHB 的 Wnt 增強 Irx3。限制 Wnt 與 Six3／Irx3 互抑，分別在細胞外的訊號、細胞內的轉錄程式上限制區域範圍。

2. **脊髓：Shh 漸變，Class I／II 的互抑使前驅區分開。**

   Shh 靠腹側來源較高，向背側降低。它壓低 **Class I**，提高 **Class II** 的表現。相對的配對是 **Dbx1／Nkx6.2、Dbx2／Nkx6.1、Irx3／Olig2、Pax6／Nkx2.2**：每組前者屬 Class I，後者屬 Class II，彼此限制表現範圍。

   由較背側往腹側，p0、p1、p2、pMN、p3 分別產生 V0、V1、V2、motor neurons、V3。**p 是 progenitor domain，後面是它的神經元產物。** 訊號強度與 TF 組合建立不同的前驅區，後代因此有不同去向。

   Human iPSC 分化實驗以 purmorphamine 增強 Shh pathway；100 nM 增至 1 μM 時，V2a-associated CHX10-positive 比例增加，V0-associated LHX5-positive 比例下降。這組結果接在「改變訊號強度，改變分化產物比例」下理解；精確劑量與 marker 用途仍屬該實驗。

   各區的 marker 組合是辨認細胞的依據；其中尚未交代的調控關係，不能只從共表現推出。

   [[Spinal cord domain markers|標題]]

3. **眼部：沿用背側 BMP、腹側 Shh，換成當地的 TF。**

   - **背側 BMP4 → Tbx5 → ephrin B1／B2。**
   - **腹側 Shh → Vax → Pax2、EphB2／B3；Vax 也抑制 Pax6／Rx。**

   Tbx5／Vax 與兩側的 expression patterns 互相限制。這裡仍是「位置訊號改變 TF，對立程式限制彼此」，但局部的 TF 與產物換了。Ephrin 是 ligand、Eph 是 receptor。（待補 by codex：眼部 Eph／ephrin 的表現差異，如何改變具體細胞行為。）

### Shh 與 Wnt 都能藉解除原有抑制啟動訊號

前面的位置訊號進入細胞後，不一定直接開啟下一個蛋白；有些步驟是先解除抑制。

1. **Shh 解除 PTC 對 SMO 的抑制。** **Patched（PTC）** 原本抑制 **Smoothened（SMO）**。Shh 結合 PTC 後，這項抑制解除，下游 Gli 的輸出偏向活化型，改變目標轉錄。
   - Anti-Shh antibody 阻斷前端 ligand；原文的 explant 實驗因此失去 floor plate 與 motor neuron 誘導。
   - Purmorphamine 促進 SMO，cyclopamine 抑制 SMO；兩者作用在同一個傳訊環節的相反方向。具體表型仍取決於處理的組織、劑量與時期。
2. **Wnt 阻止 β-catenin 被持續降解。** 沒有啟動 Wnt 時，β-catenin 走向磷酸化與降解；Wnt 經 Frizzled／LRP、Dishevelled 抑制這段降解，使 β-catenin 累積、進核，與 TCF／LEF 等成分促進轉錄。

兩者共用「解除抑制後才有輸出」的因果，但被解除的限制不同：Shh 是 **SMO 受抑制**，Wnt 是 **β-catenin 被降解**。Dkk 放在 Wnt 接收端，purmorphamine／cyclopamine 放在 SMO，便能依作用位置理解方向。

### Notch 壓低鄰細胞的分化程式，使一部分先分化、一部分保留

**Neural progenitor cells（NPCs）** 持續分裂，才有後續神經細胞的來源。分裂後若兩個後代仍是 progenitors，來源擴增；若保留一個 progenitor、另一個開始分化，則一面維持來源、一面增加 neurons。Direct neurogenesis 直接產生 neuron；indirect neurogenesis 先產生仍能分裂的 intermediate progenitor，再增加 neuron 產量。

1. **相鄰細胞透過 Delta／Notch，放大原本的小差異。**

   分化傾向較高的細胞增加 Delta，刺激鄰細胞的 Notch。Notch 被切割後釋出 **NICD（Notch intracellular domain）**，NICD 進核，經 Hes／Hey 等目標壓低接收者的 proneural program。

   接收者的 Delta 也減少，送回原細胞的 Notch 刺激因而較弱；原細胞就更能維持分化傾向。**較高的一側繼續分化，鄰側受到抑制，差異逐漸擴大**，稱 lateral inhibition。

2. **神經生成與內耳共用這個回饋，換的是分化程式與最後產物。**

   - **Neural progenitors：** 分化較高的一側成為 neuron，收到較多 Notch 的一側保留為 progenitor。
   - **Cochlear prosensory cells：** 分化程式是 **Atoh1／Math1**。Atoh1 增加 Dll1／Jag2，刺激鄰細胞的 Notch／Hes，再壓低鄰細胞 Atoh1；Atoh1 較高者偏向 hair cell，接收 Notch 者偏向 supporting cell。Id 也可抑制 Atoh1。

   Supporting cell 是此處的分化去向，不能直接等同尚未分化的 progenitor；共同的是一側抑制鄰側的同類分化。

3. **Notch 維持前驅來源的方向，在不同增殖區再次出現。**

   抑制 human **outer subventricular zone（OSVZ）** progenitors 的 Notch signaling，會誘導 neuronal differentiation。小腦 **external granule layer（EGL）** 的增殖細胞也有較高 Notch expression；premigratory cells 的 Atoh1／Math1 誘導 Zic1／Zic2。這群細胞之後向內遷移、形成 **internal granule layer（IGL）** 並成熟。

   小腦的 Atoh1／Math1 與內耳是同一因子，產物卻分別是 granule cell、hair cell；細胞原有的身分不同，同名因子不能直接等同同一種最後產物。

   這裡的 Notch 作用限於上述細胞階段。到了 glioblast，原圖的 Notch 分支接 astrocyte、Off 分支接 oligodendrocyte；成熟 neurons 也可需要 Notch，不能把所有時期都套成「Notch 阻止分化」。

### 細胞表面的排斥，能把身分差異落實成分界與路徑

區域內有不同 TF 表現，還需要透過細胞行為維持排列。**Eph 是 receptor，ephrin 是 ligand；在下列例子中，兩者接觸後的排斥限制跨界或進入某個區域。**

1. **Rhombomeres：限制整顆細胞跨界，維持區段分開。**

   r3、r5 的 Krox20 參與 EphA expression。相鄰區段的 Eph／ephrin 接觸，使細胞不易跨界混合；受體側與 ligand 側都可傳訊，分別稱 forward、reverse signaling。

   同為奇數或同為偶數的 rhombomeres 被移到相鄰位置時可以混合，奇偶相鄰仍分開。這把「區段的分子差異」接到「能否混在一起」。Krox20 缺失時 r3／r5 的分節消失，也放在這段身分與分界的關係下理解；Kreisler 則與 r5／r6 的分節有關。

2. **Limb axons：限制生長端進入某區，改變選路。**

   Ventral limb bud 的 ephrin A5 排斥帶 EphA 的 **lateral motor column（LMC）** axons，lateral LMC axons 因而避開 ventral、走向 dorsal。

   Rhombomere 的結果是「細胞不混合」，這裡的結果是「axon 避開一條路」。**排斥的作用相似，換的是受作用對象與 ligand 所在的位置。**

3. **Slit／Robo：把排斥放在中線，限制跨越與靠近。**

   Drosophila midline 的 Slit 經 axon 上的 Robo receptors 提供排斥。正常 contralateral axon 跨一次後走向對側；robo mutant 則反覆跨越。Robo1／Robo2 都缺少時，原本同側的 projections 會靠向中線並 collapse。

   這次仍可由「排斥限制可走的區域」理解路徑變化，但它是另一組 ligand／receptor。（待補 by codex：第一次跨越前後，axon 如何改變對 Slit 的反應。）

### 附著提供移動與同行的條件；改變附著、起點與落點，就改變最後排列

排斥限制能進入的區域，黏附則影響細胞或突起依附什麼、是否保持同行。

1. **Axons 聚束與分枝，是改變彼此黏附後的不同結果。**

   接近 limb bud 的近端，L1 與低 **PSA（polysialic acid）** 修飾的 **NCAM（neural cell adhesion molecule）** 促進 axon–axon 黏附，所以 axons 維持一束，稱 fasciculation。

   到肌肉附近，PSA 增加，干擾相鄰 axons 的 NCAM homophilic binding；彼此較容易分開，便解束並在肌肉表面分枝。**同一組 NCAM／PSA 關係，承接聚束與解束。** NCAM 另參與 axon–muscle 接觸，不能把高 PSA 概括成關閉所有黏附。

2. **大腦與小腦的神經元都可沿 glial scaffold 移動，方向由來源與目的地決定。**

   - **Cortex：** 較後期的新 neurons 由內側 ventricular zone（VZ）等增殖區移出，沿 radial glia 向外加入 cortical plate（CP）。較早的 somal translocation 則沿細胞自己接到外表面的突起移動。
   - **Cerebellar granule cells：** 由 rhombic lip 沿表面到 EGL；之後沿 Bergmann radial glia 向內，穿過 molecular layer 與 Purkinje cell layer，到 IGL。

   共用的是沿支架遷移。大腦從內側來源往外，小腦 granule cells 從表面來源往內，所以方向不同。Purkinje cells 另由 VZ 移出，不能把所有小腦細胞一律放進 EGL→IGL 這條路。

3. **Cortex 的層序，接在細胞何時移入、能否越過先到者與如何落定。**

   最早的細胞形成 preplate（PP）；後來的 CP 插入，把 PP 分成外側 marginal zone（MZ）與內側 subplate（SP）。CP 內，後出生的 neurons 越過先出生者，依序形成 VI、V、IV、III、II，稱 inside-out。**Layer I 來自較早留下的 MZ；inside-out 描述的是 CP 的 II–VI。**

   MZ 的 Cajal–Retzius cells 提供 Reelin，參與 neurons 的遷移末段、脫離 radial glial scaffold 與落定。Reeler mutant 出現 superplate 與倒置的層序，應接在這個定位過程理解。這項 Reelin 關係在此用於 cortex；小腦的共通點是支架遷移，不自動沿用相同的落定訊號。

## 來源與草稿範圍

以 [[Neurodevelopment_reorg|標題]]、[[Neurodevelopment_TF_signaling|標題]] 與其背景、共用訊號、區段、marker 及分子查詢模組為底稿。大腦／中腦的跨區域對照，沿用本次討論已核對、並在相應段落連結的研究。

這版先呈現共通因果的正文寫法。早期胚層與形態、全部 marker 清單、retinal knockout 與時序、成熟解剖、完整 glial lineage、血管發育、研究方法和其餘待補，尚未逐項轉入；原稿仍保留完整查閱入口，本稿尚不取代原稿。
