# 統計熱力學轉錄起始模型

1. 引用自哪篇 paper: predictive-synthetic-promoter-design
2. Outline (任務主線): 統計熱力學轉錄起始模型
3. Method:

   統計熱力學模型先估計啟動狀態有多有利，再把它換成相對轉錄起始率。RNA 聚合酶（RNA polymerase，RNAP）負責製造 RNA，sigma-70 則幫助它辨認啟動子。兩者組成的複合體記為 RNAP/σ⁷⁰。模型用自由能（Gibbs free energy）比較它未結合與形成穩定起始狀態的差別，總差值記為 $\Delta G_{\mathrm{total}}$。在模型假設成立時，能量越低，形成起始狀態越有利；這是相對強弱的計算，並非逐一模擬每個原子的運動。
模型推導見本文公式 1–2、4–10。來源小節：A biophysical model of bacterial transcriptional initiation。

   聚合酶先結合啟動子，再局部打開兩股 DNA，形成轉錄泡。開始製作 RNA 後，新生 RNA 與其中一股 DNA 配對，另一股 DNA 被排開，形成穩定的 R-loop。作者把「未結合」與「已形成穩定轉錄泡」保留為兩個端點，稱為兩態模型（two-state model）。中間雖然經過多個步驟，但只要沒有長時間停留，就能合併處理。聚合酶結構與接觸的研究提供了理論依據。

   模型分別計算各區段對起始過程的能量貢獻，位置關係可對照圖 1。聚合酶先接觸上游元件（UP element），並辨認兩段各長六個鹼基的核心序列（−35／−10 hexamer）。兩段之間的間隔 DNA（spacer），會以長度與彎曲難易影響聚合酶接觸兩區的方式。−10 前方的延伸序列（extended −10）也能協助辨認。靠近起點的辨識區（discriminator）則位在 −10 與起點之間，影響聚合酶接觸與轉錄泡。開始製作 RNA 後，初始轉錄區（initially transcribed region，ITR）的序列還會影響 R-loop 的穩定性。模型把七區貢獻相加：$\Delta G_{\mathrm{total}}=\Delta G_{\mathrm{UP}}+\Delta G_{-35}+\Delta G_{\mathrm{spacer}}+\Delta G_{\mathrm{-10ext}}+\Delta G_{-10}+\Delta G_{\mathrm{disc}}+\Delta G_{\mathrm{ITR}}$。下標 $\mathrm{disc}$ 對應 −10 與轉錄起始點之間的區段；$\mathrm{-10ext}$ 對應 −10 前方的延伸序列。

   競爭結合來自多個 DNA 位點共用有限的 RNAP/σ⁷⁰。模型給每個位點一個結合權重：模板拷貝數越多、能量越有利，分到的權重越大。把未結合的權重 1 與所有位點的權重相加，就是配分函數（partition function）$Z=1+\sum_jP_j\exp(-\beta\Delta G_{\mathrm{total},j})$。其中 $P_j$ 是位點 $j$ 的模板拷貝數，$\beta$ 是把能量轉成機率權重的模型尺度常數。若可參與這個結合系統的聚合酶總量為 $R_{\mathrm{total}}$，位點 $i$ 結合的聚合酶數便是 $C_i=R_{\mathrm{total}}P_i\exp(-\beta\Delta G_{\mathrm{total},i})/Z$。模型再假設轉錄起始率 $TX_i$ 隨 $C_i$ 成比例增加。這就是本文 Eqs. 4–8 把局部序列與整體競爭接起來的方式。

   參考啟動子（reference promoter）提供同條件下的比較基準。先由 DNA 定序校正模板拷貝數，再把待測起始率除以參考起始率；若兩者共享 $R_{\mathrm{total}}$ 與 $Z$，這些共同因子就會相消。因而得到 $TX_i=TX_{\mathrm{ref}}\exp[-\beta(\Delta G_{\mathrm{total},i}-\Delta G_{\mathrm{total,ref}})]$。ref 表示參考值，exp 是指數函數。方法段選擇量測良好、在對數尺度上接近資料平均中心的啟動子，並把它的總能量設為零。負能量於是表示比參考更有利，不是能量沒有下限。結果段另將參考描述為低轉錄啟動子。這與方法段的說法不同，僅憑這兩段文字無法確認參考啟動子的身分。

   上述換算假設聚合酶與 DNA 的結合能快速達到平衡，也要求待測與參考啟動子處於相同的聚合酶供應及 DNA 競爭條件。換宿主、培養條件或競爭 DNA 背景後，$R_{\mathrm{total}}$ 與 $Z$ 可能改變，不能直接把不同實驗的相對強度接成共同的絕對單位。本文也未在所列方法中指定可直接代入的固定 $\beta$ 數值。兩態近似若遇上會長時間停留的中間狀態，就不能只靠兩端能量代表整段過程。

   強啟動子的瓶頸可能移到聚合酶離開啟動區、轉入持續製作 RNA 的步驟，稱為 promoter escape。起始時把下游 DNA 拉入聚合酶並暫存變形的過程稱為 scrunching。本文有五個設計在預測能量約 $-4.4RT$ 或更有利時，量到的表現量不再隨預測能量降低而增加。$RT$ 是氣體常數 $R$ 與絕對溫度 $T$ 的乘積，在這裡作能量尺度。這支持後續步驟可能限制產出，但尚未確定是哪一步。因此，表現量不再增加並不等於已直接量到 promoter escape，也無法保證降低能量就能無限提高產出。

4. 工具與材料:

   - **Gibbs free energy**: 比較未結合與穩定起始狀態有多有利的自由能。
   - **two-state model**: 只保留未結合與形成穩定轉錄泡兩種狀態的模型。
   - **R-loop**: 新生 RNA 與一股 DNA 配對、另一股 DNA 被排開的結構。
   - **partition function**: 把未結合與各 DNA 位點結合權重合計的配分函數。
   - **UP element**: 供聚合酶接觸、幫助它結合啟動子的上游區段。
   - **−35／−10 hexamer**: 供辨識與結合的兩段六個鹼基序列。
   - **spacer**: 隔開 −35 與 −10 區段的 DNA，其長度與彎曲難易影響聚合酶接觸兩區的方式。
   - **extended −10**: 位於 −10 前方、可增加辨識作用的延伸序列。
   - **discriminator**: 介於 −10 與轉錄起始點之間、影響聚合酶接觸及轉錄泡的區段。
   - **ITR**: 最先被轉錄的區段，英文為 initially transcribed region。
   - **reference promoter**: 同條件下量測良好、用來比較相對轉錄強度的參考啟動子。
   - **promoter escape**: 聚合酶離開啟動區並轉入持續製作 RNA 的過程。
   - **RNAP/σ⁷⁰**: 由製造 RNA 的聚合酶與幫助它辨認啟動子的 sigma-70 組成的複合體。
   - **scrunching**: 起始時把下游 DNA 拉入聚合酶並暫存變形的過程。
   - **$\beta$**: 把能量轉成機率權重的模型尺度常數，所列方法未提供可直接代入的固定數值。

5. 與此篇文章的關係:

   在《Automated model-predictive design of synthetic promoters to control transcriptional profiles in bacteria》這篇文章中，作者為了設計指定強度的啟動子，建立統計熱力學轉錄起始模型，將序列作用能量換成相對起始率，解決序列作用難以換算成產出的問題，供後續掃描與設計使用。參考啟動子讓難量的共同系統因素在比較中相消。作者因此能用同一套尺度評估候選序列。
