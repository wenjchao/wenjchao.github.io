Article · Nature Biomedical Engineering https://doi.org/10.1038/s41551-023-01058-6

# AAV-mediated delivery of a Sleeping Beauty transposon and an mRNA-encoded transposase for the engineering of therapeutic immune cells

利用 AAV 遞送 Sleeping Beauty 轉位子與 mRNA 編碼轉位酶以進行治療性免疫細胞工程改造

Lupeng Ye 1,2,3,9 , Stanley Z. Lam 1,2,3 , Luojia Yang 1,2,3,4 , Kazushi Suzuki 1,2,3 , Yongji Zou 1,2,3 , Qianqian Lin 1,2,3 , Yueqi Zhang 1,2,3 , Paul Clark 1,2,3 , Lei Peng 1,2,3 & Sidi Chen 1,2,3,4,5,6,7,8 ✉

Received: 27 December 2021 Accepted: 18 May 2023 Published online: 10 July 2023 Nature Biomedical Engineering | Volume 8 | February 2024 | 132–148

1 Department of Genetics, Yale University School of Medicine, New Haven, CT, USA. 2 System Biology Institute, Yale University, West Haven, CT, USA. 3 Center for Cancer Systems Biology, Yale University, West Haven, CT, USA. 4 Molecular Cell Biology, Genetics, and Development Program, Yale University, New Haven, CT, USA. 5 Immunobiology Program, Yale University, New Haven, CT, USA. 6 Yale Comprehensive Cancer Center, Yale University School of Medicine, New Haven, CT, USA. 7 Yale Stem Cell Center, Yale University School of Medicine, New Haven, CT, USA. 8 Yale Center for Biomedical Data Science, Yale University School of Medicine, New Haven, CT, USA. 9 Present address: Institute of Modern Biology, Nanjing University, Nanjing, China. e-mail: sidi.chen@yale.edu

Engineering cells for adoptive therapy requires overcoming limitations in cell viability and, in the efficiency of transgene delivery, the duration of transgene expression and the stability of genomic integration. Here we report a gene-delivery system consisting of a Sleeping Beauty (SB) transposase encoded into a messenger RNA delivered by an adeno-associated virus (AAV) encoding an SB transposon that includes the desired transgene, for mediating the permanent integration of the transgene. Compared with lentiviral vectors and with the electroporation of plasmids of transposon DNA or minicircle DNA, the gene-delivery system, which we named MAJESTIC (for ‘mRNA AAV–SB joint engineering of stable therapeutic immune cells’), offers prolonged transgene expression, as well as higher transgene expression, therapeutic-cell yield and cell viability. MAJESTIC can deliver chimeric antigen receptors (CARs) into T cells (which we show lead to strong anti-tumour activity in vivo) and also transduce natural killer cells, myeloid cells and induced pluripotent stem cells with bi-specific CARs, kill-switch CARs and synthetic T-cell receptors.

工程化改造細胞以用於過繼性療法時，必須克服細胞存活率、外源基因遞送效率、外源基因表現維持時間以及基因體整合穩定性等多重限制。在此，我們報導了一種基因遞送系統，該系統結合以信使 RNA（mRNA）編碼的 Sleeping Beauty（SB）轉位酶，以及利用載有目標外源基因之 SB 轉位子的腺相關病毒（AAV），以媒介外源基因的永久整合。相較於慢病毒載體，以及轉位子質體 DNA 或微環 DNA（minicircle DNA）的電穿孔技術，我們命名為 MAJESTIC（即『mRNA AAV–SB 聯合工程化穩定治療性免疫細胞』，mRNA AAV–SB joint engineering of stable therapeutic immune cells）的基因遞送系統，不僅能延長外源基因的表現時間，還具有更高的外源基因表現量、治療細胞產率與細胞存活率。MAJESTIC 能將嵌合抗原受體（CAR）遞送至 T 細胞中（我們證實其在體內具有強大的抗腫瘤活性），亦能將雙特異性 CAR、具自殺開關（kill-switch）的 CAR 以及合成 T 細胞受體（TCR）轉導至自然殺手細胞（NK 細胞）、骨髓系細胞與誘導性多潛能幹細胞（iPSC）。

Cellular immunotherapy involves the administration of ‘living drugs’ : genetically modified immune cells that can proliferate, adapt to their environment , engage surrounding cells and elicit dynamic responses that directly or indirectly target tumour cells for destruction 1 . Adoptive cell transfer is one type of cellular immunotherapy, and it involves the transfer of cells that directly target tumour cells in the patient 2 . A notable adoptive cell transfer approach is chimeric antigen receptor (CAR) T-cell therapy , in which T cells are engineered to express a synthetic membrane receptor specific for a tumour antigen . CAR T-cell therapy has had a remarkable effect in patients with certain haematological malignancies 3,4 , with five CAR T-cell products currently approved by the US Food and Drug Administration for the treatment of multiple myeloma and B-cell malignancies 5 . To tackle the myriad challenges that different tumours and tumour environments present, multiple cell-based therapies besides CAR T cells have been generated, such as tumour infiltrating lymphocytes 6 , T-cell-receptor engineered T cells (TCR-T cells) 7,8 , CAR natural killer (CAR-NK) cells 9–15 , CAR macrophages (CAR-MAs) 16,17 and human induced pluripotent stem cell (iPSC)-derived therapeutic immune cells 15,17,18 . Additional components have been added to CAR constructs to enhance therapeutic efficacy or safety, such as kill-switch CARs that can be depleted upon administration of a drug in the case of deleterious CAR toxicity 19 , or tandem CARs that can target two different antigens 20 . A vital part of the implementation of such cellular immunotherapies is the therapeutic cell generation process: whether and how stably engineered therapeutic immune cells can be efficiently generated has a critical impact on cell therapy 21 .

細胞免疫療法是透過投予『活體藥物』（living drugs）進行治療：這些經基因改造的免疫細胞能夠增殖、適應周遭環境、與周圍細胞相互作用，並誘發動態反應以直接或間接鎖定並消滅腫瘤細胞。過繼性細胞輸入（adoptive cell transfer）為細胞免疫療法的一種形式，是將能直接鎖定患者體內腫瘤細胞的免疫細胞輸注回病患體內。其中一項備受矚目的過繼性細胞輸入療法為嵌合抗原受體（CAR）T 細胞療法，其將 T 細胞工程化改造，使其表現專一性辨識腫瘤抗原的人工合成膜受體。CAR-T 細胞療法在特定血液惡性腫瘤患者中展現了顯著療效，目前已有五款 CAR-T 細胞產品獲美國食品藥物管理局（FDA）核准用於治療多發性骨髓瘤及 B 細胞惡性腫瘤。為了應對不同腫瘤與腫瘤微環境所帶來的重重挑戰，除了 CAR-T 細胞外，科學家亦開發了多種細胞療法，例如腫瘤浸潤淋巴球（TIL）、T 細胞受體基因工程 T 細胞（TCR-T 細胞）、CAR 自然殺手細胞（CAR-NK 細胞）、CAR 巨噬細胞（CAR-MA），以及人類誘導性多潛能幹細胞（iPSC）分化而來的治療性免疫細胞。此外，研究人員也在 CAR 建構體中導入其他功能性組件以提升療效或安全性，例如在發生嚴重的 CAR 毒性時，可透過投予藥物將細胞清除的自殺開關（kill-switch）CAR，或是能夠同時鎖定兩種不同抗原的串聯 CAR（tandem CAR）。落實此類細胞免疫療法的關鍵在於治療細胞的製備流程：能否高效且穩定地製備出工程化治療性免疫細胞，對細胞療法的成效具有決定性的影響。

The majority of current CAR T cells used in clinical trials were generated using γ-retroviruses or lentiviruses for gene transfer . However, several limitations of this family of viral vectors exist. For example, transgene expression may be silenced or dampened 22 . A key limitation of γ-retroviruses specifically is their preference of integration into promoters of active genes 23 , including proto-oncogenes, as observed in a clinical trial 24–26 . Genomic studies indeed have found that the insertion profile of γ-retroviruses is associated with a higher likelihood of oncogenic transformation 21 . Human immunodeficiency virus-derived lentiviral vectors are considered safer than γ-retroviral vectors, on the basis of current studies 27 , but their pathogenic origin and biosafety level (BSL) 2 or 2+ classification still warrant caution.

目前臨床試驗中使用的大多數 CAR-T 細胞，皆是利用 γ-反轉錄病毒（γ-retrovirus）或慢病毒（lentivirus）進行基因轉移而製備。然而，這類病毒載體仍存在若干限制。例如，外源基因的表現可能會發生基因靜默或減弱。特別是 γ-反轉錄病毒的一項主要限制，在於它傾向整合至活性基因的啟動子區域，包括原致癌基因（proto-oncogene），這在先前的臨床試驗中即曾觀察到。基因體學研究亦確實發現，γ-反轉錄病毒的插入特性與較高的致癌轉化風險密切相關。根據現有研究，源自人類免疫缺乏病毒（HIV）的慢病毒載體雖然被認為比 γ-反轉錄病毒載體安全，但其病原體來源以及生物安全第二等級（BSL-2 或 BSL-2+）的管制分類，依然值得審慎以對。

An adeno-associated virus (AAV) is a single-stranded DNA virus . An AAV is commonly used in gene therapy and is considered a safer vector 28 (consistent with its BSL-1 classification). However, an AAV alone is not an ideal CAR carrier, as it is non-integrating and CAR expression is thus rapidly diluted during T-cell expansion . Although an AAV can serve as a template for the efficient generation of stably integrated CAR T cells 29,30 , such strategies require genome editing via tools such as clustered regularly interspaced short palindromic repeats (CRISPR)/CRISPR-associated proteins (Cas). Recent studies 31–33 have shown chromosomal rearrangement or loss following CRISPR/Cas9-mediated genome editing.

腺相關病毒（AAV）為單股 DNA 病毒，廣泛應用於基因治療領域，且被視為相對安全的載體（符合其生物安全第一等級 BSL-1 的分類）。然而，單靠 AAV 本身並非理想的 CAR 載體，因為它不具整合能力，在 T 細胞擴增過程中 CAR 的表現會迅速被稀釋。儘管 AAV 能作為模板以高效產生穩定整合的 CAR-T 細胞，但此類策略須仰賴如常間隔成簇規律間隔短回文重複序列及其相關蛋白（CRISPR/Cas）等工具進行基因體編輯。近期的研究顯示，CRISPR/Cas9 媒介的基因體編輯可能會導致染色體重排或缺失。

All current non-viral cell therapy approaches also have their limitations. Messenger RNA (mRNA) electroporation is another CAR generation strategy, but the duration of CAR expression is extremely short, owing to the instability of mRNA 21 . Transposon systems such as PiggyBac 34,35 and Sleeping Beauty (SB) 36 can be used to directly integrate DNA sequences into the genome ; this is an advantage over lentiviruses and retroviruses, which rely on the relatively error-prone reverse transcriptase enzyme to convert RNA into DNA 37 . Transposons are also attractive for their non-pathogenic origin 21 . However, current transposon/transposase approaches for therapeutic cell generation rely predominantly on DNA electroporation or transfection of plasmids or minicircles (MCs), for which efficiency of delivery varies between different studies, and cellular toxicity is usually high 36,38–41 . In addition, repeated transposon mobilization by transposase may lead to continuous risks of insertional mutagenesis or local chromosomal rearrangements 42 . As it stands, all current existing cell therapy engineering approaches, both viral and non-viral, have important limitations . Our goal is to develop a non-CRISPR gene-delivery system that is capable of generating stably integrated therapeutic immune cells and that (1) achieves efficient genomic integration without reliance on retroviruses or lentiviruses, (2) theoretically limits the extent of transposon mobilization, (3) achieves higher viability compared with current methods and (4) is independent of gene editing. Here we developed a prototype of such a system, MAJESTIC (for ‘mRNA AAV–SB joint engineering of stable therapeutic immune cells’), which combines the merits of mRNA, AAV vector and transposon into one composite system . In MAJESTIC, the mRNA component encodes a transposase that mediates a pulse of genomic integration of the SB transposon , which carries genes of interest and is embedded inside the AAV vector. Plasmid DNA is more stable than mRNA, and each copy may produce multiple copies of mRNA 43 ; thus, supplying the transposase as mRNA may limit remobilization and subsequent chromosomal rearrangement in principle .

目前所有非病毒的細胞治療方法也各有其限制。信使 RNA（mRNA）電穿孔是另一種製備 CAR 的策略，然而由於 mRNA 本身不穩定，CAR 表現的維持時間極為短暫。像 PiggyBac 與 Sleeping Beauty（SB）這類的轉位子系統可直接將 DNA 序列整合至基因體中；慢病毒與反轉錄病毒仰賴相對容易出錯的反轉錄酶將 RNA 轉化為 DNA，相較之下轉位子系統更具優勢。此外，轉位子源自非病原體，這也是其吸引人之處。然而，目前用於製備治療細胞的轉位子／轉位酶方法，主要仰賴質體或微環（MC）的 DNA 電穿孔或轉染，其遞送效率在各研究間差異甚大，且細胞毒性通常偏高。此外，轉位酶重複引發轉位子動員，可能會持續帶來插入突變或局部染色體重排的風險。綜上所述，現行無論是病毒性或非病毒性的細胞治療工程方法，皆存在顯著的限制。我們的目標是開發一套非 CRISPR 的基因遞送系統，能夠產生穩定整合的治療性免疫細胞，並且：(1) 無需仰賴反轉錄病毒或慢病毒即可實現高效基因體整合、(2) 在理論上能限制轉位子動員的程度、(3) 相較於現有方法具有更高的細胞存活率，以及 (4) 完全不依賴基因編輯。在此，我們開發了該系統的原型，命名為 MAJESTIC（即『mRNA AAV–SB 聯合工程化穩定治療性免疫細胞』，mRNA AAV–SB joint engineering of stable therapeutic immune cells），將 mRNA、AAV 載體與轉位子的優勢整合至單一複合系統中。在 MAJESTIC 中，mRNA 構件負責編碼轉位酶，以脈衝式短暫作用驅動 SB 轉位子的基因體整合，而該 SB 轉位子則攜帶目標基因並封裝於 AAV 載體內。質體 DNA 較 mRNA 穩定，且每個質體分子皆可產生多個 mRNA；因此，理論上改以 mRNA 形式提供轉位酶，能限制轉位子的二次動員及隨後的染色體重排。

We tested this system in standard laboratory settings , alone and side by side with conventional gene-delivery systems , such as lentiviral vector or DNA transposons including plasmid DNA and MC DNA electroporation, measuring transduction efficiency, cell viability, therapeutic cell yield and the stability of transgene expression . We also demonstrated the system’s versatility for engineering different cell-therapy constructs, such as canonical CAR, bi-specific CAR, kill-switch CAR and synthetic TCR, and for therapeutic cell engineering of various immune cell types, including T cells, NK cells, iPSCs and cells in the myeloid lineage .

我們在標準實驗室環境下測試了該系統，除了單獨評估外，亦與傳統基因遞送系統（如慢病毒載體，以及包含質體 DNA 與 MC DNA 電穿孔的 DNA 轉位子系統）進行平行對照實驗，測量轉導效率、細胞存活率、治療細胞產率與外源基因表現的穩定性。此外，我們亦證實該系統具有廣泛的應用彈性，可用於建構各類細胞治療分子——如典型 CAR、雙特異性 CAR、具自殺開關的 CAR 及合成 TCR，並適用於多種免疫細胞類型的治療性工程改造，包括 T 細胞、NK 細胞、iPSC 以及骨髓系譜細胞。

## Results

研究結果

### Establishment of the MAJESTIC system and CAR T-cell generation

MAJESTIC 系統之建立與 CAR-T 細胞製備

![Fig. 1](figures/Figure_1.png)

*Fig. 1 | Development of MAJESTIC, a composite mRNA:AAV-SB system for highly efficient generation of therapeutic immune cells. a, Schematics of the hybrid AAV-SB construct , SB100X mRNA electroporation and CAR T/NK/macrophage/iPSC generation. b, Representative flow cytometry plots of human CD4 (gated for CD3+CD8− cells) AAV-SB-CD22.CAR T cells. Human CD3 T cells were first electroporated with SB100X mRNA, then transduced with a titration series of AAV-SB-CD22.CAR virus . CAR expression levels were evaluated at various time points from day 3 to day 14. c, Representative flow cytometry plots of human CD8 (gated for CD3+CD8+ cells) AAV-SB-CD22.CAR T cells. Human CD3 T cells were first electroporated with SB100X mRNA, then transduced with a titration series of AAV-SB-CD22.CAR virus. Data were collected at several time points from day 3 to day 14. d, Representative flow cytometry plots of AAV-SB-CD22.CAR and AAV-SB-BCMA.CAR T cells after cancer stimulation. e, Schematic representation of various AAV-SB-CD22.CAR transduction time points relative to SB100X mRNA electroporation. f, Representative flow cytometry plots of CD22.CAR T cells quantifying CAR-percentages of CD4 (top) and CD8 (bottom) T cells which were transduced with AAV-SB-CD22.CAR virus at various time points relative to when SB100X mRNA electroporation occurred (at 0 h). In this figure, for optimization of conditions, each assay was done with one donor with three technical replicates. Donor 2 T cells were used in this figure. Cells were not purified for CD8/CD4 populations before electroporation.*

![Extended Data Fig. 1](figures/Extended_Data_Figure_1.png)

*Extended Data Fig. 1 | MAJESTIC CAR generation and optimization. a, Schematic of AAV-SB-CD22.CAR, AAV-SB-BCMA.CAR, and SB100X constructs and key procedures: mRNA in vitro transcription , AAV production, mRNA electroporation, flow cytometry, and kill assay. b, Representative flow cytometry plots of AAV-SB-BCMA.CAR CD4 (left) and CD8 (right) T cells show the percentage of CAR-expressing cells. CD4 cells are defined as CD3+ and CD8− cells. c, Quantification of CD22.CAR T cell ratio of (Fig. 1b, c). d, Quantification of BCMA.CAR T ratio in human CD4 and CD8 T cells. In this figure, for optimization of conditions, each assay was done with one donor with three technical replicates. Donor 2 T cells were used in this figure.*

The MAJESTIC system has two core components: (1) the AAV-SB vector carrying desired cell therapy transgenes (AAV-SB-CTx) and (2) mRNA encoding the SB100X transposase (mRNA-transposase) (Fig. 1a). To generate the AAV-SB-CTx plasmid, we first established the AAV-SB plasmid by cloning the SB transposon, which is flanked by inverted repeats and direct repeats (IR/DR) , in between the inverted terminal repeats (ITRs) of the AAV plasmid backbone 44 . Into this chimeric AAV-SB backbone , single single-chain fragment variable (scFv) CAR, tandem scFv CAR, TCR and suicide-gene CAR (CAR.iCasp9) constructs were cloned (Fig. 1a and Extended Data Fig. 1a). The hyperactive SB transposase SB100X 45 was delivered to cells via mRNA electroporation to facilitate genomic integration of the SB transposon construct, which was delivered via AAV transduction (Fig. 1a). Importantly, this two-component design achieves integration of the SB transposon while limiting remobilization compared with that for plasmid transfection because the mRNA encoding the transposase is in principle less stable than plasmid DNA transposase .

MAJESTIC 系統包含兩大核心構件：(1) 攜帶目標細胞治療外源基因的 AAV-SB 載體（AAV-SB-CTx），以及 (2) 編碼 SB100X 轉位酶的 mRNA（mRNA-transposase）（圖 1a）。為建構 AAV-SB-CTx 質體，我們首先將兩側帶有反向重複序列與直接重複序列（IR/DR）的 SB 轉位子，選殖至 AAV 質體骨架的反向末端重複序列（ITR）之間，從而構建出 AAV-SB 質體。接著將單一單鏈可變片段（scFv）CAR、串聯 scFv CAR、TCR 及帶有自殺基因的 CAR（CAR.iCasp9）建構體選殖至此嵌合 AAV-SB 骨架中（圖 1a 與延伸數據圖 1a）。超活性 SB 轉位酶 SB100X 則是透過 mRNA 電穿孔遞送至細胞內，以促進由 AAV 轉導遞送之 SB 轉位子建構體的基因體整合（圖 1a）。更重要的是，相較於質體轉染，此雙組件設計既能實現 SB 轉位子的整合，又能限制其再次動員，這是因為編碼轉位酶的 mRNA 在原則上遠不如編碼轉位酶的質體 DNA 穩定。

We first examined the feasibility of this system for CAR T-cell generation. We electroporated human CD4 and CD8 T cells with SB100X mRNA, then transduced them with a titration series of AAV-SB-CD22.CAR virus (Extended Data Fig. 1a), using multiplicities of infection (MOIs) of 1 × 10 3 , 1 × 10 4 and 1 × 10 5 (Fig. 1b,c). We then monitored CD22.CAR expression via flow cytometry from day 3 to day 14 . CD22.CAR-positive ratio correlated positively with virus titre, and CAR constructs were stably expressed in all time points tested. On day 14, for MOIs of 1 × 10 3 , 1 × 10 4 and 1 × 10 5 , respectively, 21.8%, 53.9% and 60.3% of the total CD4 T-cell population were CAR positive (Fig. 1b and Extended Data Fig. 1c), and 17.8%, 39.2% and 48.7% of CD8 T cells were CAR positive (Fig. 1c and Extended Data Fig. 1c). We next tested a different CAR transgene, a B-cell maturation antigen (BCMA)-targeting CAR on day 5, and at an MOI of 1 × 10 5 , 35.6% and 32% of CD4 and CD8 T cells were BCMA.CAR positive, respectively (Extended Data Fig. 1b,d). Furthermore, T cells in the AAV-SB-CAR condition can be quickly enriched for CAR-positive cells to nearly a pure CAR population following one-time antigen-specific cancer cell stimulation (day 12 post-stimulation), where CD22.CAR+ and BCMA. CAR+ T cells were 99.1% and 94.5% of cell populations, respectively (Fig. 1d). These titration and condition-optimization experiments suggested that the MAJESTIC system can efficiently generate stable CAR T cells from a single human donor .

