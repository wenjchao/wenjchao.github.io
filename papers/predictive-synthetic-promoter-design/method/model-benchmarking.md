# 跨資料集驗證與替代模型比較

1. 引用自哪篇 paper: predictive-synthetic-promoter-design
2. Outline (任務主線): 跨資料集驗證與替代模型比較
3. Method:

   跨資料評測只提供序列，不把實測轉錄起始點（transcription start site，TSS）交給模型。模型以每個可能起點為中心，改變兩段辨識序列之間的間隔長度（spacer），以及靠近起點的辨識區長度（discriminator），列舉對應的序列配置。它逐一計算總自由能 $\Delta G_{\mathrm{total}}$，也就是衡量穩定起始狀態是否有利的數值，選取最負的配置，再對下一個位置重做。這是「每個位置選一個最有利配置」，不是把所有配置的轉錄率相加（方法見本論文 Results「Model generality」、Fig. 3A 及 Methods 的熱力學模型）。

   外部驗證分別使用三項既有量測。Urtecho et al.（Biochemistry，2019，文獻 16）有 10,898 個整合進基因組的啟動子，轉錄本含可自行切開 RNA 的核酶，以減少前端序列背景影響。Hossain et al.（Nature Biotechnology，2020，文獻 12）有 4350 個非重複啟動子，放在細胞內可獨立存在的 DNA 載體，也就是質體上。這種質體在每顆細胞內可有多份，所以稱為多拷貝質體。Yu et al.（Nature Communications，2021，文獻 17）有 1493 個基因組整合、可誘導的啟動子；Supplementary Fig. 3 使用化學誘導物 IPTG 為 1 mM 的資料，mM 表示毫莫耳濃度。這些資料改變了序列背景、模板配置與細胞調控條件，作者在此重分析既有量測，並未重新施作三篇文獻的全部實驗。

   驗證規模須分開看來源。三組外部資料加上本文 5391 個啟動子序列，合計 22,132 個。本文這批序列的轉錄量在重複量測間波動較小，所以稱為高精密度資料；本文這一組可能與模型開發資料重疊，不能把總數都稱為獨立外部驗證。預測與實測的皮爾森相關係數平方（Pearson correlation squared，本文記為 $R^2$），在本文、Urtecho、Hossain、Yu 四組約為 0.79、0.60、0.45、0.65。它衡量線性共同變化，不是正確率。本文另將數值範圍切成 20 個等距區間來檢查誤差；Results 稱轉錄率區間，Supplementary Fig. 4 稱自由能區間，重現時需要核對實際分箱軸。高精密度筆數在 Methods 另記為 5388，也須保留原文差異。

   細胞內 RNA 量同時受生成與分解影響。作者使用依核糖體開始翻譯附近序列估計翻譯起始率的工具（RBS Calculator；Reis & Salis，ACS Synthetic Biology，2020，文獻 5）分出高低兩群。RBS 是 ribosome binding site，即核糖體結合並準備翻譯的區域；翻譯起始率的英文 translation initiation rate 簡寫為 TIR。翻譯中的核糖體可能保護 RNA，讓轉錄模型與 RNA 量之間的關係隨 TIR 改變；相關依據為 Cetnar & Salis（2021，文獻 28）、Chan et al.（2018，文獻 49）與 Roy & Jacobson（2013，文獻 50）。分群結果支持核糖體可能減緩 RNA 分解的解釋，但未直接測出 RNA 分解多快。

   翻譯分群的結果不能單獨確定誤差來源。Supplementary Fig. 7 中，Urtecho 的低、高 TIR 群分別有 2716、2719 個版本，$R^2$ 為 0.51、0.61；Hossain 的兩群分別有 435、430 個版本，$R^2$ 為 0.43、0.50。高群的相關性較高，但兩群序列與其他細胞條件也可能不同。本文未提供精確的 TIR 分群門檻，因此目前無法按同一規則重現分群。這項比較也不足以將全部誤差歸因於 RNA 降解。

   替代模型比較也檢查序列如何表示。Supplementary Fig. 8 比較逐位置、逐鹼基評分的權重表（position weight matrix）與每三個鹼基一組的短序列能量（3-mer）。前者把每個位置分開計分，後者能為一組三個字母的組合配置不同作用值，因此兩者容納的局部序列關係不同。這項比較針對六個鹼基的辨識區表示法，不能把它與額外加入區域間相互作用的模型混成同一項改動。

   非線性模型把兩區的預測能量相乘，加入額外的相互作用項（pair-wise quadratic terms）。六區的位置以轉錄起始點為基準，負數表示起點前方的鹼基位置。−35 辨識區與 −10 辨識區依其典型位置命名。更前方、供 RNA 聚合酶接觸的區域稱為 UP（upstream element）。兩個辨識區之間是 spacer，包含 −10 辨識區前方的延伸序列。−10 辨識區與起點之間是 discriminator。從起點開始、最先被轉錄的區段稱為 ITR（initially transcribed region）。模型以 Urtecho 的 10,898 筆資料訓練，用資料估計各項權重（線性回歸）。原文列六乘五，共 30 個未知係數，不能改算成 15 個不分順序的配對。兩區能量相乘，讓某區能量的影響能隨另一區而變。
