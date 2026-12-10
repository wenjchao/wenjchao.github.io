# Cell State Control

## 摘要

## 內文
1. Cell conversion 的目標，就是造出 specific tissue / cell。更具體的說，就是把細胞現在的 state 轉換到 specific cell 的 state，維持所需的特徵與功能
2. Tools to control cell state
   1. Recombinant Growth factor：從細胞外提供訊號，可以模擬發育或組織環境中的訊號
      1. Endogenous Growth factor 通常很脆弱，半衰期短又不耐熱，所以要魔改一下
      2. Recombinant 指以重組表現系統製造，不代表蛋白序列一定經過改造
      3. Expensive
   2. Small molecule：因為使用原版 Growth factor 很麻煩所以改用 Small molecule
      1. 便宜，好製造，易於品質管理
      2. Agonist vs partial agonist vs antagonist
      3. off target effect ex: DAPT for Notch & γ-secretase
      4. 也許有自己的 pathway, 不一定是在替代 growth factors
   3. Genome/Transcriptome/Proteome programming：直接改寫 cell state
      1. 具體操作技術另外單開一章
   4. 細胞與材料環境：co-culture、ECM／substrate
   5. 物理介入：electrical stimulation 等
3. Routes of cell-state conversion
   - 這些路徑與 tools 並非一對一對應。不同路徑可以使用相同工具，也可以結合發育訊號與 gene-expression programming；small molecules 也能參與 direct conversion。
   1. Development-guided differentiation：逐步提供發育線索，引導細胞建立目標身分
      1. PSC → progenitors → target cell
      2. Follow and mimic the developmental process
      3. 以 neuron 為例
         1. Neural induction：PSC 進入 neural lineage，形成 neuroectoderm/neural progenitors
            1. dual SMAD inhibition：SMAD 是 (1) TGFβ/Activin/Nodal 和 (2) BMP 這兩條路徑在細胞內的傳訊蛋白。hPSC 一旦收到這兩種訊號，就會被推向中內胚層、表皮或滋養層，而同時阻斷這兩個訊號就會變成 neuroectoderm
         2. Regional patterning：建立區域身分
            1. 背腹軸 D–V：SHH、BMP/WNT
            2. 前後軸 A–P：WNT、FGF、RA
         3. Neurogenesis：neural progenitors → postmitotic neuron
         - 這些過程共同影響最後產生的 neuronal subtype，實際上可能重疊
   2. Cell-fate programming/reprogramming：以關鍵命運調控因子，驅動目標 gene program
      1. 共同策略
         1. 強化目標細胞的 gene program，促使細胞重新建立或改變身分
         2. 例如透過 TF overexpression 或 CRISPRa
         - 依照起始與目標 state，分成以下路徑
      2. Pluripotency reprogramming：somatic cell → iPSC
         1. 目標：建立 pluripotent state
         2. The “Yamanaka Factors (OSKM)”: OCT3/4, SOX2, KLF4, c-MYC
      3. Forward programming/direct induction：PSC → target cell
         1. 目標：直接驅動專化細胞的 gene program，繞過或壓縮 developmental 階段
         2. 例如 iPSC → neuron：NGN2 overexpression
      4. Lineage reprogramming/direct conversion / transdifferentiation：somatic cell A → somatic cell B
         1. 目標：改變已建立的 lineage identity，不經過 pluripotent state
         2. 例如 fibroblast → neuron：BAM (Brn2、Ascl1、Myt1l) factor 或 Ngn2 and Ascl1 overexpression
         3. 例如 astrocyte → neuron：Ngn2 and Isl1 overexpression
         4. Preserve age-related signature
4. Maturation：immature neuron → functionally mature neuron
   1. 已經形成 neuronal identity 後，不代表其電生理和突觸功能已經成熟，因此還需要進一步建立成熟的細胞功能：後續仍需要完善 neuronal processes、ion-channel properties 和 synaptic machinery，並建立細胞間的功能性連接
   2. 添加生化調控分子，促進 maturation
      1. 透過細胞表面的 receptors/ion channels啟動或調整訊號，再由細胞內的 signaling pathways 影響成熟
         1. 所有神經元在 Maturation 階段都大同小異：BDNF、GDNF、CNTF、NT-3 (Growth factors, Neurotrophic factors)
         2. 差在針對該神經元特有的受體要額外補充和該受體配對的因子
            1. DRG 的痛覺神經元表現 TrkA 和 RET，所以加 NGF 和 GDNF
            2. 本體感覺神經元表現 TrkC，就要加 NT-3
         3. Small molecules：例如作用於 NMDA receptor 或 L-type calcium channel 的分子
      2. 調控細胞內的 signaling/epigenetic regulators
         1. 分子進入細胞後，作用於細胞內的調控蛋白
         2. 例如透過 LSD1、DOT1L inhibitors 調整 epigenetic regulation，促進 neuronal maturation
   3. support cells co-culture
      1. 與 glial cells 等支持細胞 co-culture
      2. 由支持細胞提供分泌因子和細胞互動，例如 astrocytes 能分泌促進 synapse formation 的蛋白。
   4. 透過 electrical stimulation 改變細胞活動與訊號
      1. 藉由電刺激介入電活動及其下游反應，促進成熟相關過程
      2. 效果可能包含細胞內訊號改變，也可能涉及分泌因子，例如 Oh 等人的系統中，電刺激的促進效果與 CNTF production 有關。