我們首先探討利用此系統製備 CAR T 細胞的可行性。我們將 SB100X mRNA 以電穿孔送入人類 CD4 與 CD8 T 細胞，接著以感染複數（MOI）分別為 1 × 10 3、1 × 10 4 及 1 × 10 5 的一系列 AAV-SB-CD22.CAR 病毒進行梯度轉導（延伸數據圖 1a、圖 1b,c）。隨後我們自第 3 天至第 14 天以流式細胞儀監測 CD22.CAR 的表現。結果顯示 CD22.CAR 陽性率與病毒效價呈正相關，且在所有測試時間點 CAR 建構體均能穩定表現。至第 14 天時，在 MOI 分別為 1 × 10 3、1 × 10 4 及 1 × 10 5 下，CD4 T 細胞族群中 CAR 陽性比例分別達到 21.8%、53.9% 與 60.3%（圖 1b 與延伸數據圖 1c）；CD8 T 細胞中則分別有 17.8%、39.2% 與 48.7% 為 CAR 陽性（圖 1c 與延伸數據圖 1c）。接著我們在第 5 天測試了另一種 CAR 轉殖基因——標靶 B 細胞成熟抗原（BCMA）的 CAR；在 MOI 為 1 × 10 5 時，CD4 與 CD8 T 細胞的 BCMA.CAR 陽性率分別為 35.6% 與 32%（延伸數據圖 1b,d）。此外，AAV-SB-CAR 條件下的 T 細胞在經單次抗原特異性癌細胞刺激後（刺激後第 12 天），即可迅速富集 CAR 陽性細胞至接近純化的 CAR 族群，其中 CD22.CAR+ 與 BCMA.CAR+ T 細胞比例分別達到 99.1% 與 94.5%（圖 1d）。這些滴定與條件最佳化實驗證實，MAJESTIC 系統能自單一人類捐贈者高效製備出穩定的 CAR T 細胞。

![Extended Data Fig. 2](figures/Extended_Data_Figure_2.png)

*Extended Data Fig. 2 | Timepoint optimization, SB100X transposase mRNA titration, and MAJESTIC CAR T yield. a, Quantification of CD22.CAR T cell ratio for CD4 T cells that were transduced with AAV-SB-CD22.CAR virus at various time points. b, Quantification of CD22.CAR T cell ratio for CD8 T cells that were transduced with AAV-SB-CD22.CAR virus at various time points. c-d, Representative flow cytometry plots of CD22.CAR T cells produced via AAV-SB and a titrated serial of SB100X mRNA. (c) CD8 T cells. (d) CD4 T cells. e, Quantification of the cell viability of CD8 T cells. f, Quantification of CAR T cells. g, Flow cytometry plots of CAR T cell ratios before and after sorting. h, CD22.CAR T cell yield quantification ( yield = total viable cell count x CAR-positive percentage ). Cells were split into 3 technical replicates after electroporation. Yield is calculated for each technical replicate separately. i, CAR+ T cell generation efficiency (CAR+%) of MAJESTIC using Neon and Maxcyte approaches. In this figure, for optimization of conditions, each assay was done with one donor with three technical replicates. Donor 2 and donor 0286 T cells were used in this figure.*

Next, we surveyed the optimal time point(s) for AAV-SB-CTx viral transduction relative to SB100X mRNA electroporation . Setting SB100X mRNA electroporation as the 0 h time point, we transduced cells with AAV-SB-CTx along a series of time points between −4h and 4 h (Fig. 1e). We observed that the AAV-only group showed low CAR expression, although notable over the no-virus control background, potentially because of the transient expression of AAV (Fig. 1f and Extended Data Fig. 2a). In contrast, the MAJESTIC (AAV-SB-CTx) group has substantially higher CAR expression (Fig. 1f and Extended Data Fig. 2a). While the time points have similarly high CAR+ rates, the −4 h time point (that is, AAV-SB-CTx transduction 4 h before mRNA-SB100X electroporation) appeared to be the most efficient numerically , which was true for both CD4 and CD8 T cells (Fig. 1f and Extended Data Fig. 2a,b). For practical convenience, we used a time point of 0–1 h for all experiments moving forward , because the efficiency differences between AAV transduction time points are moderate .

接著，我們探討了相對於 SB100X mRNA 電穿孔，AAV-SB-CTx 病毒轉導的最佳時間點。我們將 SB100X mRNA 電穿孔的時間點設定為 0 h，並在 −4 h 至 4 h 之間的一系列時間點加入 AAV-SB-CTx 轉導細胞（圖 1e）。我們觀察到，僅給予 AAV 組的 CAR 表現量雖顯著高於無病毒對照組背景，但整體仍偏低，這可能是源於 AAV 的暫時性表現（圖 1f 與延伸數據圖 2a）。相較之下，MAJESTIC（AAV-SB-CTx）組的 CAR 表現量則顯著提升（圖 1f 與延伸數據圖 2a）。儘管各時間點均具備相當高的 CAR+ 比例，但就數值而言，以 −4 h 時間點（即在 mRNA-SB100X 電穿孔前 4 小時進行 AAV-SB-CTx 轉導）的效率最高，此現象在 CD4 與 CD8 T 細胞中皆然（圖 1f 與延伸數據圖 2a,b）。考量操作上的便利性，且各 AAV 轉導時間點之間的效率差異適中，我們在後續實驗中均採用 0–1 h 的時間點。

![Fig. 2](figures/Figure_2.png)

*Fig. 2 | Comparison between MAJESTIC and conventional CAR T-cell generation approaches. a, Representative flow cytometry plots of CD8 and CD4 CD22.CAR T cells were produced via AAV-SB and a titrated series of SB100X mRNA. b, Representative flow cytometry plots measuring the viability of CD8 T cells. 7-AAD staining was performed to measure cell viability after mRNA electroporation, plasmid DNA electroporation and lentivirus transduction . Media were changed 1 day after electroporation to remove the virus. c, Representative flow cytometry plots of human CD8 T cells transduced with AAV-SB-CD22.CAR virus (MOI = 1 × 10 5 and 5 × 10 5 ), transduced with CD22.CAR lentivirus (MOI = 1 and 10) or electroporated with plasmid DNA (1 μg = 0.5 μg transposon plasmid + 0.5 μg transposase plasmid) at three time points. In this figure, each assay was done with one donor with at least three technical replicates, donor 0286 T cells were used in this figure.*

We then examined the optimal concentration of SB100X transposase . We titrated SB100X mRNA concentration by using a fixed amount of virus (MOI = 1 × 10 5 ) and varying amounts of mRNA (Fig. 2a and Extended Data Fig. 2c,d). Both CD4 and CD8 T cells electroporated with 1 μg mRNA per 2 × 10 6 T cells yielded around 40% CAR-positive T cells. The CAR ratio is higher with 2 μg compared with 1 μg mRNA in both CD4 and CD8 T cells; beyond 2 μg of mRNA the CAR ratio appeared to be saturated (Fig. 2a and Extended Data Fig. 2c,d). We used a ratio of 2 μg of mRNA per 2 × 10 6 cells hereafter.

隨後我們探討了 SB100X 轉位酶的最佳濃度。我們固定病毒量（MOI = 1 × 10 5），並以不同用量的 mRNA 進行 SB100X mRNA 濃度滴定（圖 2a 與延伸數據圖 2c,d）。每 2 × 10 6 顆 T 細胞以 1 μg mRNA 進行電穿孔時，CD4 與 CD8 T 細胞均可產生約 40% 的 CAR 陽性 T 細胞。在 CD4 與 CD8 T 細胞中，使用 2 μg mRNA 的 CAR 比例均高於 1 μg；超過 2 μg mRNA 後，CAR 比例則趨於飽和（圖 2a 與延伸數據圖 2c,d）。因此我們在後續實驗中統一採用每 2 × 10 6 顆細胞使用 2 μg mRNA 的比例。

### MAJESTIC system produces stable and functional CAR T cells

MAJESTIC 系統可製備穩定且具功能之 CAR T 細胞

We then compared CAR T-cell generation with the MAJESTIC system to lentiviral vector and SB transposon and transposase plasmid DNA electroporation approaches . It is difficult to uniformly compare these methods, as the underlying principles for each method differ. However, we still sought to systematically evaluate the performance of each method in parallel under standard laboratory settings (Methods). It is important to note that for AAV, the functional MOI (in transduction units) is usually 3–4 orders of magnitude lower than that of genomic MOI (in genome copies) 46 ; therefore, in our experiments we used AAV genomic MOIs between 1 × 10 4 and 5 × 10 5 . We used lentiviral MOIs between 1 and 10, according to current standards for lentiviral CAR T cells in the literature 47 . For DNA-plasmid electroporation, we used 1–4 μg total DNA per 1 × 10 6 cells, which is similar to the range of concentrations tested previously 38,48 .

接著，我們將 MAJESTIC 系統製備 CAR T 細胞的效果，與慢病毒載體以及 SB 轉位子／轉位酶質體 DNA 電穿孔法進行比較。由於各方法的作用機制不同，難以進行齊頭式的直接比較；然而，我們仍致力於在標準實驗室條件下（Methods）同時且系統性地評估各方法的表現。值得注意的是，對 AAV 而言，其功能性 MOI（以轉導單位計）通常比基因組 MOI（以基因組拷貝數計）低 3 至 4 個數量級；因此在我們的實驗中，AAV 基因組 MOI 採用介於 1 × 10 4 至 5 × 10 5 之間。慢病毒部分，我們參考目前文獻中製備慢病毒 CAR T 細胞的常規標準，採用介於 1 至 10 的 MOI。對於質體 DNA 電穿孔，我們以每 1 × 10 6 顆細胞使用 1–4 μg 的總 DNA 量，此濃度範圍與先前研究所測試者相仿。

After CAR T-cell generation with all three systems (MAJESTIC, lentivirus and SB transposon plasmid electroporation), we first determined cell viability via 7-Aminoactinomycin D (7-AAD) staining 48 h after electroporation . Flow cytometry results showed that the MAJESTIC (AAV-SB-CD22.CAR + SB100X-mRNA) groups had viability above 85% . Lenti-CD22.CAR cells were over 90% viable at an MOI of 1 but only about 75% viable at a higher MOI of 10 (Fig. 2b and Extended Data Fig. 2e). Cells electroporated with plasmid DNA showed lower viability: 75% and 70% for 1 μg and 2 μg of plasmid DNA, respectively (Fig. 2b and Extended Data Fig. 2e). Under these conditions, flow cytometry on day 4 revealed that Lenti-CD22.CAR at a high MOI (MOI = 10) yielded 21% CD22.CAR-positive CD8 T cells and only 4.32% at a low MOI (MOI = 1) (Fig. 2c). Even lower CAR-positive population percentages were observed for the plasmid DNA electroporation groups (4.56% at 1 μg and 7.96% at 2 μg) compared with lentivirus (Fig. 2c). Substantially higher CAR expression was observed in the MAJESTIC groups, with 30.1% (MOI = 1 × 10 5 ) and 37.1% (MOI = 5 × 10 5 ) CD22.CAR-positive T cells (Fig. 2c). We proceeded to monitor the stability of CAR-positive T cell populations by examining CD22.CAR T populations on day 7 and day 14 by flow cytometry. CAR-positive populations were largely stable in the MAJESTIC groups but substantially declined in the lentivirus and plasmid groups (Fig. 2c and Extended Data Fig. 2f).

利用這三種系統（MAJESTIC、慢病毒及 SB 轉位子質體電穿孔）製備 CAR T 細胞後，我們首先在電穿孔後 48 小時透過 7-胺基放線菌素 D（7-AAD）染色測定細胞存活率。流式細胞分析結果顯示，MAJESTIC（AAV-SB-CD22.CAR + SB100X-mRNA）組的存活率超過 85%。Lenti-CD22.CAR 細胞在 MOI 為 1 時存活率超過 90%，但在較高的 MOI 為 10 時存活率僅約 75%（圖 2b 與延伸數據圖 2e）。經質體 DNA 電穿孔的細胞存活率更低：使用 1 μg 與 2 μg 質體 DNA 時存活率分別為 75% 與 70%（圖 2b 與延伸數據圖 2e）。在這些條件下，第 4 天的流式細胞分析顯示，高 MOI（MOI = 10）的 Lenti-CD22.CAR 產生了 21% 的 CD22.CAR 陽性 CD8 T 細胞，而低 MOI（MOI = 1）下僅有 4.32%（圖 2c）。與慢病毒組相比，質體 DNA 電穿孔組的 CAR 陽性細胞百分比更低（1 μg 時為 4.56%，2 μg 時為 7.96%）（圖 2c）。相較之下，MAJESTIC 組展現出顯著較高的 CAR 表現量，CD22.CAR 陽性 T 細胞比例分別達到 30.1%（MOI = 1 × 10 5）與 37.1%（MOI = 5 × 10 5）（圖 2c）。我們進一步藉由流式細胞儀在第 7 天與第 14 天檢測 CD22.CAR T 細胞族群，以追蹤 CAR 陽性 T 細胞族群的穩定性。結果顯示，MAJESTIC 組的 CAR 陽性族群大體維持穩定，而慢病毒組與質體組則大幅下滑（圖 2c 與延伸數據圖 2f）。

We performed another experiment to specifically analyse the phenomenon that Lenti-CAR% declined across time in culture. After viral transduction and/or electroporation, we sorted Lenti-CAR and MAJESTIC-CAR T cells on day 2. Both normal Lenti-CD22.CAR and spin-infected Lenti-CD22.CAR groups showed reduction of CAR+ percentages by day 5 (68.3% and 61.3%), falling even further by day 13 (52% and 43%). MAJESTIC-CAR T cells maintained a stable CAR+ ratio of around 85% (89.3% right after sorting) (Extended Data Fig. 2g). Although it is not entirely certain how lentiviral CAR ratios decline, it has been known that lentivirus transgenes can often get silenced 22,49 , potentially leading to reduced CAR percentages. CAR T-cell yield is an important joint outcome of viability, efficiency and proliferation (yield = CAR positive percentage × total live cell count ), all of which can be affected by the cell states post CAR transgene delivery. We estimated the yield on days 5, 9 and 14. As a result, starting from approximately equal quantities of human CD8 T cells, the yields of CAR+ T cells from the MAJESTIC groups were much higher than those of lentivirus and of plasmid electroporation (that is, 4.5 times and 73.7 times higher, comparing high dose conditions, respectively) (Extended Data Fig. 2h). These data suggested that, in the laboratory settings specified (Methods), the MAJESTIC system is much more efficient in generating viable and stable CAR T cells than lentiviral or DNA transposon electroporation approaches . Moreover, we also tested MAJESTIC using the Maxcyte electroporation approach : the procedure of MAJESTIC using both Neon and Maxcyte electroporators for introduction of the SB transposase (SB100X) mRNA component into cells yielded CAR percentages of over 36% (Extended Data Fig. 2i), suggesting that MAJESTIC is not limited to one electroporation approach .

我們另行開展了一項實驗，專門探討 Lenti-CAR% 在培養過程中隨時間下降的現象。在病毒轉導及／或電穿孔後，我們於第 2 天對 Lenti-CAR 與 MAJESTIC-CAR T 細胞進行分選。常規 Lenti-CD22.CAR 組與離心感染（spin-infected）的 Lenti-CD22.CAR 組在第 5 天時 CAR+ 比例均出現下降（分別降至 68.3% 與 61.3%），至第 13 天更進一步下滑（52% 與 43%）。相較之下，MAJESTIC-CAR T 細胞則維持約 85% 的穩定 CAR+ 比例（分選甫完成時為 89.3%）（延伸數據圖 2g）。儘管慢病毒 CAR 比例下降的確切機制尚未完全釐清，但已知慢病毒轉殖基因常會發生基因靜默，這可能是導致 CAR 百分比降低的原因。CAR T 細胞產量是存活率、製備效率與細胞增殖能力的綜合體現（產量 = CAR 陽性百分比 × 活細胞總數），而這些指標均可能受到 CAR 轉殖基因遞送後的細胞狀態所影響。我們評估了第 5、9 及 14 天的產量；結果顯示，在起始人類 CD8 T 細胞數量大致相等的情況下，MAJESTIC 組所獲得的 CAR+ T 細胞產量遠高於慢病毒組與質體電穿孔組（在高劑量條件下相比，分別高出 4.5 倍與 73.7 倍）（延伸數據圖 2h）。這些數據表明，在特定的實驗室條件下（Methods），MAJESTIC 系統在製備具活性且穩定的 CAR T 細胞方面，效率遠優於慢病毒或 DNA 轉位子電穿孔方法。此外，我們亦測試了採用 Maxcyte 電穿孔系統的 MAJESTIC：利用 Neon 與 Maxcyte 電穿孔儀將 SB 轉位酶（SB100X）mRNA 組分導入細胞的 MAJESTIC 流程，均獲得了超過 36% 的 CAR 陽性比例（延伸數據圖 2i），顯示 MAJESTIC 並不侷限於單一電穿孔技術。

### Characterization of CAR T cells generated by MAJESTIC

MAJESTIC 製備之 CAR T 細胞特性分析

![Extended Data Fig. 3](figures/Extended_Data_Figure_3.png)

*Extended Data Fig. 3 | Vector-copy-number quantification, immune-marker profiling, and functionality testing of MAJESTIC-produced CD8 CAR T cells. a-c, Vector copy number (VCN) quantification of MAJESTIC-manufactured CAR-T cells . Purified CAR T cells were collected for DNA extraction after three weeks of mRNA electroporation and viral transduction. (a) left arm probe, (b) right arm probe , (c) left panel: left arm probe, right panel: right arm probe. d, SB100X transposase excision efficiency evaluation . Left panel: left arm probe, right panel: right arm probe. e, Cytolysis analysis of NAML6-GL (NAML6 with GFP and luciferase reporters) cancer cells that were co-cultured with Lenti-CD22.CAR and AAV-SB-CD22.CAR T cells . CAR-Ts were seeded at various effector:target (E:T) ratios , and luciferase imaging was performed at two time points (16h and 40h). f, Cytolysis analysis of MM.1R-GL (MM.1R with GFP and luciferase reporters) cancer cells that were co-cultured with Lenti-BCMA.CAR and AAV-SB-BCMA.CAR T cells. CAR-Ts were seeded at various effector : target (E:T) ratios, and luciferase imaging was performed at two time points (16h and 40h). g, Exhaustion and memory marker expression in CD22-CAR and HER2-CAR T cells before and post transfection . Unpaired t tests were performed to evaluate statistical significance . h, Bioluminescent density of NSG mice that were injected with NALM6-GL cancer cells and with CD22-CAR therapy (n = 7 mice per group). i, Quantification of total luminescence for (h). n = 7 mice. Two-way ANOVA with multiple comparisons tests was performed to evaluate statistical significance . j, Survival curve of NALM6-GL-induced leukemia-bearing NSG mice that treated with PBS, untreated CD8 T cells , and AAV-SB-CD22.CAR T cells. Log-rank (Mantel-Cox) tests were performed to evaluate statistical significance . Donor 0007, 4003, 5003, 003C, 0286 T cells were used in this figure. Significance notes: ns - not significant ; * p < 0.05, ** p < 0.01, *** p < 0.001, **** p < 0.0001 .*

We then sought to estimate the vector copy number (VCN) of CAR transgenes per cell in CAR T cells generated by MAJESTIC, choosing to use a later time point (day 21) with the aim to measure stable transgenes . Using a standard approach similar to others in the field 50 (Methods), we estimated the VCN of MAJESTIC- and MC-SB + SB100X mRNA-generated CD22 CAR T cells in four different human donors. The data showed that, under this experimental condition, the AAV-only group shows an average VCN of approximately 1 . This detected background level could be caused by prolonged episomal persistence of the AAV vector and/or random genomic integration of the AAV vector DNA . The MC-SB + SB100X mRNA group had a VCN of approximately 1–9 copies per cell. The MAJESTIC group was observed with VCNs of approximately 1–4 copies per cell (Extended Data Fig. 3a–c). VCN measurement using both left arm and right arm probes showed consistent results (Extended Data Fig. 3a–c). We also quantified excision circles as a proxy for the excision efficiency of the SB100X transposase . AAV-SB-CAR constructs were substantially processed after 1 day of SB100X mRNA electroporation . We used quantitative PCR (qPCR) primers amplifying the junction between the AAV arms and SB arms , for both the left and right sides separately to verify the assay . In amplifying the left arm, excision efficiency was around 55% on day 2 and 36% on day 3 (Extended Data Fig. 3d). With the right arm, excision efficiency was consistent, at around 53% on day 2 and 34% on day 3 (Extended Data Fig. 3d). It is noteworthy that the excision efficiency was slightly higher on day 2 compared with day 3, which may be because of the degradation of SB100X mRNA . This aligns the goal of using mRNA in MAJESTIC system to minimize unnecessary transposon excision after transgene delivery .

接著，我們評估以 MAJESTIC 製備之 CAR T 細胞中，平均每個細胞所帶有的 CAR 外源基因載體拷貝數（vector copy number, VCN）。為了測定穩定嵌入的外源基因，我們選擇在較晚的時間點（第 21 天）進行檢測。我們採用與該領域相仿的標準方法（方法），評估了來自四位不同人類捐贈者、分別經 MAJESTIC 與 MC-SB + SB100X mRNA 製備之 CD22 CAR T 細胞的 VCN。數據顯示，在此實驗條件下，僅給予 AAV 的對照組平均 VCN 約為 1。此一偵測到的背景值，可能是由於 AAV 載體在染色體外（episomal）長時間存留，以及／或 AAV 載體 DNA 發生隨機基因體嵌入所致。MC-SB + SB100X mRNA 組的每個細胞 VCN 約為 1–9 拷貝，而 MAJESTIC 組的 VCN 則約為每個細胞 1–4 拷貝（延伸數據圖 3a–c）。利用左臂與右臂探針測得的 VCN 結果一致（延伸數據圖 3a–c）。此外，我們亦將切除環（excision circle）定量，作為 SB100X 轉位酶切除效率的指標。在電穿孔導入 SB100X mRNA 1 天後，AAV-SB-CAR 建構體即大量被剪切處理。我們設計了可分別放大 AAV 臂與 SB 臂接合處（左側與右側分開檢測）的定量 PCR（qPCR）引子來驗證此分析。就左臂放大結果而言，第 2 天的切除效率約為 55%，第 3 天約為 36%（延伸數據圖 3d）；右臂的切除效率亦十分一致，第 2 天約為 53%，第 3 天約為 34%（延伸數據圖 3d）。值得注意的是，第 2 天的切除效率略高於第 3 天，這可能是因為 SB100X mRNA 發生降解所致。這正符合 MAJESTIC 系統採用 mRNA 的設計初衷，即在外源基因遞送完成後，盡量減少非必要的轉位子切除反應。