上述建模方法見本文小節：A non-linear free energy model to test for inter-motif cooperativity。

   額外參數的效益要看能否轉移。加入乘積項後，Urtecho 訓練資料的 $R^2$ 從 0.60 升到 0.69；但本文與 Hossain 資料約為 0.76、0.46，原本模型則為 0.79、0.45。其他誤差指標也未顯示一致的外推優勢，因此作者後續保留較簡單的可加總模型。這項結果說明被測試的二次作用形式沒有帶來一致收益，不能反推生物學上完全不存在區域間協同作用。

   作者也比較 Lagator et al.（eLife，2022，文獻 15）模型的標準版（standard）與擴充版（extended）。程式與資料取自 Thermoters 程式庫（https://github.com/szarma/Thermoters）。其中 Pl、Pr、36N 是資料集名稱，分別有 2903、12,194、11,523 筆。Lagator 模型預測啟動狀態的機率 $P_{\mathrm{on}}$。作者將以 10 為底的對數 $\log_{10}P_{\mathrm{on}}$ 換成自然對數 $\ln P_{\mathrm{on}}$，再與實測轉錄率的自然對數 $\ln TX$ 比較，$TX$ 表示量測轉錄率。本模型則以總自由能與 $\ln TX$ 比較（protocol 見本論文 Methods「Model benchmarking」）。統一對數底數可避免把單位轉換誤當成模型差異。原文未提供能確定 Thermoters 程式版本的標記。

   尺度校準分別檢查換算比例與整體位移。調整斜率（slope）改變預測對應實測的比例，調整截距（intercept）改變整體位移。作者分別做只擬合斜率、只擬合截距、兩者皆擬合，結果依序放在 Supplementary Tables 4、5、6，參數見 Supplementary Data 5。相關平方不隨這類非零線性尺度改變，但誤差大小會改變，因此每一種校準條件都要分開比較。這些結果包含在該資料集上擬合尺度的步驟，不能當成完全沒有校準的原始預測誤差。

   誤差計算先用實測減掉校準後預測，得到殘差（residual）$e_i=y_i-\hat y_i$。平均絕對誤差（mean absolute error，MAE）為 $MAE=N^{-1}\sum_i|e_i|$，平均平方誤差（mean squared error，MSE）為 $MSE=N^{-1}\sum_i e_i^2$，其中 $N$ 是資料筆數。前者直接描述平均偏差大小，後者更重視大偏差；MSE 的單位是誤差單位的平方。作者另檢查只擬合斜率時的殘差，確認偏差是否仍隨預測值呈規律變化，並以比較模型誤差的 F 檢定（F-tests；本論文 Methods「Model benchmarking」、Supplementary Data 4）作統計比較。所列文字未交代完整檢定設定，不能自行補成特定自由度或顯著性門檻。

4. 工具與材料:

   - **TSS**: 轉錄起始點的英文 transcription start site 縮寫；外部預測不先提供實測位置。
   - **Pearson correlation squared**: 衡量預測與實測線性共同變化程度的相關係數平方。
   - **MAE**: 平均絕對誤差，先取每筆偏差的絕對值再平均。
   - **MSE**: 平均平方誤差，先把每筆偏差平方再平均。
   - **residual**: 實測值減去校準後預測值的殘差。
   - **RBS Calculator**: 依核糖體開始翻譯附近序列預測翻譯起始率的工具。
   - **TIR**: 翻譯起始率的英文 translation initiation rate 縮寫。
   - **position weight matrix**: 逐位置、逐鹼基評分的序列表示法。
   - **3-mer**: 三個鹼基組成的短序列，在本文用來表示局部序列作用。
   - **pair-wise quadratic terms**: 把兩區預測能量相乘，用以表示區域間額外相互作用的項目。
   - **F-tests**: 本文用來比較模型誤差的 F 檢定。
   - **Thermoters**: 提供 Lagator 模型原始碼與資料的程式庫。
   - **IPTG**: 外部誘導型資料使用的化學誘導物。
   - **slope**: 調整預測對應實測換算比例的斜率。
   - **intercept**: 調整預測與實測整體位移的截距。
   - **−35 辨識區**: 依典型位置命名的辨識區；負數表示轉錄起始點前方的鹼基位置。
   - **−10 辨識區**: 依典型位置命名、較靠近轉錄起始點的辨識區。
   - **UP**: 在 −35 辨識區更前方、供 RNA 聚合酶接觸的區域（upstream element）。
   - **spacer**: 兩個辨識區之間的區段，在此包含 −10 辨識區前方的延伸序列。
   - **discriminator**: −10 辨識區與轉錄起始點之間的區段。
   - **ITR**: 從轉錄起始點開始、最先被轉錄的區段（initially transcribed region）。
   - **線性回歸**: 用資料估計模型各項權重的方法。
   - **standard**: 參與比較的 Lagator 模型標準版。
   - **extended**: 參與比較的 Lagator 模型擴充版。
   - **多拷貝質體**: 在一顆細胞內可有多份、獨立於染色體存在的 DNA 載體。

5. 與此篇文章的關係:

   在《Automated model-predictive design of synthetic promoters to control transcriptional profiles in bacteria》這篇文章中，作者為了設計指定強度的啟動子，採用跨資料集驗證與替代模型比較，將既有序列及量測轉成後續設計的選模依據，補足單一文庫無法檢驗跨情境預測的不足。結果支持保留精簡模型。比較也指出細胞內量測的限制。
