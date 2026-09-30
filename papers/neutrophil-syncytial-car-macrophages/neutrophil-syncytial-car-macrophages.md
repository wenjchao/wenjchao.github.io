

Article · Nature Immunology  
<https://doi.org/10.1038/s41590-026-02615-2>

# Neutrophil-integrated syncytial CAR macrophage for cancer immunotherapy

Tianyi Tian [iD](http://orcid.org/0009-0004-6255-8437 "ORCID: 0009-0004-6255-8437")¹, Siyu Zhao¹, Tian Tian¹, Wenjing Li¹, Zhenzhen Zhang²,³, Tianzi Shi¹, Xiaonan Li¹, Xiong Liu¹, Hongbo Xu¹, Yuanyuan Guo⁴, Boheng Zhang²,³, Wei Jiang³,⁵, Boning Niu [iD](http://orcid.org/0000-0002-1190-3454 "ORCID: 0000-0002-1190-3454")²,³,⁵ & Zhiping Zhang [iD](http://orcid.org/0000-0001-9975-4862 "ORCID: 0000-0001-9975-4862")¹,⁶,⁷

Received: 8 October 2025  
Accepted: 10 July 2026  
Published online: 18 August 2026

¹Tongji School of Pharmacy, Huazhong University of Science and Technology, Wuhan, China. ²Clinical Center for Biotherapy, Department of Hepatobiliary Oncology, Zhongshan Hospital (Xiamen), Fudan University, Xiamen, China. ³Clinical Research Center for Precision Medicine of Abdominal Tumor of Fujian Province, Xiamen Key Laboratory of Biotherapy, Zhongshan Hospital (Xiamen), Fudan University, Xiamen, China. ⁴Department of Pharmacy, Liyuan Hospital, Huazhong University of Science and Technology, Wuhan, China. ⁵Central Laboratory, Department of Gastroenterology and Hepatology, Zhongshan Hospital (Xiamen), Fudan University, Xiamen, China. ⁶National Engineering Research Center for Nanomedicine, Huazhong University of Science and Technology, Wuhan, China. ⁷Hubei Engineering Research Centre for Novel Drug Delivery System, Huazhong University of Science and Technology, Wuhan, China. e-mail: niu.boning@zsxmhospital.com; zhipingzhang@hust.edu.cn

The limited effectiveness of chimeric antigen receptor macrophage (CAR-M) therapy is largely due to poor tumor infiltration, reduced effector function and immune escape of target antigen-low tumors. Here we developed syncytial CAR-Ms (S-CAR-M) by fusing CAR-Ms with neutrophils. S-CAR-Ms accumulated in tumors more than conventional CAR-Ms because of chemokine-driven migration. By releasing neutrophil extracellular traps and reactive oxygen species inherited from neutrophils, S-CAR-Ms increased PtdSer exposure on tumor cells, leading to efficient phagocytosis of tumor debris through both the scFv–antigen and PtdSer–MerTK pathways. Thus, a single dose of S-CAR-Ms can reduce tumor burden, limit metastasis and prevent tumor recurrence in syngeneic and xenograft mouse models. Additionally, S-CAR-M therapy triggered antigen spreading, minimizing escape by target antigen-low tumor cells. S-CAR-Ms overcome limitations of conventional CAR-Ms toward solid tumors.

Chimeric antigen receptor macrophages (CAR-Ms) represent a promising strategy to advance cellular immunotherapy for solid tumors because of their capacity to penetrate the tumor microenvironment (TME) and phagocytose malignant cells¹–³. Despite favorable safety profiles observed in several clinical trials, the clinical efficacy of CAR-Ms has not met expectations, underscoring the necessity to overcome several critical obstacles⁴. First, the limited intratumoral accumulation of CAR-Ms is a significant barrier. Most exogenous macrophages are sequestered in the lungs and liver, leading to suboptimal concentrations at the tumor site¹,⁵–⁷. Second, tumor antigen heterogeneity can result in insufficient target antigen expression, facilitating immune evasion by target antigen-low tumor subsets⁸,⁹. Lastly, the immunosuppressive TME can induce a phenotypic shift in CAR-Ms from a pro-inflammatory M1 to an anti-inflammatory M2 state¹⁰–¹³. Recently developed second-generation CAR-Ms have been demonstrated to be resistant to M2 repolarization³.

As the most abundant leukocytes in humans, neutrophils have multifaceted roles in both tumor progression and metastasis¹⁴,¹⁵. Substantial neutrophil infiltration has been documented in a range of solid tumors¹⁶. For instance, in SMAD4-deficient colorectal cancer (CRC), CXCR2-positive neutrophils preferentially accumulate within the peritumoral stroma via the CXCL1–8-CXCR2 chemokine axis¹⁷. Furthermore, neutrophil infiltration is frequently elevated after radiotherapy¹⁸, irreversible electroporation¹⁹, chemotherapy²⁰ or surgical resection²¹, a phenomenon driven by pro-inflammatory signals emanating from damaged tumor tissue²². The recruitment of neutrophils into the TME is orchestrated by an array of chemokine ligands, including CXCL1, CXCL2, CXCL5, CXCL6 and CXCL8, which interact with the CXCR2 receptor on neutrophils²³–²⁵. Moreover, neutrophils have been increasingly recognized to possess flexible antitumor functions in the TME²⁶, including the generation of reactive oxygen species (ROS)²⁷,²⁸, direct cytotoxic interactions with tumor cells²⁹, antibody-dependent cell-mediated cytotoxicity³⁰,³¹ and stimulation of T cell responses³²,³³. Additionally, upon activation by circulating tumor cells (CTCs), neutrophils can release granule proteins and chromatin to form neutrophil extracellular traps (NETs), which serve to entrap CTCs and impede metastatic dissemination³⁴–³⁷.

In this study, we engineered syncytial CAR-Ms (S-CAR-Ms) by fusing second-generation CAR-Ms with neutrophils to enhance the infiltration of CAR-Ms into solid tumors. In multiple solid tumor models with substantial neutrophil infiltration, S-CAR-Ms displayed enhanced intratumoral accumulation relative to conventional CAR-Ms. We further elucidated the distinct antitumor mechanisms of S-CAR-Ms, including their augmented phagocytic capacity toward tumor cells and NET-mediated suppression of tumor cell metastasis. Relative to conventional CAR-Ms, S-CAR-Ms eliminated peritoneal metastasis and recurrence of CRC, and demonstrated markedly improved efficacy in inhibiting primary tumor growth and suppressing liver or lung metastasis. Moreover, S-CAR-M therapy synergistically enhanced the therapeutic outcomes of established modalities, such as radiotherapy and surgical resection. Importantly, the sequential therapy of radiotherapy combined with S-CAR-Ms entirely inhibited the growth of breast cancer and achieved 100% survival of mice. Additionally, we identified that S-CAR-M-induced epitope spreading contributed to a reduction in immune escape of target antigen-low tumor cells. Collectively, these findings provide proof of concept that neutrophil-empowered S-CAR-Ms represent a promising strategy to advance myeloid cell-based immunotherapies for solid tumors, while also pointing to a direction for next-generation adoptive cell therapies.

## Results

### S-CAR-Ms inherit the tumor-trafficking properties of neutrophils

[![Fig. 1](figures/Figure_1.png)](figures/Figure_1.png)


Fig. 1 | Syncytial CAR-Ms inherit tumor-trafficking properties from neutrophils. a, BALB/c mice were inoculated subcutaneously with CT26 mouse colon cells (2.5 × 10⁵) and received intravenously administered 6 mg kg⁻¹ OXA on days 7 and 10. Immunohistochemistry (IHC) staining for Ly6G in tumor tissues on day 14. FACS analysis of neutrophil (neu) (CD11b⁺Ly6G⁺) infiltration in tumor tissues and CXCR2 expression on neutrophils (n = 4 biologically independent samples per group). b, BALB/c mice were inoculated subcutaneously with 4T1 mouse breast cells (2.5 × 10⁵) and received 6-Gy local irradiation on the tumor site on day 7. IHC staining for Ly6G in tumor tissues on day 14. FACS analysis of neutrophil infiltration in tumor tissues and CXCR2 expression on neutrophils on day 14 (n = 4 biologically independent samples per group). c, BALB/c mice were inoculated subcutaneously with 4T1 mouse breast cells (2.5 × 10⁵); 90% of the tumor tissue was resected on day 14. FACS analysis of neutrophil infiltration in recurrent tumor foci and CXCR2 expression on neutrophils on day 21 (n = 4 biologically independent samples per group). d, C57BL/6 mice were inoculated with SMAD4-deficient MC38 mouse colon cells (2.5 × 10⁵) or SMAD4-proficient MC38-SMAD4 cells (2.5 × 10⁵) via splenic injection. Immunofluorescence (IF) staining for Ly6G in liver metastases on day 14. FACS analysis of neutrophil infiltration in liver metastases and CXCR2 expression on neutrophils on day 14 (n = 4 biologically independent samples per group). e, Scheme of the generation of S-CAR-Ms by fusing the second-generation CAR-Ms with neutrophils. f, Representative FACS plots of Ly6G and F4/80 expression in neutrophils, CAR-Ms and S-CAR-Ms. g, IF staining for F4/80 and Ly6G in CAR-Ms, neutrophils and S-CAR-Ms. Representative images showed the coexpression of F4/80 and Ly6G on the surface of S-CAR-Ms, displaying clear cellular outlines and two distinct nuclei. h, Representative flow cytometry histogram showing CAR expression indicated by GFP expression level in neutrophils, CAR-Ms and S-CAR-Ms. i, Representative transmission electron microscope (TEM) images of paraffin-embedded cell sections. j, Volcano plot of differentially expressed genes comparing the gene expression between CAR-Ms and S-CAR-Ms. k, Heatmap showing gene expression levels in neutrophils, CAR-Ms and S-CAR-Ms. l, Representative flow cytometry histogram and mean fluorescence intensity (MFI) of CXCR2 expression on neutrophils, CAR-Ms and S-CAR-Ms. m, Scheme of the experimental design to validate chemotaxis of S-CAR-Ms toward CXCL1. After seeding the indicated cells in the upper chamber, cells were allowed to migrate for 1 h. Cells in the upper and lower chambers were then counted using FACS. The chemotaxis index was defined according to the ratio of cells migrated to the chemoattractants over control (n = 3 biologically independent samples per group). n, Scheme of the experimental design to study whether MC38 cell culture medium could induce migrations of S-CAR-Ms. The migrated cells in the lower chamber were counted using FACS with Precision Count Beads (n = 3 biologically independent samples per group). o, Scheme of the experimental design to study the tumor infiltration of S-CAR-Ms after intravenous injection of PKH26-labeled cells. Representative FACS plots and quantification of PKH26⁺ cells in total cells from MC38 liver metastases (n = 3 biologically independent samples per group). p, The trends of the percentage of PKH26⁺ cells in total cells from MC38 liver metastases over 72 h (n = 3 biologically independent samples per group). All data represent the mean ± s.d. In a–d, data were analyzed using two-tailed Student’s t-tests. In l–o, data were analyzed using a one-way analysis of variance (ANOVA) with Tukey’s multiple-comparisons test. Calculated P values are shown. Scale bars, 100 μm (a,b,d), 5 μm (g), 2 μm (i). DAPI, 4′,6-diamidino-2-phenylindole. Illustrations in a–e and m–o created in BioRender; Tianyi, T. https://biorender.com/xfzud59 (2026).


[![Extended Data Fig. 1](figures/Extended_Data_Figure_1.png)](figures/Extended_Data_Figure_1.png)


Extended Data Fig. 1 | Neutrophils recruitment to SMAD4-deficient CRC through the CXCL1–CXCR2 axis. a, Gating strategy for identifying neutrophils and CXCR2 expression in tumor tissue indicated in Fig. 1a–d. b, Relative Cxcl1 mRNA levels in MC38 and MC38-SMAD4 cells (n = 3 biologically independent samples per group). Relative Cxcl1 and Cxcr2 mRNA levels in MC38 and MC38-SMAD4 tumor tissues (n = 3 biologically independent samples per group). c, Quantification of CXCL1 in the culture medium of MC38 and MC38-SMAD4 cells, as well as in serum and tumor homogenates from MC38- or MC38-SMAD4-bearing mice (n = 3 biologically independent samples per group). d, Constructs of CARs targeting hHER2. CD8SP, CD8 signal peptide; scFv, single-chain variable fragment; VH, heavy chain; VL, light chain; TM, transmembrane domain; TIR, Toll-like receptor 4 intracellular toll/IL1R. e, Gating strategy for identifying PKH26 labeled cells in tumor tissue. f, C57BL/6 mice were inoculated with MC38 mouse colon cells (2.5×10⁵) via splenic injection and received 5×10⁶ i.v.-administered PKH26 labeled CAR-Ms or CXCR2 overexpressing CAR-Ms (CXCR2-CAR-Ms). The infiltration of PKH26⁺ cells was analyzed 48 h later (n = 3 biologically independent samples per group). g, Schematic overview of the antitumor activity experiment using CXCR2-CAR-Ms in the MC38 spontaneous liver metastasis model (n = 3 mice), with representative images of liver metastases and corresponding liver weights. All data represent the mean ± SD and were analyzed by two-tailed Student’s t-tests (b, c and f) or one-way ANOVA with a Tukey’s multiple-comparisons test (g) with calculated P values shown. Illustration in g created in BioRender; Tianyi, T. https://biorender.com/xfzud59 (2026).

Infiltration of neutrophils is recognized as an important pathological feature in various inflammatory diseases²⁴. Notably, inflammation in solid tumors induced by chemotherapy, radiotherapy, surgical resection or genetic perturbations drives substantial infiltration of neutrophils into the TME¹⁷,¹⁸,²⁰,²¹. We observed that neutrophil accumulation was significantly increased in CT26 mouse colon cancer after oxaliplatin (OXA) chemotherapy (Fig. 1a) and in 4T1 breast cancer after local radiotherapy (Fig. 1b). In addition, after incomplete tumor resection of 4T1 breast cancer, neutrophil enrichment was also observed in the residual tumors and surgical site (Fig. 1c). Beyond the primary tumor, increased neutrophil infiltration was also detected in liver metastases in a SMAD4-deficient MC38 colon cancer with high metastatic potential (Fig. 1d). These infiltrating neutrophils expressed a higher level of CXCR2, the cognate receptor for CXCLs that is critical for recruiting neutrophils to tumor sites (Fig. 1a–d and Extended Data Fig. 1a–c). To improve the tumor-trafficking capacity of CAR-Ms, we first engineered second-generation CAR-Ms (Extended Data Fig. 1d) and further generated CXCR2-expressing CAR-Ms (CXCR2-CAR-Ms). Notably, CXCR2-CAR-Ms exhibited higher tumor infiltration in MC38 liver metastases compared with conventional CAR-Ms, but exhibited limited anti-metastasis efficacy (Extended Data Fig. 1e–g).

[![Extended Data Fig. 2](figures/Extended_Data_Figure_2.png)](figures/Extended_Data_Figure_2.png)


Extended Data Fig. 2 | Generation, sorting and characterization of S-CAR-Ms. a, Schematic of S-CAR-M generation and representative flow cytometric characterization of the resulting cells. Sorted S-CAR-Ms co-expressed the Ly6G and CAR, with a purity of over 90%. b, Representative FACS plots of GFP and CAR (detected by anti-IgG F(ab’)<sub>2</sub> PE-Cy7) expression in BMDMs, CAR-Ms, and S-CAR-Ms. Most CAR-cells exhibited dual positivity for GFP and CAR. c, Representative confocal microscopy images of S-CAR-Ms showed the presence of both macrophage and neutrophil nuclei. Scale bar, 10 μm. The experiments were independently repeated twice with similar results. d, Representative flow cytometric FSC/SSC dot plots showing the populations of neutrophils, CAR-Ms, and S-CAR-Ms. e, Representative flow cytometry histogram of FSC-A. f, Quantitative analysis of cell sizes based on cellular fluorescence images (n = 29 cells in Neu group, n = 11 cells in CAR-M group and n = 16 cells in S-CAR-M group). g, Representative scanning electron microscope (SEM) images of CAR-Ms and S-CAR-Ms. Scale bar, 10 μm. Illustrations in a created in BioRender; Tianyi, T. https://biorender.com/v0nngw1 (2026).


[![Extended Data Fig. 3](figures/Extended_Data_Figure_3.png)](figures/Extended_Data_Figure_3.png)


Extended Data Fig. 3 | Bulk RNA-seq analysis of neutrophils, CAR-Ms and S-CAR-Ms. a, Principal components analysis (PCA) revealing a distinct differentiation among neutrophils, CAR-Ms and S-CAR-Ms. b, Heatmap showing gene expression levels in neutrophils, CAR-Ms and S-CAR-Ms. c, Volcano plot of differentially expressed genes between neutrophils and CAR-Ms. d, Scatterplot showing top 20 KEGG enrichment statistics between neutrophils and CAR-Ms. e,f, Gene set enrichment analysis (GSEA) between neutrophils and CAR-Ms in NETs formation pathway (e) and antigen processing and presentation pathway (f). g, Scatterplot showing top 20 KEGG enrichment statistics between CAR-Ms and S-CAR-Ms. h, Scatterplot showing top 20 KEGG enrichment statistics between neutrophils and S-CAR-Ms.

To further improve anti-metastasis activity, we then used cell fusion to endow CAR-Ms with neutrophil-derived chemotactic properties (Fig. 1e). CAR-Ms and neutrophils were fused using polyethylene glycol (PEG) and further purified through cell sorting to obtain S-CAR-Ms, which retained both the neutrophil marker Ly6G and the macrophage marker F4/80 (Fig. 1f,g and Extended Data Fig. 2a), and showed no significant change in the proportion of CAR expression (Fig. 1h and Extended Data Fig. 2b). S-CAR-Ms simultaneously possessed lobulated neutrophil nuclei and kidney-shaped macrophage nuclei (Fig. 1g,i and Extended Data Fig. 2c), with no significant changes in cell size and morphology (Extended Data Fig. 2d–g). Between CAR-Ms and neutrophils, significant differences existed in the inflammatory-related antigen presentation and NET formation signaling pathways (Extended Data Fig. 3a–f). To observe the changes in these pathways after cell fusion, we performed RNA sequencing (RNA-seq) on neutrophils, CAR-Ms and S-CAR-Ms. Compared to CAR-Ms, S-CAR-Ms showed upregulated genes related to NET formation and chemotaxis; genes related to antigen processing and presenting, and the NF-κB and Toll-like receptor signaling pathways, were not significantly downregulated (Fig. 1j,k and Extended Data Fig. 3g). These results revealed that S-CAR-Ms potentially retained the unique chemotaxis ability of neutrophils, as well as the comprehensive immune response of macrophages. To verify whether S-CAR-Ms retained the tumor-trafficking ability of neutrophils, we first validated CXCR2 molecular expression in S-CAR-Ms using flow cytometry (Fig. 1l). Then, Transwell migration-assays were conducted using recombinant mouse CXCL1 or culture medium from MC38 cells to test the CXCL1-mediated chemotaxis of S-CAR-Ms in vitro. Both neutrophils and S-CAR-Ms exhibited a CXCL1-concentration-dependent migration (Fig. 1m,n and Extended Data Fig. 1c). To further investigate the migration of S-CAR-Ms in vivo, PKH26-labeled neutrophils, CAR-Ms and S-CAR-Ms were injected intravenously into MC38 spontaneous liver metastasis model mice (Fig. 1o). Remarkably, S-CAR-Ms exhibited enhanced tumor infiltration 24 h later and sustained high retention at the tumor site for 72 h compared to conventional CAR-Ms (Fig. 1p).

### S-CAR-Ms release NETs and have improved antitumor activity

[![Fig. 2](figures/Figure_2.png)](figures/Figure_2.png)


Fig. 2 | S-CAR-Ms have a unique NET-releasing function and superior antitumor activity to CAR-Ms. a, Gene set enrichment analysis (GSEA) between CAR-Ms and S-CAR-Ms in the NET formation pathway. b,c, Representative scanning electron microscope (SEM) image (b) and confocal microscopy images (c) showing that S-CAR-Ms could release NETs while retaining macrophage nuclei. d, Representative IF images showing that after PMA stimulation, S-CAR-Ms release MPO⁺ H3Cit⁺ NETs while retaining a single nucleus from the macrophage. e, Relative double-stranded DNA release from the indicated cells treated with 100 nM PMA (n = 3 biologically independent samples per group); 50 U ml⁻¹ DNase I was supplemented to degrade NETs as the control. f, Immunoblot (IB) analysis of F-actin, Ly6G and F4/80 protein levels in S-CAR-Ms during NET release. The experiments were repeated independently twice with similar results. g, Scheme of the experimental design to verify that tumor cells could adhere to NETs secreted by S-CAR-Ms. h, Representative confocal microscopy images and quantification of adhered carboxyfluorescein succinimidyl ester (CFSE)-labeled tumor cells in each field of view (n = 3 biologically independent samples per group). i, Volcano plot of differentially expressed genes comparing the gene expression between neutrophils and S-CAR-Ms. j–l, GSEA between neutrophils and S-CAR-Ms in NF-κB (j) and Toll-like receptor (k) signaling pathways and antigen processing and presenting pathway (l). m, Quantification of the percentage of CD80⁺CD86⁺ (M1 phenotype) in CAR-Ms and S-CAR-Ms using FACS (n = 3 biologically independent samples per group). n,o, Lactate dehydrogenase (LDH)-release-based (n) and luciferase-based killing assay (o) of MC38-Luc cells incubated with CAR-Ms and S-CAR-Ms for 24 h at different E/T ratios (n = 3 biologically independent samples per group). p, CAR-Ms or S-CAR-Ms were cocultured with MC38-hHER2 cells at an E/T ratio of 3:1. Real-time cellular analysis was used to detect proliferation of tumor cells over 7 days (n = 2 biologically independent samples per group). All data represent the mean ± s.d. In n and o, data were analyzed using two-tailed Student’s t-tests. In m, data were analyzed using a one-way ANOVA with Tukey’s multiple-comparisons test. In e and h, data were analyzed using a two-way ANOVA with Tukey’s multiple-comparisons test. Calculated P values are shown. Scale bars, 10 μm (b–d), 50 μm (h). Illustration in g created in BioRender; Tianyi, T. https://biorender.com/xfzud59 (2026).


[![Extended Data Fig. 4](figures/Extended_Data_Figure_4.png)](figures/Extended_Data_Figure_4.png)


Extended Data Fig. 4 | Macrophage functions and ROS production of S-CAR-Ms. a, Representative SEM images of neutrophils and CAR-Ms treated with PMA. Scale bar, 10 μm. b, Cell integrity of S-CAR-Ms was assessed using trypan blue staining (n = 3 biologically independent samples). c, The concentrations of IL-12, IFN-γ, and TNF in the culture medium after 24 h of culture (n = 3 biologically independent samples). d, Representative FACS plots of Ly6G, F4/80, MHC-II, MerTK, CD64, and CD40 expression in CAR-Ms and S-CAR-Ms. e,f, Quantification of MFI (e) and percentage (f) of MHC-II, MerTK, CD64, and CD40 expression (n = 4 biologically independent samples). g,h, To assess the TNF secretion-dependent cytotoxicity of S-CAR-Ms, S-CAR-Ms were transfected with TNF siRNA 48 h before coculturing to silence the TNF expression. g, Relative Tnf mRNA levels in untransfected CAR-Ms, CAR-Ms transfected with TNF-targeting small interfering RNA (si-TNF), and CAR-Ms transfected with non-targeting control siRNA (si-NC) (n = 3 biologically independent samples). h, The BLI from residual tumor cells was captured after 24 h of incubation (n = 4 biologically independent samples). i, Cells were treated with 100 nM PMA for 30 min and stained with DCFH-DA to detect ROS levels (n = 3 biologically independent samples). j, Gating strategy for detecting ROS generation in CAR-Ms and S-CAR-Ms after coculturing with MC38-hHER2 cells. k, Representative FACS plots of ROS. l, The percentage of ROS-positive cells and the MFI of ROS (n = 3 biologically independent samples). All data represent the mean ± SD and were analyzed by two-tailed Student’s t-tests (e and f), one-way ANOVA with a Tukey’s multiple-comparisons test (c, g and i) or two-way ANOVA with a Tukey’s multiple-comparisons test (h) with calculated P values shown. Illustration in h created in BioRender; Tianyi, T. https://biorender.com/v0nngw1 (2026).

Compared to CAR-Ms, the NET formation pathway was the most significantly upregulated pathway in S-CAR-Ms (Fig. 2a and Extended Data Fig. 3g). We observed that S-CAR-Ms released NETs upon phorbol 12-myristate 13-acetate (PMA) stimulation; these extracellular NET structures were marked by myeloperoxidase (MPO) and citrullinated histone H3 (H3Cit) (Fig. 2b–d and Extended Data Fig. 4a); there was no significant difference in the amount of the released NETs between S-CAR-Ms and neutrophils (Fig. 2e). Interestingly, after NET release, S-CAR-Ms still maintained normal morphology and retained one nucleus from macrophages (Fig. 2b–d). They did not undergo suicide NETosis like neutrophils. Instead, the integrity and cytoskeletal proteins of S-CAR-Ms gradually recovered (Fig. 2f and Extended Data Fig. 4b). Within a short period of PMA stimulation, reduction of F-actin confirmed the rapid NET release by S-CAR-Ms. Then, the neutrophil marker Ly6G in S-CAR-Ms showed a gradual decrease in expression, whereas the macrophage marker F4/80 remained unchanged, suggesting the release of the neutrophil nucleus and progressive macrophage nuclear reprogramming to dominate cellular identity during NET release (Fig. 2f). The released NETs attached to MC38 cells in a nonspecific manner, which was impeded when NETs were degraded by DNase I (Fig. 2g,h). Compared to neutrophils, S-CAR-Ms showed enhanced pro-inflammatory and antigen-presenting capacity (Fig. 2i–l and Extended Data Fig. 3h). Lentivirus exposure induced M1 polarization in both CAR-Ms and S-CAR-Ms, as evidenced by increased expression of CD80 and CD86 (Fig. 2m). Simultaneously, S-CAR-Ms secreted high levels of pro-inflammatory cytokines (interferon-γ (IFNγ), interleukin-12 (IL-12), tumor necrosis factor (TNF)) (Extended Data Fig. 4c). They exhibited comparable expression levels of key functional molecules to CAR-Ms, including antigen-presentation-related major histocompatibility complex class II (MHC II), the costimulatory molecule CD40, the phagocytic receptor MerTK and the pro-inflammatory marker CD64 after coculture with MC38-hHER2 cells, suggesting the intact antigen-presenting and immunomodulatory potential of S-CAR-Ms (Extended Data Fig. 4d–f).

To determine whether S-CAR-Ms enhanced antitumor activity, we performed in vitro cytotoxicity assays by coculturing CAR-Ms and S-CAR-Ms with luciferase-expressing MC38-hHER2 (MC38-hHER2/Luc) cells at effect/target ratios (E/T) of 3:1, 5:1 and 10:1. S-CAR-Ms exhibited superior cytotoxic capacity at all tested E/T ratios (Fig. 2n,o). Real-time cellular analysis was also used to monitor the dynamic killing process against target cells by S-CAR-Ms over 7 days, indicating that S-CAR-Ms induced more rapid and sustained cytotoxicity than CAR-Ms (Fig. 2p).

### NET-mediated and ROS-mediated PtdSer flip enhances phagocytosis by S-CAR-Ms

[![Fig. 3](figures/Figure_3.png)](figures/Figure_3.png)


Fig. 3 | NET-mediated and ROS-mediated PtdSer exposure enhances tumor phagocytosis by S-CAR-Ms. a–c, CAR-Ms or S-CAR-Ms were incubated with MC38-hHER2/Luc cells at different E/T ratios. The bioluminescence from residual tumor cells was captured after 24 h of incubation (n = 3 biologically independent samples per group). a, To assess the NET-dependent cytotoxicity of S-CAR-Ms, 50 U ml⁻¹ DNase I was supplemented in the medium during the coculture to degrade the secreted NETs. b, To assess the ROS-dependent cytotoxicity of S-CAR-Ms, S-CAR-Ms were pretreated with 5 mM NAC for 6 h to scavenge the intracellular ROS. c, To assess MerTK-mediated phagocytosis by S-CAR-Ms, S-CAR-Ms were pretreated with 25 μM UNC2250 for 4 h to inhibit the MerTK pathway. d,e, GFP-positive CAR-Ms or S-CAR-Ms were cocultured with GFP-negative MC38-hHER2 cells at a ratio of 3:1 for 24 h. Cells were stained with annexin-Alexa Fluor 647 to detect the PtdSer externalization of GFP-negative tumor cells using FACS analysis (n = 4 biologically independent samples per group). d, CAR-Ms or S-CAR-Ms were pretreated with 5 mM NAC for 6 h to assess whether S-CAR-Ms could promote the PtdSer externalization of tumor cells in a ROS-dependent manner. 50 U ml⁻¹ DNase I was supplemented in the medium to assess whether S-CAR-Ms could promote the PtdSer externalization of tumor cells in a NET-dependent manner. e, Quantitative investigation of the PtdSer externalization of tumor cells by S-CAR-Ms after simultaneously inhibiting the generation of ROS and NETs. f, Schematic summary of S-CAR-Ms promoting tumor cell PtdSer externalization via ROS and NET formation compared to CAR-Ms. g–j, Assessment of CAR-Ms or S-CAR-Ms phagocytosis against hHER2⁺ target cells using FACS and confocal fluorescence microscopy. GFP-positive CAR-Ms or S-CAR-Ms were cocultured with red fluorescent protein (RFP)⁺ MC38-hHER2 cells at an E/T ratio of 3:1 for 24 h. g, Representative FACS plots of the PtdSer–MerTK-mediated phagocytosis of tumor cells by CAR-Ms and S-CAR-Ms. CAR-Ms or S-CAR-Ms were pretreated with 25 μM UNC2250 for 4 h to inhibit PtdSer–MerTK-mediated phagocytosis. Quantification of the percentage (h) and MFI (i) of internalized RFP⁺ tumor cells (n = 4 biologically independent samples per group). j, Representative confocal fluorescence microscopy images indicating that S-CAR-Ms tended to induce PtdSer externalization of tumor cells followed by phagocytosis of cell debris, which could be inhibited by UNC2250. k,l, After incubating with MC38-hHER2 cells, CAR-Ms or S-CAR-Ms were stained with MHC-II BV421 and analyzed using FACS. Representative FACS plots (k) and quantification of the percentage of MHC-II⁺ in indicated CAR-Ms (n = 4 biologically independent samples per group) (l). m, Schematic summary showing that S-CAR-Ms efficiently phagocytize tumor cells through a dual pathway: a CAR-dependent pathway and a PtdSer–MerTK pathway. All data represent the mean ± s.d. In h, i and l, data were analyzed using two-tailed Student’s t-tests. In a–c, data were analyzed with a one-way ANOVA with Tukey’s multiple-comparisons test. In d, data were analyzed using a two-way ANOVA with Tukey’s multiple-comparisons test. Calculated P values are shown. Scale bars, 20 μm (j), 5 μm (j, inset). Illustrations in a–c,f and m created in BioRender; Tianyi, T. https://biorender.com/tbwztfs (2026).


[![Extended Data Fig. 5](figures/Extended_Data_Figure_5.png)](figures/Extended_Data_Figure_5.png)


Extended Data Fig. 5 | Phagocytosis of PtdSer-exposing cells by S-CAR-Ms. a, Gating strategy for identifying PtdSer externalization in MC38-hHER2 cells as indicated in Fig. 3d,e. b-e, MC38-hHER2/RFP cells were irradiated with ultraviolet (UV) light for different durations. Representative FACS plots (b) and quantification of the percentage of PtdSer externalization (c) (n = 4 biologically independent samples). The UV-irradiated MC38-hHER2/RFP cells in b were then cocultured with S-CAR-Ms for 4 h. Representative FACS plots of phagocytosis of RFP+ target cells by S-CAR-Ms (d) and quantification of the percentage and MFI of RFP in GFP-positive S-CAR-Ms (e) (n = 3 biologically independent samples). f, UV-irradiated MC38-hHER2/RFP cells were co-cultured with S-CAR-Ms pretreated with 25 μM UNC2250. Representative FACS plots showing phagocytosis of RFP+ target cells by S-CAR-Ms. g, Representative FACS plots and quantification of the ROS and NET mediated phagocytosis of tumor cells by CAR-Ms and S-CAR-Ms. CAR-Ms or S-CAR-Ms were pretreated with 5 mM NAC for 6 h to assess whether S-CAR-Ms could promote the phagocytosis of tumor cells in a ROS-dependent manner. 50 U/mL DNase Ⅰ was supplemented in the medium to assess whether S-CAR-Ms could promote the phagocytosis of tumor cells in a NET-dependent manner (n = 4 biologically independent samples). h, Gating strategy for identifying MHC-Ⅰ+ and MHC-Ⅱ+ in CAR-Ms and S-CAR-Ms indicated in Fig. 3k,l. i,j, Quantification of the percentage of MHC-Ⅱ+ (i) and MFI of MHC-Ⅰ (j) after incubating with MC38-hHER2 cells (n = 4 biologically independent samples). k, Representative images showing the dynamic capture and phagocytic behaviors of CAR-Ms or S-CAR-Ms toward tumor cells. Scale bar, 20 μm. All data represent the mean ± SD and were analyzed by two-tailed Student’s t-tests (i and j) or one-way ANOVA with a Tukey’s multiple-comparisons test (c, e and g) with calculated P values shown.

To dissect the antitumor mechanisms, S-CAR-Ms were cocultured with MC38-hHER2/Luc in the presence of DNase I. Degradation of released NETs by DNase I significantly reduced the antitumor activity of S-CAR-Ms against target cells, indicating that NETs were involved in tumor cell killing (Fig. 3a). Similarly, we used N-acetyl-L-cysteine (NAC) to inhibit ROS production and demonstrated that the antitumor activity of S-CAR-Ms also relied on ROS generation (Fig. 3b). By contrast, the antitumor function of S-CAR-Ms was independent of TNF secretion (Extended Data Fig. 4g,h). Phagocytosis is an important approach for CAR-Ms to kill tumor cells. When tumor cells are damaged and undergo apoptosis, phosphatidylserine (PtdSer) flips to the outer surface of the cell membrane, acting as an ‘eat-me’ signal, which further activates the MerTK pathway and promotes phagocytosis of target cells by macrophages³⁸,³⁹. We speculated that phagocytosis mediated by PtdSer–MerTK could have a crucial role in the elimination of tumor cells. This was confirmed using an MerTK inhibitor (UNC2250), which significantly reduced cytotoxicity of S-CAR-Ms (Fig. 3c). S-CAR-Ms could produce high-level ROS, which was reported as a potential way to induce tumor cell death through an oxidative burst (Extended Data Fig. 4i). We found increased exposure of PtdSer on tumor cells and higher levels of ROS generation in S-CAR-Ms during coculture (Fig. 3d and Extended Data Fig. 4j–l). However, there was no similar phenomenon observed in conventional CAR-Ms. Together, we validated that S-CAR-Ms could promote the exposure of PtdSer on tumor cells by secreting ROS and NETs (Fig. 3d–f). Increased PtdSer exposure on tumor cells enhanced phagocytosis by S-CAR-Ms (Fig. 3g–i and Extended Data Fig. 5a–f). S-CAR-Ms tended to induce tumor cell apoptosis, followed by phagocytosis of apoptotic debris, whereas conventional CAR-Ms preferentially phagocytosed intact tumor cells (Fig. 3j). Furthermore, UNC2250 impeded the phagocytosis of tumor cells by S-CAR-Ms, suggesting that S-CAR-Ms could phagocytize apoptotic tumor cells through the PtdSer–MerTK pathway (Fig. 3g–j). Given that NET release and ROS production can promote PtdSer exposure on tumor cells, inhibition of these processes reduced the phagocytic capacity of S-CAR-Ms (Extended Data Fig. 5g). These findings imply a sequential regulatory relationship among NET release, ROS generation, PtdSer exposure and S-CAR-M-mediated phagocytosis. The phagocytosis process of macrophages is essential for tumor-associated antigen presentation and adaptive immune response activation⁴⁰. After coincubation with tumor cells, MHC molecules in S-CAR-Ms were upregulated, especially MHC Ⅱ molecules compared with CAR-Ms (Fig. 3k,l and Extended Data Fig. 5h–j). This was a crucial clue that S-CAR-Ms have an enhanced potential to present tumor-associated antigens to T cells⁴¹. Collectively, S-CAR-Ms promoted PtdSer exposure on tumor cells, a process that enhanced phagocytosis of tumor debris and resulted in superior antitumor efficacy over CAR-Ms (Fig. 3m and Extended Data Fig. 5k).

### S-CAR-Ms persist in metastases and have low systemic toxicity

[![Fig. 4](figures/Figure_4.png)](figures/Figure_4.png)


Fig. 4 | S-CAR-Ms reside in tumor metastases for a long time and have low systemic toxicity. a, BALB/c mice were inoculated subcutaneously with CT26 mouse colon cells (2.5 × 10⁵) and received intravenously administered 6 mg kg⁻¹ OXA on days 7 and 10. PKH26-labeled CAR-Ms or S-CAR-Ms (5 × 10⁶) were injected intravenously on day 14 and the infiltration of PKH26⁺ cells was analyzed 48 h later (n = 3 biologically independent samples per group). b, BALB/c mice were inoculated subcutaneously with 4T1 mouse breast cells (2.5 × 10⁵) and received 6 Gy local irradiation on the tumor site on day 7. PKH26-labeled CAR-Ms or S-CAR-Ms (5 × 10⁶) were injected intravenously on day 14 and the infiltration of PKH26⁺ cells was analyzed 48 h later (n = 3 biologically independent samples per group). c, BALB/c mice were inoculated subcutaneously with 4T1 mouse breast cells (2.5 × 10⁵) and 90% tumor tissue was resected on day 14. PKH26-labeled CAR-Ms or S-CAR-Ms (5 × 10⁶) were injected intravenously on day 21 and the infiltration of PKH26⁺ cells was analyzed 48 h later (n = 3 biologically independent samples per group). d,e, Biodistribution of PKH26-labeled S-CAR-Ms in liver metastases after intravenous injection. d, Schematic of the experimental design. e, Trends of the percentage of PKH26⁺ cells in total cells from MC38-hHER2 liver metastases over 14 days (n = 3 biologically independent samples per group). After 7 days of S-CAR-Ms infusion, liver metastases were eradicated. f–h, Assessment of S-CAR-M biodistribution in major organs and tumors using IVIS after intravenous injection. f, Schematic of the experimental design. g, Ex vivo biodistribution of free DiR and indicated DiR-labeled cells in tumor tissue and other major organs at 48 h after intravenous injection. T, tumor; H, heart; Li, liver; S, spleen; Lu, lung; K, kidney. h, Quantification of average DiR fluorescent signal in tumor tissue (n = 4 biologically independent samples per group) and semiquantitative fluorescence analysis of the tumor-to-liver ratio at 48 h (n = 4 biologically independent samples per group). i, MC38-hHER2-bearing C57BL/6 mice received intravenous adoptive transfer of 2 × 10⁶ PKH26-labeled CAR-Ms or S-CAR-Ms. Proportional distribution of CAR-Ms and S-CAR-Ms across major organs and tumors at each time point using FACS analysis. j–l, Persistence and biodistribution of luciferase-expressing CAR-Ms and S-CAR-Ms after intravenous administration in healthy C57BL/6 mice. j, Scheme of the experimental design. k, Luciferase signal was tracked over 14 days via IVIS (n = 3 biologically independent samples per group). l, Changes in the signal intensity of each mouse over 14 days. m, MC38-hHER2 tumor-bearing C57BL/6 mice received intravenous adoptive transfer of 2 × 10⁶ CAR-Ms or S-CAR-Ms. After 48 h of cell infusion, IFNγ, IL-12p70, TNF, IL-6, IL-1β, IL-10, CXCL1, CCL2, IL-2 and granulocyte-macrophage colony-stimulating factor (GM-CSF) in blood were measured (n = 4 biologically independent samples per group). n–r, To verify the in vivo safety of S-CAR-Ms, healthy male (M) or female (F) C57BL/6 mice received intravenous adoptive transfer of 2 × 10⁶ CAR-Ms or S-CAR-Ms (n = 5 biologically independent samples per group). n, After 48 h of cell infusion, organs (heart, liver, spleen, lungs, kidneys, brain, stomach) from mice were weighed. o, Potassium, phosphorus, alanine transaminase (ALT), aspartate aminotransferase (AST), alkaline phosphatase (ALP) and glucose were detected. Normal ranges are indicated using gray shading. p, Peripheral blood (PB) leukocyte profiles: total white blood cells (WBC) and the percentages of neutrophils, lymphocytes, monocytes and eosinophils were detected. Normal ranges are indicated using gray shading. q,r, After 48 h of cell infusion, blood oxygen saturation (q) and blood lactate levels (r) were detected (n = 4 biologically independent samples per group). All data represent the mean ± s.d. In h, q and r, data were analyzed using a one-way ANOVA with Tukey’s multiple-comparisons test. In a–c, data were analyzed using a two-way ANOVA with Tukey’s multiple-comparisons test. Calculated P values are shown. Illustrations in a–d, f and j created in BioRender; Tianyi, T. https://biorender.com/xfzud59 (2026).


[![Extended Data Fig. 6](figures/Extended_Data_Figure_6.png)](figures/Extended_Data_Figure_6.png)


Extended Data Fig. 6 | Safety assessment and cryopreservation of S-CAR-Ms. a,b, To verify the in vivo safety of S-CAR-Ms, the MC38-hHER2 bearing C57BL/6 mice received i.v. adoptive transfer of 2×10⁶ CAR-Ms or S-CAR-Ms. Absolute numbers (a) and percentages (relative to total cells in each tissue) (b) of CAR-cells in the liver, spleen, lung, kidney, brain, and tumor at indicated time points after systemic injection (n = 3 biologically independent samples). c, Healthy C57BL/6 mice received i.v. adoptive transfer of 2×10⁶ CAR-Ms or S-CAR-Ms and body weight changes were monitored (n = 8 mice). d, Representative histopathology H&E staining images of heart, liver, spleen, lung and kidney at day 60 post cell infusion in healthy mice. Scale bar, 200 μm. e, MC38-hHER2 tumor-bearing C57BL/6 mice received i.v. adoptive transfer of 2×10⁶ CAR-Ms or S-CAR-Ms. Representative histopathology H&E staining images of heart, liver, spleen, lung and kidney at day 14 post cell infusion in tumor-bearing mice. Scale bar, 200 μm. f, CAR-Ms and S-CAR-Ms were cryopreserved at -80°C for 10, 20 and 30 days and thawed at 37°C. g, Cell survival rate and cell recovery rate were analyzed (n = 4 biologically independent samples). h, The thawed CAR-Ms and S-CAR-Ms were cocultured with MC38-hHER2/Luc for 24 h at an E/T ratio of 3:1. The BLI from residual tumor cells was captured after incubation (n = 4 biologically independent samples). i, The thawed CAR-Ms and S-CAR-Ms were treated with 100 nM PMA for 30 min and stained with DCFH-DA to detect ROS level (n = 4 biologically independent samples). All data represent the mean ± SD and were analyzed by one-way ANOVA with a Tukey’s multiple-comparisons test (g-i) with calculated P values shown. Illustration in f created in BioRender; Tianyi, T. https://biorender.com/v0nngw1 (2026).

To validate improved the tumor-trafficking capacity of S-CAR-Ms in different tumor models, we intravenously injected S-CAR-Ms into chemotherapy-treated, radiotherapy-treated, surgical-resection-treated and SMAD4-deficient tumor models as shown in Fig. 1a–d. S-CAR-Ms demonstrated consistently elevated tumor accumulation than CAR-Ms after chemotherapy (Fig. 4a), radiotherapy (Fig. 4b) and surgical resection (Fig. 4c), respectively. We further performed longitudinal tracking of S-CAR-M distribution in liver metastases of the MC38-hHER2 colon cancer model over a 14-day period. S-CAR-Ms demonstrated sustained intratumoral retention for 7 days after infusion, compared to CAR-Ms. Infused neutrophils might undergo rapid apoptosis, leading to a decline in their number from 48 h after infusion. To our surprise, 7 days after S-CAR-Ms infusion, no visible liver metastases of MC38-hHER2 were detected, indicating the potent anti-metastasis activity of S-CAR-Ms (Fig. 4d,e). For the biodistribution analysis, DiR-labeled neutrophils, CAR-Ms and S-CAR-Ms were infused into MC38-hHER2 tumor-bearing mice. In vivo imaging system (IVIS) imaging at 48 h after infusion showed that the liver was the primary normal organ for accumulation of all three cell types (Fig. 4f,g). As indicated by the relative fluorescence signal of the tumor-to-liver ratio, S-CAR-Ms exhibited an enhanced trafficking to tumors compared to CAR-Ms (Fig. 4h). Flow cytometry quantification of PKH26-labeled cells in multiple mouse organs further confirmed this biodistribution pattern. Within 48 h after infusion, both CAR-Ms and S-CAR-Ms primarily accumulated in the liver, followed by the spleen and lungs. Consistent with the IVIS results, S-CAR-Ms achieved markedly improved tumor enrichment (Fig. 4i and Extended Data Fig. 6a,b). We next evaluated the persistence of S-CAR-Ms after systemic administration using luciferase/CAR coexpressing CAR-Ms and S-CAR-Ms. Both CAR-Ms and S-CAR-Ms persisted for at least 14 days in healthy mice (Fig. 4j–l). Collectively, in the absence of HER2-expressing tumors, the distribution and persistence of CAR-Ms and S-CAR-Ms in major organs were similar. However, in the presence of tumors, whether subcutaneous tumors or liver metastatic lesions, S-CAR-Ms exhibited significantly higher infiltration levels in tumor tissues compared to CAR-Ms, which represented a key difference in their biodistribution patterns.

To systematically assess the safety profile of S-CAR-Ms, we conducted a series of toxicological evaluations in healthy and tumor-bearing mice of both sexes. Safety analysis performed 48 h after S-CAR-M infusion in tumor-bearing mice showed that IL-12 and interleukin-1β were moderately elevated in some mice but remained within the physiological ranges, indicating favorable immunostimulation without inducing overt excessive inflammatory responses (Fig. 4m). Organ weights (Fig. 4n) and serum enzyme and metabolite levels (Fig. 4o) were comparable between groups, suggesting that the liver, as the major organ with massive cell accumulation, exhibited no obvious tissue injury after CAR-M or S-CAR-M treatment. Blood panels revealed that CAR-M administration induced mild transient abnormalities in PB leukocyte profiles (Fig. 4p). Blood oxygen saturation and lactate levels were also measured to rule out pulmonary entrapment of S-CAR-Ms. The results demonstrated no significant changes in blood oxygen saturation (Fig. 4q), whereas a mild increase in blood lactate was observed, which may suggest localized mild tissue hypoxia (Fig. 4r). In support of long-term safety, we tracked dynamic body weight alterations in mice (Extended Data Fig. 6c). Consistently, histological analysis of major organs revealed negligible pathological damage both in healthy mice at 60 days (Extended Data Fig. 6d) and in tumor-bearing mice 14 days after S-CAR-Ms infusion (Extended Data Fig. 6e).

Cryopreservation is a logistical necessity for all cell therapies, ensuring that frozen cell products can be transported from the point of manufacture to the clinical site. We evaluated the cryopreservation stability of S-CAR-Ms, revealing that they retained more than 85% cell survival rate and more than 75% recovery rate even after 30-day storage at −80 °C (Extended Data Fig. 6f,g). Post-thaw cells also maintained robust cytotoxic activity and effector function, validated by target cell damage (Extended Data Fig. 6h) and the generation of ROS (Extended Data Fig. 6i).

### S-CAR-Ms inhibit growth, metastasis and recurrence of solid tumors

[![Fig. 5](figures/Figure_5.png)](figures/Figure_5.png)


Fig. 5 | S-CAR-Ms attenuate growth, metastasis and recurrence of solid tumors. a,b, Antitumor efficacy of S-CAR-Ms in the MC38-hHER2 spontaneous liver metastasis model (n = 8 biologically independent samples per group). a, Schematic of the experimental design. b, Image of liver metastases and liver weight. c, Kaplan–Meier survival curve of the MC38-hHER2 spontaneous liver metastasis model mice after the indicated treatments (n = 10 mice, data are from an independent experiment). d–g, Antitumor efficacy of S-CAR-Ms in the MC38-hHER2/Luc peritoneal carcinomatosis model. d, Schematic of the experimental design. e, Time-dependent change of bioluminescence imaging from the peritoneal carcinomatosis model mice (n = 7 mice from the saline group, n = 10 mice from the CAR-M and S-CAR-M groups). f, The statistics of bioluminescence imaging in each group from e. g, Kaplan–Meier survival curve from e (n = 7 mice from the saline group, n = 10 mice from the CAR-M and S-CAR-M groups). h–j, Tumor rechallenge assay in the MC38-hHER2/Luc peritoneal carcinomatosis model treated with S-CAR-Ms. h, Schematic of the experimental design. n = 6 mice were treated with CAR-Ms and S-CAR-Ms on day 3. One mouse in the CAR-M group died before day 45. Mice were killed on day 63. i, Tumor weight quantification (n = 6 mice in the S-CAR-M and saline groups, n = 5 mice in the CAR-M group). j, PB was collected from the mice and memory T cells were analyzed using FACS. Representative FACS plots and quantification of the percentage of T<sub>CM</sub> (CD44<sup>+</sup>CD62L<sup>+</sup>) in CD8<sup>+</sup> T cells (n = 4 biologically independent samples per group). k–m, Synergistic antitumor efficacy of S-CAR-Ms combined with radiotherapy (RT) in the 4T1-hHER2 model (n = 6 biologically independent samples per group). k, Schematic of the experimental design. l, Tumor growth curve. m, Kaplan–Meier survival curve of mice with different treatments. n–s, Prevention of postoperative tumor recurrence by S-CAR-Ms (n = 7 biologically independent samples per group). n, Schematic of the experimental design. o, Individual tumor volume variation curves. p, Percentage of tumor-free mice after tumor inoculation and different treatments. q, Overall survival time of recurrent mice after different treatments. r, Representative images and hematoxylin and eosin (H&E) staining of lungs collected from mice on day 14 after treatment. s, Number of lung metastases (n = 4). t–v, Antitumor efficacy of hS-CAR-Ms in an HT-29-hHER2 xenograft model. hS-CAR-Ms were generated by fusing CAR-THP-1 macrophages with neutrophils isolated from PB (n = 6 biologically independent samples per group). t, Schematic of the experimental design. u, Individual tumor volume variation curves. One mouse in the S-CAR-M group showed no detectable tumor at day 12. v, Tumor weight of humanized NCG mice treated with hCAR-Ms or hS-CAR-Ms. One mouse in the S-CAR-M group had no detectable tumor, denoted by an open circle. All data represent the mean ± s.d. In b, i, j, s and v, data were analyzed using a one-way ANOVA with Tukey’s multiple-comparisons test. In c, g, m, p and q, data were analyzed with a log-rank test. Calculated P values are shown. Scale bar, 200 μm (r). Illustrations in a, k, n and t created in BioRender; Tianyi, T. https://biorender.com/xfzud59 (2026).


[![Extended Data Fig. 7](figures/Extended_Data_Figure_7.png)](figures/Extended_Data_Figure_7.png)


Extended Data Fig. 7 | S-CAR-M induced T<sub>cm</sub> differentiation and construction of human S-CAR-Ms. a, Histopathology H&E staining images of liver sections from S-CAR-M-treated mice shown in Fig. 5a. Tumor-free mice (n = 5) showed no tumor masses or invasive cells, whereas metastatic mice (n = 3) displayed tumor cell infiltration from the hepatic capsule into the parenchyma. Scale bar, 500 μm. b, Tumor image shown in Fig. 5h. c, Gating strategy for identifying T<sub>cm</sub> and T<sub>em</sub> cells in CD8<sup>+</sup> and CD4<sup>+</sup> T cells indicated in Fig. 5j. d, Quantification of the percentage of T<sub>cm</sub> in CD4<sup>+</sup> T cells and CD8<sup>+</sup> T cells in CD3<sup>+</sup> T cells in blood or spleen from mice indicated in Fig. 5j. e, Concentration of CXCL1 in tumor homogenates from 4T1-hHER2 bearing mice after radiotherapy at indicated time points (n = 3). f, Representative FACS plots of CD14 and CD15 expression in hNeu, hCAR-M and hS-CAR-M. g, Representative flow cytometry histogram showing CAR expression indicated by GFP expression level in hNeu, hCAR-M, and hS-CAR-M. h, Tumor image indicated in Fig. 5t (n = 6 mice). i, The body weight of each mouse indicated in Fig. 5t (n = 6 mice). All data represent the mean ± SD and were analyzed by two-tailed Student’s t-tests (e) or one-way ANOVA with a Tukey’s multiple-comparisons test (d) with calculated P values shown.

Metastasis of solid tumors persists as a major challenge after curative treatment and is the principal cause of cancer-related death<sup>42</sup>. To evaluate the anti-metastasis efficacy of S-CAR-Ms, two distinct metastasis models of CRC were used. In the MC38-hHER2 spontaneous liver metastasis model, S-CAR-Ms inhibited liver metastasis more effectively than CAR-Ms. Because of the small absolute mass of liver metastatic lesions, the liver weights of CAR-M-treated and S-CAR-M-treated mice did not show a statistically significant difference (Fig. 5a,b). To comprehensively assess therapeutic differences, we additionally measured parameters such as mouse survival and the rate of complete elimination of liver metastatic lesions. Notably, S-CAR-M therapy achieved a complete clearance of liver metastases in five of eight mice and improved overall survival (Fig. 5b,c and Extended Data Fig. 7a). Peritoneal carcinomatosis was modeled in C57BL/6 mice via intraperitoneal injection with hHER2/luciferase-coexpressing MC38-hHER2/Luc cells (Fig. 5d). S-CAR-Ms led to marked tumor regression within 11 days and achieved 100% survival, compared with the 60% survival rate of CAR-Ms (Fig. 5e–g). To determine whether treatment with S-CAR-Ms generated long-term host memory antitumor responses, we conducted a rechallenge on mice that had survived for 45 days after treatment with CAR-Ms or S-CAR-Ms in the peritoneal carcinomatosis model (n = 5 in the CAR-M group, n = 6 in the S-CAR-M group). Five of six mice in the S-CAR-M group remained free of detectable tumors after rechallenge, whereas CAR-M treatment failed (Fig. 5h,i and Extended Data Fig. 7b). The elimination of rechallenged tumor cells could probably be attributed to systemic antitumor immunity. The percentage of CD44<sup>+</sup>CD62L<sup>+</sup> central memory T (T<sub>CM</sub>) cells in both the CD4<sup>+</sup> and CD8<sup>+</sup> T cell subsets significantly increased in the S-CAR-Ms group (Fig. 5j and Extended Data Fig. 7c,d). T<sub>CM</sub> cells are superior to CD44<sup>+</sup>CD62L<sup>−</sup> effector memory T (T<sub>EM</sub>) cells in conferring protective immunity against tumor challenge because of the homing capacity to secondary lymphoid tissues, allowing them to interact with other antigen-presenting cells<sup>43</sup>.

As mentioned earlier, radiotherapy and surgical resection induced S-CAR-M infiltration into solid tumors. Hence, we proposed a combined strategy of radiotherapy or surgical resection with S-CAR-M therapy. By day 9, low-dose irradiation elicited maximal intratumoral CXCL1, driving the optimal S-CAR-M migration efficiency to irradiated tumors (Extended Data Fig. 7e). Thus, administration of S-CAR-Ms on day 9 after irradiation resulted in sustained tumor growth inhibition and prolonged overall survival (Fig. 5k–m). We further verified the therapeutic efficacy of S-CAR-Ms on the postoperative primary 4T1-hHER2 breast tumor model. We observed that S-CAR-Ms could significantly inhibit tumor recurrence, with three of seven mice achieving sustained remission of tumors and prolonged survival compared with CAR-Ms (Fig. 5n–q). Moreover, only a few metastatic nodules in the lung were observed after treatment with S-CAR-Ms 14 days later (Fig. 5r,s).

[![Extended Data Fig. 8](figures/Extended_Data_Figure_8.png)](figures/Extended_Data_Figure_8.png)


Extended Data Fig. 8 | Dependence of S-CAR-M antitumor activity on CAR integrity and syncytia formation. a, Representative flow cytometry histogram of CD14 and CD68 expression during monocyte-to-macrophage differentiation. b, Representative FACS plots of CAR expression in primary macrophages and hCAR-Ms generated via lentiviral transduction. c, hCAR-Ms or hS-CAR-Ms were incubated with BT-474 cells at different E/T ratios. The BLI from residual tumor cells was captured after 24 h of incubation (n = 4 biologically independent samples). d-h, The antitumor activity experiment using hS-CAR-Ms in the BT-474 breast cancer xenograft model (n = 6 biologically independent samples). d, Schematic overview. e, Tumor image. f, Tumor weight quantification. g, Individual tumor volume variation curves. h, The average tumor growth curve. i, CAR-cells were incubated with MC38-hHER2/Luc cells at an E/T ratio of 3:1. The BLI from residual tumor cells was captured after 24 h of incubation (n = 6 biologically independent samples). j-n, Evaluation of antitumor efficacy of truncated CAR-cells as control (n = 6 biologically independent samples). j, Schematic of the experimental design. k, Tumor image. l, Tumor weight quantification. m, Individual tumor volume variation curves. n, The tumor growth curve. o, Schematic illustration showing the sorting process of CAR-Ms and neutrophils after co-incubation, which was performed to explore whether the two cell types mutually affect each other’s antitumor functions during co-culture. p, Indicated cells or mixture of CAR-Ms and neutrophils (1:1 ratio) were co-cultured with MC38-hHER2/Luc cells at an E/T ratio of 3:1 for 24 h. The BLI from residual tumor cells was captured after 24 h of incubation (n = 6 biologically independent samples). q-u, Evaluation of the effects of co-incubation and co-injection on the respective antitumor activities of CAR-Ms and neutrophils in vivo (n = 6 biologically independent samples). q, Schematic of the experimental design. r, Tumor image. s, Tumor weight quantification. t, The tumor growth curve. u, Individual tumor volume variation curves. All data represent the mean ± SD and were analyzed by two-tailed Student’s t-tests (c) or one-way ANOVA with a Tukey’s multiple-comparisons test (f, i, l, p and s) with calculated P values shown. Illustrations in d,j,o,q created in BioRender;Tianyi, T. https://biorender.com/xfzud59 (2026).

To determine the translational potential of S-CAR-Ms, human S-CAR-Ms (hS-CAR-Ms) were constructed using the human macrophage THP-1 cell line transduced with CARs and neutrophils isolated from PB (Extended Data Fig. 7f,g). The HER2-overexpressing, SMAD4-deficient human colorectal adenocarcinoma cell line HT-29 (HT-29-HER2) was used to establish a xenograft model in NCG mice. Seven days after inoculating tumor cells, hS-CAR-Ms were infused (Fig. 5t). hS-CAR-Ms exhibited significant antitumor activity, resulting in complete remission in one of six mice (Fig. 5u,v and Extended Data Fig. 7h). Moreover, we also confirmed the safety of hS-CAR-Ms, indicated by body weight (Extended Data Fig. 7i). Furthermore, we performed an antitumor assay using hS-CAR-Ms derived from primary human macrophages in a BT-474 breast cancer cell line, which exhibits endogenous human HER2 expression<sup>44</sup>. Consistent with CAR-Ms derived from THP-1 cells, we generated hS-CAR-Ms by fusing hCAR-Ms with primary human PB neutrophils (Extended Data Fig. 8a,b). At identical E/T ratios, hS-CAR-Ms exhibited significant tumor cell killing compared with hCAR-Ms (Extended Data Fig. 8c). In the BT-474 breast cancer xenograft model, hS-CAR-Ms rapidly suppressed tumor progression and induced substantial tumor regression, as assessed using tumor weight (Extended Data Fig. 8d–f) and volume monitoring (Extended Data Fig. 8g,h). Truncated CAR-Ms and derived truncated S-CAR-Ms were used as controls, confirming that the antitumor activity of S-CAR-Ms was markedly impaired after the ablation of CAR signaling both in vitro (Extended Data Fig. 8i) and in vivo (Extended Data Fig. 8j–n). Moreover, co-administration of conventional CAR-Ms with neutrophils failed to reach the comparable therapeutic effects of S-CAR-Ms (Extended Data Fig. 8o–u). Together, S-CAR-M therapy and combination strategies involving radiotherapy or surgical resection could effectively inhibit tumor growth, recurrence and metastasis in multiple solid tumor models.

### S-CAR-M therapy drives epitope spreading to reduce immune escape

[![Fig. 6](figures/Figure_6.png)](figures/Figure_6.png)


Fig. 6 | S-CAR-M therapy drives epitope spreading to reduce immune escape. a, Schematic of the experimental design to evaluate induction of epitope spreading toward antigens not recognized by adoptively transferred S-CAR-Ms. b, Individual tumor volume variation curves of MC38 or MC38-hHER2 tumor-bearing mice treated with CAR-Ms or S-CAR-Ms (n = 10 mice in the unilateral tumor model, n = 5 mice in the bilateral tumor model). c–e, The MC38-hHER2/OVA model was used to evaluate epitope spreading by detecting anti-OVA responses (n = 6 biologically independent samples per group). c, Schematic of the experimental design. d, Representative FACS plots of H-2Kb OVA tetramer<sup>+</sup>CD8<sup>+</sup> from the blood of MC38-hHER2/OVA tumor-bearing mice 7 days after adoptive transfer of the indicated CAR-Ms. e, Quantification of the percentage of H-2Kb OVA tetramer<sup>+</sup> in CD8<sup>+</sup> T cells from blood and percentage or absolute numbers of H-2Kb OVA tetramer<sup>+</sup>CD8<sup>+</sup> T cells from dLNs. f, Kaplan–Meier survival curve of mice inoculated with MC38-OVA, MC38-hHER2/OVA and MC38-OVA:MC38-hHER2/OVA mixed at a 1:1 ratio (total 5 × 10⁵ tumor cells) after treatment of CAR-Ms or S-CAR-Ms (n = 8 biologically independent samples per group). g,h, MC38 rechallenge in mice from those MC38-HER2 tumor-bearing mice that had been cured using CAR-Ms and S-CAR-Ms (n = 6 biologically independent samples per group). g, Schematic of the experimental design. h, Tumor weight quantification. i–l, Single-cell analysis was performed to investigate the heterogeneity of infiltrating immune cells in the TME after MC38-hHER2 tumor-bearing mice were treated with CAR-Ms or S-CAR-Ms. i, t-distributed stochastic neighbor embedding (t-SNE) plots of T cells from the MC38-hHER2 cancer tissue of CAR-M-treated or S-CAR-M-treated mice, with each cell color coded according to cell cluster, cell type and sample origin. j, t-SNE view of expression level of marker genes. Each dot indicates a single cell. k, Ratio of T cells of different clusters to total T cells of each sample. l, Characterization of different T cell populations grouped according to subtypes and relative activation of immune-related pathways in each cluster. m, Schematic summary showing that S-CAR-Ms enhanced activation of host T cells and drive endogenous T cell antigen spreading toward non-HER2 antigen, thereby potentially reducing the occurrence of antigen-negative tumor escape. All data represent the mean ± s.d. In e and h, data were analyzed using a one-way ANOVA with Tukey’s multiple-comparisons test. Calculated P values are shown. FDR, false discovery rate. Illustrations created in BioRender: a,c,g, Tianyi, T. https://biorender.com/xfzud59 (2026); m, Tianyi, T. https://biorender.com/tbwztfs (2026).


[![Extended Data Fig. 9](figures/Extended_Data_Figure_9.png)](figures/Extended_Data_Figure_9.png)


Extended Data Fig. 9 | S-CAR-Ms failed to induce epitope spreading in immunodeficient mice. a, Schematic of the experimental design to examine whether epitope spreading is induced by S-CAR-Ms in immunodeficient mice. MC38-hHER2 tumor cells were inoculated s.c. on the left flank of NCG mice, while parental MC38 cells were implanted on the right flank. Mice were treated with CAR-Ms or S-CAR-Ms, and tumor volumes were monitored simultaneously on both flanks. b, Tumor growth curves of tumors on both flanks (n = 6 biologically independent samples per group). c, Tumor weight quantification (n = 6 biologically independent samples per group). d, Individual tumor volume variation curves of MC38-hHER2 (left flank) tumors (n = 6 biologically independent samples per group). e, Individual tumor volume variation curves of MC38 (right flank) tumors (n = 6 biologically independent samples per group). f, Gating strategy for identifying Tetramer H-2Kb OVA (SIINFEKL)<sup>+</sup> in CD8<sup>+</sup> T cells indicated in Fig. 6d. g, Tumor image shown in Fig. 6g (n = 6 biologically independent samples per group). All data represent the mean ± SD and were analyzed by one-way ANOVA with a Tukey’s multiple-comparisons test (c) with calculated P values shown. Illustration in a created in BioRender; Tianyi, T. https://biorender.com/xfzud59 (2026).

When evaluating the in vivo specific killing of S-CAR-Ms against hHER2<sup>+</sup> CRC, we observed an interesting phenomenon. S-CAR-Ms significantly inhibited tumor growth in MC38-hHER2 tumor-bearing mice compared with saline and CAR-Ms. As expected, S-CAR-Ms could not cause the regression of non-hHER2 MC38 tumors. However, when we inoculated mice with both MC38-hHER2 and MC38 tumor cells on different sides of the gluteal region, S-CAR-Ms not only inhibited the growth of MC38-hHER2 tumors, but also suppressed the growth of MC38 tumors on the contralateral side (Fig. 6a,b). However, this phenomenon was not observed in immunodeficient mice (Extended Data Fig. 9a–e). We hypothesized that S-CAR-Ms therapy would result in the occurrence of secondary responses targeting other tumor-derived antigens, a phenomenon known as antigen spreading<sup>45</sup>. Previous studies suggested that CAR-Ms might lead to epitope spreading via cross-present tumor-derived antigens after phagocytosis<sup>1</sup>. To confirm this hypothesis, we used ovalbumin (OVA) as a non-hHER2 antigen and constructed an MC38-hHER2/OVA cell line to evaluate whether S-CAR-Ms drove epitope spreading via detecting anti-OVA responses (Fig. 6c). Indeed, we noted a remarkably increased frequency and numbers of H-2Kb OVA-tetramer-positive CD8<sup>+</sup> T cells in blood and draining lymph nodes (dLNs) under S-CAR-M therapy (Fig. 6d,e and Extended Data Fig. 9f). This result indicates enhanced host antitumor responses and epitope spreading toward non-HER2 antigens (OVA) triggered by S-CAR-M therapy. To further explore the impact of epitope spreading, mice were injected intraperitoneally with a 1:1 mix of MC38-OVA and MC38-hHER2/OVA tumor cells, which represented the clinical situation of tumors with heterogeneous CAR antigen expression. In this context, S-CAR-Ms could more effectively target MC38-hHER2/OVA but not MC38-OVA cells. When MC38-hHER2/OVA and MC38-OVA cells were mixed, S-CAR-Ms were still able to prolong the overall survival, ensuring that seven of eight mice survived. In contrast, under CAR-M therapy, the overall survival rate of mice decreased from 50% to 0% (Fig. 6f). We conducted a rechallenge assay using a parental cell line lacking both antigens, which showed that S-CAR-Ms significantly suppressed MC38 cell rechallenge compared to CAR-Ms (Fig. 6g,h and Extended Data Fig. 9g). Accordingly, S-CAR-Ms elicited long-term host memory antitumor responses against antigens beyond hHER2 and OVA, a property that conferred benefit in inhibiting the recurrence of homologous tumors.

[![Extended Data Fig. 10](figures/Extended_Data_Figure_10.png)](figures/Extended_Data_Figure_10.png)


Extended Data Fig. 10 | S-CAR-Ms reshaped the tumor microenvironment. a, UMAP projection of 17654 single-cell RNA profiles in CAR-M and S-CAR-M groups. b, Cell composition distribution for each group. c, Bubble plots showing the gene expression levels in different T cell subsets. d, The t-SNE plots of macrophages from MC38-hHER2 tumor tissue of CAR-Ms or S-CAR-Ms treated mice, with each cell color coded for cell cluster. e,f, The ratio of macrophages of different clusters to total macrophages of each sample (e) and the activation rate of NF-κB signal pathway in different clusters of macrophages based on the QuSAGE with the gene set from KEGG database (f). g,h, Bubble plots showing the pro-inflammatory (g) and anti-inflammatory (h) related marker gene expression for the different clusters of macrophages. i-l, Representative FACS plots and quantification of the percentage (m) of CD80<sup>+</sup> CD86<sup>+</sup> in F4/80<sup>+</sup> tumor-infiltrating macrophages (i), CD206<sup>+</sup> in F4/80<sup>+</sup> tumor-infiltrating macrophages (j), CD4<sup>+</sup> and CD8<sup>+</sup> in tumor-infiltrating T cells (k) and CD69<sup>+</sup> in CD8<sup>+</sup> T cells (l). n The concentration of TNF, IFN-γ, IL-12p70 and IL-6 in tumor homogenate from mice receiving different treatments (n = 3 biologically independent samples per group). All data represent the mean ± SD and were analyzed by one-way ANOVA with a Tukey’s multiple-comparisons test (m and n) with calculated P values shown.

To gain insights into the cellular changes induced by S-CAR-Ms, we conducted single-cell RNA-seq (scRNA-seq) on immune cells collected from the subcutaneous tumors of mice treated with CAR-Ms or S-CAR-Ms. The proportions of lineages did not show significant differences between the CAR-M and S-CAR-M groups (Extended Data Fig. 10a,b). Reclustering of T cells revealed nine T cell subclusters (0–8) (Fig. 6i). Subclusters 1, 3, 4 and 5 were characterized as CD8<sup>+</sup> T cells and subcluster 2 was characterized as regulatory T cells because of the expression of *Foxp3* and *Il2ra*; there was no significant subcluster ratio difference between the CAR-M and S-CAR-M groups (Fig. 6j,k and Extended Data Fig. 10c). Cycling T cells, characterized by high expression of cell proliferation and cycle markers (*Stmn1*, *Mki67*), were observed in tumors treated with CAR-Ms and S-CAR-Ms, which is consistent with previous reports<sup>46</sup>. Notably, the predominant cycling T cells in the CAR-M group were CD4<sup>+</sup>, whereas there were more CD8<sup>+</sup> cycling T cells in the S-CAR-M group (Fig. 6k,l). When cycling T cells encounter specific antigens presented by antigen-presenting cells, they can differentiate to effector T and memory T cells, providing long-term protection against specific antigens<sup>47</sup>. This may explain why S-CAR-M-treated mice generated more CD8<sup>+</sup> T<sub>CM</sub>. S-CAR-M further remodeled the TME by inducing M1 phenotypic polarization of intratumoral macrophages and promoting the proliferation and activation of CD8<sup>+</sup> T cells, as validated by scRNA-seq (Extended Data Fig. 10d–h) and fluorescence-activated cell sorting (FACS) analysis (Extended Data Fig. 10i–n). Collectively, S-CAR-M therapy offers a prospective strategy in the context of solid tumor heterogeneity, potentially minimizing the incidence of target antigen-low tumor escape and enhancing adaptive immunity (Fig. 6m).

## Discussion

This study presents an innovative paradigm for engineering syncytia consisting of CAR-Ms and neutrophils, providing a versatile platform to overcome persistent obstacles in solid tumor immunotherapy. The pronounced recruitment of neutrophils to the TME in multiple malignancies motivated the development of a cell fusion approach, enabling the generation of S-CAR-Ms with enhanced tumor homing and functional versatility. By retaining CXCR2 expression, S-CAR-Ms exhibited a great improvement in sustained tumor residency compared to their conventional counterparts, thereby addressing the critical challenge of limited myeloid cells accumulation within solid tumors.

Beyond improved trafficking, S-CAR-Ms leveraged effector mechanisms inherited from neutrophils, such as the release of NETs and robust production of ROS. These features fundamentally reprogrammed the mode of tumor cell elimination by S-CAR-Ms, facilitating rapid exposure of PtdSer on malignant cells and enabling efficient phagocytosis via both the single-chain variable fragment (scFv)-antigen and PtdSer–MerTK pathways. The comprehensive clearance of tumor debris not only reduced the risk of residual or antigen-low cancer cell persistence but also promoted the cross-presentation of cryptic tumor antigens, ultimately enhancing the breadth and durability of antitumor immune responses and reducing immune escape.

Our work further underscores the clinical relevance of this approach, as increased neutrophil infiltration was observed across colorectal and breast cancers after standard therapies and in SMAD4-deficient tumors. The broad applicability of S-CAR-Ms is reinforced by reports of neutrophil accumulation in other malignancies, such as melanoma<sup>35</sup>, hepatocellular carcinoma<sup>48,49</sup>, lung cancer<sup>50</sup> and pancreatic cancer after irreversible electroporation<sup>19</sup>. S-CAR-Ms not only suppressed primary tumor growth but also significantly reduced distant metastases, including hepatic, peritoneal and pulmonary lesions, probably through effective capture of CTCs, accumulation in foci and TME remodeling.

Importantly, the pioneering application of cell fusion technology to engineer immune cell syncytia represents a conceptual advance beyond traditional hybridoma approaches, which have historically focused on monoclonal antibody production. The resulting syncytial cells exhibit multifaceted and superior biological functions, positioning this strategy as an adaptable platform for the next generation of adoptive cell therapies. For instance, the syncytial approach has the potential to address the inherent limitations of CAR T and CAR natural killer cells, namely poor infiltration, rapid exhaustion, short in vivo persistence and limited cytotoxicity by integrating advantageous traits from distinct immune cell lineages<sup>51</sup>. This integrative strategy may foster improved tumor homing, sustained effector function and expanded cytotoxic capabilities, thereby elevating the efficacy and durability of CAR-X-cell-based immunotherapeutic modalities. Currently, CAR neutrophils produced in vivo have demonstrated antitumor activity, confirming that CAR constructs can function effectively on neutrophils<sup>52</sup>. However, CAR neutrophils produced ex vivo are limited by the short lifespan of neutrophils, restricting their broader application. The fusion strategy we propose may enable rapid transfer of CAR constructs onto neutrophils, potentially providing a new strategy for the ex vivo generation of CAR neutrophils.

The current fusion strategy for engineering artificial CAR-Ms still has several limitations and potential risks that need to be addressed before clinical translation. In terms of fusion technology, the PEG-mediated cell fusion approach adopted in our study, combined with magnetic-activated cell sorting or flow cytometry sorting, enables the rapid generation of syncytia with acceptable purity for experimental research. However, this method inevitably leads to multi-cell fusion events involving three or more cells, which accounted for approximately 10% of the total fused cell population in our experiments. The impact of these heterogeneous cell particles on the biological functions of S-CAR-Ms has not been evaluated in the present study; such heterogeneity may become a critical barrier for clinical application. To resolve this issue, controllable electrofusion technology could be used in future studies to precisely regulate the specific 1:1 fusion between CAR-Ms and neutrophils, thereby effectively reducing heterogeneity and standardizing the quality of syncytia.

In addition, neutrophils are recognized as the first line of defense against bacterial invasion; their excessive activation may result in severe tissue damage. Therefore, it remains a concern whether S-CAR-Ms, which retain the properties of neutrophils, will be extensively recruited to non-tumor inflammatory sites in patients with cancer, thereby amplifying local inflammatory responses and causing off-target tissue injury. To clarify this potential risk, more complex, multi-disease mouse models are required to systematically monitor the in vivo distribution, migration and behavior of S-CAR-Ms.

## Online content

Any methods, additional references, Nature Portfolio reporting summaries, source data, extended data, supplementary information, acknowledgements, peer review information; details of author contributions and competing interests; and statements of data and code availability are available at https://doi.org/10.1038/s41590-026-02615-2.

## References

1. Klichinsky, M. et al. Human chimeric antigen receptor macrophages for cancer immunotherapy. Nat. Biotechnol. 38, 947–953 (2020).

2. Zheng, H. et al. Chimeric antigen receptor macrophages targeting c-MET(CAR-M-c-MET) inhibit pancreatic cancer progression and improve cytotoxic chemotherapeutic efficacy. Mol. Cancer 23, 270 (2024).

3. Lei, A. et al. A second-generation M1-polarized CAR macrophage with antitumor efficacy. Nat. Immunol. 25, 102–116 (2024).

4. Reiss, K. A. et al. CAR-macrophage therapy for HER2-overexpressing advanced solid tumors: a phase 1 trial. Nat. Med. 31, 1171–1182 (2025).

5. Lu, J. et al. CAR macrophages: a promising novel immunotherapy for solid tumors and beyond. Biomark. Res. 12, 86 (2024).

6. Dong, X. et al. Efficacy evaluation of chimeric antigen receptor-modified human peritoneal macrophages in the treatment of gastric cancer. Br. J. Cancer 129, 551–562 (2023).

7. van der Heide, D., Weiskirchen, R. & Bansal, R. Therapeutic targeting of hepatic macrophages for the treatment of liver diseases. Front. Immunol. 10, 2852 (2019).

8. Lai, J. et al. Adoptive cellular therapy with T cells expressing the dendritic cell growth factor Flt3L drives epitope spreading and antitumor immunity. Nat. Immunol. 21, 914–926 (2020).

9. Gudipati, V. et al. Inefficient CAR-proximal signaling blunts antigen sensitivity. Nat. Immunol. 21, 848–856 (2020).

10. Qian, B.-Z. & Pollard, J. W. Macrophage diversity enhances tumor progression and metastasis. Cell 141, 39–51 (2010).

11. Gambardella, V. et al. The role of tumor-associated macrophages in gastric cancer development and their potential as a therapeutic target. Cancer Treat. Rev. 86, 102015 (2020).

12. Chen, Y., Zhang, S., Wang, Q. & Zhang, X. Tumor-recruited M2 macrophages promote gastric and breast cancer metastasis via M2 macrophage-secreted CHI3L1 protein. J. Hematol. Oncol. 10, 36 (2017).

13. DeNardo, D. G. & Ruffell, B. Macrophages as regulators of tumour immunity and immunotherapy. Nat. Rev. Immunol. 19, 369–382 (2019).

14. Jablonska, J., Leschner, S., Westphal, K., Lienenklaus, S. & Weiss, S. Neutrophils responsive to endogenous IFN-β regulate tumor angiogenesis and growth in a mouse tumor model. J. Clin. Invest. 120, 1151–1164 (2010).

15. Kwak, J. W. & Houghton, A. M. Targeting neutrophils for cancer therapy. Nat. Rev. Drug Discov. 24, 666–684 (2025).

16. Powell, D. R. & Huttenlocher, A. Neutrophils in the tumor microenvironment. Trends Immunol. 37, 41–52 (2016).

17. Ogawa, R. et al. Loss of SMAD4 promotes colorectal cancer progression by recruiting tumor-associated neutrophils via the CXCL1/8–CXCR2 axis. Clin. Cancer Res. 25, 2887–2899 (2019).

18. Uchimura, E., Watanabe, N., Niwa, O., Muto, M. & Kobayashi, Y. Transient infiltration of neutrophils into the thymus in association with apoptosis induced by whole-body X-irradiation. J. Leukoc. Biol. 67, 780–784 (2000).

19. Peng, H. et al. Local release of TGF-β inhibitor modulates tumor-associated neutrophils and enhances pancreatic cancer response to combined irreversible electroporation and immunotherapy. Adv. Sci. 9, 2105240 (2022).

20. Li, Y. et al. Neutrophil extracellular traps induced by chemotherapy inhibit tumor growth in murine models of colorectal cancer. J. Clin. Invest. 134, e175031 (2024).

21. Endlich, B., Armstrong, D., Brodsky, J., Novotny, M. & Hamilton, T. A. Distinct temporal patterns of macrophage-inflammatory protein-2 and KC chemokine gene expression in surgical injury. J. Immunol. 168, 3586–3594 (2002).

22. Zhang, Q. et al. Circulating mitochondrial DAMPs cause inflammatory responses to injury. Nature 464, 104–107 (2010).

23. de Oliveira, S. et al. Cxcl8 (IL-8) mediates neutrophil recruitment and behavior in the zebrafish inflammatory response. J. Immunol. 190, 4349–4359 (2013).

24. Viola, A., Sarukhan, A., Bronte, V. & Molon, B. The pros and cons of chemokines in tumor immunology. Trends Immunol. 33, 496–504 (2012).

25. Raymakers, L. et al. The effect of radiation treatment of solid tumors on neutrophil infiltration and function: a systematic review. Int. J. Radiat. Oncol. Biol. Phys. 120, 845–861 (2024).

26. Fridlender, Z. G. et al. Polarization of tumor-associated neutrophil phenotype by TGF-β: “N1” versus “N2” TAN. Cancer Cell 16, 183–194 (2009).

27. Jorch, S. K. & Kubes, P. An emerging role for neutrophil extracellular traps in noninfectious disease. Nat. Med. 23, 279–287 (2017).

28. Granot, Z. et al. Tumor entrained neutrophils inhibit seeding in the premetastatic lung. Cancer Cell 20, 300–314 (2011).

29. Sionov, R. V. et al. Neutrophil cathepsin G and tumor cell RAGE facilitate neutrophil anti-Tumor cytotoxicity. Oncoimmunology 8, e1624129 (2019).

30. van Egmond, M. & Bakema, J. E. Neutrophils as effector cells for antibody-based immunotherapy of cancer. Semin. Cancer Biol. 23, 190–199 (2013).

31. Hubert, P. et al. Antibody-dependent cell cytotoxicity synapses form in mice during tumor-specific antibody immunotherapy. Cancer Res. 71, 5134–5143 (2011).

32. Wu, Y. et al. Neutrophil profiling illuminates anti-tumor antigen-presenting potency. Cell 187, 1422–1439 (2024).

33. Mysore, V. et al. FcγR engagement reprograms neutrophils into antigen cross-presenting cells that elicit acquired anti-tumor immunity. Nat. Commun. 12, 4791 (2021).

34. Cools-Lartigue, J. et al. Neutrophil extracellular traps sequester circulating tumor cells and promote metastasis. J. Clin. Invest. 123, 3446–3458 (2013).

35. Schedel, F. et al. Evidence and impact of neutrophil extracellular traps in malignant melanoma. Pigment Cell Melanoma Res. 33, 63–73 (2020).

36. Cui, C. et al. Neutrophil elastase selectively kills cancer cells and attenuates tumorigenesis. Cell 184, 3163–3177 (2021).

37. Zhang, Y. et al. Neutrophil cyto-pharmaceuticals suppressing tumor metastasis via inhibiting hypoxia-inducible factor-1α in circulating breast cancer cells. Adv. Healthc. Mater. 11, e2101761 (2022).

38. Wanke, F. et al. Ligand-dependent kinase activity of MERTK drives efferocytosis in human iPSC-derived macrophages. Cell Death Dis. 12, 538 (2021).

39. Kim, O.-H. et al. Externalized phosphatidylinositides on apoptotic cells are eat-me signals recognized by CD14. Cell Death Differ. 29, 1423–1432 (2022).

40. Lecoultre, M., Dutoit, V. & Walker, P. R. Phagocytic function of tumor-associated macrophages as a key determinant of tumor progression control: a review. J. Immunother. Cancer 8, e001408 (2020).

41. Choi, S.-H. et al. SYK regulates macrophage MHC-II expression via activation of autophagy in response to oxidized LDL. Autophagy 11, 785–795 (2015).

42. Tsilimigras, D. I. et al. Liver metastases. Nat. Rev. Dis. Primers 7, 27 (2021).

43. Christopher, A. K. et al. Central memory self/tumor-reactive CD8<sup>+</sup> T cells confer superior antitumor immunity compared with effector memory T cells. Proc. Natl Acad. Sci. USA 102, 9571–9576 (2005).

44. Cattaruzza, F. et al. Precision-activated T-cell engagers targeting HER2 or EGFR and CD3 mitigate on-target, off-tumor toxicity for immunotherapy in solid tumors. Nat. Cancer 4, 485–501 (2023).

45. Menares, E. et al. Tissue-resident memory CD8<sup>+</sup> T cells amplify anti-tumor immunity by triggering antigen spreading through dendritic cells. Nat. Commun. 10, 4401 (2019).

46. Dai, H. et al. Chimeric antigen receptor-modified macrophages ameliorate liver fibrosis in preclinical models. J. Hepatol. 80, 913–927 (2024).

47. Sage, P. T., Alvarez, D., Godec, J., von Andrian, U. H. & Sharpe, A. H. Circulating T follicular regulatory and helper cells have memory-like properties. J. Clin. Invest. 124, 5191–5204 (2014).

48. Zhou, S.-L. et al. Overexpression of CXCL5 mediates neutrophil infiltration and indicates poor prognosis for hepatocellular carcinoma. Hepatology 56, 2242–2254 (2012).

49. Zhou, S.-L. et al. CXCR2/CXCL5 axis contributes to epithelial mesenchymal transition of HCC cells through activating PI3K/Akt/GSK-3β/Snail signaling. Cancer Lett. 358, 124–135 (2015).

50. Raccosta, L. et al. The oxysterol-CXCR2 axis plays a key role in the recruitment of tumor-promoting neutrophils. J. Exp. Med. 210, 1711–1728 (2013).

51. Maalej, K. M. et al. CAR-cell therapy in the era of solid tumor treatment: current challenges and emerging therapeutic advances. Mol. Cancer 22, 20 (2023).

52. Chang, Y. et al. CAR-neutrophils produced in vivo to treat glioma. Nat. Biomed. Eng. https://doi.org/10.1038/s41551-026-01656-0 (2026).

Publisher’s note Springer Nature remains neutral with regard to jurisdictional claims in published maps and institutional affiliations.

Springer Nature or its licensor (e.g. a society or other partner) holds exclusive rights to this article under a publishing agreement with the author(s) or other rightsholder(s); author self-archiving of the accepted manuscript version of this article is solely governed by the terms of such publishing agreement and applicable law.

© The Author(s), under exclusive licence to Springer Nature America, Inc. 2026, modified publication 2026

## Methods

### Ethics statement

Human PB was collected from healthy volunteers who signed informed consent forms; the protocol was approved by the Ethics Committee of Zhongshan Hospital (Xiamen Branch) (no. B2024-033). All mouse experiments were performed according to the guidelines of the Laboratory Animals Ethics of Huazhong University of Science and Technology (HUST) and approved by the Institutional Animal Care and Use Committee of HUST (no. 4081).

### Cell lines

MC38 (SCSP-5431), 4T1 (SCSP-5056), CT26 (SCSP-523) and THP-1 (SCSP-567) cells were purchased from the Cell Bank of the Chinese Academy of Sciences. HEK 293 (CRL-1573) and HT-29 (HTB-38) cells were purchased from ATCC. MC38-Luc (ml-CC2075) cells were purchased from the Shanghai Enzyme-linked Biotechnology Company. MC38, MC38-Luc, HT-29 and HEK 293 cell lines were cultivated using DMEM; the THP-1, CT26 and 4T1 cell lines were maintained in Roswell Park Memorial Institute (RPMI) 1640 medium. All media were supplemented with 10% FCS and 100 U ml⁻¹ penicillin–streptomycin; cultivation was performed under 5% CO₂ and 37 °C.

### Generation of stable cell line

The pLenti-CMV-ERBB2-3×Flag-Puro vector carrying the hHER2 coding sequence was purchased from the Public Protein/Plasmid Library (PPL00717-4n). Lentivirus containing the hHER2 coding sequence was collected from HEK 293 cells, followed by transduction into MC38, MC38-Luc, 4T1 and HT-29 cells for the generation of hHER2-transduced MC38 mouse colon cancer cells (MC38-hHER2), hHER2/luciferase-coexpressing MC38 cells (MC38-hHER2/Luc), hHER2-transduced 4T1 breast cancer cells (4T1-hHER2) and hHER2-transduced HT-29 cells (HT-29-hHER2), respectively. The pLV3-CMV-Cxcr2(mouse)-3×FLAG-CopGFP-Puro vector carrying the CXCR2 coding sequence was purchased from MiaoLingBio (cat. no. P61046). Lentivirus containing the CXCR2 coding sequence was collected from HEK 293 cells, followed by transduction into CAR-Ms for the generation of CXCR2-expressing CAR-Ms (CXCR2-CAR-M). The pCMV-Smad4(mouse)-3×HA-Neo vector carrying the SMAD4 coding sequence was purchased from MiaoLingBio (cat. no. P82753). Lentivirus containing the SMAD4 coding sequence was collected from HEK 293 cells, followed by transduction into MC38 cells for the generation of SMAD4-transduced MC38 cells (MC38-SMAD4). The pSin-EF2-OVAL(chicken)-HA-Hyg vector carrying the OVA coding sequence was purchased from MiaoLingBio (cat. no. P64615). Lentivirus containing the OVA coding sequence was collected from the HEK 293 cells, followed by transduction into MC38 and MC38-hHER2 cells for the generation of OVA-expressing MC38 cells (MC38-OVA) and hHER2/OVA coexpressing MC38 cells (MC38-hHER2/OVA), respectively. The pLV3-CMV-mRFP1-MCS-EF1a-Blast vector carrying the RFP coding sequence was purchased from MiaoLingBio (cat. no. P74373). Lentivirus containing the RFP coding sequence was collected from the HEK 293 cells, followed by transduction into MC38-hHER2 cells for the generation of hHER2/RFP coexpressing MC38 cells (MC38-hHER2/RFP). For lentivirus production, procedures were performed as described previously⁵³. Briefly, HEK 293 cells were transfected with target plasmids, the helper plasmids psPAX2 and pMD2.G, using the Lipofectamine 2000 transfection reagent (cat. no. 11668, Invitrogen). The lentivirus-containing medium was collected after 48 h of transfection and filtered using 0.45-μm filters. After 48 h of lentiviral infection in the presence of polybrene (cat. no. 40804ES76, Yeasen), cells were subjected to antibiotic selection based on their respective drug resistance profiles.

### Mice

C57BL/6 and BALB/c mice (6–10 weeks old) were purchased from the China Three Gorges University; 6–8-week-old female NOD/ShiLtJGpt-Prkdc<sup>em26Cd52</sup>Il2rg<sup>em26Cd22</sup>/Gpt (NCG) (stock no. T001492) were purchased from GemPharmatech. All mice were maintained at 21–23 °C in a specific pathogen-free and humid environment (humidity of 50‒55%) at the Laboratory Animal Center of HUST with a 12-h light–dark cycle; they were fed with standard food and had ad libitum access to sterile water. In accordance with institutional ethical guidelines, the maximum allowed subcutaneous tumor size in mice was 15 mm in diameter (approximately 1,500 mm³); this limit was not exceeded in any experiment. Animals were euthanized immediately on reaching the humane endpoint.

### Preparation of CAR-Ms

Mouse bone marrow-derived macrophages (BMDMs) were generated from bone marrow progenitor cells separated from femurs and tibias. BMDMs were cultured with complete DMEM medium supplemented with 40 ng ml⁻¹ macrophage colony-stimulating factor (M-CSF) for 5 days. The CAR construct included an extracellular signal peptide, an scFv recognizing hHER2, a transmembrane domain, a CD8α hinge region, an intracellular CD3ζ signaling domain with Toll-like receptor 4 intracellular Toll/IL-1R domain, joined to an enhanced GFP sequence by means of a T2A sequence. All the sequences are listed in Supplementary Information. The CAR plasmid and lentiviral vector were synthesized and purchased by the Public Protein/Plasmid Library. Subsequently, lentivirus carrying CAR was produced in HEK 293 cells as mentioned above. For lentiviral concentration, lentiviral supernatants were mixed with a one-fourth volume of 5× PEG8000 solution containing 25% PEG8000 (cat. no. P8260, Solarbio) and 1.5 M NaCl, then centrifuged at 4,000g for 30 min at 4 °C. The pellet was resuspended in DMEM supplemented with 10 μg ml⁻¹ polybrene. The BMDMs were transfected with lentivirus at a multiplicity of infection of 30 for 48 h.

For human CAR-Ms, both THP-1-derived and primary human macrophages were used. Briefly, human monocytic THP-1 cells were first induced to THP-1 macrophages using 50 ng ml⁻¹ PMA (cat. no. HY18739, MedChemExpress) for 48 h. The PMA-induced THP-1 macrophages were transfected with lentivirus. To obtain primary human macrophages, human peripheral blood mononuclear cells (PBMCs) were stained with human anti-CD14 PE (cat. no. 555402, BD Biosciences) and labeled with Anti-PE MultiSort MicroBeads using the Anti-PE MultiSort Kit (cat no. 130-090-757, Miltenyi Biotec) in accordance with the manufacturer’s instructions. Labeled cells were subsequently enriched using autoMACS (Miltenyi Biotec). CD14⁺ monocytes were cultured in X-VIVO 15 serum-free medium (cat. no. 04-418Q, Lonza Bioscience) supplemented with 100 ng ml⁻¹ M-CSF (95243ES60, Yeasen), 1% penicillin–streptomycin (cat. no. BL505A, Biosharp) and 2 mM L-glutamine (cat. no. BK549A, Biosharp) for 5 days. Differentiated macrophages were transfected with lentivirus at a multiplicity of infection of 30 for 48 h.

### Preparation of S-CAR-Ms

Mouse neutrophils were separated from bone marrow using the Mouse Bone Marrow Neutrophil Isolation Kit (cat. no. P8550, Solarbio) in accordance with the manufacturer’s instructions. To prepare S-CAR-Ms, CAR-Ms were mixed with neutrophils at a 1-to-1 ratio, generally adding 20 million cells per tube, and centrifuged at 500g for 5 min in a 15-ml centrifuge tube. A total of 1 ml of a 37 °C prewarmed 50% PEG (molecular weight 4,000, w/w) solution was added dropwise over 60 s with continuous and gentle stirring. After 2 min of incubation in a 37 °C water bath, RPMI 1640 medium was dripped continuously into the PEG solution until the 15-ml centrifuge tube was filled to end fusion. Then, the solution was centrifuged at 500g for 5 min and washed with RPMI 1640 medium twice. S-CAR-Ms were further isolated via magnetic-activated cell sorting using the CELLection Biotin Binder Kit (cat. no. 11533D, Invitrogen) in accordance with the manufacturer’s instructions. Briefly, 10⁷ fused cells were first stained with 10 μg biotin anti-mouse Ly-6G antibody (cat. no. 127604, BioLegend) for 15 min at 4 °C, followed by resuspending in buffer 2 at 1 × 10⁷ cells per ml at 4 °C. Then, 25 μl prewashed Dynabeads were added into the 1-ml cell suspension and incubated for 20 min at 4 °C with gentle tilting and rotation. The tube containing cells was placed in a magnet for 2 min and the supernatant was discarded carefully. Then, the tube was removed from the magnet, 1 ml buffer 1 was added and the sample was vortexed for 3 s. The washing step was repeated twice more. To remove the beads from the separated cells, 4 μl of reconstituted release buffer (containing DNase I) was added, followed by incubation for 15 min and subsequent placement of the tube in the magnet for 2 min. The supernatant containing Ly6G⁺ cells was transferred to a new tube. Then, the collected Ly6G⁺ cells were stained with a biotinylated anti-mouse F4/80 antibody (cat. no. 123106, BioLegend) and sorted using the CELLection Biotin Binder Kit, following the same protocol as detailed above, to obtain Ly6G and F4/80 coexpressing S-CAR-Ms. Cell purity was verified using FACS with anti-Ly-6G PE (cat. no. 551461, BD Biosciences) and anti-F4/80 APC (cat. no. 123116, BioLegend) antibody.

The preparation of human S-CAR-Ms was similar to that of mouse S-CAR-Ms. Briefly, human neutrophils were separated from PB using the Human Peripheral Blood Neutrophil Isolation Kit (cat. no. P9040, Solarbio) in accordance with the manufacturer’s instructions. The cell fusion of hCAR-Ms and neutrophils was mediated via PEG solution. To isolate CD14-coexpressing and CD15-coexpressing hS-CAR-Ms derived from THP-1 cells, cells were first stained with a biotinylated anti-human CD14 antibody (cat. no. 325623, BioLegend), followed by magnetic-activated cell sorting (MACS) using the CELLection Biotin Binder Kit. Then enriched CD14⁺ cells were stained with biotin anti-human CD15 antibody (cat. no. 301913, BioLegend) and sorted again using MACS. Cell purity was verified using FACS with anti-CD15 PE (cat. no. 301905, BioLegend) and anti-CD14 FITC (cat. no. 982502, BioLegend) antibodies. To isolate CD68-coexpressing and CD15-coexpressing hS-CAR-Ms derived from primary human macrophages, fused cells were first stained with biotin anti-human CD68 antibody (cat. no. 333804, BioLegend), followed by MACS using the CELLection Biotin Binder Kit. Then, enriched CD68⁺ cells were stained with biotin anti-human CD15 antibody (cat. no. 301913, BioLegend) and sorted again using MACS. Cell purity was verified using FACS with the anti-CD68 BV421 (cat. no. 564943, BD Biosciences) and anti-CD15 PE (cat. no. 301905, BioLegend) antibodies.

### In vivo biodistribution

For the FACS-based biodistribution assay, neutrophils, CAR-Ms and S-CAR-Ms were labeled with PKH26 (cat. no. PKH26PCL, Sigma-Aldrich) in accordance with the manufacturer’s instructions. Briefly, collected cell pellets were resuspended in 1 ml Diluent C; 4 μl PKH26 staining reagent was added to 1 ml Diluent C to prepare the 2× staining solution. Then, the cell suspension was mixed with 2× staining solution immediately using a pipette. The mixture was incubated for 5 min at 25 °C and blocked by adding the same volume of serum (2 ml) for 1 min. Cells were centrifuged at 400g for 10 min, followed by resuspension in 10 ml complete DMEM and transferred to a new centrifuge tube. After washing three times with 10 ml complete DMEM with 10% FCS, PKH26-labeled cells were adjusted to an appropriate density of 5 × 10⁷ cells per ml for intravenous injection. An MC38 or MC38-SMAD4 spontaneous liver metastasis model was constructed. Mice were reared for 11 days and injected intravenously with 100 μl PKH26-labeled cell suspension. The liver metastases from mice at 1 h, 4 h, 12 h, 24 h, 48 h and 72 h after injection were collected and digested to obtain single-cell suspensions. All samples were analyzed using FACS and an ID7000 spectral cell analyzer (Sony). The percentage of PKH26⁺ events was plotted as a percentage of the indicated infiltrating cells. Similarly, the distribution of CAR-Ms and S-CAR-Ms in the MC38-hHER2 spontaneous liver metastasis model was detected as mentioned above and monitored for 14 days after intravenous injection of PKH26-labeled CAR-Ms and S-CAR-Ms.

Biodistribution was also examined using a near-infrared fluorescence system. The 2 × 10⁶ cells labeled with 1,1′-dioctadecyl-3,3,3′,3′-tetramethylindotricarbocyanine iodide (DiR) were injected intravenously into MC38-hHER2 tumor-bearing mice. After 48 h, the main organs and tumors were collected and processed using IVIS (Pearl Trilogy, LI-COR). The fluorescence intensities of the liver and tumor were analyzed using the Image Studio v.5.2.5.

For the distribution analysis of CAR-Ms and S-CAR-Ms in major organs and tumor tissues of tumor-bearing mice using flow cytometry, 2 × 10⁶ PKH26-labeled CAR-Ms or S-CAR-Ms were injected intravenously into MC38-hHER2 tumor-bearing mice. At the indicated time points, mice were killed; livers, spleens, lungs, kidneys, brains and tumors were collected, weighed and digested to prepare single-cell suspensions. Livers, spleens and tumors were digested with 1 mg ml⁻¹ type IV collagenase (cat. no. 2091, BioFroxx), 0.1 mg ml⁻¹ hyaluronidase (cat. no. 1141MG100, BioFroxx) and 0.1 mg ml⁻¹ DNase I (cat. no. S10073, Shanghai yuanye Bio-Technology) at 37 °C. Lungs were digested using the Lung Tissue Dissociation Enzyme cocktail (cat. no. RM60009, ABclonal). Brains were digested using the Brain Tissue Dissociation Enzyme cocktail (cat. no. RM60008, ABclonal). Kidneys were digested using the Universal Tissue Dissociation Enzyme cocktail (cat. no. RM60006, ABclonal). The cell suspension was filtered through a 70-μm cell strainer; the Red Blood Cell Lysis Buffer (cat. no. R1010, Solarbio) was used to remove red blood cells. The absolute number and relative proportion of PKH26-positive CAR-Ms and S-CAR-Ms in each tissue were quantified using flow cytometry with Precision Count Beads (cat. no. 424902, BioLegend).

### Cell migration assay

A total of 2 × 10⁵ neutrophils, CAR-Ms or S-CAR-Ms were suspended in DMEM supplemented with 10% FCS and placed in the upper chamber (3.0-μm pore size) of a 24-well Transwell plate (cat. no. 14321, LABSELECT). Medium supplemented with different concentrations of CXCL1 (cat. no. RP01615, ABclonal) or conditioned medium from MC38 or MC38-SMAD4 cells filled the lower chamber of the Transwell plate. After incubation for 1 h, cells from the upper and lower chambers were collected separately; the number of cells was analyzed using flow cytometry with Precision Count Beads.

### IHC and IF

Tumors with adjacent tissues were fixed in 4% paraformaldehyde (cat. no. BL539A, Biosharp) overnight. Tumor tissues were stained with anti-Ly6G antibody (cat. no. GB11229-100, Servicebio). All histological staining procedures, including IHC, IF, terminal deoxynucleotidyl transferase dUTP nick end labeling staining and H&E staining, were performed by Servicebio.

For staining Ly6G and F4/80, neutrophils, CAR-Ms or S-CAR-Ms were fixed with 4% paraformaldehyde for 30 min at 4 °C. The IF signal was amplified with the TSA Fluorescence Double Staining Plus Kit (Rabbit secondary antibody) (cat. no. RK50025P, ABclonal) and all operations were performed in accordance with the manufacturer’s instructions. F4/80 rabbit monoclonal antibody (1:200 dilution, cat. no. A27257, ABclonal) and Ly-6G rabbit monoclonal antibody (1:400 dilution, cat. no. A22270, ABclonal) were used as primary antibodies; they were incubated with the cells overnight at 4 °C. Finally, cells were stained with 5 μg ml⁻¹ DAPI (cat. no. C1002, Beyotime Biotechnology) for 10 min at room temperature and imaged using AX confocal microscope (Nikon).

For staining NETs with MPO and H3Cit, neutrophils, CAR-Ms or S-CAR-Ms were stimulated with 100 nM PMA for 4 h at 37 °C. Cells were stained with anti-myeloperoxidase antibody (1:100 dilution, cat. no. ab208670, Abcam) and anti-Histone H3 (citrulline R2 + R8 + R17) antibody (1:1,000 dilution, cat. no. ab281584, Abcam) as mentioned above using the TSA Fluorescence Double Staining Plus Kit (rabbit secondary antibody).

### Electron microscope

For SEM characterization, cells were seeded on the poly-L-lysine-coated sterile slides and fixed for 4 h in 2.5% glutaraldehyde (v/v) at 4 °C. Then, the slides were washed carefully three times with PBS for 5 min each and dehydrated with graded ethanol (concentration gradient of 30%, 50%, 70%, 80%, 90% and 100%). The slides were air-dried overnight and sprayed with gold. The SEM images were obtained using a FEI Quanta 200 environment scan electron microscope at 10.0 kV.

For TEM characterization, cells were centrifuged at 600g for 10 min at 4 °C and fixed for 4 h in 2.5% glutaraldehyde (v/v) at 4 °C. All subsequent sample processing, embedding, sectioning, staining and imaging were performed by Servicebio; imaging was conducted using an HT7800 TEM (Hitachi).

### Real-time quantitative PCR

Total RNA was isolated from cells using the TRIeasy Total RNA Extraction Reagent (cat. no. 10606ES60, Yeasen) in accordance with the manufacturer’s instructions; 1 μg total RNA was reverse-transcribed into complementary DNA using the Hifair II 1st Strand cDNA Synthesis SuperMix (cat. no. 11120ES60, Yeasen) in accordance with the manufacturer’s instructions. Real-time PCR was conducted using the Hieff qPCR SYBR Green Master Mix (cat. no. 11202ES03, Yesen) and the AriaMx instrument (Agilent Technologies). Expression levels of the target gene were normalized to *Gapdh* using the \(2^{\Delta\Delta C_{\mathrm{T}}}\) method. The designed primers (Sangon Biotech) are listed in Supplementary Information.

### Cytokine analysis

After 24 h of culture in complete medium, the supernatants from the S-CAR-M cultures were collected to quantify the concentration of TNF, IFNγ, IL-6 and IL-12p70 using a cytometric bead array (CBA) mouse inflammation kit (cat. no. 552364, BD Biosciences) in accordance with the manufacturer’s instructions. The expression levels of TNF, IFNγ, IL-6 and IL-12p70 in the tumor tissue homogenate were also detected using the CBA kits. For cytokine detection in mouse serum after CAR-M or S-CAR-M infusion, whole PB was collected and allowed to stand for 2 h at 4 °C. Then, samples were centrifuged at 1,000g for 15 min at 4 °C; serum supernatants were carefully collected. The levels of serum TNF, IFNγ, IL-6 and IL-12p70 were detected using CBA kits. In addition, the levels of serum IL-10, CXCL1, IL-1β, CCL2, IL-2 and GM-CSF were determined using the ABplex Mouse 6-Plex Custom Panel (cat. no. RK04328, ABclonal) using the ABplex-100 multi-parameter flow cytometry analyzer (ABclonal).

### Blood oxygen measurement

Female C57BL/6 mice (6–8 weeks old) received intravenous adoptive transfer of 2 × 10⁶ CAR-Ms or S-CAR-Ms. Forty-eight hours later, carotid artery blood was collected and an appropriate volume of whole blood was transferred into heparinized tubes. Blood gas analysis was then performed using a portable clinical analyzer (i-STAT 1, Abbott).

### Cytotoxicity assay

For the luciferase-based killing assay, MC38-hHER2/Luc cells were used as targets. The E/T ratio was serially titrated from 10:1 down to 3:1. After coculturing for 24 h, bioluminescence was measured using a microplate reader (Bio-Tek Instruments). For the LDH-release-based killing assay, MC38-hHER2 cells were cultured in a 96-well plate at a density of 1 × 10⁴ cells per well. Then CAR-Ms or S-CAR-Ms were added to each well with or without MC38-hHER2 cells as a background signal. After coculturing for 24 h, the released LDH was detected using the LDH Cytotoxicity Assay Kit (cat. no. C0016, Beyotime) in accordance with the manufacturer’s instructions.

### Real-time cellular analysis

A total of 6 × 10³ CAR-Ms or S-CAR-Ms were mixed with 2 × 10³ MC38-hHER2 in 200 μl cell culture medium (DMEM supplemented with 10% FCS) and seeded in each well of an E-plate 16 (cat. no. 5469830001, Agilent Technologies). The E-plate 16 was then connected to the xCELLigence DP system (Agilent Technologies) to verify proper electrical contacts and to acquire background impedance readings in the absence of cells. The E-plate 16 was placed onto the RTCASP Station located inside the incubator maintained at 37 °C with a 5% CO₂ atmosphere for continuous impedance recording. Cell index values were measured every 30 min for up to 168 h.

### Flow cytometry analysis

To detect the percentage of immune cells in tumor tissue, a single-cell suspension was prepared by digesting with 1 mg ml⁻¹ type IV collagenase, 0.1 mg ml hyaluronidase and 0.1 mg ml⁻¹ DNase Ⅰ for 90 min at 37 °C. Cells were stained with the BD Horizon Fixable Viability Stain 700 (cat. no. 564997, BD Biosciences) and blocked using the anti-CD16/32 antibody (cat. no. 101302, BioLegend). Neutrophils were tested using the following panel (all BioLegend bar one, as indicated): anti-CD45 PerCP-Cy5.5 (cat. no. 103132); anti-CD11b FITC (cat. no. 101206); anti-Ly-6G PE (cat. no. 551461, BD Biosciences); and anti-CXCR2 APC (cat. no. 149311). M1 and M2 markers on macrophages were detected with the following panel (all BioLegend): anti-CD11b FITC; anti-F4/80 APC (cat. no. 123116); anti-CD80 PE (cat. no. 104708); anti-CD86 BV650 (cat. no. 105036); and anti-CD206 PE-Cy7 (cat. no. 141720). Memory T cells in spleens and PB were detected using the following panels (all BioLegend unless not stated): anti-CD45 PerCP-Cy5.5; anti-CD3 BV510 (cat. no. 100234); anti-CD4 FITC (cat. no. 100406); anti-CD8a BV421 (cat. no. 100738); anti-CD44 PE (cat. no. 103024); and anti-CD62L APC (cat. no. 553152, BD Biosciences). Tetramer H-2Kb OVA (SIINFEKL) in CD8⁺ T cells was detected using the following panel (all BioLegend): anti-CD45 PerCP-Cy5.5; anti-CD3 BV510; anti-CD8a BV421; Flex-T Biotin H-2K(b) OVA Monomer (SIINFEKL) (cat. no. 280051); APC streptavidin (cat. no. 405207). All samples were tested with the ID7000 spectral cell analyzer; FACS data were analyzed with FlowJo v.10.4.

### Immunoblot

Cell lysates were prepared using the Tris-NaCl-Triton X-100 buffer supplemented with complete protease inhibitor cocktail and centrifuged at 18,000g for 15 min at 4 °C. The concentrations of protein were determined using the BCA Protein Assay Kit (cat. no. BL521A, Biosharp). Samples with equal amount of protein were mixed with 6× loading buffer and boiled for 10 min at 100 °C. Then, whole-cell lysates were loaded onto 8% to 15% SDS–polyacrylamide gel electrophoresis and transferred to nitrocellulose membranes (cat. no. 66485, Pall Corporation). After blocking in 5% milk for 1 h at room temperature, the nitrocellulose membranes were incubated with primary antibodies at 4 °C overnight and then with DyLight 800 4X PEG-Conjugate secondary antibodies (cat. nos. 5151 and 5257, Cell Signaling Technology) for 1 h at room temperature. Protein bands were visualized on an Odyssey DLx Imaging System (LI-COR). Primary antibodies used were Na⁺/K⁺-ATPase (cat. no. sc-21712, Santa Cruz Biotechnology); F-actin (absin, cat. no. abs123596); Ly-6G (cat. no. 87048, Cell Signaling Technology); and F4/80 (cat. no. 70076, Cell Signaling Technology).

### Phagocytosis assay

A total of 1.5 × 10⁵ CAR-Ms or S-CAR-Ms were cocultured with 0.5 × 10⁵ MC38-hHER2/RFP target cells for 12 h at 37 °C in a 24-well plate. For UNC2250 (cat. no. HY-15797, MedChemExpress) treatment, CAR-Ms or S-CAR-Ms were pretreated with DMEM supplemented with 25 μM UNC2250 for 4 h. After coculture, cells were washed three times and imaged for GFP and RFP fluorescence using the AX confocal microscope. For the FACS-based phagocytosis assay, cells were collected using trypsin digestion and analyzed using FACS and the ID7000 spectral cell analyzer. The percentage of RFP⁺ events in the GFP⁺ population was plotted as the phagocytosis percentage.

### Cryopreservation and thawing

Before cryopreservation, CAR-Ms and S-CAR-Ms were washed with PBS and suspended in cryopreservation agent at a density of 1 × 10⁷ cells per ml. The cryopreservation agent contained 31.25% (v/v) Plasma-Lyte A, 31.25% (v/v) glucose and sodium chloride injection, 10% (v/v) dextrose/0.45% sodium chloride injection, 20% (v/v) 25% human serum albumin injection and 7.5% (v/v) dimethyl sulfoxide (DMSO). Cell suspensions were transferred to −80°C and cooled down at a rate of 1 °C per minute. Cells were thawed using a water bath at 37 °C and centrifuged to remove the cryopreservation agent. Then, thawed cells were counted and cultured in the complete medium. The cell survival rate was determined using trypan blue staining. The cell recovery rate was calculated by dividing the number of live cells after cryopreservation by the number of live cells before cryopreservation.

### Antitumor therapy and rechallenge experiment for SMAD4-deficient CRC

A spontaneous liver metastasis model of CRC was constructed as described previously⁵³. Briefly, 100 μl cell suspension containing 5 × 10⁵ MC38 or MC38-hHER2 cells was injected into the splenic pulp of 6–8-week-old female C57BL/6 mice. To verify the therapeutic effect of S-CAR-Ms, mice received a single intravenous adoptive transfer of 2 × 10⁶ CAR-Ms or S-CAR-Ms 24 h later. Mice were reared for 14 days and killed for the analysis of liver metastasis.

A peritoneal carcinomatosis model was constructed by intraperitoneal injection of 5 × 10⁵ MC38-hHER2/Luc cells into the peritoneal cavity of 6–8-week-old C57BL/6 mice. Mice received intravenous adoptive transfer of 2 × 10⁶ CAR-Ms or S-CAR-Ms 3 days later. The development of peritoneal carcinomatosis was monitored at the indicated time points using bioluminescent reporter imaging. In the CRC rechallenge experiments, mice that had survived in the treatment group after 6 weeks of adoptive S-CAR-Ms transfer were reinoculated intraperitoneally with 5 × 10⁵ MC38-hHER2/Luc cells.

To verify antigen spreading triggered by S-CAR-Ms, 1 × 10⁶ MC38 and MC38-hHER2 cells were inoculated subcutaneously into the right or left gluteal region of 6–8-week-old female C57BL/6 mice, respectively. After 7 days of tumor inoculation, mice received intravenous adoptive transfer of 2 × 10⁶ CAR-Ms or S-CAR-Ms. The body weight and tumor volumes of mice were recorded every day. Tumor volumes were measured according to the length (\(L\)) and width (\(W\)) of the tumor and calculated as \(\text{tumor volume} = (1/2) \times L \times W \times W\). A similar experiment was performed in immunodeficient NCG mice, while other procedures remained the same.

For the survival curve, except for natural death, mice were considered dead when tumor volumes grew larger than 1,500 mm³ or when body weight loss went beyond 15% of the baseline weight. The survival curves were plotted using Prism v.10.0 (GraphPad Software).

### Antitumor therapy of hS-CAR-Ms in humanized NCG mice

To assess the capability of hS-CAR-Ms targeting HT-29-hHER2 in vivo, humanized mice were constructed by engrafting NCG mice with PBMCs. Briefly, 2 × 10⁷ human PBMCs were injected intravenously into 6–8-week-old NCG mice. PBMC engraftment was evaluated 14 days after PBMC infusion to determine the percentage of human CD45⁺ and human CD3⁺ cells in the PB of mice. Then, 2 × 10⁶ HT-29-hHER2 cells were inoculated. When tumor volume reached approximately 50–100 mm³, mice received intravenous adoptive transfer of 2 × 10⁶ hCAR-Ms or hS-CAR-Ms. The tumor volume and body weight of mice were monitored every 2 days. Twenty-one days after the inoculation of tumor cells, mice were killed and the tumors were weighed. To assess the antitumor capability of hS-CAR-Ms derived from primary human macrophages in a BT-474 breast cancer xenograft model, 5 × 10⁶ BT-474 cells were inoculated into humanized NCG mice. When tumor volume reached approximately 30–60 mm³, mice received intravenous adoptive transfer of 2 × 10⁶ hCAR-Ms or hS-CAR-Ms. Tumor volumes were monitored every 5 days. Sixty days after the inoculation of tumor cells, mice were killed and tumors were weighed.

### Antitumor therapy of S-CAR-Ms for postoperative treatment

To establish the 4T1-hHER2 incomplete tumor resection model, 1 × 10⁶ 4T1-hHER2 cells were transplanted to the mammary fat pad of BALB/c mice and 90% tumor tissue was resected (approximately 15 mm³ tumor was reserved in the surgical bed) 10 days later. Mice were divided into different groups randomly and received intravenous adoptive transfer of 2 × 10⁶ CAR-Ms or S-CAR-Ms. Tumor volumes were monitored every 3 days to assess tumor recurrence. For the lung metastasis analysis, mice were killed and lungs were fixed in Bouin’s fluid at 14 days after tumor resection. The metastasis nodules in lung were imaged and counted, followed by staining with H&E.

### Synergistic antitumor effect of S-CAR-Ms and radiotherapy

A total of 1 × 10⁶ 4T1-hHER2 cells were inoculated to the right back of BALB/c mice. When the tumor volume reached approximately 100–200 mm³, mice in the radiation groups received 6-Gy local irradiation on the tumor site. Radiotherapy, which was performed using an X-ray irradiator (Elekta Versa HD), had the following instrumental parameters: an X-ray energy of 6 MV, a source-axis distance of 100 cm and a radiation dose rate of 600 MU min⁻¹. After 9 days of irradiation, mice received intravenous adoptive transfer of 2 × 10⁶ CAR-Ms or S-CAR-Ms. Tumor volumes were monitored every 3 days.

### Bulk RNA-seq

Total RNA was extracted from neutrophil, CAR-M or S-CAR-M whole cells using the RNA Isolator Total RNA Extraction Reagent (cat. no. R401-01, Vazyme). The sequencing service was provided by Bioyi Biotechnology. The mouse reference genome (GCF_000001635.27_GRCm39) was used in this study. Analysis of gene sets of interest was performed using an online platform, Bioyigene, for data analysis (https://cloud.bioyigene.com/login?redirect=/project/schedule).

### scRNA-seq and bioinformatics analysis

C57BL/6 mice were inoculated subcutaneously with 1 × 10⁶ MC38-HER2 cells and received intravenous adoptive transfer of 2 × 10⁶ CAR-Ms or S-CAR-Ms after 7 days of tumor cell inoculation. On day 14, tumor tissues from mice were collected and digested to obtain a single-cell suspension. Dissociated single cells were stained with anti-CD45 antibody; CD45⁺ immune cells were purified using flow cytometry. The experiments were conducted by NovelBio Bio-Pharm Technology; scRNA-seq data analysis was performed using the NovelBrain Cloud Analysis Platform (www.novelbrain.com). The scRNA-Seq libraries were created using the 10X Genomics Chromium Controller Instrument and Chromium Single Cell 3′V3 Reagent Kits (10X Genomics) according to the manufacturer’s recommendations. Fastp was used with default parameters to filter out the adapter sequences and eliminate low-quality reads. We conducted a down sample analysis on the sequenced samples according to the mapped barcoded reads per cell of each sample and obtained the aggregated matrix. Cells with more than 200 expressed genes and a mitochondrial unique molecular identifier rate of less than 20% were retained. The main cell clusters were identified using the FindClusters function from Seurat. As samples underwent processing and sequencing in batches, we used mutual nearest-neighbor calculations to remove possible batch effects. To identify the cell type in detail, reanalyzed t-SNE analysis, graph-based clustering and marker analysis were performed again on the clusters of the same cell type. Quantitative set analysis for gene expression was performed to characterize the relative activation of a given gene set, such as pathway activation.

### Statistics and reproducibility

Statistical analysis was performed using Prism v.10. All data are presented as the mean ± s.d. Two-group comparisons were performed using two-tailed, unpaired Student’s t-tests. Multiple-group comparisons were performed using a one-way or two-way ANOVA with a Tukey’s multiple-comparisons test. The cumulative survival time was calculated using the Kaplan–Meier method and analyzed using the log-rank test. All experiments were repeated independently at least twice, with similar results. No statistical methods were used to predetermine sample sizes, but our sample sizes were similar to those reported in previous publications³. Data distribution was assumed to be normal but this was not formally tested. Experimental animals were assigned randomly to treatment and control groups. Data collection and analysis were not performed blind to the conditions of the experiments. No animals or data points were excluded from the analyses.

### Reporting summary

Further information on research design is available in the Nature Portfolio Reporting Summary linked to this article.

## Data availability

All sequencing data generated in this study have been deposited in the China National Center for Bioinformation. The scRNA-seq data reported in this paper have been deposited in OMIX, China National Center for Bioinformation/Beijing Institute of Genomics, Chinese Academy of Sciences (accession no. OMIX012362). The raw bulk RNA-seq data reported in this paper have been deposited in the Genome Sequence Archive (GSA) (Genomics, Proteomics & Bioinformatics 2025) in the National Genomics Data Center (Nucleic Acids Res 2025), China National Center for Bioinformation/Beijing Institute of Genomics, Chinese Academy of Sciences (GSA accession no. CRA031471); they are publicly accessible at https://ngdc.cncb.ac.cn/gsa. All other data are available within the paper and its Supplementary Information. Source data are provided with this paper.

## References

53. Niu, B. et al. CCL9/CCR1 axis-driven chemotactic nanovesicles for attenuating metastasis of SMAD4-deficient colorectal cancer by trapping TGF-β. Acta Pharm. Sin. B 14, 3711–3729 (2024).

## Acknowledgements

We thank the Medical Subcenter of HUST Analytical & Testing Center and Pathology Department of Zhongshan Hospital (Xiamen) for technical support.

## Author contributions

Conceptualization, methodology, investigation, project administration and writing—original draft: Tianyi Tian. Methodology, investigation and writing—review and editing: S.Z. and Tian Tian. Investigation and writing—review and editing: W.L. Investigation and methodology: Zhenzhen Zhang, X. Li and H.X. Investigation and visualization: T.S. and X. Liu. Methodology and supervision: Y.G., B.Z. and W.J. Conceptualization, methodology, investigation, funding acquisition, project administration and writing—review and editing: B.N. Conceptualization, funding acquisition, project administration, supervision and writing—review and editing: Zhiping Zhang.

## Funding

This research was supported by the National Natural Science Foundation of China (grant no. 82574329), the Natural Science Foundation of Hubei Province of China (grant no. 2025AFA042), the Science Foundation Outstanding Youth Project of Fujian Province (grant no. 2025D008), the Xiamen Medical and Health Key Project (grant no. 3502Z20191105) and the Fundamental Research Funds for the Central Universities (grant no. YCJJ20252433).

## Competing interests

The authors declare no competing interests.

## Additional information

Extended data is available for this paper at https://doi.org/10.1038/s41590-026-02615-2.

Supplementary information The online version contains supplementary material available at https://doi.org/10.1038/s41590-026-02615-2.

Correspondence and requests for materials should be addressed to Boning Niu or Zhiping Zhang.

Peer review information Nature Immunology thanks Paul Kubes, Nico Lachmann and Zhenghe Wang for their contribution to the peer review of this work. Peer reviewer reports are available. Primary Handling Editor: Nick Bernard in collaboration with the Nature Immunology team.

**Reprints and permissions** information is available at [www.nature.com/reprints](https://www.nature.com/reprints).

**Corresponding author(s):** Zhiping Zhang, Boning Niu

**Last updated by author(s):** May 6, 2026

## Reporting Summary

Nature Portfolio wishes to improve the reproducibility of the work that we publish. This form provides structure for consistency and transparency in reporting. For further information on Nature Portfolio policies, see our Editorial Policies and the Editorial Policy Checklist.

## Statistics

For all statistical analyses, confirm that the following items are present in the figure legend, table legend, main text, or Methods section.

<table data-paragraph="195" data-source-pages="36" id="p195"><thead><tr><th scope="col">n/a</th><th scope="col">Confirmed</th><th scope="col"></th></tr></thead><tbody>
<tr data-paragraph="196" data-source-pages="36" id="p196"><td class="check">☐</td><td class="check">☒</td><td>The exact sample size (n) for each experimental group/condition, given as a discrete number and unit of measurement</td></tr>
<tr data-paragraph="197" data-source-pages="36" id="p197"><td class="check">☐</td><td class="check">☒</td><td>A statement on whether measurements were taken from distinct samples or whether the same sample was measured repeatedly</td></tr>
<tr data-paragraph="198" data-source-pages="36" id="p198"><td class="check">☐</td><td class="check">☒</td><td>The statistical test(s) used AND whether they are one- or two-sided Only common tests should be described solely by name; describe more complex techniques in the Methods section.</td></tr>
<tr data-paragraph="199" data-source-pages="36" id="p199"><td class="check">☐</td><td class="check">☒</td><td>A description of all covariates tested</td></tr>
<tr data-paragraph="200" data-source-pages="36" id="p200"><td class="check">☐</td><td class="check">☒</td><td>A description of any assumptions or corrections, such as tests of normality and adjustment for multiple comparisons</td></tr>
<tr data-paragraph="201" data-source-pages="36" id="p201"><td class="check">☐</td><td class="check">☒</td><td>A full description of the statistical parameters including central tendency (e.g. means) or other basic estimates (e.g. regression coefficient) AND variation (e.g. standard deviation) or associated estimates of uncertainty (e.g. confidence intervals)</td></tr>
<tr data-paragraph="202" data-source-pages="36" id="p202"><td class="check">☐</td><td class="check">☒</td><td>For null hypothesis testing, the test statistic (e.g. F, t, r) with confidence intervals, effect sizes, degrees of freedom and P value noted Give P values as exact values whenever suitable.</td></tr>
<tr data-paragraph="203" data-source-pages="36" id="p203"><td class="check">☒</td><td class="check">☐</td><td>For Bayesian analysis, information on the choice of priors and Markov chain Monte Carlo settings</td></tr>
<tr data-paragraph="204" data-source-pages="36" id="p204"><td class="check">☒</td><td class="check">☐</td><td>For hierarchical and complex designs, identification of the appropriate level for tests and full reporting of outcomes</td></tr>
<tr data-paragraph="205" data-source-pages="36" id="p205"><td class="check">☒</td><td class="check">☐</td><td>Estimates of effect sizes (e.g. Cohen's d, Pearson's r), indicating how they were calculated</td></tr>
</tbody></table>

Our web collection on statistics for biologists contains articles on many of the points above.

## Software and code

Policy information about availability of computer code

**Data collection** High Parameter Spectral Cell Analyzer ID7000 (Flow cytometry). Agilent BioTek Synergy H1 Hybrid Multi-Mode Microplate Reader (Luciferase assay, LDH-release assay). LI-COR Odyssey DLx Imaging System (Western blot). Confocal Laser Scanning Microscope System AX (Confocal). HT7800 Transmission Electron Microscope (TEM). Quanta 200 Environmental Scanning Electron Microscope (SEM). Jimbio iCytal S2 (Cell count and cell viability). CLINX IVScope 8000 (Live animal bioluminescence imaging). LI-COR Pearl Trilogy Near-Infrared Fluorescence & Bioluminescence Small Animal Imaging System (Biodistribution imaging in main organs). Roche LightCycler 96 Real-Time PCR System (qRT-PCR). Agilent xCELLigence DP Real-Time Cell Analysis System (RTCA). MGI DNBSEQ-T7 Ultra-High-Throughput Genetic Sequencer (Bulk RNA-seq).

**Data analysis** All statistical analyses were performed on Graphpad Prism v10.0. The flow cytometry data were analyzed using FlowJo v10.4. Bioluminescent image were analyzed using Clinx IVScopeEQ Capture software v4.3. The histological section images were analyzed using CaseViewer v2.4. The Bulk RNA-seq data were analyzed using an online platform (cloud.bioyigene.com). Single cell RNA-seq data were analyzed using NovelBrain Cloud Analysis Platform (www.novelbrain.com).

For manuscripts utilizing custom algorithms or software that are central to the research but not yet described in published literature, software must be made available to editors and reviewers. We strongly encourage code deposition in a community repository (e.g. GitHub). See the Nature Portfolio guidelines for submitting code & software for further information.

## Data

Policy information about availability of data

All manuscripts must include a data availability statement. This statement should provide the following information, where applicable:

- Accession codes, unique identifiers, or web links for publicly available datasets

- A description of any restrictions on data availability

- For clinical datasets or third party data, please ensure that the statement adheres to our policy

All data associated with this study are presented in the paper or Supplemental Information. All the sequencing data generated in this study have been deposited in the China National Center for Bioinformation (CNCB) . Single cell RNA-seq data reported in this paper have been deposited in the OMIX, China National Center for Bioinformation / Beijing Institute of Genomics, Chinese Academy of Sciences (accession no.OMIX012362). The raw sequence data of Bulk RNA-seq reported in this paper have been deposited in the Genome Sequence Archive (Genomics, Proteomics & Bioinformatics 2025) in National Genomics Data Center (Nucleic Acids Res 2025), China National Center for Bioinformation / Beijing Institute of Genomics, Chinese Academy of Sciences (GSA: CRA031471) that are publicly accessible at https://ngdc.cncb.ac.cn/gsa.

## Research involving human participants, their data, or biological material

Policy information about studies with human participants or human data. See also policy information about sex, gender (identity/presentation), and sexual orientation and race, ethnicity and racism.

**Reporting on sex and gender** Peripheral blood was collected from donors of both sexes. The sex of each donor was based on self-reporting. Sex-based and gender-based analyses were not performed because they were not relevant to the study.

**Reporting on race, ethnicity, or other socially relevant groupings** Information on race, ethnicity, or other socially relevant groupings was not collected.

**Population characteristics** The ages of donors range from 18 to 26 years old.

**Recruitment** Donors were recruited voluntarily.

**Ethics oversight** Human peripheral blood was collected from healthy volunteers who signed informed consent forms, and the protocol was approved by the Ethics Committee of Zhongshan Hospital (Xiamen Branch) (No. B2024-033)

Note that full information on the approval of the study protocol must also be provided in the manuscript.

## Field-specific reporting

Please select the one below that is the best fit for your research. If you are not sure, read the appropriate sections before making your selection.

☒ Life sciences ☐ Behavioural & social sciences ☐ Ecological, evolutionary & environmental sciences

For a reference copy of the document with all sections, see nature.com/documents/nr-reporting-summary-flat.pdf

## Life sciences study design

All studies must disclose on these points even when the disclosure is negative.

**Sample size** Sample sizes were determined based on relevant literature and previous experimental experience.

**Data exclusions** No data were excluded.

**Replication** Unless otherwise stated, at least three biological replicates were applied for the experimental settings. The findings in this study were reproducible. Single-cell RNA-seq was performed with one biological replicate.

**Randomization** For both in vitro and in vivo experiments, cells or animals were randomly collected to different groups.

**Blinding** In vivo bioluminescence imaging and measurement of tumor sizes were performed by investigators without information on the allocation of groups. Data collection and analysis were not performed blind to the conditions of the experiments.

## Reporting for specific materials, systems and methods

We require information from authors about some types of materials, experimental systems and methods used in many studies. Here, indicate whether each material, system or method listed is relevant to your study. If you are not sure if a list item applies to your research, read the appropriate section before selecting a response.

### Materials & experimental systems

<table data-paragraph="241" data-source-pages="38" id="p241"><thead><tr><th scope="col">n/a</th><th scope="col">Involved in the study</th><th scope="col"></th></tr></thead><tbody>
<tr data-paragraph="242" data-source-pages="38" id="p242"><td class="check">☐</td><td class="check">☒</td><td>Antibodies</td></tr>
<tr data-paragraph="243" data-source-pages="38" id="p243"><td class="check">☐</td><td class="check">☒</td><td>Eukaryotic cell lines</td></tr>
<tr data-paragraph="244" data-source-pages="38" id="p244"><td class="check">☒</td><td class="check">☐</td><td>Palaeontology and archaeology</td></tr>
<tr data-paragraph="245" data-source-pages="38" id="p245"><td class="check">☐</td><td class="check">☒</td><td>Animals and other organisms</td></tr>
<tr data-paragraph="246" data-source-pages="38" id="p246"><td class="check">☒</td><td class="check">☐</td><td>Clinical data</td></tr>
<tr data-paragraph="247" data-source-pages="38" id="p247"><td class="check">☒</td><td class="check">☐</td><td>Dual use research of concern</td></tr>
<tr data-paragraph="248" data-source-pages="38" id="p248"><td class="check">☒</td><td class="check">☐</td><td>Plants</td></tr>
</tbody></table>

### Methods

<table data-paragraph="250" data-source-pages="38" id="p250"><thead><tr><th scope="col">n/a</th><th scope="col">Involved in the study</th><th scope="col"></th></tr></thead><tbody>
<tr data-paragraph="251" data-source-pages="38" id="p251"><td class="check">☒</td><td class="check">☐</td><td>ChIP-seq</td></tr>
<tr data-paragraph="252" data-source-pages="38" id="p252"><td class="check">☐</td><td class="check">☒</td><td>Flow cytometry</td></tr>
<tr data-paragraph="253" data-source-pages="38" id="p253"><td class="check">☒</td><td class="check">☐</td><td>MRI-based neuroimaging</td></tr>
</tbody></table>

## Antibodies

**Antibodies used** The following antibodies were used for flow cytometry:

anti-CD16/32 antibody (Biolegend, 101302, clone 93, 1:100)

anti-CD45 PerCP-Cy5.5 (Biolegend, 103132, clone 30-F11, 1:100)

anti-CD11b FITC (Biolegend, 101206, clone M1/70, 1:100)

anti-Ly6G PE (BD Biosciences, 551461, clone 1A8, 1:100)

anti-CXCR2 APC (Biolegend, 149311, clone SA044G4, 1:100)

anti-F4/80 APC (Biolegend, 123116, clone BM8, 1:100)

anti-CD80 PE (Biolegend, 104708, clone 16-10A1, 1:100)

anti-CD86 BV650 (Biolegend, 105036, clone GL-1, 1:100)

anti-CD206 PE-Cy7 (Biolegend, 141720, clone C068C2, 1:100)

anti-CD3 BV510 (Biolegend, 100234, clone 17A2, 1:100)

anti-CD4 FITC (Biolegend, 100406, clone GK1.5, 1:100)

anti-CD8a BV421 (Biolegend, 100738, clone 53-6.7, 1:100)

anti-CD44 PE (Biolegend, 103024, clone IM7, 1:100)

anti-CD62L APC (BD Biosciences, 553152, clone MEL-14, 1:100)

Flex-TTM Biotin H-2K(b) OVA Monomer (SIINFEKL) (Biolegend, 280051)

APC Streptavidin (Biolegend, 405207)

anti-CD15 PE (Biolegend, 301905, clone HI98, 1:100)

anti-CD14 FITC (Biolegend, 982502, clone M5E2, 1:100)

anti-CD68 BV421 (BD Biosciences, 564943, 1:100)

anti-Siglec-F BV421 (BD Biosciences, 565934, clone E50-2440, 1:100)

anti-Ly6C APC (Biolegend, 128016, clone HK1.4, 1:100)

anti-Mer BV711 (BD Biosciences, 747892, clone 108928, 1:100)

anti-CD64 A/B ALOATG BV786 (BD Biosciences, 741024, clone X54-5/7.1, 1:100)

anti-CD40 RY775 (BD Biosciences, 770324, clone 3/23, 1:100)

anti-CD101 PE-CYN7 (Thermo, 25-1011-80, clone Moushi101, 1:100)

human anti-CD14 PE (BD Biosciences, 555402, clone HI98, 1:100)

biotin anti-mouse Ly6G antibody (Biolegend, 127604, clone 1A8, 1:200)

biotin anti-mouse F4/80 antibody (BioLegend, 123106, clone, 1:200)

biotin anti-human CD14 antibody (BioLegend, 325623, clone HCD14, 1:200)

biotin anti-human CD15 antibody (Biolegend, 301913, clone HI98, 1:500)

biotin anti-human CD68 antibody (BioLegend, 333804, clone Y1/82A, 1:500)

The following primary antibodies were used for flow western blot:

Na+/K+-ATPase (Santa Cruz, sc-21712, 1:1000)

F-actin (absin, abs123596, 1:1000)

Ly6G (Cell Signaling Technology, 87048, 1:1000)

F4/80 (Cell Signaling Technology, 70076, 1:1000)

The following primary antibodies were used for IHC or IF:

anti-Ly6G antibody (Servicebio, GB11229-100, 1:200)

anti-Ly-6G Rabbit mAb (Abclonal, A22270, 1:400)

anti-F4/80 Rabbit mAb (Abclonal, A27257, 1:200)

anti-Histone H3 (citrulline R2 + R8 + R17) antibody (Abcam, ab281584, 1:1000)

anti-myeloperoxidase antibody (Abcam, ab208670, 1:100)

**Validation** All antibodies were validated, as indicated on the manufactures' websites.

## Eukaryotic cell lines

Policy information about cell lines and Sex and Gender in Research

**Cell line source(s)** MC38 (SCSP-5431), 4T1 (SCSP-5056), CT26 (SCSP-523) and THP-1 (SCSP-567) cells were purchased from the Cell Bank of the Chinese Academy of Sciences (Shanghai, China). HEK293 (CRL-1573) and HT-29 (HTB-38) cells were purchased from American Type Culture Collection (ATCC). MC38-Luc (ml-CC2075) were purchased from Shanghai Enzyme-linked Biotechnology Co., Ltd. Human neutrophils and monocytes were isolated from peripheral blood from healthy donors.

**Authentication** The cell lines were authenticated by corresponding vendors.

**Mycoplasma contamination** All cells used in the study were tested with no mycoplasma contamination.

**Commonly misidentified lines (See ICLAC register)** No commonly misidentified cell lines were used.

## Animals and other research organisms

Policy information about studies involving animals; ARRIVE guidelines recommended for reporting animal research, and Sex and Gender in Research

**Laboratory animals** C57BL/6 and BALB/c mice (6-10 weeks old) were purchased from China Three Gorges University (Yichang, China). 6-8 weeks old female NCG mice were purchased from GemPharmatech Co., Ltd (China).

**Wild animals** The study did not involved wild animals.

**Reporting on sex** The reported findings apply to both sexes. Sex-based analyses were not performed because they were not relevant to the study.

**Field-collected samples** The study did not involved samples collected from the field.

**Ethics oversight** All mouse experiments were performed according to the guidelines of Laboratory Animals Ethics of Huazhong University of Science and Technology (HUST) and approved by the Institutional Animal Care and Use Committee of HUST, with the assigned [2023] IACUC No. 4081.

Note that full information on the approval of the study protocol must also be provided in the manuscript.

## Plants

**Seed stocks** -

**Novel plant genotypes** -

**Authentication** -

## Flow Cytometry

### Plots

Confirm that:

☒ The axis labels state the marker and fluorochrome used (e.g. CD4-FITC).

☒ The axis scales are clearly visible. Include numbers along axes only for bottom left plot of group (a 'group' is an analysis of identical markers).

☒ All plots are contour plots with outliers or pseudocolor plots.

☒ A numerical value for number of cells or percentage (with statistics) is provided.

### Methodology

**Sample preparation** For cells cultured in vitro: Cells after being washed with PBS were resuspended in FACS buffer (PBS with 1% bovine serum albumin) containing specific antibodies. The dilution ratio and incubation length were according to the instructions of the antibody manufacturer. Next, cells were washed with FACS buffer and subjected to flow cytometry assays.

For cells digested from tumor tissues: Tumor tissues were digestied with 1 mg/mL type IV collagenase, 0.1 mg/mL hyaluronidase, and 0.1 mg/mL DNase for 90 min at 37 °C to obtain a single-cell suspension. Cells were stained with BD HorizonTM Fixable Viability Stain 700 to exclude dead cells and blocked with anti-CD16/32 antibody. Then cells were resuspended in FACS buffer containing specific antibodies. The dilution ratio and incubation length were according to the instructions of the antibody manufacturer. For further staining of CD206, cells were fixed and permeabilized, following by resuspension in FACS buffer containing anti-CD206 antibody. For cell counting with flow cytometry, cells were finally resuspended in FACS buffer containing certain volume of BioLegend Precision Count Beads™.

**Instrument** High Parameter Spectral Cell Analyzer ID7000 (Sony)

**Software** FlowJo v10.4

**Cell population abundance** The abundance of the relevant cell populations within post-sort fractions was determined by flow cytometry.

**Gating strategy** Generally, FACS gating was performed as follows: FSC/SSC -> Singlets -> Live cells (L/D Aqua negative) -> gating of interest. The cell populations were then analyzed based on the expression of markers or labeled dye. All the gating strategies are shown in extended data figures.

☒ Tick this box to confirm that a figure exemplifying the gating strategy is provided in the Supplementary Information.

nature portfolio | reporting summary · April 2023