To address whether the CAR T cells generated by MAJESTIC were functional , we first performed cancer-killing assays by co-culturing cancer cells and CAR T cells , generated via either MAJESTIC or lentivirus. We excluded the DNA plasmid electroporation group, as plasmid-electroporated cells did not expand well and the yields were too low to be practically useful. Two forms of CAR were evaluated in co-culture: CD22.CAR versus NALM6-GL cancer cells and BCMA.CAR versus MM.1R-GL cancer cells. In counting T cells for kill assays, we normalized the number of T cells applied by CAR T ratio to ensure each group received the same number of CAR T cells . While both MAJESTIC-generated CAR T cells (AAV-SB-CAR) and lentiviral-transduced CAR T cells (Lenti-CAR) showed tumour cell killing across the board, both AAV-SB-CD22.CAR and AAV-SB-BCMA. CAR T cells manifested stronger killing over their lentivirus-mediated counterparts , for matched effector:target (E:T) ratios (Extended Data Fig. 3e,f). These data show that the CAR T cells generated by MAJESTIC were indeed functional, with a potential advantage over the lentiviral CAR system in the settings tested .

為釐清 MAJESTIC 製備的 CAR T 細胞是否具備生物功能，我們首先將癌細胞與由 MAJESTIC 或慢病毒製備的 CAR T 細胞進行共培養，執行腫瘤毒殺試驗。我們排除了質體 DNA 電穿孔組，因為經質體電穿孔的細胞擴增狀態不佳，且產量過低而不具實用價值。我們在共培養中評估了兩種形式的 CAR：針對 NALM6-GL 癌細胞的 CD22.CAR，以及針對 MM.1R-GL 癌細胞的 BCMA.CAR。在計算毒殺試驗所用的 T 細胞數量時，我們依據 CAR T 比例校正了加入的 T 細胞總數，以確保各組所投入的 CAR T 細胞數量相同。結果顯示，雖然 MAJESTIC 製備的 CAR T 細胞（AAV-SB-CAR）與慢病毒轉導的 CAR T 細胞（Lenti-CAR）皆全面展現了腫瘤細胞毒殺能力，但在相同效應細胞：目標細胞（E:T）比例下，AAV-SB-CD22.CAR 與 AAV-SB-BCMA.CAR T 細胞的毒殺效果均顯著優於慢病毒製備的對照組（延伸數據圖 3e、f）。這些數據表明，MAJESTIC 製備的 CAR T 細胞確實具有生物功能，且在所測試的條件下，可能比慢病毒 CAR 系統更具優勢。

We then further characterized the surface markers of MAJESTIC-generated CD8 CAR T cells and explored whether virus and mRNA introduction would affect the immune phenotypes of T cells . We evaluated T-cell exhaustion and memory markers before and after electroporation and viral transduction by staining for CD22.CAR and HER2.CAR T cells. The flow cytometry data showed that PD-1 was slightly decreased post MAJESTIC, whereas CTLA-4, TIM-3 and LAG-3 were increased ; nevertheless, PD-1, CLTA-4 and TIM-3 all remained at baseline level as measured by mean fluorescence intensity (Extended Data Fig. 3g). For the memory markers, only CCR7 showed consistent increase in both HER2.CAR and CD22.CAR T cells. IL-7Ra remained at baseline for CD22.CAR and decreased for HER2.CAR (Extended Data Fig. 3g). CXCR3 showed differing expression patterns, potentially because of differences in the CAR constructs (for example, regarding co-stimulatory domains, CD22.CAR has 4-1BB, whereas HER2.CAR has 4-1BB and CD28). To further assess whether the CAR T cells generated by MAJESTIC were effective against cancer, we performed a CAR T-cell efficacy testing experiment in vivo using an animal model of B-cell leukaemia with adoptive cell transfer treatment . It is important to note that this in vivo experiment was intended only to validate that MAJESTIC-generated CAR T cells were indeed functional—not to compare with cells generated by other systems . The results showed strong anti-tumour efficacy , where MAJESTIC produced CAR T cells but not unmodified CD8 T cells , substantially suppressed cancer progression as measured by in vivo imaging system (IVIS)-bioluminescence imaging (P < 0.0001) (Extended Data Fig. 3h,i) and notably extended the overall survival of treated mice (P = 0.0002) (Extended Data Fig. 3j). The animals in this cohort were solely used for efficacy study (IVIS imaging and survival) and thus were not euthanized concurrently. In the future, it will be feasible and informative to use MAJESTIC to generate CAR T cells and evaluate their phenotypes such as persistence potential in vivo. Together, these data showed that the MAJESTIC system can efficiently produce stable and functional CAR T cells with high viability and yield.

我們進一步分析了 MAJESTIC 製備之 CD8 CAR T 細胞的表面標記，探討導入病毒與 mRNA 是否會影響 T 細胞的免疫表型。我們透過對 CD22.CAR 與 HER2.CAR T 細胞進行染色，評估電穿孔及病毒轉導前後的 T 細胞耗竭與記憶標記。流式細胞儀分析結果顯示，經 MAJESTIC 處理後 PD-1 略微下降，而 CTLA-4、TIM-3 與 LAG-3 則有所上升；然而，以平均螢光強度衡量時，PD-1、CTLA-4 與 TIM-3 皆維持在基準水準（延伸數據圖 3g）。在記憶標記方面，僅 CCR7 在 HER2.CAR 與 CD22.CAR T 細胞中均呈現一致的增加。IL-7Ra 在 CD22.CAR 中維持在基準值，而在 HER2.CAR 中則有所下降（延伸數據圖 3g）。CXCR3 表現出不同的表現模式，這可能是由於 CAR 建構體的差異所致（例如在共同刺激結構域方面，CD22.CAR 具有 4-1BB，而 HER2.CAR 則同時具有 4-1BB 與 CD28）。為進一步評估 MAJESTIC 製備之 CAR T 細胞的抗癌療效，我們利用 B 細胞白血病動物模型並進行過繼細胞轉移治療，開展了體內 CAR T 細胞療效試驗。必須說明的是，此體內實驗僅在於驗證 MAJESTIC 製備的 CAR T 細胞確實具備功能，而非與其他系統製備的細胞進行比較。結果顯示出強大的抗腫瘤功效：透過活體光學影像系統（IVIS）生物發光造影測量，由 MAJESTIC 製備的 CAR T 細胞顯著抑制了癌症進展（P < 0.0001），而未經修飾的 CD8 T 細胞則無此效果（延伸數據圖 3h、i）；同時，治療小鼠的整體存活期亦獲得顯著延長（P = 0.0002）（延伸數據圖 3j）。該批動物僅用於療效試驗（IVIS 造影與存活分析），因此未在同一時間點安樂死。未來，利用 MAJESTIC 製備 CAR T 細胞並評估其在體內的存活持久潛力等表型，將會十分可行且富有價值。綜合上述，這些數據表明 MAJESTIC 系統能高效產出具高存活率與高產量、穩定且功能健全的 CAR T 細胞。

### MAJESTIC system applications in human T cells

MAJESTIC 系統於人類 T 細胞之應用

![Fig. 3](figures/Figure_3.png)

*Fig. 3 | Application of MAJESTIC for delivery of different therapeutic transgenes into T human cells. a, Schematic of various therapeutic cells (that is, single scFv CAR, tandem scFv CAR, TCR-T and kill-switch CAR) that can be generated via the AAV-SB system. b, Flow cytometry and histogram overlays of cell viability post-electroporation as measured with 7-AAD staining. c, Representative flow cytometry plots of HER2.CAR T cells. d, Schematic representation of the AAV-SB-CD19.20.CAR construct. CD19 scFv and CD20 scFv CAR sequences are joined by a linker and are expressed together as a tandem scFv CAR. e, Representative flow cytometry plots to evaluate CAR expression of CD19.20.CAR T cells. f, Schematic representation of the AAV-SB-HER2.CAR. iCasp9 construct. g, Flow cytometry and histogram overlays of cell viability post-electroporation as measured with 7-AAD staining. h, Representative flow cytometry plots of CD22.CAR.iCasp9 T cells post antigen-specific cancer cells stimulation. In this figure, each assay was done with one donor with three to five technical replicates; donor 2 T cells were used for b and c; donor VP2 T cells were used for d and e; donor 2 T cells were used for g and h.*

![Extended Data Fig. 4](figures/Extended_Data_Figure_4.png)

*Extended Data Fig. 4 | Generation of various therapeutic immune cells by MAJESTIC. a, Quantification of the HER2.CAR T cell viability. b, Quantification of HER2.CAR-positive CD8 T cells. c, Representative flow-cytometry plots of EGFRvIII.CAR-NK92 cells were produced via either the SB system or lentiviral transduction. d, Quantification of (c). e, Quantification of CD19.20.CAR T cells. f, Flow cytometry detection of CD19 and CD20 expression in NALM6-GL cells. g, Cytolysis analysis of NALM6-GL cancer cells that were co-cultured with lenti-CD19.20.CAR and AAV-SB-CD19.20.CAR T cells. Donor 2 and donor VP2 T cells were used in this figure.*

We next applied this technology for engineering other types of therapeutic transgene in human primary T cells, such as solid tumour CAR T cells, tandem scFv (bi-specific) CAR T cells, TCR T cells and suicide-gene CAR T cells (Fig. 3a). For solid-tumour-specific CARs, we generated HER2-specific CAR T cells, again comparing MAJESTIC, lentivirus and plasmid DNA electroporation gene-transfer methods (Fig. 3a,b and Extended Data Fig. 4a). We observed that MAJESTIC produced the highest percentage of HER2.CAR-positive cells (28.1%) (Fig. 3c and Extended Data Fig. 4b). The Lenti-HER2.CAR and plasmid DNA groups were less efficient, at 8.99% and 13.7%, respectively (Fig. 3c and Extended Data Fig. 4b). We also generated EGFRvIII-specific CAR T cells in a similar manner. Although efficiency was generally lower, MAJESTIC’s CAR T-cell production efficiency was again significantly higher than those of lentivirus (Extended Data Fig. 4c,d).

接著，我們將此技術應用於人類初代 T 細胞中工程化其他類型的治療性外源基因，例如實體腫瘤專一性 CAR T 細胞、串聯 scFv（雙特異性）CAR T 細胞、TCR-T 細胞以及帶有自殺基因的 CAR T 細胞（圖 3a）。針對實體腫瘤特異性 CAR，我們製備了 HER2 專一性 CAR T 細胞，並再次比較了 MAJESTIC、慢病毒及質體 DNA 電穿孔等基因轉移方法（圖 3a、b 與延伸數據圖 4a）。我們觀察到 MAJESTIC 產生的 HER2.CAR 陽性細胞比例最高（28.1%）（圖 3c 與延伸數據圖 4b）。相較之下，Lenti-HER2.CAR 組與質體 DNA 組的效率較低，分別為 8.99% 與 13.7%（圖 3c 與延伸數據圖 4b）。我們亦以類似方式製備了 EGFRvIII 專一性 CAR T 細胞；儘管整體效率普遍較低，但 MAJESTIC 的 CAR T 細胞製備效率仍顯著高於慢病毒組（延伸數據圖 4c、d）。

Bi-specific CAR T cells can recognize two antigens and may thereby reduce the chance of immune escape ; such systems have shown potent efficacy against relapsed B-cell malignancies that down-regulated single-target antigen expression 20 . To test whether MAJESTIC can be used for bi-specific CAR T-cell generation, we designed an anti-CD19/anti-CD20 tandem scFv construct and used it to transduce primary human T cells, again comparing MAJESTIC with lentivirus and DNA transposon systems in parallel (Fig. 3d). We performed flow cytometry on day 5 and day 10 after electroporation and viral transduction. As with single CARs, we observed that the efficiency of MAJESTIC was higher than that of lentivirus, under the conditions tested (Fig. 3e and Extended Data Fig. 4e). Moreover, the CAR+% of the bi-specific CAR T cells was stable in the MAJESTIC group but was substantially reduced for both the lentivirus and DNA transposon systems (Fig. 3e and Extended Data Fig. 4e). In evaluating antigen expression of the cognate leukaemia cancer cells, we noted high CD19 expression but weak CD20 expression (Extended Data Fig. 4f), consistent with previous reports 51 . The CD19.CD20 bi-specific CAR T cells showed strong killing ability, with nearly 100% and around 80% cytolysis after 17 h at E:T ratios of 1:4 and 1:10, respectively, for both MAJESTIC and lentiviral CAR T cells (Extended Data Fig. 4g). These data suggested that MAJESTIC can efficiently deliver a bi-specific CAR construct into human T cells.

雙特異性 CAR T 細胞能辨識兩種抗原，從而可能降低免疫逃脫的機率；此類系統在對抗單一標靶抗原表現下調的復發性 B 細胞惡性腫瘤中，已展現出強大療效。為測試 MAJESTIC 是否可用於製備雙特異性 CAR T 細胞，我們設計了抗 CD19／抗 CD20 串聯 scFv 建構體，並將其轉導至人類初代 T 細胞中，同時平行比較 MAJESTIC、慢病毒以及 DNA 轉位子系統（圖 3d）。我們在電穿孔與病毒轉導後的第 5 天與第 10 天進行流式細胞儀分析。如同單一標靶 CAR，在測試條件下，我們觀察到 MAJESTIC 的效率高於慢病毒（圖 3e 與延伸數據圖 4e）。此外，雙特異性 CAR T 細胞的 CAR+ 比例在 MAJESTIC 組中保持穩定，但在慢病毒與 DNA 轉位子系統中均大幅下降（圖 3e 與延伸數據圖 4e）。在評估相對應白血病癌細胞的抗原表現時，我們發現 CD19 呈現高表現，但 CD20 表現微弱（延伸數據圖 4f），這與先前的文獻報導一致。CD19.CD20 雙特異性 CAR T 細胞展現了強大的毒殺能力，在 E:T 比例為 1:4 和 1:10 時，MAJESTIC 與慢病毒 CAR T 細胞在 17 小時後的溶細胞率分別接近 100% 與約 80%（延伸數據圖 4g）。這些數據表明，MAJESTIC 能有效將雙特異性 CAR 建構體遞送至人類 T 細胞中。

![Extended Data Fig. 5](figures/Extended_Data_Figure_5.png)

*Extended Data Fig. 5 | Generation of various therapeutic immune cells by MAJESTIC. a, Representative flow cytometry plots of NY-ESO-1 T cells. b, Quantification of (a). c, Quantification of the CD22.CAR.iCasp T cell viability. d, Representative flow cytometry plots of CD22.CAR.iCasp9 T cells. e, Quantification of (d). f, Quantification of the CD22.CAR.iCasp9 T cells post antigen-specific cancer cells stimulation. In this figure, each assay has three technical replicates, donor 601c and donor 02 T cells were used in this figure.*

To test the utility of MAJESTIC for TCR-T cell production , we next cloned a New York esophageal squamous cell carcinoma 1 (NY-ESO-1) TCR construct along with a green fluorescent protein (GFP) marker into the AAV-SB backbone. AAV-SB-NY-ESO-1.GFP transduction plus SB100X mRNA electroporation was able to generate a fraction of NY-ESO-1 TCR-T cells, which was still substantially higher than that using SB/SB100X plasmid DNA electroporation (17% versus 11%) (Extended Data Fig. 5a,b). Conditional inactivation of CAR T cells, for example through kill-switch elements such as induced caspase 9 (iCasp9) 52 , may be clinically important for controlling potential toxicity. We thus generated conditional control CAR T cells (CD22.CAR.iCasp9 T cells) with two transgenes, CD22 CAR and a suicide gene (Fig. 3f). Flow cytometry data showed that these cells were more efficiently generated by MAJESTIC than by lentiviral and plasmid systems under the experimental conditions as above (Fig. 3g and Extended Data Fig. 5c–e). CAR-positive T cells were further enriched in the AAV-SB-CD22.CAR.iCasp9 + mRNA group (53.5%) on day 5 after antigen-specific cancer cells stimulation (Fig. 3h and Extended Data Fig. 5f). These data together showed the versatility of the MAJESTIC system for delivering a variety of payloads to generate various therapeutic T cells.

為測試 MAJESTIC 於製備 TCR-T 細胞上的應用性，我們接著將紐約食道鱗狀細胞癌 1（New York esophageal squamous cell carcinoma 1, NY-ESO-1）TCR 建構體連同綠色螢光蛋白（GFP）標記選殖至 AAV-SB 骨架中。轉導 AAV-SB-NY-ESO-1.GFP 並配合 SB100X mRNA 電穿孔，成功製備出一定比例的 NY-ESO-1 TCR-T 細胞，且其比例仍顯著高於使用 SB/SB100X 質體 DNA 電穿孔組（17% 比 11%）（延伸數據圖 5a、b）。對 CAR T 細胞進行條件式去活化（例如透過誘導型 caspase 9 (iCasp9) 等自殺開關元件），在臨床上對於控制潛在毒性可能至關重要。因此，我們製備了帶有 CD22 CAR 與自殺基因這兩種外源基因的條件調控型 CAR T 細胞（CD22.CAR.iCasp9 T 細胞）（圖 3f）。流式細胞儀數據顯示，在上述實驗條件下，MAJESTIC 製備此類細胞的效率優於慢病毒與質體系統（圖 3g 與延伸數據圖 5c–e）。在受到抗原特異性癌細胞刺激後第 5 天，AAV-SB-CD22.CAR.iCasp9 + mRNA 組中的 CAR 陽性 T 細胞進一步富集（達到 53.5%）（圖 3h 與延伸數據圖 5f）。綜合上述數據，充分展現了 MAJESTIC 系統能遞送多種基因酬載以製備各類治療性 T 細胞的多元應用性。

### Comparison of MAJESTIC system with MC DNA system

MAJESTIC 系統與 MC DNA 系統之比較

![Extended Data Fig. 6](figures/Extended_Data_Figure_6.png)

*Extended Data Fig. 6 | Gene-delivery efficiency comparison of MC-SB/SB100X mRNA with the MAJESTIC system. a, Flow-cytometry histogram overlays and bar plots of cell viability post-electroporation as measured with 7-AAD staining. b, Flow-cytometry data of CD22.CAR T cells from human primary CD3 T cells produced by plasmid transposon plasmid, transposon MC, transposon MC with mRNA-transposase, and MAJESTIC. c, Quantification of (b). d, Yield calculations ( yield = CAR% * total viable cell count ). All conditions started with an equal amount of primary T cells per replicate. Three CAR% replicates were averaged and then multiplied by the average of 2 cell count replicates. Left panel, total T cell count; Right panel, total CAR+ T cell count. e, Quantification of flow-cytometry data of CD22.CAR T cells from four human PBMCs (same data as Fig. 4e–f, plotted in dot-whisker plots).*

The MC vector is a recently developed non-viral strategy that has shown notable improvement compared with conventional plasmid vector — specifically, the SB MC delivery 35 of a CAR transgene has been proven to be more effective and less toxic compared with SB plasmid gene transfer. We performed a head-to-head comparison of the MAJESTIC system with both MC and plasmid DNA systems , using CD3 T cells as a source. The 7-AAD staining data of the SB/SB100X plasmid DNA and MC-SB/MC-SB100X groups showed similar cell viability (~70%), with the MC-SB + SB100X mRNA group showing slightly higher cell viability (Extended Data Fig. 6a). In comparison, the AAV-SB-CD22.CAR + SB100X mRNA group (MAJESTIC) attained 86% viability, which was higher than the SB/SB100X plasmid DNA, MC-SB/MC-SB100X and MC-SB + SB100X mRNA groups (Extended Data Fig. 6a). CAR T-cell ratio on day 4 after electroporation confirmed higher CAR T-cell production efficiency compared with MC versus plasmid DNA electroporation (19.7% versus 8.01%). Efficiency could be further improved if MC-SB was electroporated with transposase supplied as SB100X mRNA (24.4%) (Extended Data Fig. 6b,c). In comparison, the MAJESTIC (AAV-SB-CD22.CAR + SB100X mRNA) group yielded the highest CAR T-cell ratio (51.8%) on day 4, substantially higher than those of MC/MC-transposase, MC/ mRNA-transposase and transposon plasmids (Extended Data Fig. 6b,c).

MC 載體是近年發展出的一種非病毒策略，相較於傳統質體載體展現出顯著改良——具體而言，已有研究證實以 SB MC 遞送 CAR 外源基因，其效果比 SB 質體基因轉移更佳且細胞毒性更低。我們以 CD3 T 細胞為來源，將 MAJESTIC 系統與 MC 及質體 DNA 系統進行了直接對比。7-AAD 染色數據顯示，SB/SB100X 質體 DNA 組與 MC-SB/MC-SB100X 組的細胞存活率相近（約 70%），而 MC-SB + SB100X mRNA 組的細胞存活率則略高（延伸數據圖 6a）。相較之下，AAV-SB-CD22.CAR + SB100X mRNA 組（MAJESTIC）達到 86% 的存活率，高於 SB/SB100X 質體 DNA 組、MC-SB/MC-SB100X 組與 MC-SB + SB100X mRNA 組（延伸數據圖 6a）。電穿孔後第 4 天的 CAR T 細胞比例證實，MC 電穿孔製備 CAR T 細胞的效率高於質體 DNA（19.7% 對比 8.01%）。若將 MC-SB 與以 SB100X mRNA 形式提供的轉座酶共同電穿孔，效率更可進一步提升（24.4%）（延伸數據圖 6b,c）。相比之下，MAJESTIC（AAV-SB-CD22.CAR + SB100X mRNA）組在第 4 天獲得最高的 CAR T 細胞比例（51.8%），大幅高於 MC/MC-轉座酶、MC/mRNA-轉座酶以及轉座子質體組（延伸數據圖 6b,c）。

![Fig. 4](figures/Figure_4.png)

*Fig. 4 | Comparison of MC transposon and MAJESTIC methods. a, Flow cytometry of CD22.CAR ratio in donor 6760 CD4 T cells. b, Flow cytometry of CD22.CAR ratio in donor 6760 CD8 T cells. c,d, Quantification of flow cytometry data of CD22.CAR T cells from human primary CD4 (c) and CD8 (d) T cells, from an independent donor, with CAR T cells produced by plasmid transposon plasmid, transposon MC, transposon MC with mRNA-transposase and MAJESTIC (AAV-SB-CD22.CAR + SB100X mRNA). e,f, Quantification of time-course flow cytometry data of CD22.CAR T cells produced by MAJESTIC and other systems , generated from PBMCs of four independent healthy human donors (n = 4) (e, showing mean ± s.e.m., n = 4 for all time points; f, showing individual donors in separate panels). In this figure, data in a–d were sourced from one donor with three technical replicates; data in e and f were sourced from four independent donors (donor 0007, donor 4003, donor 5003 and donor 003C). Two-way ANOVA with multiple comparisons tests was used to evaluate statistical significance , ****P < 0.0001.*