5. Cell characterization：量測細胞的形態、分子表現與功能。是否得到目標細胞？比例是多少？還有哪些其他細胞？
   - 注意：某個條件讓 neuron 比 glia 更容易存活，最後 neuron 的比例增加。這是細胞組成改變，並不能說明任何細胞改變了 state
   1. Morphological characterization：細胞長什麼樣子？
      1. Shape of the soma
      2. Neurite formation
      3. Branching of the neurons
      4. Neurite bundles
   2. Molecular characterization：細胞表現哪些分子？
      1. Multi-omics: genomic, transcriptomic, proteomics, epigenomics,
         1. Protein expression
            1. Western blot
            2. Immunostaining
            3. Flow cytometry：量測單細胞的螢光訊號與族群比例；FACS 則進一步依這些訊號分選細胞
         2. RNA expression
            1. RT-qPCR
            2. Bulk RNA-seq
            3. Single-cell RNA-seq
            4. in situ hybridization
      2. 根據問題選擇需要的分子
         1. Pluripotency-associated markers
            1. 細胞核裡的轉錄因子：OCT3/4、NANOG、SOX2
            2. 細胞表面的分子：SSEA-4、TRA-1-60。
               1. 因為長在細胞表面，不用固定、打破細胞就能染，所以可以用 FACS 分選活細胞
         2. Differentiation / Lineage / subtype-associated markers
            1. V2a interneuron：VSX2（= CHX10）；要排除的鄰居 V2b：GATA3
            2. Motor neuron：MNX1（= HB9）+ ISL1
            3. Midbrain dopaminergic neuron：TH + FOXA2 + LMX1A
            4. Medium spiny neurons in striatum：DARPP-32 + CTIP2
            5. 在身體前後的哪個位置：HOX genes（編號越大越靠尾端）
         3. Maturation / synapse-associated markers
            1. 神經前驅細胞 NPC：SOX2、PAX6、Nestin (NES)，同時 OCT4 消失
            2. 剛變成神經元：TUBB3（βIII-tubulin，用 TUJ1 抗體偵測）、DCX
            3. 成熟神經元
               1. 細胞本身：Tau（軸突）、NeuN（細胞核）、MAP2（樹突）
               2. 突觸：synaptophysin（突觸前）、PSD-95（突觸後）
      3. Marker 的解讀原則：不同細胞可能表現相同的 marker，因此判斷細胞身分時，要一起看其他 markers。 例如：
         1. PSC 和 neural progenitor 都會表現 SOX2，所以不能只看到 SOX2 陽性，就認定它是 pluripotency
         2. Tau、NeuN、MAP2 等陽性不能單獨證明功能成熟。
         3. Synaptophysin、PSD-95 等突觸相關蛋白的出現，仍需搭配功能測量，才能支持功能性突觸的建立。
   3. Functional characterization：細胞實際能做什麼？
      1. Electrophysiology：直接量測電性質
         1. Patch clamp
         2. Membrane potential、ionic currents、action potentials、synaptic currents
      2. Calcium imaging：量測細胞內 Ca²⁺ 變化，作為活動的間接 readout
         1. Fluo-4：calcium-sensitive dye (small molecule)
         2. GCaMP：genetically encoded calcium indicator
   4. Basic culture quality control：培養物的基本品質是否合格？
      1. Cell health/viability
         1. 細胞是否存活、是否處於適合實驗的健康狀態
      2. Genomic integrity
         1. Karyotyping：檢查染色體數目與較大的結構異常
      3. Contamination
         1. 細菌、真菌
         2. Mycoplasma
            1. Hard to see
            2. Will cause the cells to grow slowly
            3. Should be tested for quarterly!
6. Cell state control & Cell culture conditions
   1. Media composition of general cell culture
      1. Carbon source: ENERGY! Often glucose
      2. Buffering system: Cells need a pH of 7.2 – 7.4 to live
         1. Bicarbonate 需要 5% CO₂，離開培養箱後培養基會偏鹼（長時間在箱外操作時，改用 HEPES 或不依賴 CO₂ 的培養基）
      3. pH indicator: Phenol red
         1. 如果要做螢光顯微鏡、螢光或比色檢測（MTT、盤式讀值）：會增加背景訊號
         2. 雌激素敏感的細胞（如 MCF-7）：phenol red 有微弱的類雌激素作用，會干擾荷爾蒙相關實驗
      4. Serum：含有 proteins、lipids、hormones、growth factors 等多種成分的複雜混合物。
         1. Batch variation
      5. Metabolites and vitamins: amino acids, etc
      6. Antibiotics (OPTIONAL!)
         1. 會掩蓋低度汙染，汙染可能悄悄擴散
   2. Pluripotent stem cell maintenance culture
      1. Essential 8 medium：DMEM/F12、L-ascorbic acid、selenium、transferrin、NaHCO₃、insulin、FGF2、TGFβ1
      2. 之前人們會在 fibroblasts 上養 Pluripotency stem cell 因為他會分泌 FGF2, TGFβ1
      3. Feeder(fibroblasts)-free culture 使用適當的 medium 和 matrix
         1. 最重要的是加入 FGF2, TGFβ1
         2. human ESC / iPSC culture
            1. 傳代時，常使用 ROCK inhibitor 降低解離造成的 apoptosis 並
            2. 養在 Matrigel (as basement membrane) 上
         3. Mouse ESC 額外加入 LIF, FBS 並養在 gelatin (as basement membrane上

[[Cell State Control/舊版（第一版）]]

[[Cell State Control/舊版（第二版）]]