To further verify these results, we performed another independent set of MC versus MAJESTIC comparisons in an independent human donor, using CD4 and CD8 T cells separately in this case. Flow cytometry revealed CD22.CAR T ratios of 16.1%, 20.0% and 24.2% for the MC-SB + SB100X mRNA group in donor 6760 CD4 T cells on days 3, 8 and 14, respectively (Fig. 4a,c). The MAJESTIC group showed CD22.CAR T ratios of 43.4%, 60.9% and 81.9% in donor 6760 CD4 T cells on days 3, 8 and 14, respectively (Fig. 4a,c). Similar results were also observed in donor 6760 CD8 T cells. The MC-SB + SB100X mRNA group showed CD22.CAR T ratios of 29.1%, 29.4% and 37.0% on days 3, 8 and 14, respectively (Fig. 4b,d), and the AAV-SB-CD22.CAR + SB100X mRNA group showed CD22.CAR T ratios of 60.4%, 76.3% and 82.4% on days 3, 8 and 14, respectively (Fig. 4b,d). The yield of MAJESTIC and MC/mRNA-transposase is shown from aggregated replicates (Extended Data Fig. 6d).

為進一步驗證這些結果，我們在另一位獨立的人類捐贈者中進行了另一組獨立的 MC 與 MAJESTIC 比較，在此實驗中分別使用 CD4 與 CD8 T 細胞。流式細胞儀分析顯示，在捐贈者 6760 的 CD4 T 細胞中，MC-SB + SB100X mRNA 組在第 3、8 與 14 天的 CD22.CAR T 比例分別為 16.1%、20.0% 與 24.2%（圖 4a,c）；而 MAJESTIC 組在第 3、8 與 14 天的 CD22.CAR T 比例則分別達 43.4%、60.9% 與 81.9%（圖 4a,c）。在捐贈者 6760 的 CD8 T 細胞中亦觀察到類似結果：MC-SB + SB100X mRNA 組在第 3、8 與 14 天的 CD22.CAR T 比例分別為 29.1%、29.4% 與 37.0%（圖 4b,d），而 AAV-SB-CD22.CAR + SB100X mRNA 組在第 3、8 與 14 天的 CD22.CAR T 比例則分別為 60.4%、76.3% 與 82.4%（圖 4b,d）。MAJESTIC 與 MC/mRNA-轉座酶組的產率由匯總重複組呈現（延伸數據圖 6d）。

To further test the variability of the MAJESTIC system, we applied this technology along with other systems to four new healthy donors (donor 0007, donor 4003, donor 5003 and donor 003C) in head-to-head comparisons. Consistent with the results above, across all four donors, the CAR T-cell ratio was the highest in the MAJESTIC group (AAV-SB-CD22.CAR + SB100X mRNA) compared to the MC/MC and MC/mRNA-transposase groups (Fig. 4e,f and Extended Data Fig. 6e). Specifically, the CD22.CAR% was on average 29.20% ± 12.57% on day 3 (n = 4, mean ± s.e.m.) and as high as 73.3% ± 3.83% on day 21 for MAJESTIC (n = 4, mean ± s.e.m.) (Fig. 4e and Extended Data Fig. 6e). Importantly, although there is donor-to-donor variability as expected, in each respective donor, MAJESTIC is consistently the group with the highest efficiency in matched comparisons , across each donor and in all time points (Fig. 4f). Electroporation involving either the plasmid or the MC form of DNA appears to result in lower viability and CAR% versus MAJESTIC even in different cell types and donors (Fig. 4a–f and Extended Data Fig. 6). Together, the data showed the efficiency and reduced cellular toxicity of the MAJESTIC gene transfer system compared with plasmid and MC gene transfer methods .

為進一步評估 MAJESTIC 系統的變異性，我們將該技術與其他系統一同應用於四位新的健康捐贈者（捐贈者 0007、捐贈者 4003、捐贈者 5003 與捐贈者 003C）進行直接對比。與上述結果一致，在所有四位捐贈者中，相較於 MC/MC 與 MC/mRNA-轉座酶組，MAJESTIC 組（AAV-SB-CD22.CAR + SB100X mRNA）的 CAR T 細胞比例均為最高（圖 4e,f 與延伸數據圖 6e）。具體而言，MAJESTIC 組在第 3 天的 CD22.CAR% 平均為 29.20% ± 12.57%（n = 4，平均值 ± s.e.m.），至第 21 天則高達 73.3% ± 3.83%（n = 4，平均值 ± s.e.m.）（圖 4e 與延伸數據圖 6e）。值得注意的是，儘管各捐贈者之間如預期存在個體差異，但在各別捐贈者的配對比較中，MAJESTIC 在每位捐贈者與所有時間點上，效率均一致為各組最高（圖 4f）。無論使用質體或 MC 形式 DNA 的電穿孔，即使在不同細胞類型與捐贈者中，其細胞存活率與 CAR% 似乎都低於 MAJESTIC（圖 4a–f 與延伸數據圖 6）。綜合上述數據顯示，相較於質體與 MC 基因轉移方法，MAJESTIC 基因轉移系統展現出高度效率並降低了細胞毒性。

### Genomic integration profiling of transposon in CAR T cells

CAR T 細胞中轉座子之基因體整合特性分析

![Fig. 5](figures/Figure_5.png)

*Fig. 5 | Genomic insertion and safe harbour preference of MC transposon and MAJESTIC methods . a, Karyogram of genomic insertions for one representative technical replicate from the MAJESTIC and MC-SB + SB100X mRNA groups. b, A bar plot of frequencies of insertions in safe harbours. Three technical replicates were mapped for the MAJESTIC and MC-SB + SB100X mRNA groups. Random refers to a set of one million randomly generated genomic coordinates . Insertion coordinates for LV and CD4 (Roth) were obtained from literature (see main text for citations). LV, lentivirus.*

To examine the genomic integration profile of the MAJESTIC system in T cells , we performed splinkerette library preparation followed by next-generation sequencing (Methods). We isolated genomic DNA from one donor (three technical replicates) of MAJESTIC-generated and MC/mRNA-generated CAR T-cells collected on day 14 after electroporation. We fragmented the gDNA for this donor and then conducted a two-step splinkerette PCR to generate insertion site libraries . Analysis of next-generation sequencing data allowed us to map insertion locations in karyograms (Fig. 5a). These data showed that MAJESTIC indeed mediates cargo integration into the genome of human T cells, across all major chromosomes.

為了檢視 MAJESTIC 系統在 T 細胞中的基因體整合特性，我們製備了 splinkerette 文庫並進行次世代定序（見方法）。我們從電穿孔後第 14 天收集由 MAJESTIC 與 MC/mRNA 製備的 CAR T 細胞，並分離出一名捐贈者（三個技術重複組）的基因體 DNA（gDNA）。我們將該捐贈者的 gDNA 進行片段化，接著執行兩步驟 splinkerette PCR 以建立插入位點文庫。藉由分析次世代定序數據，我們得以將插入位置繪製於核型圖中（圖 5a）。這些數據顯示，MAJESTIC 確實能引導目標基因整合至人類 T 細胞的基因體中，且遍及所有主要染色體。

![Supplementary Fig. 1](figures/Supplementary_Figure_1.png)

*Supplementary Fig. 1 | Genomic integration of the Sleeping Beauty transposon and iPSC-CAR generation. a, A heatmap of relative quantifications of insertions in functional gene regions for various gene transfer methods . For each condition, the proportion of reads falling into a given gene region is first calculated . Then a fold-change relative to the frequency of randomly generated insertions into that same region produces the value shown in the heatmap. UTR = untranslated regions . The list of cancer genes was taken from COSMIC and included genes from both Tier 1 and Tier 2 ( https://cancer.sanger.ac.uk/census ). b, Representative flow cytometry plots of iPSC-HER2.CAR cells. c, Quantification of (b). Error bars, mean ± s.e.m.*

We then examined the frequency of insertions into safe harbours, which are generally defined as regions of the genome where transgene insertions lead to predictable expression and do not interrupt existing gene activity 53 . We used a list of safe harbour coordinates from ref. 54 . Using a random set of 1 million genomic sites , we estimated that approximately 25% of these random sites intersect with safe harbours . Using this value as a reference point , we compared MAJESTIC with other gene-transfer methods, using integration profile data from the literature for lentivirus transduction 55 . We sought to understand trends in the safety profile of MAJESTIC compared with other methods . While MC/mRNA-mediated insertions were similar to MAJESTIC to be within safe harbours (around 15% versus 17% on average), MAJESTIC-mediated insertions were much more likely to be within safe harbours compared with that of lentivirus (around 2–3%) (Fig. 5b). Furthermore, we determined the proportion of insertions into functional gene regions , including exons, introns and cancer genes and calculated the frequencies as fold change relative to the randomly generated sites (Supplementary Fig. 1). Using this functional-gene region profile as a proxy for insertion safety , MAJESTIC insertions occupy a reasonably favourable performance, comparable with MC/mRNA and better than lentiviral vector (Fig. 5a,b and Supplementary Fig. 1a). Together, these data reveal the integration site profile of the MAJESTIC system and show a trend towards safer insertions compared with lentiviral transduction.

隨後，我們檢驗了插入至安全港（safe harbour）的頻率；安全港通常定義為基因體中外源基因插入後可達到可預期之表現，且不中斷既有基因活性的區域。我們採用了文獻中的安全港座標清單。利用隨機選取的 100 萬個基因體位點，我們估算約有 25% 的隨機位點與安全港重疊。以此數值為參考基準，並採用文獻中慢病毒轉導的整合圖譜數據，我們將 MAJESTIC 與其他基因轉移方法進行比較。我們旨在探討 MAJESTIC 相較於其他方法在安全性特徵上的趨勢。雖然 MC/mRNA 介導的插入落於安全港內的比例與 MAJESTIC 相當（平均約 15% 對比 17%），但 MAJESTIC 介導的插入落於安全港內的機率遠高於慢病毒（約 2–3%）（圖 5b）。此外，我們測定了插入至功能性基因區域（包括外顯子、內含子與癌症基因）的比例，並計算其相對於隨機產生位點頻率的倍數變化（補充圖 1）。以功能性基因區域的分布圖譜作為插入安全性的指標，MAJESTIC 的插入展現出相當優良的表現，與 MC/mRNA 相當且優於慢病毒載體（圖 5a,b 與補充圖 1a）。綜合而言，這些數據揭示了 MAJESTIC 系統的整合位點圖譜，並顯示其相較於慢病毒轉導具有更安全插入的趨勢。

Unexpectedly, we noticed certain differences in the frequencies of integration into exons, coding exons and 5′ untranslated regions in the MC-SB + SB100X mRNA group, compared with a previous study 38 . This may be because of technical reasons (such as different methods of sample preparation or different time points). For example, it is possible that the selection of the CAR+ cell population in this analysis might introduce a difference (because CAR+ selection enriches T cells with the CAR transgene inserted in genomic loci that avoid transgene silencing), compared with the unselected bulk samples in the previous study 38 . Regarding the integration profile differences observed between MAJESTIC and MC systems, because both have the same SB transposon, the differences could be because of technical reasons (such as differences in sample preparation) and/or biological reasons associated with the differences in transposon delivery approaches (for example, the single-stranded DNA SB template provided by AAV in the episome and the double-stranded DNA SB template provided by MC in transient extrachromosomal DNA).

出乎意料的是，我們注意到在 MC-SB + SB100X mRNA 組中，整合至外顯子、編碼外顯子及 5′ 非轉譯區的頻率與先前的研究相比存在若干差異。這可能是由於技術上的原因（例如不同的檢體製備方法或不同的時間點）。舉例而言，相較於先前研究中未經篩選的整體樣本（bulk samples），本分析中所進行的 CAR+ 細胞群篩選可能引入了差異（因為 CAR+ 篩選會富集 CAR 外源基因插入於能避免基因靜默之基因體位點的 T 細胞）。至於在 MAJESTIC 與 MC 系統之間觀察到的整合圖譜差異，由於兩者均具備相同的 SB 轉座子，該差異可能源於技術原因（例如檢體製備上的差異），以及/或與轉座子遞送途徑不同相關的生物學原因（例如由 AAV 在附加體中提供的單股 DNA SB 模板，與由 MC 在暫態染色體外 DNA 中提供的雙股 DNA SB 模板）。

### Application of MAJESTIC across multiple immune cell types

MAJESTIC 於多種免疫細胞類型的應用

Although CAR T cells have strong clinical potential, they also have inherent limitations 4 . It is well known that the suppressive tumour microenvironment of solid tumours creates hurdles for T cells 56 . However, unlike T cells, myeloid cells such as macrophages and monocytes naturally infiltrate tumours 57 . In addition, NK cells have been explored as an alternative to T cells for immunotherapy, because they utilize a different set of signalling pathways, have rapid activation, can show TCR-independent cytotoxicity and are relatively easier to develop into an off-the-shelf product 58 . Therefore, it is of interest to expand cell therapy to other immune cell types, such as NK cells and myeloid cells 59 , to overcome the inherent limitations of T-cell-based therapy.

儘管 CAR T 細胞具有極大的臨床應用潛力，但也存在先天的局限。眾所周知，實體腫瘤的抑制性腫瘤微環境對 T 細胞構成了重重阻礙；然而與 T 細胞不同的是，巨噬細胞與單核球等骨髓系細胞天生就能浸潤腫瘤。此外，由於 NK 細胞利用不同的訊息傳遞路徑、活化迅速、具備不依賴 TCR 的細胞毒殺活性，且相對更容易開發成現成型（off-the-shelf）產品，因此也被探索作為免疫療法中 T 細胞的替代方案。故將細胞療法拓展至 NK 細胞與骨髓系細胞等其他免疫細胞類型，以克服 T 細胞療法的內在限制，具有高度的研究價值。

![Fig. 6](figures/Figure_6.png)

*Fig. 6 | CAR-NK generation via MAJESTIC. a, Representative flow cytometry plots of NK92 cells transduced with AAV-SB-HER2.CAR virus (MOI = 1 × 10 4 and 1 × 10 5 ), transduced with HER2.CAR lentivirus (MOI = 1 and 2.5), or electroporated with plasmid DNA (2 μg = 1 μg transposon plasmid + 1 μg transposase plasmid) at three different time points. b, Quantification of a. c, Flow-cytometry measurement of HER2.CAR expression in NK92 cells on day 33 after mRNA electroporation and AAV-SB-HER2.CAR viral transduction. d, Quantification of c. e, Cytolysis analysis of MCF7-PL ( MCF7 with puromycin resistance and luciferase expression ) cancer cells that were co-cultured with NK92-AAV-SB-HER2.CAR cells. CAR-NKs were seeded at two E:T ratios, and a luciferase assay was performed at two time points (24 h and 48 h). Error bars, mean ± s.e.m. of three biological replicates.*

To test the utility of MAJESTIC in other immune cell types, we used MAJESTIC for delivery of CAR transgenes to generate CAR-NKs, CAR monocytes and CAR-MAs. We again performed lentivirus transduction and/or plasmid electroporation in parallel. NK92 is an immortalized NK cell line that has been used to produce CAR-NKs, which have achieved use in clinical trials 60 . We transduced NK92 cells to engineer HER2-specific CAR-NK cells. Flow cytometry revealed that the MAJESTIC system efficiently generated HER2 CAR-NK cells (nearly 50% at a high dose on day 14) at significantly higher rates than that by lentiviral or DNA transposon electroporation in the conditions tested (Fig. 6a,b). For example, on day 4, Lenti-HER2.CAR at a high MOI (MOI = 2.5) yielded 13.9% HER2.CAR-positive NK92 cells but only 2.71% with low MOI (MOI = 1) (Fig. 6a,b). The plasmid DNA transposon electroporation groups achieved 16.1% and 8.06% HER2.CAR-positive NK92 cells (Fig. 6a). The AAV-SB-HER2.CAR + mRNA groups yielded 41.6% and 13.2% HER2.CAR-positive NK92 cells in high (1 × 10 5 ) and low (1 × 10 4 ) MOI conditions, respectively (Fig. 6a). Notably, the proportion of the HER2.CAR-positive population did not substantially decline in long-term cultures of MAJESTIC-generated CAR-NK cells: the percentage of HER2.CAR+% NK cells was 44.9–49.0% on day 14 (Fig. 6a,b) and was sustained at 43.8% on day 33 (Fig. 6c,d). It is noteworthy that the dose-dependence effect is strong for CAR-NK generation via MAJESTIC, as high (1 × 10 5 ) MOI resulted in higher CAR+% NK cells than low (1 × 10 4 ) MOI (Fig. 6a–d). Because NK cells can kill cancer cells independent of cancer-specific antigens, we tested the function of the resultant HER2.CAR-NK cells in a kill assay with co-culture of MCF-7 breast cancer cells . Results showed that the HER2.CAR-NK cells are efficient killer cells, showing stronger killing compared with untreated NK92 cells, with around 70% target cell death 24 h post co-culture (Fig. 6e). These data show that the MAJESTIC system can be used to efficiently generate stable and functional CAR-NK cells.

為測試 MAJESTIC 在其他免疫細胞類型中的實用性，我們利用 MAJESTIC 遞送 CAR 轉殖基因以製備 CAR-NK、CAR 單核球與 CAR-MA。我們同樣平行進行慢病毒轉導及／或質體電穿孔作為對照。NK92 為一種已被用於製備 CAR-NK 並進入臨床試驗的不死化 NK 細胞株。我們轉導 NK92 細胞以改造出專一性針對 HER2 的 CAR-NK 細胞。流式細胞儀分析顯示，在測試條件下，MAJESTIC 系統能高效生成 HER2 CAR-NK 細胞（高劑量組在第 14 天接近 50%），且效率顯著高於慢病毒轉導或 DNA 轉位子電穿孔（圖 6a,b）。例如在第 4 天，高 MOI（MOI = 2.5）的 Lenti-HER2.CAR 產生了 13.9% 的 HER2.CAR 陽性 NK92 細胞，而低 MOI（MOI = 1）僅產生 2.71%（圖 6a,b）。質體 DNA 轉位子電穿孔組則分別達到 16.1% 與 8.06% 的 HER2.CAR 陽性 NK92 細胞（圖 6a）。AAV-SB-HER2.CAR + mRNA 組在高 MOI（1 × 10 5 ）與低 MOI（1 × 10 4 ）條件下，分別產生了 41.6% 與 13.2% 的 HER2.CAR 陽性 NK92 細胞（圖 6a）。值得注意的是，在 MAJESTIC 所製備 CAR-NK 細胞的長期培養中，HER2.CAR 陽性族群的比例並未顯著下降：HER2.CAR+ NK 細胞百分比在第 14 天為 44.9–49.0%（圖 6a,b），且至第 33 天仍維持在 43.8%（圖 6c,d）。值得一提的是，藉由 MAJESTIC 製備 CAR-NK 具有顯著的劑量依賴性，高 MOI（1 × 10 5 ）所產生的 CAR+ NK 細胞比例高於低 MOI（1 × 10 4 ）（圖 6a–d）。由於 NK 細胞無須依賴腫瘤專一性抗原即可毒殺癌細胞，我們將製得的 HER2.CAR-NK 細胞與 MCF-7 乳癌細胞共培養，進行毒殺分析以評估其功能。結果顯示，HER2.CAR-NK 細胞為高效的毒殺細胞，相較於未處理的 NK92 細胞展現出更強的毒殺能力，共培養 24 h 後約有 70% 的標靶細胞死亡（圖 6e）。這些數據顯示，MAJESTIC 系統可用於高效製備穩定且具功能性的 CAR-NK 細胞。

![Fig. 7](figures/Figure_7.png)

*Fig. 7 | CAR-monocyte and CAR-MA generation via MAJESTIC. a, Representative flow-cytometry plots of THP-1 cells (human monocytic cell line) transduced with AAV-SB-HER2.CAR virus (MOI = 3 × 10 5 ), transduced with HER2.CAR lentivirus (MOI = 5) or electroporated with plasmid DNA (4 μg total). b, Quantification of a. c, Representative flow-cytometry plots of human CD14+ macrophages transduced with AAV-SB-CD22.CAR virus (MOI = 5 × 10 5 ), transduced with CD22.CAR lentivirus (MOI = 10) or electroporated with plasmid DNA (3 μg). d, Quantification of c. Error bars, mean ± s.e.m. of three biological replicates.*

Next, we tested this system for CAR delivery to THP-1 cells, a human monocytic and myeloid cell line 61 . We achieved over 93% HER2.CAR-positive THP-1 with AAV-SB-HER2 (MOI 3 × 10 5 ) on days 5 and 10, compared with ~30% with lentiviral transduction at MOI 5 (Fig. 7a,b). For the DNA transposon plasmid electroporation group, cell viability was extremely low, with the vast majority of cells (>99%) dead as a result of the high cellular toxicity of plasmid electroporation (Fig. 7a,b), making it impossible to generate sufficient cells for subsequent analysis. We then set out to engineer CAR-MAs using primary human CD14+ macrophages, again comparing MAJESTIC with lentivirus and DNA transposon systems. Flow cytometry revealed a 25.5% CD22-specific CAR-MA population for the AAV-SB-CD22.CAR + mRNA group, which increased to 69.1% by day 11 (Fig. 7c,d). Lentiviral transduction worked reasonably well in primary macrophages, with CAR-positive percentages of 52.9% on day 5 and 48.1% on day 11 (Fig. 7c,d). Interestingly, AAV-SB-CAR alone without the mRNA-transposase yielded nearly 30% CAR+ MAs by day 5, which fell by more than half by day 11 (Fig. 7c,d). On day 11, the CAR+% of CAR-MAs in the MAJESTIC group was the highest among all groups tested (versus AAV-SB-CAR alone, lentivirus and DNA transposon). These data suggest that the MAJESTIC system can be used to efficiently generate stable CAR-MA cells. Finally, because human iPSCs can be used as a source for derivation of various types of cellular lineage 15,17,18 , we set out to test whether MAJESTIC can be applied to iPSCs. Results showed MAJESTIC can transduce iPSCs carrying a HER2.CAR transgene at high efficiency (>75% HER2.CAR+) (Supplementary Fig. 1b,c). Along with MAJESTIC, lentiviral vector can also transduce iPSCs at high efficiency, but not transposon DNA electroporation (Supplementary Fig. 1b,c). Although differentiation of iPSCs into other cell types takes additional time 15,18,62 , the delivery of cell therapy transgenes into iPSCs by MAJESTIC provides another avenue to generate various therapeutic immune cells.

接著，我們測試此系統在 THP-1 細胞（一種人類單核球暨骨髓系細胞株）中遞送 CAR 的效果。在第 5 天與第 10 天，以 AAV-SB-HER2（MOI 3 × 10 5 ）處理的 THP-1 細胞中，HER2.CAR 陽性率達到 93% 以上，相較之下慢病毒轉導組（MOI 5）僅約 30%（圖 7a,b）。在質體 DNA 轉位子電穿孔組中，細胞存活率極低，由於質體電穿孔具有嚴重的細胞毒性，絕大多數細胞（>99%）均已死亡（圖 7a,b），致使無法獲得足夠的細胞進行後續分析。隨後，我們著手使用人類初代 CD14+ 巨噬細胞製備 CAR-MA，並再次將 MAJESTIC 與慢病毒及 DNA 轉位子系統進行比較。流式細胞儀分析顯示，AAV-SB-CD22.CAR + mRNA 組具有 25.5% 的 CD22 專一性 CAR-MA 族群，且至第 11 天時增加至 69.1%（圖 7c,d）。慢病毒轉導在初代巨噬細胞中的效果亦相當良好，第 5 天的 CAR 陽性率為 52.9%，第 11 天為 48.1%（圖 7c,d）。有趣的是，未加入 mRNA 轉位酶的單純 AAV-SB-CAR 組在第 5 天產生了近 30% 的 CAR+ MA，但到第 11 天時比例下降了一半以上（圖 7c,d）。在第 11 天，MAJESTIC 組中 CAR-MA 的 CAR+ 百分比為所有測試組別中最高（顯著高於單純 AAV-SB-CAR、慢病毒及 DNA 轉位子組）。這些數據表明，MAJESTIC 系統可用於高效製備穩定的 CAR-MA 細胞。最後，由於人類 iPSC 可作為衍生各類細胞譜系的來源，我們進一步測試 MAJESTIC 是否亦能應用於 iPSC。結果顯示，MAJESTIC 能以極高效率轉導攜帶 HER2.CAR 轉殖基因的 iPSC（HER2.CAR+ >75%）（補充圖 1b,c）。除了 MAJESTIC 之外，慢病毒載體亦能高效轉導 iPSC，但轉位子 DNA 電穿孔則無法達到（補充圖 1b,c）。雖然將 iPSC 分化為其他細胞類型需要額外時間，但利用 MAJESTIC 將細胞治療轉殖基因遞送至 iPSC 中，為製備多種治療性免疫細胞提供了另一條途徑。

Altogether, these data suggested that the MAJESTIC system is capable of efficiently engineering stable functional therapeutic immune cells and is applicable to various types of transgene and across multiple lineages of immune cells.

綜合上述數據，MAJESTIC 系統具備高效改造出穩定且具功能之治療性免疫細胞的能力，並能廣泛適用於多種轉殖基因類型以及多種免疫細胞譜系。

## Discussion

討論

Adoptive cell therapy, most notably CAR T-cell therapy, has shown clinical success in patients with several indications of haematological malignancies. A vital and potentially limiting step of this therapy is the manufacturing of engineered immune cells: to produce sufficient therapeutic cells for therapy would ideally require a sizeable pool of patient immune cells to begin with and a highly efficient genetic engineering technology. Although low transfer efficiency can be alleviated in part by increased culturing time, high initial efficiency would expedite the manufacturing process. In addition, increasing culturing time may necessitate extended exposure of the cells to their target antigens during production, which may shift the cells in favour of a differentiated phenotype, reducing long-term memory function 21 and thus the overall quality of the engineered cells.

過繼性細胞療法（其中最顯著的便是 CAR T 細胞療法）已在多種血液惡性腫瘤適應症的患者中展現臨床成效。此療法至關重要且可能成為瓶頸的步驟在於基因改造免疫細胞的製程：要產出足供治療所需的細胞量，理想上首先需要有足量來自患者的起始免疫細胞，並搭配高效的基因工程技術。儘管較低的轉移效率可藉由延長培養時間獲得部分彌補，但較高的初始效率能大幅加速製程。此外，延長培養時間可能會迫使細胞在製造過程中長時間接觸其標靶抗原，從而使細胞傾向於分化表型，降低長期的記憶功能，進而損及工程化細胞的整體品質。

γ-Retroviral vectors are indeed capable of efficient genome integration, but their tendency to insert into promoters of actively transcribed genes raises concerns about potential genotoxicity. Lentiviruses are commonly used in clinical trials today, and recent advances have improved their safety. However, there are still certain safety risks associated with the pathogenic origin of such viruses, and a recent study has suggested a higher preference of lentiviral insertion into active genes compared with SB-based gene transfer methods 63,54 .

γ-反轉錄病毒載體雖然確實能高效整合至基因組中，但其傾向插入活躍轉錄基因之啟動子區域的特性，引發了對潛在基因毒性的疑慮。慢病毒目前廣泛應用於臨床試驗，且近期的技術進展已改善其安全性。然而，這類病毒的致病來源仍帶來一定的安全風險；此外，近期研究顯示，相較於基於 SB 的基因轉移方法，慢病毒插入活躍基因的偏好性更高。

The field has developed various alternative gene transfer methods that can be worked with at BSL-1 21 . AAV is a commonly used gene therapy vector; however, because of the dilution effect, AAV-transduced T cells have a gradual reduction in transgene expression, making an AAV-only system not ideal for delivery of CAR transgenes into T cells. Electroporation of DNA transposon/transposase and of CAR-encoding mRNA construct are two non-viral gene-transfer strategies, but key limitations include low viability and high toxicity for the former and transient transgene expression for the latter.

該領域已研發出多種可在 BSL-1 環境下操作的替代性基因轉移方法。AAV 是基因治療中常用的載體；然而由於稀釋效應，經 AAV 轉導的 T 細胞其轉殖基因表現量會逐漸衰退，使得單純使用 AAV 的系統並不適合將 CAR 轉殖基因遞送至 T 細胞中。電穿孔遞送 DNA 轉位子／轉位酶以及編碼 CAR 的 mRNA 建構體為兩種非病毒基因轉移策略，但其關鍵限制在於：前者細胞存活率低且毒性高，後者則僅能短暫表現轉殖基因。

The notable success of immune cell-based cell therapies has invited the introduction of other technologies to enhance immune cell engineering. CRISPR is one such technology that is being rapidly and broadly applied to immune cell editing 29,30,64 . Such strategies rely on Cas9, Cas12a/Cpf1 or other DNA-targeting endonucleases to generate double-strand breaks (DSBs), which are then repaired with a donor template via homology-directed repair (HDR). The efficiency of these knock-in/knock-out systems is thus dependent on two steps: (1) the efficiency of enzymatic gene knockout and (2) the rate of incorporation of the homology template. As to (1), knockout efficiency depends on the availability of an optimal guide because poorly designed guides may not cut efficiently and may cause undesired off-target effects 65–70 . In addition, CRISPR knockout generates exposed DSBs that may trigger mutagenic non-homologous end-joining pathways rather than HDR, which is especially hazardous for off-target editing, when no repair template is available for HDR to occur. As to (2), HDR is limited to the late S and G2 phases of the cell cycle 71 , restricting the interval in which the second step can occur. In CRISPR-based gene editing approaches, DSB occurs and brings two types of risk—the triggering of the p53 pathway and the possibility of chromosome alterations, which increases with the number of DSBs 62 , for example, the observed chromosomal aberrations following Cas9-mediated genome editing in recent studies 31–33 . MAJESTIC itself does not involve CRISPR-based gene editing.

以免疫細胞為基礎之細胞療法的顯著成功，促使學界引進其他技術來強化免疫細胞工程。CRISPR 便是其中一種正被迅速且廣泛應用於免疫細胞編輯的技術。此類策略依賴 Cas9、Cas12a/Cpf1 或其他靶向 DNA 的核酸內切酶產生雙股斷裂（DSB），隨後藉由同源重組修復（HDR）並利用供體模板（donor template）進行修復。因此，這些基因嵌入／剔除（knock-in/knock-out）系統的效率取決於兩個步驟：(1) 酵素進行基因剔除的效率，以及 (2) 同源模板整合的速率。關於 (1)，剔除效率取決於是否有最適的引導 RNA，因為設計不良的引導序列可能無法有效切割，並可能引發非預期的脫靶效應。此外，CRISPR 剔除所產生的暴露 DSB 可能會觸發具突變傾向的非同源性末端接合（NHEJ）途徑而非 HDR；在發生脫靶編輯且無修復模板可供 HDR 進行時，這種情況尤其危險。關於 (2)，HDR 僅局限於細胞週期的 S 期晚期及 G2 期，因而限制了第二步驟能夠發生的時間區間。在基於 CRISPR 的基因編輯方法中，DSB 的產生伴隨兩種風險：觸發 p53 途徑，以及引發染色體變異的可能性——後者風險會隨著 DSB 數量的增加而提高，例如近期研究中觀察到 Cas9 介導基因編輯後發生的染色體異常。MAJESTIC 本身則不涉及基於 CRISPR 的基因編輯。

Unlike γ-retroviruses, SB reduces the likelihood of genotoxicity as studies have shown that this class of transposons has close to a random genomic integration profile 72 . However, introduction of the SB system into cells by DNA transfection or electroporation can lead to higher cellular toxicity 38,73 . During remobilization, SB can leave behind a tri-nucleotide footprint; thus, continuous remobilization of the transposon is a potential limitation of an all-in-one AAV-SB system 44 , where both the transposon and transposase are delivered by AAV. Our system addresses this issue by separating the transposase into a transient delivery component (mRNA). A previous study used a hyperactive transposase SB100X to improve CAR T-cell transduction of DNA transposon 74 . The SB system has also been engineered in the form of combinations or hybrid vectors, for example, dCas9–SB100X to re-target SB transposition 75 , and an adenovirus–SB hybrid system to achieve higher transduction efficiency 76 . The MAJESTIC system differs from all such efforts by combining the advantages of all three delivery vehicles (AAV, transposon and mRNA) in an organic manner: transducing cells with the hybrid AAV-transposon vector with electroporation of transposase mRNA. AAV-SB transduction retains the benefits of high cell viability and stable transgene expression. The process of gene transfer of the MAJESTIC system is similar to conventional SB nucleofection, with mRNA electroporation instead of plasmid or MC electroporation and an extra AAV transduction step in which the virus is added directly into the media. From our data, it appears that approaches involving DNA electroporation including plasmid transposon, MC/MC and/or MC/mRNA naturally have an associated impact on cell viability and yield. MAJESTIC avoids introducing circular DNA into cells and instead uses AAV and mRNA, both of which have reasonably low cellular toxicity.

與 γ-反轉錄病毒不同，研究顯示 SB 這類轉座子在基因體中的嵌入位點接近隨機分佈，因而能降低基因毒性的風險。然而，若透過 DNA 轉染或電穿孔將 SB 系統導入細胞，往往會導致較高的細胞毒性。此外，SB 在重新動員轉座的過程中可能會留下三核苷酸足跡，因此若採用由 AAV 同時遞送轉座子與轉座酶的一體化（all-in-one）AAV-SB 系統，轉座子的持續再動員便是一大潛在限制。我們的系統將轉座酶改以暫時表現的 mRNA 形式遞送，成功解決了此問題。先前已有研究利用高活性轉座酶 SB100X 來提升 DNA 轉座子在 CAR T 細胞中的轉導效果。SB 系統也曾被工程化為各種組合或嵌合載體，例如藉由 dCas9–SB100X 重新導向 SB 的轉座定位，或是利用腺病毒–SB 嵌合系統達到更高的轉導效率。MAJESTIC 系統則與以往的嘗試不同，其有機地結合了 AAV、轉座子與 mRNA 這三種遞送載具的優勢：先以 AAV-轉座子嵌合載體轉導細胞，再搭配轉座酶 mRNA 的電穿孔。AAV-SB 轉導保留了高細胞存活率與外源基因穩定表現的優點。MAJESTIC 系統的基因轉移流程與傳統的 SB nucleofection 相似，不同之處在於它是以 mRNA 電穿孔取代質體或 MC 電穿孔，並額外增加了一道直接在培養基中加入病毒的 AAV 轉導步驟。從我們的數據來看，凡是涉及質體轉座子、MC/MC 及／或 MC/mRNA 等 DNA 電穿孔的方法，必然會對細胞存活率與產量造成負面影響。MAJESTIC 則避免將環狀 DNA 送入細胞，改採細胞毒性皆相當低的 AAV 與 mRNA。

*Supplementary Table 1 | Comparison of gene-delivery and cell-engineering technologies.*

| Gene delivery systems | Vehicle class | Cellular toxicity (ex vivo) | Geno-toxicity | Genomic DSB generation | p53 pathway trigger | Duration of transgene expression | Transgene silencing | Integration efficiency | Integration preference | Transduction | Tropism (Targetable cell types) | Biosafety | Viral titer | Cargo limitation | GMP cost |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| Retrovirus | Viral | Low | Medium - High | No | Low | Stable | Frequent | Mid | TSS | Dividing cells only | Various, by pseudotype | BSL-2/2+ | Low | ≤ 8kb | Medium-High |
| Lentivirus | Viral | Low | Medium | No | Low | Stable | Frequent | Mid | Transcription units | Non- or dividing cells | Various, by pseudotype | BSL-2/2+ | Low | ≤ 8kb | Medium-High |
| AAV | Viral | Low | Low | No | Low | Transient | Infrequent | Non-integrating | NA | Non- or dividing cells | Various, by serotype | BSL-1 | High | ≤ 4.7kb | Medium-High |
| Transposon (DNA) | Non-viral | High | Low | No | Low | Stable | Infrequent | Mid | Random | Non- or dividing cells | Limited | BSL-1 | - | Large, but reduce w. size | Low |
| Plasmid / Minicircle DNA | Non-viral | Medium - High | Low | No | Low | Transient | Infrequent | Non-integrating | NA | Non- or dividing cells | Limited | BSL-1 | - | Large, but reduce w. size | Medium |
| mRNA | Non-viral | Low | Low | No | Low | Transient | Infrequent | Non-integrating | NA | Non- or dividing cells | Various | BSL-1 | - | Large, but usually <12kb | Medium |
| Cas9 RNP + DNA donor | Non-viral | Medium - High | Medium - High | Yes | High | Stable | Infrequent | Mid - High | Targeted | Dividing cells only | Various | BSL-1 | NA | Large, but reduce w. size | High |
| KIKO (AAV + Cpf1 mRNA) | Composite | Low | Low | Yes | High | Stable | Infrequent | High | Targeted | Dividing cells only | Various | BSL-1 | High | ≤ 4.7kb | High |
| MAJESTIC (mRNA:AAV-SB) (this study) | Composite | Medium | Low | No | Low | Stable | Infrequent | High | Random | Non- or dividing cells | Various, by serotype | BSL-1 | High | ≤ 4.3kb | High |

The MAJESTIC system has a number of limitations. By virtue of relying on AAVs for gene transfer, the MAJESTIC system will be limited by the packaging size of the AAV, ~4.75 kb (~4.3 kb without SB arms; Supplementary Table 1) . This is usually sufficient to include the CAR construct and additional elements (such as iCasp9) but will face challenges with significantly larger transgenes , which could be accommodated with DNA transposon plasmid/MC systems, as transposons can in principle carry large transgene cargos, although the efficiency may drop as the size increases 77 . In addition, given that MAJESTIC is a composite system, the generation of therapeutic immune cells is a two-step process including electroporation/nucleofection + viral transduction , although they can be streamlined to be performed at the same period (as demonstrated in our 0 h transduction/electroporation experiments); lentivirus and plasmid electroporation are both one-step methods. Also, compared with lentivirus or plasmid production, the good manufacturing practice (GMP) production cost of MAJESTIC will be higher because of the requirement for both AAV and mRNA . Without considering yield, MAJESTIC, knock-in and knock-out, AAV and lentiviral/retroviral approaches all have higher GMP cost compared with non-viral approaches such as transposon/MC, which is more economic to manufacture per today’s GMP landscape (Supplementary Table 1). MAJESTIC itself cannot achieve precisely targeted gene editing as CRISPR; rather, its advantage is being a high-efficiency gene-editing-free delivery approach . We present MAJESTIC as an alternative cargo delivery and therapeutic cell generation strategy with the strength of producing CAR+ cells with high viability at high yield. We thus propose that the MAJESTIC system may be worth considering when viability or yield are particularly important.

MAJESTIC 系統仍存在若干限制。由於仰賴 AAV 進行基因轉移，MAJESTIC 系統會受限於 AAV 的包裝容量，約為 4.75 kb（若扣除 SB 臂則約為 4.3 kb；補充表 1）。這樣的容量通常足以容納 CAR 建構體及額外元件（例如 iCasp9），但若面對顯著更大的外源基因則會面臨挑戰；而 DNA 轉座子質體／MC 系統因轉座子理論上可承載較大的外源基因酬載，便較能容納此類大基因，儘管其效率可能會隨尺寸增加而下降。此外，由於 MAJESTIC 屬於複合系統，製備治療性免疫細胞需經過「電穿孔／nucleofection 加上病毒轉導」的兩步驟流程，不過兩者可經整合精簡至同一時段進行（正如我們在 0 h 轉導／電穿孔實驗中所證實）；相較之下，慢病毒感染與質體電穿孔皆為單一步驟方法。再者，與慢病毒或質體製備相比，MAJESTIC 因同時需要 AAV 與 mRNA，其優良製造規範（GMP）生產成本較高。若不考慮產量，依現行的 GMP 製造現況，MAJESTIC、基因敲入與敲除、AAV 以及慢病毒／反轉錄病毒等方法，比起轉座子／MC 這類製造上更具經濟效益的非病毒方法，GMP 成本皆偏高（補充表 1）。MAJESTIC 本身無法像 CRISPR 那樣實現精準的定點基因編輯，其優勢在於作為一種高效且無須基因編輯的遞送途徑。我們將 MAJESTIC 定位為一種替代性的酬載遞送與治療性細胞製備策略，其強項在於能以高產量製備出高存活率的 CAR+ 細胞。因此我們認為，在存活率或產量尤為關鍵的情況下，MAJESTIC 系統十分值得考慮。

In Supplementary Table 1 we summarized the differences, advantages and limitations of the MAJESTIC system and of other approaches for therapeutic cell engineering. It should be noted that MAJESTIC does not replace nor diminish other methods; instead, it provides a recently developed alternative for gene-delivery technology that is superior and advantageous in certain feature areas, such as high viability, efficiency and yield. However, MAJESTIC is associated with limitations of cargo size and with additional procedures and costs. The versatility of the MAJESTIC system is not limited to cell therapy for cancer; any therapy or research effort using engineered immune cells could, in principle, benefit from this system. Future research could examine the efficacy of MAJESTIC in generating CAR T cells from T cells derived from patients with cancer in translational studies to validate the utility in a more clinically relevant scenario . Further improvements in the safety of the system can be achieved, using other components, including different AAV serotypes, other viral vectors or different transposon systems such as a high-soluble SB transposase 54 . Because of the modular nature of the MAJESTIC system, other cargos and cell types can be tested.

我們在補充表 1 中彙整了 MAJESTIC 系統與其他治療性細胞工程方法的差異、優勢與限制。值得注意的是，MAJESTIC 並非要取代或否定其他方法，而是為基因遞送技術提供了一種新興的替代選擇，並在特定關鍵面向（例如高存活率、高效率與高產量）展現出卓越的優勢。然而，MAJESTIC 亦伴隨著酬載容量的限制，以及流程與成本的增加。MAJESTIC 系統的多功能性並不限於癌症細胞療法；原則上，任何利用工程化免疫細胞的治療或研究均可受惠於此系統。未來研究可在轉譯醫學研究中，進一步評估利用 MAJESTIC 從癌症病患來源的 T 細胞製備 CAR T 細胞的成效，以驗證其在更具臨床關聯性情境下的實用價值。此外，亦可藉由導入其他組件來進一步提升系統的安全性，例如測試不同的 AAV 血清型、其他病毒載體，或是如高溶解度 SB 轉座酶等不同轉座子系統。得益於 MAJESTIC 系統的模組化特性，未來亦可進一步拓展測試其他酬載與細胞類型。

## Methods

研究方法

### Institutional approval

機構審查核准

This study has received institutional regulatory approval. All recombinant DNA and biosafety work were performed under the guidelines of Yale Environment, Health and Safety Committee with approved protocols (Chen-rDNA-15-45; Chen-rDNA-18-45). All human sample work was performed under the guidelines of Yale University Institutional Review Board with an approved protocol (HIC#2000020784). All animal work was performed under the guidelines of Yale University Institutional Animal Care and Use Committee with approved protocols (Chen-2018-20068; Chen-2021-20068).

本研究已獲機構法規審查核准。所有重組 DNA 及生物安全相關實驗均遵循耶魯大學環境、健康與安全委員會（Yale Environment, Health and Safety Committee）之指導方針進行，並符合核准之計畫協議（Chen-rDNA-15-45；Chen-rDNA-18-45）。所有人類檢體相關實驗均遵循耶魯大學人體試驗委員會（Yale University Institutional Review Board）之指導方針進行，計畫核准編號為 HIC#2000020784。所有動物實驗均遵循耶魯大學實驗動物照護及使用委員會（Yale University Institutional Animal Care and Use Committee）之指導方針進行，並符合核准之計畫協議（Chen-2018-20068；Chen-2021-20068）。

### Mouse model

小鼠模型

Mice were housed in standard conditions in Yale vivarium, maintained on a 12 h light and dark cycle (07:00 to 19:00 light on). Mice, both females and males, aged 8–12 weeks were used for experiments. NOD-scid IL2Rgammanull mice were purchased from JAX and bred in-house for T cell-based anti-tumour therapeutic efficacy testing experiments. Mouse health was monitored daily after tumour induction.

小鼠飼養於耶魯大學動物房的標準環境中，維持 12 h 光暗循環（07:00 至 19:00 為光照期）。實驗使用 8–12 週齡的雌性與雄性小鼠。NOD-scid IL2Rgammanull 小鼠購自 JAX，並於機構內自行繁殖，用於以 T 細胞為基礎的抗腫瘤療效評估實驗。腫瘤接種後，每日監測小鼠的健康狀況。

### Construction of AAV-SB-CAR vector

AAV-SB-CAR 載體之建構

To create hybrid AAV-SB-CAR vectors , we began with our previously established AAV-SB-CRISPR vector as a backbone , which has an sgRNA/SB100X expression cassette nested between SB arms and AAV ITRs 44 . We replaced this expression cassette between the U6 promoter and the short polyA sequence with a CAR or other expression cassettes . As this study utilized multiple types of CAR (such as CD22 and BCMA), we obtained each CAR sequence via either (1) PCR amplification of CAR sequences from existing CAR constructs 78 or (2) Integrated DNA Technologies gene synthesis . The SB100X transposase was subcloned from 44 and cloned into the Nco I and Hind III restriction endonuclease sites of the empty vector pcDNA3.1, which was used for in vitro transcription of mRNA .

為建構 AAV-SB-CAR 嵌合載體，我們以先前建立的 AAV-SB-CRISPR 載體作為骨架，該載體的 SB 臂與 AAV ITR 之間嵌有 sgRNA/SB100X 表現卡匣。我們將位於 U6 啟動子與短 polyA 序列之間的此表現卡匣替換為 CAR 或其他表現卡匣。由於本研究使用了多種 CAR（例如 CD22 與 BCMA），我們透過以下兩種途徑之一獲取各 CAR 序列：(1) 自既有的 CAR 建構體中經 PCR 增幅出 CAR 序列，或 (2) 由 Integrated DNA Technologies 進行基因合成。SB100X 轉座酶則是自先前建構的載體次選殖出來，並構築至空載體 pcDNA3.1 的 Nco I 與 Hind III 限制酶切割位點中，用於 mRNA 的體外轉錄。

### Preparation of MC DNA

MC DNA 之製備

Genes of interest such as SB-CAR and SB100X constructs were first cloned into a parental plasmid (System Biosciences). Then MC DNA was produced and purified by using an MC-Easy Kit (System Biosciences) , without the optional dNTP removal step .

首先將 SB-CAR 與 SB100X 建構體等目標基因選殖至親代質體（System Biosciences）中。接著使用 MC-Easy Kit（System Biosciences）製備並純化 MC DNA，此過程省略了選用的 dNTP 去除步驟。

### Cell culture

細胞培養

HEK293T, NALM6, MM.1R, MCF7, NK-92, THP-1, human CD14+ monocytes, human peripheral blood mononuclear cells (PBMCs) and human iPSCs were purchased from commercial sources (ThermoFisher, American Type Culture Collection and StemCell) . HEK293T and MCF7 cells were cultured in DMEM (Gibco) media supplemented with 10% FBS (Corning) and 200 U ml −1 penicillin–streptomycin (Gibco), hereafter referred to as D10 . NALM6 and MM.1R cells were cultured in RPMI-1640 (Gibco) media supplemented with 10% FBS and 200 U ml −1 penicillin–streptomycin.

HEK293T、NALM6、MM.1R、MCF7、NK-92、THP-1、人類 CD14+ 單核球、人類周邊血單核細胞（PBMCs）與人類 iPSC 均購自商業來源（ThermoFisher、American Type Culture Collection 及 StemCell）。HEK293T 與 MCF7 細胞培養於添加 10% FBS（Corning）及 200 U ml −1 青黴素–鏈黴素（Gibco）的 DMEM（Gibco）培養基中，以下簡稱 D10。NALM6 與 MM.1R 細胞則培養於添加 10% FBS 及 200 U ml −1 青黴素–鏈黴素的 RPMI-1640（Gibco）培養基中。

NK-92 cells were cultured in Minimum Essential Medium α (Gibco) supplemented with 12.5% horse serum, 12.5% FBS , 0.2 mM inositol, 0.1 mM 2-mercaptoethanol, 0.02 mM folic acid , and 200 U ml −1 human IL-2 (BioLegend) .

NK-92 細胞培養於添加 12.5% 馬血清、12.5% FBS、0.2 mM 肌醇、0.1 mM 2-巰基乙醇、0.02 mM 葉酸及 200 U ml −1 人類 IL-2（BioLegend）的 Minimum Essential Medium α（Gibco）培養基中。

THP-1 and CD14+ monocytes were cultured in RPMI-1640 media supplemented with 10% FBS, 1% Glutamax, 1% HEPES, and 1% penicillin–streptomycin. About 20 ng ml −1 of human granulocyte-macrophage colony-stimulating factor (BioLegend) was used to differentiate monocytes into macrophages for 7 days , then macrophages were collected for electroporation and/or viral transduction, CAR-MA cells were maintained in RPMI complete media supplied with 20 ng ml −1 of human granulocyte-macrophage colony-stimulating factor.

THP-1 與 CD14+ 單核球培養於添加 10% FBS、1% Glutamax、1% HEPES 及 1% 青黴素–鏈黴素的 RPMI-1640 培養基中。以約 20 ng ml −1 的人類顆粒球-巨噬細胞群落刺激因子（BioLegend）誘導單核球分化為巨噬細胞，歷時 7 天後收集巨噬細胞進行電穿孔及／或病毒轉導；CAR-MA 細胞則維持於添加有 20 ng ml −1 人類顆粒球-巨噬細胞群落刺激因子的 RPMI 完全培養基中。

Human PBMCs, CD4 and CD8 T cells were purchased from the StemCell and cultured in X-VIVO 15 media (Lonza) supplied with 5% human AB serum (MP Biomedicals) and 400 U ml −1 human IL-2 (BioLegend). T cells were activated with Dynabeads Human T-Activator CD3/CD28 (ThermoFisher) with a T cell:beads ratio at 1:1 . In this study, multiple T-cell donors were involved in various experiments; the donors for each experiment are clarified in figure legends.

人類 PBMCs、CD4 及 CD8 T 細胞購自 StemCell，並培養於添加 5% 人類 AB 型血清（MP Biomedicals）與 400 U ml −1 人類 IL-2（BioLegend）的 X-VIVO 15 培養基（Lonza）中。T 細胞以 Dynabeads Human T-Activator CD3/CD28（ThermoFisher）活化，T 細胞與磁珠比例為 1:1。本研究之各項實驗涵蓋多位 T 細胞捐贈者，各實驗對應之捐贈者均於圖說明文字中詳細標明。

Human iPSCs were cultured in StemFlex Medium (Gibco) .

人類 iPSC 培養於 StemFlex 培養基（Gibco）中。

### Lentivirus production and titration

慢病毒製備與效價測定

Low-passage (less than 15 passages) HEK293T cells were used for lentiviral packaging. One day before transfection, 2 × 10 7 HEK293T cells were seeded per 150 mm dish. D10 media was replaced with 13 ml pre-warmed Opti-MEM medium (Invitrogen) before transfection. For each plate, 20 μg transgene plasmid, 15 μg psPAX2 (Addgene), 10 μg pMD2.G (Addgene) and 90 μl lipofectamine 2000 (Thermo Fisher) were mixed in 450 μl Opti-MEM. The mixture was vortexed briefly and incubated for 10–15 min at room temperature, then added dropwise to cells. To minimize the toxicity of lipofectamine, Opti-MEM media was replaced with pre-warmed 20 ml D10 media 5–6 h after transfection . Viral supernatant was collected 48 h post-transfection and then concentrated using the Amicon Ultra-15 centrifugal filter unit (Millipore) or purified with Lenti-X Concentrator (Takara) . All virus were titrated with Lenti-X GoStix Plus (Takara) before being aliquoted and stored at −80 °C .

慢病毒包裝使用低代數（少於 15 代）的 HEK293T 細胞。轉染前一天，以每盤 150 mm 培養皿 2 × 10 7 個 HEK293T 細胞的密度進行接種。轉染前將 D10 培養基更換為 13 ml 預熱的 Opti-MEM 培養基（Invitrogen）。針對每個培養皿，將 20 μg 外源基因質體、15 μg psPAX2（Addgene）、10 μg pMD2.G（Addgene）及 90 μl Lipofectamine 2000（Thermo Fisher）混合於 450 μl Opti-MEM 中。混合液短暫渦旋振盪後於室溫下靜置 10–15 min，隨後逐滴加入細胞中。為降低 Lipofectamine 的毒性，於轉染 5–6 h 後將 Opti-MEM 培養基置換為 20 ml 預熱的 D10 培養基。於轉染後 48 h 收集病毒上清液，接著使用 Amicon Ultra-15 離心過濾管（Millipore）濃縮或以 Lenti-X Concentrator（Takara）純化。所有病毒在分裝並保存於 −80 °C 之前，均使用 Lenti-X GoStix Plus（Takara）測定效價。

### AAV production, purification and titration

AAV 製備、純化與效價測定

HEK293T cells were prepared in 150 mm dishes as above . D10 media was replaced with 13 ml pre-warmed DMEM (FBS-free). For each 150 mm dish, HEK293T cells were transiently transfected with 5.2 μg transfer, 8.9 μg AAV6 serotype and 10.4 μg pDF6 plasmids , which was pre-mixed with 130 μl of polyethylenimine (1 mg ml −1 ) in 450 μl Opti-MEM medium. After 6 h of transfection, DMEM was replaced with 20 ml pre-warmed D10 media . Transfected cells were dislodged and collected in 50 ml Falcon tubes 72 h post-transfection for AAV purification . AAV purification was performed as previously reported 44 . Viral titre was measured via reverse transcription qPCR with a Taqman probe targeting the elongation factor 1α short sequence in the AAV vector .

HEK293T 細胞依前述方法於 150 mm 培養皿中準備。轉染前將 D10 培養基置換為 13 ml 預熱的無血清 DMEM。針對每個 150 mm 培養皿，將 5.2 μg transfer 質體、8.9 μg AAV6 血清型質體及 10.4 μg pDF6 質體與 130 μl 聚乙烯亞胺（polyethylenimine，1 mg ml −1 ）預先在 450 μl Opti-MEM 培養基中混合，隨後瞬時轉染 HEK293T 細胞。轉染 6 h 後，將 DMEM 置換為 20 ml 預熱的 D10 培養基。轉染後 72 h，將細胞剝離並收集於 50 ml Falcon 離心管中以進行 AAV 純化。AAV 純化步驟如先前文獻所述進行。病毒效價則是以針對 AAV 載體中延伸因子 1α（elongation factor 1α）短序列的 TaqMan 探針，透過反轉錄 qPCR 進行測定。

### Copy number determination

套數測定

T cells were collected on day 21 after electroporation and washed with PBS twice to remove the media. Cells were incubated with CD22-Fc protein (R&D Systems) in PBS for 30 min on ice and washed with PBS twice to remove the unbonded protein. The cells were then stained with anti-human IgG Fc-APC (BioLegend, catalogue number 366906) on ice for 30 min and washed with PBS twice. The CAR-positive T cells were purified by Anti-APC MicroBeads (Miltenyi). After that, gDNA was extracted using the Qiagen Blood Mini Kit . To minimize episomal AAV contamination , the extracted gDNA samples were separated on a 1% agarose gel, and DNA bands over 10 kbp were gel isolated and purified with QIAquick Gel Extraction Kit (Qiagen). We conducted qPCR to determine copy number, using primers that specifically target SB transposon :

於電穿孔後第 21 天收集 T 細胞，並以 PBS 清洗兩次以去除培養基。將細胞與溶於 PBS 的 CD22-Fc 蛋白（R&D Systems）於冰上培養 30 min，隨後以 PBS 清洗兩次以去除未結合的蛋白。接著將細胞以 anti-human IgG Fc-APC（BioLegend，目錄編號 366906）於冰上染色 30 min，並以 PBS 清洗兩次。隨後使用 Anti-APC MicroBeads（Miltenyi）純化 CAR 陽性 T 細胞。之後使用 Qiagen Blood Mini Kit 萃取 gDNA。為盡量減少游離 AAV 的污染，將萃取的 gDNA 檢體經 1% 瓊脂糖膠電泳分離，切膠回收大於 10 kbp 的 DNA 條帶，並使用 QIAquick Gel Extraction Kit（Qiagen）進行純化。我們使用專一性針對 SB 轉位子的引子進行 qPCR 以測定套數：

IRDR-left (forward: 5′-CTCGTTTTTCAACTACTCCACAAATTTCT-3′; reverse: 5′-GTGTCATGCACAAAGTAGATGTCCTA-3′)

IRDR-left（正向：5′-CTCGTTTTTCAACTACTCCACAAATTTCT-3′；反向：5′-GTGTCATGCACAAAGTAGATGTCCTA-3′）

IRDR-right (forward: 5′-GCTGAAATGAATCATTCTCTCTACTATTATTCTGA-3′; reverse: 5′-AATTCCCTGTCTTAGGTCAGTTAGGA-3′) .

IRDR-right（正向：5′-GCTGAAATGAATCATTCTCTCTACTATTATTCTGA-3′；反向：5′-AATTCCCTGTCTTAGGTCAGTTAGGA-3′）。

As an internal control, we amplified samples with primers for RPPH1 , a housekeeping gene known to have two copies per cell 50 (forward: 5′-AGCTGAGTGCGTCCTGTCACT-3′; reverse: 5′-TCTGGCCCTAGTCTCAGACCTT-3′).

作為內建對照，我們使用管家基因 RPPH1 的引子擴增檢體，該基因在每顆細胞中已知具有兩個套數（正向：5′-AGCTGAGTGCGTCCTGTCACT-3′；反向：5′-TCTGGCCCTAGTCTCAGACCTT-3′）。

The qPCR reactions were set up with 30 ng of gDNA (using three technical replicates), forward and reverse primers at a final concentration of 250 nM, and SYBR Green PowerUp Master Mix (ThermoFisher). Reactions were run in standard mode: a 2 min hold at 95 °C followed by 40 cycles of 15 s at 95 °C to denature and 60 s at 60 °C to anneal and extend.

qPCR 反應系統使用 30 ng gDNA（進行三次技術重複）、最終濃度為 250 nM 的正向與反向引子，以及 SYBR Green PowerUp Master Mix（ThermoFisher）配製。反應於標準模式下進行：95 °C 維持 2 min，隨後進行 40 個循環（95 °C 變性 15 s，60 °C 黏合與延伸 60 s）。

### Excision efficiency determination

切除效率測定

T cells were collected at different time points after SB100X mRNA and viral transduction for transposase excision efficiency evaluation. Primers 5′-ccgcacgcgttctagact-3′ targeting AAV backbone and 5′-acaaagtagatgtcctaactgacttgcc-3′ targeting SB left arm were designed to evaluate SB left arm excision efficiency . Primers 5′-gccgctcggtccgcacgtg-3′ targeting AAV backbone and 5′-agtgagtttaaatgtatttggctaaggtgtatg-3′ targeting SB right arm were designed to evaluate SB right arm excision efficiency. The SYBR Green Master Mix (ThermoFisher) was applied for qPCR quantification as previously described. For the excision efficiency calculation, the AAV-SB-CAR only group (only transduced with AAV) was determined as baseline level of viral copy number that existed in the T cells , then viral copy number in the AAV-SB-CAR + SB100X mRNA group was divided by the baseline viral copy number, which was determined as excision efficiency .

在轉導 SB100X mRNA 與病毒後的不同時間點收集 T 細胞，以評估轉位酶的切除效率。設計針對 AAV 骨架的引子 5′-ccgcacgcgttctagact-3′ 與針對 SB 左臂的引子 5′-acaaagtagatgtcctaactgacttgcc-3′ 用於評估 SB 左臂的切除效率。設計針對 AAV 骨架的引子 5′-gccgctcggtccgcacgtg-3′ 與針對 SB 右臂的引子 5′-agtgagtttaaatgtatttggctaaggtgtatg-3′ 則用於評估 SB 右臂的切除效率。如前所述，採用 SYBR Green Master Mix（ThermoFisher）進行 qPCR 定量。在切除效率的計算上，以僅轉導 AAV 的 AAV-SB-CAR 組作為 T 細胞中存在病毒套數的基準線，接著將 AAV-SB-CAR + SB100X mRNA 組的病毒套數除以此基準病毒套數，以此計算出切除效率。

### Flow cytometry

流式細胞分析

T cells (or other immune cells) were collected and spun down to remove media. For CAR constructs lacking a Flag tag (for example, for CD22 and BCMA CARs) , cells were incubated with CD22-Fc or BCMA-Fc protein (R&D Systems) in PBS for 30 min on ice, then stained with anti-human IgG Fc-PE and other immune markers antibodies and incubated on ice for 30 min. For CAR constructs containing a Flag tag, Flag was stained directly with an anti-Flag antibody . For the CD19.20.CAR detection, cells were incubated with biotinylated protein L (R&D) on ice for 30 min, then stained with APC streptavidin for 30 min on ice . General T-cell marker staining such as exhaustion and memory followed a previous study 78 . In brief, T cells or CAR T cells were collected and washed with MACS buffer (0.5% BSA and 2 mM EDTA in PBS) then stained with specific antibodies for 30 min on ice . Cells were washed with MACS buffer after staining and then analysed on a BD FACS Aria cytometer . Data analysis was performed using FlowJo software 9.9.4 (Threestar) . All flow cytometry antibodies were purchased from BioLegend. In this study, CD4+ cells refer to cell populations that were gated CD3 positive and CD8 negative . CD8+ cells refer to cell populations that were gated CD3 positive and CD8 negative.

收集 T 細胞（或其他免疫細胞）並離心以去除培養基。針對缺乏 Flag 標籤的 CAR 建構體（例如 CD22 及 BCMA CAR），將細胞與溶於 PBS 的 CD22-Fc 或 BCMA-Fc 蛋白（R&D Systems）於冰上培養 30 min，接著以 anti-human IgG Fc-PE 及其他免疫標記抗體染色，並於冰上培養 30 min。針對帶有 Flag 標籤的 CAR 建構體，則直接使用 anti-Flag 抗體對 Flag 進行染色。針對 CD19.20.CAR 的檢測，將細胞與生物素化 protein L（R&D）於冰上培養 30 min，隨後以 APC streptavidin 於冰上染色 30 min。耗竭與記憶等常規 T 細胞標記染色方法參照先前研究。簡言之，收集 T 細胞或 CAR T 細胞，以 MACS 緩衝液（含 0.5% BSA 與 2 mM EDTA 的 PBS）清洗後，使用專一性抗體於冰上染色 30 min。染色後以 MACS 緩衝液清洗細胞，隨後於 BD FACS Aria 流式細胞儀上進行分析。數據分析採用 FlowJo 軟體 9.9.4（Threestar）。所有流式細胞儀抗體均購自 BioLegend。在本研究中，CD4+ 細胞係指圈選為 CD3 陽性且 CD8 陰性的細胞群；CD8+ 細胞係指圈選為 CD3 陽性且 CD8 陰性的細胞群。

### Kill assay (co-culture cytotoxicity)

毒殺試驗（共培養細胞毒性）

To interrogate AAV-SB-CAR T-cell killing efficacy, 1 × 10 5 of NALM6-GL (GFP-Luciferase) , 1 × 10 5 of MM.1R-GL and 5 × 10 4 of MCF7-PL (Puromycin-Luciferase) cancer cell lines per well per 100 μl T-cell media were seeded in 96-well plates. Corresponding CAR T cells or CAR NK cells were then added according to various effector-to-target (T/NK cell: cancer cell) ratios . All input CAR T cells or CAR NK cells were normalized by CAR-positive percentage to make sure each well received a consistent number of CAR-positive cells . Cytolysis was measured through luciferase assays . About 150 μg ml −1 D-luciferin (PerkinElmer) was added to the plate using a multi-channel pipette . Following an ~5 min incubation at room temperature, luciferin intensity was measured by a plate reader (PerkinElmer) .

為評估 AAV-SB-CAR T 細胞的毒殺效力，將 1 × 10 5 個 NALM6-GL（GFP-Luciferase）、1 × 10 5 個 MM.1R-GL 及 5 × 10 4 個 MCF7-PL（Puromycin-Luciferase）癌細胞株以每孔 100 μl T 細胞培養基接種於 96 孔盤中。接著依據不同的效靶比（T/NK 細胞：癌細胞）加入相應的 CAR T 細胞或 CAR NK 細胞。所有加入的 CAR T 細胞或 CAR NK 細胞皆依 CAR 陽性百分比進行標準化校正，以確保每孔皆加入一致數量的 CAR 陽性細胞。細胞溶解程度透過冷光分析測定。使用多爪微量移液管每孔加入約 150 μg ml −1 的 D-luciferin（PerkinElmer）。於室溫下培養約 5 min 後，以微孔盤判讀儀（PerkinElmer）測量冷光強度。

### In vivo CAR T-cell functionality testing

體內 CAR T 細胞功能測試

NOD-scid IL2Rgammanull mice were intravenously injected with 5 × 10 5 NALM6-GL cancer cells. After 4 days of cancer inoculation, 5 × 10 6 CD22.CAR T cells were injected in the tail vein as treatments . Bioluminescent imaging was performed via IVIS system to monitor leukaemia progression . Animal survival study followed an approved death-as-endpoint protocol .

NOD-scid IL2Rgammanull 小鼠經靜脈注射 5 × 10 5 個 NALM6-GL 癌細胞。接種癌細胞 4 天後，經尾靜脈注射 5 × 10 6 個 CD22.CAR T 細胞作為治療。利用 IVIS 系統進行生物冷光造影以監測白血病進程。動物存活試驗遵循經核准的以死亡為終點實驗規範。

### In vitro mRNA transcription

體外 mRNA 轉錄

There were two sources for the mRNA used in this study: (1) commercial synthesis by TriLink Biotechnologies (TriLink mRNA was used in Figs. 2a and 4, Extended Data Figs. 2, 3, 4 and 6 and Supplementary Fig. 1) and (2) in vitro transcription (used in experiments in figures otherwise) from the SB100X plasmid using the HiScribe T7 ARCA mRNA (with tailing) Kit (NEB) . Following RNA transcription in vitro, DNase treatment and poly-A tailing , RNA purification was conducted using the Monarch RNA Cleanup Kit (50 μg) (NEB) . After the concentration of the product was measured via Nanodrop (with default RNA settings), the RNA was aliquoted and stored at −80 °C . RNA was thawed on ice shortly before use in electroporation .

本研究使用的 mRNA 共有兩種來源：(1) 由 TriLink Biotechnologies 商業合成（TriLink mRNA 用於圖 2a 與 4、延伸數據圖 2、3、4 與 6 以及補充圖 1）；(2) 使用 HiScribe T7 ARCA mRNA (with tailing) Kit（NEB）從 SB100X 質體進行體外轉錄（用於其餘圖示之實驗）。經體外 RNA 轉錄、DNase 處理及 poly-A 尾加尾後，使用 Monarch RNA Cleanup Kit (50 μg)（NEB）進行 RNA 純化。使用 Nanodrop（採用預設 RNA 設定）測定產物濃度後，將 RNA 分裝並儲存於 −80 °C。進行電穿孔前不久，將 RNA 置於冰上解凍。

### Gene transfer/CAR delivery into human immune cells

基因轉移／CAR 遞送至人類免疫細胞

The vast majority of electroporation experiments were done using a Neon System (ThermoFisher) . Before electroporation, cells were collected, washed and counted. About 5 × 10 5 to 3 × 10 6 cells were used per reaction, depending on the specific experiment. Per 1 million cells, 1 μg of SB100X mRNA was used . about 100 μl Buffer R with the cell and SB100X mRNA mixture was loaded into the Neon pipette , carefully avoiding the production of bubbles. The electroporation parameter was set at 1,600 V, 10 ms and 3 pulses for T cells, THP-1 cells and NK-92 cells, and 1,900 V, 30 ms and 1 pulse for macrophages . Cells were immediately transferred to a 24-well plate with pre-warmed media after electroporation . Depending on the experiment, specific quantities of AAV were then added to the cells at defined time points versus electroporation (details in each figure panel and the panel’s legend, mostly 0 h if not specified otherwise). Electroporation using Maxcyte system follows a similar procedure except with the manufacturer’s suggested electroporation presets . Lentiviral transduction followed standard protocols, mostly following a previous study 78 , with the conditions specified in the figure legends.

絕大多數電穿孔實驗均使用 Neon System（ThermoFisher）完成。電穿孔前先收集細胞、清洗並計數。依具體實驗不同，每次反應使用約 5 × 10 5 至 3 × 10 6 個細胞。每 100 萬個細胞使用 1 μg SB100X mRNA。將約 100 μl 含有細胞與 SB100X mRNA 混合物的 Buffer R 吸入 Neon 吸頭中，小心避免產生氣泡。電穿孔參數設定為：T 細胞、THP-1 細胞及 NK-92 細胞為 1,600 V、10 ms 及 3 個脈衝；巨噬細胞為 1,900 V、30 ms 及 1 個脈衝。電穿孔後立即將細胞轉移至含有預溫培養基的 24 孔盤中。根據不同實驗，在相對於電穿孔的指定時間點向細胞中加入特定劑量的 AAV（詳見各圖 panel 及其圖說，若未特別指明則大多為 0 h）。使用 Maxcyte 系統進行的電穿孔流程類似，但採用原廠建議的電穿孔預設參數。慢病毒轉導遵循標準流程，主要參考先前研究，具體條件詳見圖說。

### Insertion site library preparation and sequencing

插入位點文庫製備與定序

To conduct integration site analysis for the MAJESTIC method, we created a custom protocol to prepare libraries of insertion sites from a CAR T-cell generation experiment: CD8+ donor 4003 T cells (collected on day 14 after electroporation) . The custom procedure was created by combining elements of protocols from Illumina’s NEBNext Ultra II FS DNA Library Prep Kit and Friedrich et al. 79 , with oligos obtained from the latter. From the non-sorted pool of T cells, roughly 10 6 CAR T cells were collected. Then, gDNA was isolated using the Qiagen Blood Mini Kit. DNA concentrations were quantified via Nanodrop. About 500 ng of gDNA were distributed into three separate tubes to serve as three technical replicates for further library preparations. Next, DNA was fragmented for 20 min using the Ultra II FS Enzyme Mix from NEB . About 100 μM splinkerette V1.2TS and V1.2BS oligos from Integrated DNA Technologies were annealed in an Eppendorf tube by heating the mixture to 98 °C for 10 min in a heat block and then unplugging the heat block to allow the reaction to cool to room temperature. The final 15 μM annealed splinkerette adaptor was ligated to the fragmented DNA reactions for 15 min at 20 °C using NEBNext Ultra II Ligation Master Mix and Ligation Enhancer. Size selection was performed to achieve an insert size distribution of roughly 200–350 bp using NEBNext Sample Purification beads: 30 μl for the first bead selection and 15 μl for the second selection.

為了對 MAJESTIC 方法進行整合位點分析，我們制定了一套客製化流程，用於從 CAR T 細胞製備實驗中建構插入位點文庫：CD8+ 捐贈者 4003 T 細胞（於電穿孔後第 14 天收集）。此客製化流程結合了 Illumina 的 NEBNext Ultra II FS DNA Library Prep Kit 以及 Friedrich 等人研究中的實驗流程要素，並採用後者所提供的寡核苷酸。從未分選的 T 細胞群中收集約 10 6 個 CAR T 細胞。接著使用 Qiagen Blood Mini Kit 分離 gDNA，並透過 Nanodrop 測定 DNA 濃度。將約 500 ng 的 gDNA 分裝至三個獨立的離心管中，作為後續文庫製備的三次技術重複。隨後使用 NEB 的 Ultra II FS Enzyme Mix 將 DNA 酵素切斷 20 min。將購自 Integrated DNA Technologies 的約 100 μM splinkerette V1.2TS 與 V1.2BS 寡核苷酸置於 Eppendorf 管中進行黏合：在加熱塊中加熱至 98 °C 維持 10 min，隨後拔掉加熱塊電源使其冷卻至室溫。接著使用 NEBNext Ultra II Ligation Master Mix 與 Ligation Enhancer，於 20 °C 下將最終濃度為 15 μM 的黏合 splinkerette 接合子與酵素切斷後的 DNA 反應液接合 15 min。利用 NEBNext Sample Purification 磁珠進行片段大小篩選，使插入片段大小分布落在約 200–350 bp：第一次磁珠篩選使用 30 μl，第二次篩選使用 15 μl。

Then a two-step PCR was performed, using NEBNext Ultra II Q5 Master Mix as the reaction buffer . The first PCR (98 °C for 30 s for 1 cycle, 98 °C for 10 s and 65 °C for 75 s for 18 cycles, and 65 °C for 5 min for 1 cycle) was used to amplify genomic fragments containing the SB left arm using two oligos: one specific to the splinkerette adaptor and another specific to the SB left arm . The second PCR (98 °C for 30 s for 1 cycle; 98 °C for 10 s and 65 °C for 75 s for 12 cycles, and 65 °C for 5 min for 1 cycle) was used to attach i7 index to the library . After each PCR, PCR clean-up using SPRIselect Purification Beads was performed. Quality control of each key step was performed by running 1 μl of sample on a Tapestation. To quantify each library, aliquots were first diluted to 1:10,000. A 1 nM to 0.01 pM dilution series of Illumina PhiX library was then prepared to serve as a standard. The qPCR reaction was prepared using 2× PowerUp SYBR Green, qPCR2.1 and qPCR 2.2 primers at a final concentration of 250 nM, and 5 μl of the diluted libraries in 20 μl total volume. Quantified libraries were diluted to 2 nM and then pooled in equal volumes and denatured according to the Miseq System Denature and Dilute libraries Guide. PhiX was spiked in at 50% , and the denatured pool was diluted to 8 pM and sequenced on Miseq system. A 300-cycle Miseq v2 kit was used to sequence the library with a single-end setting (150 cycles for R1 and 8 cycles for the index1) . Two custom sequencing primers (Spl_tag_seq for the index tag and SB_R_pr_seq for the forward read of SleepyBeauty left-end libraries) were spiked into the illumine sequencing primers according to Illumina’s bulletin on ‘Spiking custom primers into the Illumina sequencing primers’ ( https://support.illumina.com/bulletins/2016/04/spiking-custom-primers-into-the-illumina-sequencing-primers-.html )

接著使用 NEBNext Ultra II Q5 Master Mix 作為反應緩衝液進行兩步驟 PCR。第一輪 PCR（98 °C 30 s，1 個循環；98 °C 10 s 與 65 °C 75 s，18 個循環；65 °C 5 min，1 個循環）使用兩條寡核苷酸（一條專一針對 splinkerette 接合子，另一條專一針對 SB 左臂）擴增含有 SB 左臂的基因組片段。第二輪 PCR（98 °C 30 s，1 個循環；98 °C 10 s 與 65 °C 75 s，12 個循環；65 °C 5 min，1 個循環）用於將 i7 index 連接至文庫。每次 PCR 後，均使用 SPRIselect Purification Beads 進行 PCR 產物純化。每個關鍵步驟的品質管制均透過在 TapeStation 上分析 1 μl 檢體進行。為定量各文庫，先將樣本稀釋至 1:10,000。接著配製 1 nM 至 0.01 pM 的 Illumina PhiX 文庫稀釋系列作為標準品。qPCR 反應系統包含 2× PowerUp SYBR Green、最終濃度為 250 nM 的 qPCR2.1 與 qPCR 2.2 引子，以及 5 μl 稀釋文庫，總體積為 20 μl。將定量後的文庫稀釋至 2 nM，隨後等體積混合並依據 MiSeq System Denature and Dilute libraries Guide 進行變性。加入 50% 的 PhiX，並將變性混合文庫稀釋至 8 pM 後於 MiSeq 系統上進行定序。定序採用 300 循環的 MiSeq v2 試劑套組，設定為單端定序（R1 為 150 循環，index1 為 8 循環）。根據 Illumina 關於「將客製化引子添加至 Illumina 定序引子中」（Spiking custom primers into the Illumina sequencing primers）的技術通報（https://support.illumina.com/bulletins/2016/04/spiking-custom-primers-into-the-illumina-sequencing-primers-.html），將兩種客製化定序引子（用於 index tag 的 Spl_tag_seq，以及用於 Sleeping Beauty 左端文庫正向讀段的 SB_R_pr_seq）添加至 Illumina 定序引子中。

### Splinkerette data processing, analysis and visualization

Splinkerette 資料處理、分析與視覺化

Single-end FASTQ reads were quality trimmed with BBDuk 80 using the settings trimq = 27 minlen = 80 maq = 30 qtrim = rl . Then, non-integrated AAV-SB sequences were removed by using a sequence specific to the AAV ITR and by using Cutadapt 81 with the following settings: -g TATAGTCTAGAACGCGTGCG -e 0.1–overlap 15–discard-trimmed . Then, to trim out the transposon arms and keep only the sequences that were trimmed , we used Cutadapt with the settings -g ^ACTTCAACTG -e 0.1 -m 15–overlap 10–discard-untrimmed . Ten bases were removed from the 5′ end (cutadapt -u 10) , and all reads were trimmed to a fixed length of 30 (cutadapt -l 30) . Reads were mapped using hisat2 82 onto the HISAT2 indexed GRCh38 genome (obtained from http://daehwankimlab.github.io/hisat2/download/ ). SAMtools view was used to filter out mapped reads with a quality score of less than 30 , and the files were subsequently converted to the .bed format using SAMtools view 83 and bedtools bamtobed 84 . Genomic coordinate files in .bed format were loaded into R , keeping only the starting genomic coordinate . They were further processed and formatted into GRanges objects for data visualization . Key packages used for R processing and visualization include GenomicRanges 85 , genomation 86 , ggbio 87 , BRGenomics ( https://mdeber.github.io ), and pheatmap ( https://cran.r-project.org/web/packages/pheatmap/pheatmap.pdf ).

單端 FASTQ 讀段（reads）使用 BBDuk 進行品質修剪，參數設定為 trimq = 27 minlen = 80 maq = 30 qtrim = rl。接著，利用針對 AAV ITR 的專一性序列，透過 Cutadapt 去除未整合的 AAV-SB 序列，設定為：-g TATAGTCTAGAACGCGTGCG -e 0.1–overlap 15–discard-trimmed。隨後，為切除轉座子臂並僅保留經修剪的序列，使用 Cutadapt 搭配設定 -g ^ACTTCAACTG -e 0.1 -m 15–overlap 10–discard-untrimmed 進行處理。自 5′ 端去除 10 個鹼基（cutadapt -u 10），並將所有讀段統一修剪至固定長度 30（cutadapt -l 30）。接著使用 hisat2 將讀段比對至已建立 HISAT2 索引的 GRCh38 參考基因體（取得自 http://daehwankimlab.github.io/hisat2/download/ ）。利用 SAMtools view 濾除比對品質分數低於 30 的讀段，隨後使用 SAMtools view 與 bedtools bamtobed 將檔案轉換為 .bed 格式。將 .bed 格式的基因體座標檔案載入 R 中，僅保留起始基因體座標，並進一步處理格式化為 GRanges 物件以進行資料視覺化。用於 R 資料處理與視覺化的主要套件包括 GenomicRanges、genomation、ggbio、BRGenomics（https://mdeber.github.io）以及 pheatmap（https://cran.r-project.org/web/packages/pheatmap/pheatmap.pdf）。

### Reporting summary

報告摘要

Further information on research design is available in the Nature Portfolio Reporting Summary linked to this article.

關於本研究設計的詳細資訊，請參閱與本文連結的 Nature Portfolio 報告摘要（Reporting Summary）。

### Data availability

資料可用性

The main data supporting the results in this study are available within the paper and its supplementary information. The raw and processed genome-sequence data from the splinkerette experiments are available from the NIH Sequence Read Archive/Gene Expression Omnibus under the accession number GSE220202 (token mtqrayyonvwfzmd). The raw and analysed datasets generated during the study are available from the corresponding author on reasonable request. Source data are provided with this paper.

支持本研究結果的主要資料均包含於本文及其補充資訊中。來自 splinkerette 實驗的原始與處理後基因體定序資料，已存放於 NIH Sequence Read Archive／Gene Expression Omnibus，登錄號為 GSE220202（存取 token：mtqrayyonvwfzmd）。本研究產生的原始與分析後資料集，可於合理要求下向通訊作者索取。本論文亦提供原始數據（source data）。

### Code availability

程式碼可用性

The scripts used to process the insertion site-mapping data are available at https://github.com/stanleyzlam/SB-CAR .

用於處理插入位點定位資料的程式碼指令稿可於 https://github.com/stanleyzlam/SB-CAR 取得。

## References

參考文獻

1. Hayes, C. Cellular immunotherapies for cancer. Ir. J. Med. Sci. 190, 41–57 (2021).

2. Laskowski, T. & Rezvani, K. Adoptive cell therapy: living drugs against cancer. J. Exp. Med. 217, e20200377 (2020).

3. June, C. H., O’Connor, R. S., Kawalekar, O. U., Ghassemi, S. & Milone, M. C. CAR T cell immunotherapy for human cancer. Science 359, 1361–1365 (2018).

4. Majzner, R. G. & Mackall, C. L. Clinical lessons learned from the first leg of the CAR T cell journey. Nat. Med. 25, 1341–1355 (2019).

5. Upadhaya, S. et al. The clinical pipeline for cancer cell therapies. Nat. Rev. Drug Discov. 20, 503–504 (2021).

6. Verdegaal, E. M. et al. Neoantigen landscape dynamics during human melanoma–T cell interactions. Nature 536, 91–95 (2016).

7. Johnson, L. A. et al. Gene therapy with human and mouse T-cell receptors mediates cancer regression and targets normal tissues expressing cognate antigen. Blood 114, 535–546 (2009).

8. Thomas, R. et al. NY-ESO-1 based immunotherapy of cancer: current perspectives. Front. Immunol. 9, 947 (2018).

9. Chu, J. et al. CS1-specific chimeric antigen receptor (CAR)-engineered natural killer cells enhance in vitro and in vivo antitumor activity against human multiple myeloma. Leukemia 28, 917–927 (2014).

10. Genssler, S. et al. Dual targeting of glioblastoma with chimeric antigen receptor-engineered natural killer cells overcomes heterogeneity of target antigen expression and enhances antitumor activity and survival. Oncoimmunology 5, e1119354 (2016).

11. Zhang, Q. et al. Synergistic effects of cabozantinib and EGFR-specific CAR-NK-92 cells in renal cell carcinoma. J. Immunol. Res. 2017, 6915912 (2017).

12. Kruschinski, A. et al. Engineering antigen-specific primary human NK cells against HER-2 positive carcinomas. Proc. Natl Acad. Sci. USA 105, 17481–17486 (2008).

13. Liu, E. et al. Cord blood NK cells engineered to express IL-15 and a CD19-targeted CAR show long-term persistence and potent antitumor activity. Leukemia 32, 520–531 (2018).

14. Chu, Y. et al. Targeting CD20+ aggressive B-cell non-Hodgkin lymphoma by anti-CD20 CAR mRNA-modified expanded natural killer cells in vitro and in NSG mice. Cancer Immunol. Res. 3, 333–344 (2015).

15. Li, Y., Hermanson, D. L., Moriarity, B. S. & Kaufman, D. S. Human iPSC-derived natural killer cells engineered with chimeric antigen receptors enhance anti-tumor activity. Cell Stem Cell 23, 181–192 (2018).

16. Klichinsky, M. et al. Human chimeric antigen receptor macrophages for cancer immunotherapy. Nat. Biotechnol. 38, 947–953 (2020).

17. Zhang, L. et al. Pluripotent stem cell-derived CAR-macrophage cells with antigen-dependent anti-cancer cell functions. J. Hematol. Oncol. 13, 153 (2020).

18. Themeli, M. et al. Generation of tumor-targeted human T lymphocytes from induced pluripotent stem cells for cancer therapy. Nat. Biotechnol. 31, 928–933 (2013).

19. Di Stasi, A. et al. Inducible apoptosis as a safety switch for adoptive cell therapy. N. Engl. J. Med. 365, 1673–1683 (2011).

20. Shah, N. N. et al. Bispecific anti-CD20, anti-CD19 CAR T cells for relapsed B cell malignancies: a phase 1 dose escalation and expansion trial. Nat. Med. 26, 1569–1575 (2020).

21. Morgan, R. A. & Boyerinas, B. Genetic modification of T cells. Biomedicines 4, 9 (2016).

22. Ellis, J. Silencing and variegation of gammaretrovirus and lentivirus vectors. Hum. Gene Ther. 16, 1241–1246 (2005).

23. Ciuffi, A. Mechanisms governing lentivirus integration site selection. Curr. Gene Ther. 8, 419–429 (2008).

24. Hacein-Bey-Abina, S. et al. LMO2-associated clonal T cell proliferation in two patients after gene therapy for SCID-X1. Science 302, 415–419 (2003).

25. Hacein-Bey-Abina, S. et al. Insertional oncogenesis in 4 patients after retrovirus-mediated gene therapy of SCID-X1. J. Clin. Invest. 118, 3132–3142 (2008).

26. Kustikova, O. et al. Clonal dominance of hematopoietic stem cells triggered by retroviral gene marking. Science 308, 1171–1174 (2005).

27. Zhou, S. et al. Evaluating the safety of retroviral vectors based on insertional oncogene activation and blocked differentiation in cultured thymocytes. Mol. Ther. 24, 1090–1099 (2016).

28. Naso, M. F., Tomkowicz, B., Perry, W. L. 3rd & Strohl, W. R. Adeno-associated virus (AAV) as a vector for gene therapy. BioDrugs 31, 317–334 (2017).

29. Eyquem, J. et al. Targeting a CAR to the TRAC locus with CRISPR/ Cas9 enhances tumour rejection. Nature 543, 113–117 (2017).

30. Dai, X. et al. One-step generation of modular CAR-T cells with AAV-Cpf1. Nat. Methods 16, 247–254 (2019).

31. Nahmad, A. D. et al. Frequent aneuploidy in primary human T cells after CRISPR-Cas9 cleavage. Nat. Biotechnol. 40, 1807–1813 (2022).

32. Papathanasiou, S. et al. Whole chromosome loss and genomic instability in mouse embryos after CRISPR-Cas9 genome editing. Nat. Commun. 12, 5855 (2021).

33. Zuccaro, M. V. et al. Allele-specific chromosome removal after Cas9 cleavage in human embryos. Cell 183, 1650–1664.e15 (2020).

34. Wilson, M. H., Coates, C. J. & George, A. L.Jr PiggyBac transposon-mediated gene transfer in human cells. Mol. Ther. 15, 139–145 (2007).

35. Doherty, J. E. et al. Hyperactive piggyBac gene transfer in human cells and in vivo. Hum. Gene Ther. 23, 311–320 (2012).

36. Kebriaei, P., Izsvak, Z., Narayanavari, S. A., Singh, H. & Ivics, Z. Gene therapy with the Sleeping Beauty transposon system. Trends Genet. 33, 852–870 (2017).

37. Sebastian-Martin, A., Barrioluengo, V. & Menendez-Arias, L. Transcriptional inaccuracy threshold attenuates differences in RNA-dependent DNA synthesis fidelity between retroviral reverse transcriptases. Sci. Rep. 8, 627 (2018).

38. Monjezi, R. et al. Enhanced CAR T-cell engineering using non-viral Sleeping Beauty transposition from minicircle vectors. Leukemia 31, 186–194 (2017).

39. Singh, H. et al. Manufacture of clinical-grade CD19-specific T cells stably expressing chimeric antigen receptor using Sleeping Beauty system and artificial antigen presenting cells. PLoS ONE 8, e64138 (2013).

40. Magnani, C. F. et al. Sleeping Beauty-engineered CAR T cells achieve antileukemic activity without severe toxicities. J. Clin. Invest. 130, 6021–6033 (2020).

41. Chicaybam, L. et al. CAR T cells generated using Sleeping Beauty transposon vectors and expanded with an EBV-transformed lymphoblastoid cell line display antitumor activity in vitro and in vivo. Hum. Gene Ther. 30, 511–522 (2019).

42. Geurts, A. M. et al. Gene mutations and genomic rearrangements in the mouse as a result of transposon mobilization from chromosomal concatemers. PLoS Genet. 2, e156 (2006).

43. Liu, M. A. A comparison of plasmid DNA and mRNA as vaccine technologies. Vaccines 7, 37 (2019).

44. Ye, L. et al. In vivo CRISPR screening in CD8 T cells with AAV–Sleeping Beauty hybrid vectors identifies membrane targets for improving immunotherapy for glioblastoma. Nat. Biotechnol. 37, 1302–1313 (2019).

45. Mates, L. et al. Molecular evolution of a novel hyperactive Sleeping Beauty transposase enables robust stable gene transfer in vertebrates. Nat. Genet. 41, 753–761 (2009).

46. Francois, A. et al. Accurate titration of infectious AAV particles requires measurement of biologically active vector genomes and suitable controls. Mol. Ther. Methods Clin. Dev. 10, 223–236 (2018).

47. Ghorashian, S. et al. Enhanced CAR T cell expansion and prolonged persistence in pediatric patients with ALL treated with a low-affinity CD19 CAR. Nat. Med. 25, 1408–1414 (2019).

48. Chicaybam, L. et al. Transposon-mediated generation of CAR-T cells shows efficient anti B-cell leukemia response after ex vivo expansion. Gene Ther. 27, 85–95 (2020).

49. Xia, X., Zhang, Y., Zieth, C. R. & Zhang, S. C. Transgenes delivered by lentiviral vector are suppressed in human embryonic stem cells in a promoter-dependent manner. Stem. Cells Dev. 16, 167–176 (2007).

50. Kolacsek, O. et al. Reliable transgene-independent method for determining Sleeping Beauty transposon copy numbers. Mob. DNA 2, 5 (2011).

51. Schneider, D. et al. A tandem CD19/CD20 CAR lentiviral vector drives on-target and off-target antigen modulation in leukemia cell lines. J. Immunother. Cancer 5, 42 (2017).

52. Straathof, K. C. et al. An inducible caspase 9 safety switch for T-cell therapy. Blood 105, 4247–4254 (2005).

53. Sadelain, M., Papapetrou, E. P. & Bushman, F. D. Safe harbours for the integration of new DNA in the human genome. Nat. Rev. Cancer 12, 51–58 (2011).

54. Querques, I. et al. A highly soluble Sleeping Beauty transposase improves control of gene insertion . Nat. Biotechnol. 37, 1502–1512 (2019).

55. Roth, S. L., Malani, N. & Bushman, F. D. Gammaretroviral integration into nucleosomal target DNA in vivo. J. Virol. 85, 7393–7401 (2011).

56. Hou, A. J., Chen, L. C. & Chen, Y. Y. Navigating CAR-T cells through the solid-tumour microenvironment. Nat. Rev. Drug Discov. 20, 531–550 (2021).

57. Dolgin, E. Cancer-eating immune cells kitted out with CARs. Nat. Biotechnol. 38, 509–511 (2020).

58. Marofi, F. et al. CAR-NK cell: a new paradigm in tumor immunotherapy. Front. Oncol. 11, 673276 (2021).

59. Bailey, S. R. & Maus, M. V. Gene editing for immune cell therapies. Nat. Biotechnol. 37, 1425–1434 (2019).

60. Tang, X. et al. First-in-man clinical trial of CAR NK-92 cells: safety test of CD33-CAR NK-92 cells in patients with relapsed and refractory acute myeloid leukemia. Am. J. Cancer Res. 8, 1083–1089 (2018).

61. Auwerx, J. The human leukemia cell line, THP-1: a multifacetted model for the study of monocyte–macrophage differentiation. Experientia 47, 22–31 (1991).

62. Enache, O. M. et al. Cas9 activates the p53 pathway and selects for p53-inactivating mutations. Nat. Genet. 52, 662–668 (2020).

63. Miskey, C. et al. Engineered Sleeping Beauty transposase redirects transposon integration away from genes. Nucleic Acids Res. 50, 2807–2825 (2022).

64. Roth, T. L. et al. Reprogramming human T cell function and specificity with non-viral genome targeting. Nature 559, 405–409 (2018).

65. Fu, Y. et al. High-frequency off-target mutagenesis induced by CRISPR-Cas nucleases in human cells. Nat. Biotechnol. 31, 822–826 (2013).

66. Anderson, K. R. et al. CRISPR off-target analysis in genetically engineered rats and mice. Nat. Methods 15, 512–514 (2018).

67. Frock, R. L. et al. Genome-wide detection of DNA double-stranded breaks induced by engineered nucleases. Nat. Biotechnol. 33, 179–186 (2015).

68. Tsai, S. Q. et al. GUIDE-seq enables genome-wide profiling of off-target cleavage by CRISPR-Cas nucleases. Nat. Biotechnol. 33, 187–197 (2015).

69. Cameron, P. et al. Mapping the genomic landscape of CRISPR-Cas9 cleavage. Nat. Methods 14, 600–606 (2017).

70. Tsai, S. Q. et al. CIRCLE-seq: a highly sensitive in vitro screen for genome-wide CRISPR-Cas9 nuclease off-targets. Nat. Methods 14, 607–614 (2017).

71. Takata, M. et al. Homologous recombination and non-homologous end-joining pathways of DNA double-strand break repair have overlapping roles in the maintenance of chromosomal integrity in vertebrate cells. EMBO J. 17, 5497–5508 (1998).

72. Zhang, W. et al. Hybrid adeno-associated viral vectors utilizing transposase-mediated somatic integration for stable transgene expression in human cells. PLoS ONE 8, e76771 (2013).

73. Clauss, J. et al. Efficient non-viral T-cell engineering by Sleeping Beauty minicircles diminishing DNA toxicity and miRNAs silencing the endogenous T-cell receptors. Hum. Gene Ther. 29, 569–584 (2018).

74. Jin, Z. et al. The hyperactive Sleeping Beauty transposase SB100X improves the genetic modification of T cells to express a chimeric antigen receptor. Gene Ther. 18, 849–856 (2011).

75. Kovac, A. et al. RNA-guided retargeting of Sleeping Beauty transposition in human cells. eLife 9, e53868 (2020).

76. Muther, N., Noske, N. & Ehrhardt, A. Viral hybrid vectors for somatic integration—are they the better solution? Viruses 1, 1295–1324 (2009).

77. Balciunas, D. et al. Harnessing a high cargo-capacity transposon for genetic applications in vertebrates. PLoS Genet. 2, e169 (2006).

78. Ye, L. et al. A genome-scale gain-of-function CRISPR screen in CD8 T cells identifies proline metabolism as a means to enhance CAR-T therapy. Cell Metab. 34, 595–614.e14 (2022).

79. Friedrich, M. J. et al. Genome-wide transposon screening and quantitative insertion site sequencing for cancer gene discovery in mice. Nat. Protoc. 12, 289–309 (2017).

80. Bushnell, B. 9th Annual Genomics of Energy & Environment Meeting (Walnut Creek, 2014).

81. Martin, M. Cutadapt removes adapter sequences from high-throughput sequencing reads. EMBnet J. 17, 1 (2011).

82. Kim, D., Paggi, J. M., Park, C., Bennett, C. & Salzberg, S. L. Graph-based genome alignment and genotyping with HISAT2 and HISAT-genotype. Nat. Biotechnol. 37, 907–915 (2019).

83. Li, H. et al. The Sequence Alignment/Map format and SAMtools. Bioinformatics 25, 2078–2079 (2009).

84. Quinlan, A. R. & Hall, I. M. BEDTools: a flexible suite of utilities for comparing genomic features. Bioinformatics 26, 841–842 (2010).

85. Lawrence, M. et al. Software for computing and annotating genomic ranges. PLoS Comput. Biol. 9, e1003118 (2013).

86. Akalin, A., Franke, V., Vlahovicek, K., Mason, C. E. & Schubeler, D. Genomation: a toolkit to summarize, annotate and visualize genomic intervals. Bioinformatics 31, 1127–1129 (2015).

87. Yin, T., Cook, D. & Lawrence, M. ggbio: an R package for extending the grammar of graphics for genomic data. Genome Biol. 13, R77 (2012).

## Acknowledgements

致謝

We thank all members of the Chen Laboratory and of various entities at the University of Yale for discussions. We thank various Yale core facilities for technical support. In particular, we thank K. Tang and P. Renauer for technical assistance on Illumina sequencing and data analysis. We also thank C. Miskey for sharing processed sequence files from ref. 54 . S.C. is supported by a Yale SBI/Genetics Startup Fund and by grants from NIH/NCI/NIDA (DP2CA238295, R01CA231112, R33CA225498, RF1DA048811), DoD (W81XWH-20-1-0072, W81XWH-21-10514), Alliance for Cancer Gene Therapy, Sontag Foundation (DSA), Pershing Square Sohn Cancer Research Alliance, Yale Cancer Center Pilot Award, Dexter Lu Gift, Ludwig Family Foundation, and Chenevert Family Foundation. S.Z.L. is supported by Yale College Fellowships.

我們感謝 Chen 實驗室的全體成員以及耶魯大學各個單位的深入討論；感謝耶魯大學各核心設施（core facilities）提供的技術支援；特別感謝 K. Tang 與 P. Renauer 在 Illumina 定序與資料分析方面給予的技術協助；亦感謝 C. Miskey 分享文獻 54 中處理後的定序檔案。S.C. 獲得耶魯大學 SBI/Genetics 創始經費（Startup Fund）以及 NIH/NCI/NIDA（DP2CA238295、R01CA231112、R33CA225498、RF1DA048811）、DoD（W81XWH-20-1-0072、W81XWH-21-10514）、Alliance for Cancer Gene Therapy、Sontag Foundation（DSA）、Pershing Square Sohn Cancer Research Alliance、Yale Cancer Center Pilot Award、Dexter Lu Gift、Ludwig Family Foundation 與 Chenevert Family Foundation 的研究計畫補助。S.Z.L. 獲得 Yale College Fellowships 的獎學金資助。

## Author contributions

作者貢獻

S.C. conceived the study. L. Ye designed the experiments with assistance from S.Z.L. L. Ye performed most experiments, with assistance from S.Z.L., L.P., K.S., Q.L., Y.Z. and P.C. L. Yang, K.S. and Y.Z. performed revision experiments with technical supervision by L.P. S.Z.L. and K.S. analysed next-generation sequencing data. L. Ye, S.Z.L., L. Yang and S.C. prepared the paper, with inputs from all authors. S.C. secured funding and supervised the work.

S.C. 構思本研究。L. Ye 在 S.Z.L. 的協助下設計實驗。L. Ye 在 S.Z.L.、L.P.、K.S.、Q.L.、Y.Z. 及 P.C. 的協助下執行大部分實驗。L. Yang、K.S. 與 Y.Z. 在 L.P. 的技術指導下進行論文修訂實驗。S.Z.L. 與 K.S. 分析次世代定序資料。L. Ye、S.Z.L.、L. Yang 與 S.C. 撰寫論文，所有作者皆參與討論並提供修改意見。S.C. 取得研究經費並督導整體研究工作。

## Competing interests

利益衝突

A patent related to this study was filed by Yale University (inventors: S.C., L.Y. and S.Z.L.) and licensed to Cellinfinity Bio, a Yale biotech start-up founded by S.C. S.C. is also a (co)founder of EvolveImmune Tx, Chen Consulting, Chen Tech and NumericGlobal, all unrelated to this study. The other authors declare no competing interests.

耶魯大學已就本研究相關內容提出專利申請（發明人：S.C.、L.Y. 與 S.Z.L.），並授權給由 S.C. 創立的耶魯生技新創公司 Cellinfinity Bio。S.C. 亦為 EvolveImmune Tx、Chen Consulting、Chen Tech 與 NumericGlobal 的（共同）創辦人，上述公司皆與本研究無關。其餘作者聲明無利益衝突。

## Additional information

補充資訊

Extended data is available for this paper at https://doi.org/10.1038/s41551-023-01058-6 .

本論文的延伸數據可至 https://doi.org/10.1038/s41551-023-01058-6 取得。

Supplementary information The online version contains supplementary material available at https://doi.org/10.1038/s41551-023-01058-6 .

Correspondence and requests for materials should be addressed to Sidi Chen.

Peer review information Nature Biomedical Engineering thanks Harjeet Singh and the other, anonymous, reviewer(s) for their contribution to the peer review of this work. Peer reviewer reports are available.

Reprints and permissions information is available at www.nature.com/reprints.

Publisher’s note Springer Nature remains neutral with regard to jurisdictional claims in published maps and institutional affiliations.

Springer Nature or its licensor (e.g. a society or other partner) holds exclusive rights to this article under a publishing agreement with the author(s) or other rightsholder(s); author self-archiving of the accepted manuscript version of this article is solely governed by the terms of such publishing agreement and applicable law.

© The Author(s), under exclusive licence to Springer Nature Limited 2023

Corresponding author(s): Sidi Chen

Last updated by author(s): May 10, 2023

## Reporting Summary

報告摘要

Nature Research wishes to improve the reproducibility of the work that we publish. This form provides structure for consistency and transparency in reporting. For further information on Nature Research policies, see Authors & Referees and the Editorial Policy Checklist.

Nature Research 致力於提升所刊登研究成果的可重複性。本表格旨在為研究報告提供具一致性與透明度的架構。有關 Nature Research 政策的詳細資訊，請參閱「作者與審稿人」（Authors & Referees）及「編輯政策查核清單」（Editorial Policy Checklist）。

## Statistics

統計分析

For all statistical analyses, confirm that the following items are present in the figure legend, table legend, main text, or Methods section.

針對所有統計分析，請確認圖說、表格說明、正文或「方法」章節中均已包含以下項目。

| n/a | Confirmed |  |
| --- | --- | --- |
| ☐ | ☒ | The exact sample size (n) for each experimental group/condition, given as a discrete number and unit of measurement |
| ☐ | ☒ | A statement on whether measurements were taken from distinct samples or whether the same sample was measured repeatedly |
| ☐ | ☒ | The statistical test(s) used AND whether they are one- or two-sided Only common tests should be described solely by name; describe more complex techniques in the Methods section. |
| ☒ | ☐ | A description of all covariates tested |
| ☐ | ☒ | A description of any assumptions or corrections, such as tests of normality and adjustment for multiple comparisons |
| ☐ | ☒ | A full description of the statistical parameters including central tendency (e.g. means) or other basic estimates (e.g. regression coefficient) AND variation (e.g. standard deviation) or associated estimates of uncertainty (e.g. confidence intervals) |
| ☐ | ☒ | For null hypothesis testing, the test statistic (e.g. F, t, r) with confidence intervals, effect sizes, degrees of freedom and P value noted Give P values as exact values whenever suitable. |
| ☒ | ☐ | For Bayesian analysis, information on the choice of priors and Markov chain Monte Carlo settings |
| ☒ | ☐ | For hierarchical and complex designs, identification of the appropriate level for tests and full reporting of outcomes |
| ☐ | ☒ | Estimates of effect sizes (e.g. Cohen's d, Pearson's r), indicating how they were calculated |

Our web collection on statistics for biologists contains articles on many of the points above.

## Software and code

軟體與程式碼

Policy information about availability of computer code

Data collection Data collection was done with manufacturers' software on standard instruments, such as Illumina sequencers and FACS machines.

資料收集：資料收集是使用標準儀器（例如 Illumina 定序儀與 FACS 流式細胞儀）的原廠軟體完成。

Data analysis Various standard non-NGS statistical analyses were performed . All statistical methods are described in figure legends and the Supplementary information. The p values and statistical significance were estimated for all analyses. Different levels of statistical significance were accessed based on specific p values and type-I error cutoffs (0.05, 0.01, 0.001, 0.0001) . Standard analysis was performed using GraphPad Prism. NGS statistics were performed using custom bash and R scripts. The scripts used to process the insertion site-mapping data are available at https://github.com/stanleyzlam/SB-CAR .

資料分析：研究中執行了各項常規的非 NGS 統計分析。所有統計方法皆於圖說與補充資訊中詳述。所有分析均評估了 P 值與統計顯著性，並依據特定 P 值與第一型錯誤（type-I error）門檻值（0.05、0.01、0.001、0.0001）評定不同層級的統計顯著性。常規分析採用 GraphPad Prism 進行；NGS 統計分析則使用客製化 bash 與 R 指令稿進行。用於處理插入位點定位資料的指令稿可於 https://github.com/stanleyzlam/SB-CAR 取得。

For manuscripts utilizing custom algorithms or software that are central to the research but not yet described in published literature, software must be made available to editors/reviewers. We strongly encourage code deposition in a community repository (e.g. GitHub). See the Nature Research guidelines for submitting code & software for further information.

## Data

資料

Policy information about availability of data

All manuscripts must include a data availability statement. This statement should provide the following information, where applicable: - Accession codes, unique identifiers, or web links for publicly available datasets - A list of figures that have associated raw data - A description of any restrictions on data availability

The main data supporting the results in this study are available within the paper and its Supplementary Information. The raw and processed genome-sequence data from the Splinkerette experiments are available from the NIH Sequence Read Archive (SRA) / Gene Expression Omnibus (GEO) under the accession number GSE220202 (token mtqrayyonvwfzmd). Source data are provided with this paper. The raw and analysed datasets generated during the study are available from the corresponding author on reasonable request.

## Field-specific reporting

特定領域報告準則

Please select the one below that is the best fit for your research. If you are not sure, read the appropriate sections before making your selection.

☒ Life sciences ☐ Behavioural & social sciences ☐ Ecological, evolutionary & environmental sciences

For a reference copy of the document with all sections, see nature.com/documents/nr-reporting-summary-flat.pdf

## Life sciences study design

生命科學研究設計

All studies must disclose on these points even when the disclosure is negative.

Sample size Sample sizes were determined according to the lab's prior work, cited literature, or similar approaches in the field.

樣本數：樣本數是根據實驗室先前的研究成果、引用的文獻或該領域的類似方法決定。

Data exclusions No data were excluded.

資料排除：未排除任何資料。

Replication Experimental replications were successful and are indicated in detail in Methods and in each relevant figure caption.

實驗重複性：所有重複實驗均成功完成，並在「方法」及各相關圖說中詳細註明。

Randomization The cell-culture experiments were not randomized. For the in vivo validation experiments, tumour-bearing mice were normalized by bioluminescence signal before being allocated into difference groups. The investigators were not blinded to the cell-culture experiments. For the NGS data analysis, the investigators were blinded during the initial processing of the original data, by using key-coded metadata.

隨機分組：細胞培養實驗未進行隨機分組。在體內（in vivo）驗證實驗中，荷瘤小鼠在分配至不同組別前，已依據生物冷光訊號進行均質化分組。研究人員在進行細胞培養實驗時並未設盲；而在 NGS 資料分析方面，研究人員在原始資料的初步處理階段，透過使用金鑰編碼的中繼資料（key-coded metadata）實現了盲法分析。

Blinding The investigators were not blinded to the cell-culture and the in-vivo validation experiments, nor to the flow-cytometry experiments, co-culture assays and electroporation experiments. For the NGS data analysis, the investigators were blinded during initial processing of the original data, by using key-coded metadata.

盲法：研究人員在進行細胞培養與體內（in vivo）驗證實驗、流式細胞儀實驗、共培養分析（co-culture assays）及電穿孔實驗時均未採取盲法。在 NGS 資料分析方面，研究人員在原始資料的初步處理階段，透過使用金鑰編碼的中繼資料（key-coded metadata）實現了盲法分析。

## Reporting for specific materials, systems and methods

特定材料、系統與方法之報告

We require information from authors about some types of materials, experimental systems and methods used in many studies. Here, indicate whether each material, system or method listed is relevant to your study. If you are not sure if a list item applies to your research, read the appropriate section before selecting a response.

### Materials & experimental systems

| n/a | Involved in the study |  |
| --- | --- | --- |
| ☐ | ☒ | Antibodies |
| ☐ | ☒ | Eukaryotic cell lines |
| ☒ | ☐ | Palaeontology |
| ☐ | ☒ | Animals and other organisms |
| ☒ | ☐ | Human research participants |
| ☒ | ☐ | Clinical data |

### Methods

| n/a | Involved in the study |  |
| --- | --- | --- |
| ☒ | ☐ | ChIP-seq |
| ☐ | ☒ | Flow cytometry |
| ☒ | ☐ | MRI-based neuroimaging |

### Antibodies

抗體

Antibodies used Name Source Cat# APC anti-human CD3 Antibody (Clone: UCHT1) Biolegend Cat#300412 FITC anti-human CD3 Antibody (Clone: UCHT1) Biolegend Cat#300452 PE anti-human IgG Fc (HP6017) Biolegend Cat#409304 PE anti-DYKDDDDK Tag Antibody (L5) Biolegend Cat#637310 FITC anti-human CD8a antibody (HIT8a) Biolegend Cat#300906 APC anti-human CD8a Antibody (HIT8a) Biolegend Cat#300912 APC anti-human CD3 Antibody (Clone: HIT3a) Biolegend Cat#300312 FITC anti-human CD56 Antibody (Clone: HCD56) Biolegend Cat#318304 APC Streptavidin Biolegend Cat#405207 APC anti-human CD19 Antibody (Clone: SJ25C1) Biologend Cat#363005 PE anti-human CD20 Antibody (Clone: 2H7) Biologend Cat#302305 APC anti-human CD279 (PD-1) Antibody (Clone: EH12.2H7) Biologend Cat#329907 Brilliant Violet 510™ anti-human CD366 (Tim-3) Antibody (Clone: F38-2E2) Biologend Cat#345029 PE/Cyanine7 anti-human CD152 (CTLA-4) Antibody (Clone: BNI3) Biologend Cat#369613 PerCP/Cyanine5.5 anti-human CD223 (LAG-3) Antibody (Clone: 11C3C65) Biologend Cat#369311 APC anti-human CD127 (IL-7Rα) Antibody (Clone: A019D5) Biologend Cat#351315 FITC anti-human CD183 (CXCR3) Antibody (Clone: G025H7) Biologend Cat#353703 PerCP/Cyanine5.5 anti-human CD197 (CCR7) Antibody (Clone: G043H7) Biologend Cat#353219

Validation The antibodies were validated by the vendors and through subsequent experiments.

### Eukaryotic cell lines

真核細胞株

Policy information about cell lines

Cell line source(s) All cell lines were originally acquired from commercial vendors (ATCC, ThermoFisher).

Authentication All cell lines had been authenticated by the original vendors.

Mycoplasma contamination All cell lines tested negative for mycoplasma contamination.

Commonly misidentified lines (See ICLAC register) No commonly misidentified cell lines were used.

### Animals and other organisms

動物與其他生物體

Policy information about studies involving animals; ARRIVE guidelines recommended for reporting animal research

Laboratory animals NOD-scid IL2Rgammanull (NSG) mice were used .

Wild animals The study did not involve wild animals.

Field-collected samples The study did not involve samples collected from the field.

Ethics oversight All animal work was performed under the guidelines of the Yale University Institutional Animal Care and Use Committee (IACUC), under approved protocols (Chen-2015-20068; Chen-2018-20068).

Note that full information on the approval of the study protocol must also be provided in the manuscript.

## Flow Cytometry

流式細胞分析

### Plots

圖表

Confirm that:

☒ The axis labels state the marker and fluorochrome used (e.g. CD4-FITC).

☒ The axis scales are clearly visible. Include numbers along axes only for bottom left plot of group (a 'group' is an analysis of identical markers).

☒ All plots are contour plots with outliers or pseudocolor plots.

☒ A numerical value for number of cells or percentage (with statistics) is provided.

### Methodology

實驗方法

Sample preparation Various sample-preparation methods were used, with details provided in Methods.

Instrument Flow-cytometry data were acquired by BD FACSAria cytometer (BD Bioscences) .

Software FlowJo software (Threestar, Ashland, OR) was used for data analysis .

Cell population abundance When cells were sorted or enriched, the purity was confirmed by flow cytometry.

Gating strategy Cells were gated by FSC/SSC plot . To distinguish between positive and negative boundaries of the stained cells, non-staining or untreated control samples were analysed and uses as background.

☒ Tick this box to confirm that a figure exemplifying the gating strategy is provided in the Supplementary Information.

## Supplementary information

In the format provided by the authors and unedited
