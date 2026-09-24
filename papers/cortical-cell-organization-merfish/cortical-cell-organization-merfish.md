### NEUROGENOMIC IMAGING

# Conservation and divergence of cortical cell organization in human and mouse revealed by MERFISH

Rongxin Fang1†, Chenglong Xia1†‡, Jennie L. Close2, Meng Zhang1, Jiang He1§, Zhengkai Huang1, Aaron R. Halpern1, Brian Long2, Jeremy A. Miller2, Ed S. Lein2, Xiaowei Zhuang1\*

The human cerebral cortex has tremendous cellular diversity. How different cell types are organized in the human cortex and how cellular organization varies across species remain unclear. In this study, we performed spatially resolved single-cell profiling of 4000 genes using multiplexed error-robust fluorescence in situ hybridization (MERFISH), identified more than 100 transcriptionally distinct cell populations, and generated a molecularly defined and spatially resolved cell atlas of the human middle and superior temporal gyrus. We further explored cell-cell interactions arising from soma contact or proximity in a cell type–specific manner. Comparison of the human and mouse cortices showed conservation in the laminar organization of cells and differences in somatic interactions across species. Our data revealed human-specific cell-cell proximity patterns and a markedly increased enrichment for interactions between neurons and non-neuronal cells in the human cortex.

1Howard Hughes Medical Institute, Department of Chemistry and Chemical Biology and Department of Physics, Harvard University, Cambridge, MA 02138, USA. 2Allen Institute for Brain Science, Seattle, WA 98109, USA. \*Corresponding author. Email: zhuang@chemistry.harvard.edu †These authors contributed equally to this work. ‡Present address: Department of Molecular and Cell Biology, University of California, Berkeley, CA 94720, USA. §Present address: Vizgen, Inc., 61 Moulton Street, Cambridge, MA 02138, USA.

The human cerebral cortex comprises billions of cells of distinct types (1). The spatial organizations and interactions of these cells play a critical role in shaping and maintaining various brain functions (2). For instance, interactions between neuronal and non-neuronal cells are essential for axonal conduction, synaptic transmission, and tissue homeostasis and are required for normal functioning of the brain (3, 4). Disruption of such cell-cell interactions contributes to various neurological disorders, such as autism (5), schizophrenia (6), and Alzheimer’s disease (7). Yet we have only a limited understanding of the organizations and interactions of different cell types in the human cortex.

Recent single-cell RNA sequencing (scRNA-seq) analysis has revealed a diversity of transcriptionally distinct cell populations in the human middle temporal gyrus (MTG) (8). Efforts that combine scRNA-seq with microdissection (8), and more recently in situ sequencing to target 120 genes (9), have revealed the laminar organization of these transcriptionally defined neuronal cell types—in particular, the excitatory neurons—in the human MTG. These studies, however, did not elucidate the spatial relationship between cell types at high resolution, and a systematic characterization of cell-cell interactions among this high diversity of cell types is still lacking. Single-cell transcriptomics and epigenomics analyses have also provided rich insights into the evolution of cellular diversity and molecular signatures of cell types in the cortices of mice, marmosets, and humans (8, 10, 11), but how the spatial relationship and interactions between different cell types vary across species remains largely unclear.

## Single-cell transcriptome imaging of the human cortex

![Figure_1](figures/Figure_1.png)


Fig. 1. Spatially resolved single-cell transcriptome profiling of the human cortex by MERFISH. (A) Schematic of 4000-gene MERFISH measurements of the human MTG and STG using a 48-bit error-correcting code. DAPI, 4′,6-diamidino-2-phenylindole; polyA, polyadenylate; HW, Hamming weight; HD, Hamming distance. (B) Example MERFISH images. (Left) MERFISH image of a single field of view, with maximum projection across all 48 bits. (Middle) Zoomed-in view of the boxed region in the left panel. (Right) Decoded RNA molecules of the region shown in the middle panel. Scale bars indicate the real size of the sample before expansion. (C) Cell type classification of the MTG and STG from MERFISH data and the expression of a subset of marker genes. EXC, excitatory neurons; INH, inhibitory neurons; ASC, astrocytes; MGC, microglial cells; OGC, oligodendrocytes; OPC, oligodendrocyte progenitor cells; ENDO, endothelial cells; MURAL, mural cells; IT, intratelencephalic-projecting neurons; ET, extratelencephalic-projecting neurons; NP, near-projecting neurons; CT, cortico-thalamic projecting neurons. The size and color of each dot correspond to the percentage of cells expressing the gene in each cluster and the average normalized expression level, respectively. (D) Proportions of excitatory neurons, inhibitory neurons, and major subclasses of non-neuronal cells in human MTG and STG and four mouse cortical regions (MOp, VIS, AUD, and TEa). (E) Proportion of subclasses of excitatory neurons (left), IT neurons (middle), and inhibitory neurons (right) in human MTG and STG and the four mouse cortical regions.

Single-cell transcriptome imaging allows in situ gene expression profiling of individual cells and, hence, high-resolution spatial mapping of cell type organization in complex tissues. Here we describe single-cell transcriptome imaging of the human brain performed with multiplexed error-robust fluorescence in situ hybridization (MERFISH) (12). We carried out MERFISH measurements of the human MTG and superior temporal gyrus (STG) from fresh-frozen neurosurgical and postmortem brain samples, targeting 4000 genes (Fig. 1A). These genes included 764 differentially expressed marker genes in cell clusters derived from single-nucleus SMART-seq data of the MTG (8) and additional expressed genes that were largely randomly selected to increase the gene coverage. This allowed us to include potential marker genes not identified in the SMART-seq data, as well as functionally important genes such as ligands and receptors. To overcome the high autofluorescence background in human tissues due to lipofuscin, we photobleached the samples with light-emitting diode arrays (13) before MERFISH imaging. We then used expansion microscopy (14) to reduce the molecular crowding associated with imaging a large number of genes (15, 16).

![Figure_S1](figures/Figure_S1.png)


Fig. S1. Cell segmentation based on DAPI and polyA RNAs signals. (A) The schematic of 3D cell segmentation. Cell boundaries were first identified in each z-plane separately using deep learning-based segmentation algorithm (Cellpose) (47). The centroids of each 2D segmentations were connected between z-planes if their distance in xy was smaller than 2 μm. The connected centroids represent the same cell sampled in different z-planes. Cells that did not appear in at least three consecutive z-planes were likely due to segmentation errors and were filtered out. (B) Segmentation of cells with DAPI and polyA RNA co-stains in a single field-of-view. DAPI and polyA RNA images of the field-of-view are shown in the left and middle panels, respectively, and the right panel shows the segmentation boundaries for each cell and each nucleus marked in yellow and green, respectively.


![Figure_S2](figures/Figure_S2.png)


Fig. S2. Reproducibility of MERFISH data between replicates of human samples. (A) The scattered plots of the RNA copy number per nucleus for individual genes detected in the 4,000-gene MERFISH measurements between two example MTG slices of the same individual (left) and between MTG slices from two different individuals (right). H18.06.006: Male, 36 years old. H22.26.401: Male, 32 years old. (B) Same as (A) but for STG instead of MTG. H19.30.001: Male, 29 years old. H20.30.001: Male, 42 years old. (C) The average RNA copy number per nucleus for individual genes detected in the 4,000-gene MERFISH measurements of the neurosurgical MTG samples versus that of the postmortem STG samples. r stands for the Pearson correlation coefficient.


![Figure_S3](figures/Figure_S3.png)


Fig. S3. Correlation between MERFISH data and bulk RNA sequencing data. (A-B) The RNA copy number per nucleus for individual genes detected in the 4,000-gene MERFISH measurements of the MTG (A) and STG (B) samples versus the FPKM from bulk RNA-seq. r stands for the Pearson correlation coefficient.

Individual RNA molecules were identified and assigned to segmented cells to determine the single-cell expression profiles (Fig. 1B and fig. S1). We imaged five tissue sections from neurosurgical MTG samples (from two male individuals, 36 and 32 years old) and five sections from postmortem STG samples (from two male individuals, 29 and 42 years old). MERFISH expression data showed excellent reproducibility between replicates (fig. S2, A and B); high correlation between neurosurgical MTG and postmortem STG samples, albeit with a lower total transcript count in the latter, likely due to RNA degradation (fig. S2C); and high correlation with bulk RNA sequencing data (fig. S3).

![Figure_S4](figures/Figure_S4.png)


Fig. S4. Comparison of 4,000-gene and 250-gene MERFISH data. The average RNA copy number per nucleus for individual genes detected in 4,000-gene measurements are compared to that in the 250-gene measurements for the 250 genes that are shared in both measurements. (A) For the MTG samples (H18.06.006). (B) For the STG samples (H19.30.001). r stands for the Pearson correlation coefficient. Only donors measured with both 4,000-gene and 250-gene experiments on expanded sections are considered here.

To test whether the molecular crowding associated with imaging 4000 genes caused substantial reduction in the detection efficiency, we performed MERFISH imaging on 250 of the 764 marker genes (in two expanded tissue sections for detection efficiency assessment and in three additional unexpanded sections to increase the number of cells imaged). The detection efficiency of the 4000-gene measurements was, on average, ~57% of that of the 250-gene measurements on expanded sections, with high correlation between the two measurements (fig. S4).

## Cell type classification of the human cortex

![Figure_S5](figures/Figure_S5.png)


Fig. S5. Identification of inhibitory and excitatory neurons and non-neuronal cells by MERFISH and SMART-seq. (A) UMAP visualization of inhibitory and excitatory neurons and major subclasses of non-neuronal cells identified by 4,000-gene MERFISH data, colored by cell types (left) and donors (right). (B) UMAP visualization of cells from the previously reported SMART-seq data (8). (C) Heatmap and (D) violin plot showing the expression of marker genes for the major subclasses of cells described in (A-B) identified in MERFISH and SMART-seq data.

We used single-cell expression profiles derived from the 4000-gene MERFISH data to identify transcriptionally distinct cell populations. First-level clustering detected excitatory and inhibitory neurons, as well as major subclasses of non-neuronal cells such as microglia, astrocytes, oligodendrocytes, oligodendrocyte progenitor cells (OPCs), endothelial cells, and mural cells, as characterized by the marker genes identified by SMART-seq (8) (fig. S5).

![Figure_S6](figures/Figure_S6.png)


Fig. S6. Identification of inhibitory and excitatory neuronal clusters by MERFISH and SMART-seq separately. (A) UMAP visualization of inhibitory (top) and excitatory (bottom) neuronal clusters identified by 4,000-gene MERFISH. (B) UMAP visualization of inhibitory (top) and excitatory (bottom) neuronal clusters identified by SMART-seq. (C) Correspondence between the clusters determined by MERFISH and the clusters determined by SMART-seq for inhibitory (top) and excitatory (bottom) neuronal clusters. The clusters were determined by the Single-Cell Consensus Clustering method (53). To assess the correspondence between MERFISH and SMART-seq clusters, a k-nearest neighbor classifier was trained using the MERFISH dataset and used to predict a MERFISH cluster label for each cell in the SMART-seq dataset. Cells were grouped based on their SMART-seq cluster identity, and the fraction of cells from a given SMART-seq cluster that were predicted to have each MERFISH cluster label were plotted.


![Figure_S7](figures/Figure_S7.png)


Fig. S7. Identification of inhibitory and excitatory neuronal clusters and non-neuronal clusters. (A-B) UMAP visualization of excitatory (A) and inhibitory (B) clusters identified by integrated analysis of the 4,000-gene MERFISH (all MTG and STG sections) and SMART-seq data. Cells were colored by the cluster labels (left) or different technological platforms (right). (C) UMAP visualization of non-neuronal clusters identified by 4,000-gene MERFISH data from neurosurgical MTG sections. (D) Cell-type contributions from the four donors. The percentage of cells in each subclass that are from individual donors are shown. We note that some of the samples did not cover the entire cortical depth from L1 to white matter, and hence exhibited variations in contributions across different subclasses. In addition, L5 ET, L5/6 NP, L6 CT and L6b are low abundance cell types and hence could have higher variations due to lower statistics. (E) The cell number for each individual subclass identified in the MTG samples versus STG samples.

We then performed separate clustering analyses of inhibitory and excitatory neurons from the MERFISH data, which corresponded closely with those independently determined from the SMART-seq data (fig. S6). To combine information from both datasets, we performed integrated analysis of MERFISH and SMART-seq data (fig. S7, A and B). This analysis classified inhibitory neurons into four subclasses (denoted by marker genes SST, VIP, PVALB, and LAMP5, respectively) and excitatory neurons into nine subclasses (L2/3 IT, L4/5 IT, L5 IT, L6 IT, L6 IT CAR3, L5 ET, L5/6 NP, L6 CT, and L6b), with most subclasses further subdivided into multiple clusters (Fig. 1C). Because non-neuronal cells were depleted from the SMART-seq dataset (8), we identified clusters within individual subclasses of non-neuronal cells from the 4000-gene MERFISH data alone (Fig. 1C and fig. S7C). Altogether, we identified a total of 125 transcriptionally distinct cell populations in the human MTG and STG—29 excitatory, 39 inhibitory, and 57 non-neuronal clusters (Fig. 1C and fig. S7)—revealing not only a high diversity of neurons but also a high diversity of non-neuronal cells in the human cortex. To include the 250-gene data for downstream analysis, we performed supervised classification to predict their cell type labels (at the cluster level for neurons and the subclass level for non-neuronal cells) on the basis of annotations from the 4000-gene data.

## Cell compositions of the human and mouse cortices

Quantitative analysis of the cell composition using the MERFISH data showed that the human MTG and STG (white matter excluded) were composed of 26% excitatory neurons, 11% inhibitory neurons, and 63% non-neuronal cells (Fig. 1D). The excitatory neurons were predominantly intratelencephalic (IT) neurons (~93%), with only a small fraction of non-IT neurons (L6 CT, L5 ET, L5/6 NP, and L6b cells) (Fig. 1E, left). The IT neurons were subdivided into 46% L2/3 IT, 18% L4/5 IT, 19% L5 IT, 13% L6 IT, and 4% L6 IT CAR3 cells (Fig. 1E, middle). The inhibitory neurons were composed of 13% LAMP5, 26% PVALB, 30% SST, and 31% VIP cells (Fig. 1E, right).

![Figure_S8](figures/Figure_S8.png)


Fig. S8. MERFISH imaging and cell type identification of the mouse cortex. (A) Schematic of a mouse coronal section that contains the cortical regions for MERFISH imaging based on the Allen Common Coordinate Framework (CCFv2). (B) Mosaic DAPI image of the cortical region that contains the visual cortex (VIS), auditory cortex (AUD), temporal association area (TEa), and adjacent areas imaged by MERFISH. (C) The inhibitory and excitatory neurons and major subclasses of non-neuronal cells identified by integrated analysis of MERFISH and SMART-seq data. Cells were colored by subclasses (left) or technological platforms (right). (D) Dot plot displaying the expression of canonical marker gene in the major cell types shown in (C) for the SMART-seq (left) and MERFISH (right) data. The size and color shade of the dots corresponds to the percentage of cells expressing the indicated gene in each cluster and the average expression level, respectively. (E-F) The excitatory (E) and inhibitory (F) neuronal clusters identified by integrated analysis of the MERFISH and SMART-seq data. Cells were colored by cluster labels (left) or technological platforms (right).

Next, we compared cell composition in human and mouse cortices. The human STG contains the auditory cortex, whereas the human MTG does not have a counterpart in mice, with the mouse temporal association area (TEa) considered to be the closest ortholog. We thus considered two MERFISH datasets that cover several regions of the mouse cortex: (i) our recently reported 258-gene MERFISH dataset of the primary motor cortex (MOp) (17) and (ii) a dataset generated from additional MERFISH experiments on a more posterior part of the mouse cortex, containing the visual cortex (VIS), auditory cortex (AUD), and TEa (fig. S8) using a similar gene panel and experimental protocol as for the MOp (17). Similar cell compositions were observed across these different mouse cortical regions (Fig. 1, D and E).

However, the cell composition of the human MTG and STG was substantially different from that of the mouse cortical regions. We observed a lower proportion of excitatory neurons and a higher proportion of glial cells (including astrocytes, oligodendrocytes, OPCs, and microglia) in the human cortex (Fig. 1D). The glia-to-neuron ratio was 1.4, consistent with results from various human cortical regions determined by other cell-counting methods (18, 19) and five times the ratio observed in mice (Fig. 1D) (17, 20). The excitatory-to-inhibitory neuron ratio was 2.3 in humans, in line with recent independent measurements (9, 11) and one-third of the ratio observed in mice (Fig. 1D) (17, 20).

Among the excitatory neurons, the non-IT neuron proportion dropped from 29% in mice to 7% in humans (Fig. 1E, left), consistent with recent observations that L5 ET and L6 CT are less abundant in primates than in mice (11). The dominance of IT neurons in humans suggests an increased emphasis of intracortical communications. For inhibitory neurons, we observed a decrease in the proportion of PVALB neurons and an increase in the proportion of VIP neurons in humans relative to mice (Fig. 1E, right). In behaving animals, VIP interneurons regulate inhibition of excitatory neurons through inhibition of other interneurons, and such disinhibition facilitates modulation of sensory response and network dynamics by behavioral state and learning (21). The observed increase in VIP interneuron proportion thus suggests a potential mechanism for the enhanced capability of state-dependent sensory processing and learning-related neuronal dynamics in humans.

## Spatial organizations of cells in the human and mouse cortices

![Figure_2](figures/Figure_2.png)


Fig. 2. Laminar organization of cell types in the human and mouse cortices. (A) Spatial maps of subclasses of excitatory neurons, inhibitory neurons, and glial cells determined by MERFISH in a human MTG slice and a mouse slice containing VIS, AUD, and TEa. Indicated subclasses are shown in colors; other cells are in gray. (B) Cortical-depth distribution of excitatory (top), inhibitory (middle), and non-neuronal (bottom) clusters in the human MTG. The dashed lines mark the approximate layer boundaries. WM, white matter.


![Figure_S9](figures/Figure_S9.png)


Fig. S9. Cortical-depth distributions of excitatory, inhibitory, and non-neuronal clusters in the human STG. Top: Excitatory neuronal clusters. Middle: Inhibitory neuronal clusters. Bottom: Non-neuronal clusters. The dashed grey lines mark the approximate layer boundaries. WM: white matter. The cortical-depth distributions of clusters with fewer than 10 cells (ASC xi, MGC ix, ENDO x, and MURAL iv) are not depicted. Only tissue sections that had a relatively completed coverage of the cortical depth from L1 to WM were included in the analysis here and in other cortical-depth distribution figures (Figs. 2B, 3C and fig. S10), as well as in the cell-composition figures (Fig. 1, D and E). Even in these sections, L1 and WM tended to be incomplete and hence the distributions in L1 and WM (in this and other cortical-depth distribution figures) could be affected by the incompleteness of these layers. For the non-neuronal cell distributions, only 4,000-gene MERFISH datasets were considered because the 250-gene data only classified cells at the subclass level.


![Figure_S10](figures/Figure_S10.png)


Fig. S10. Comparison of cortical-depth distributions of neuronal and non-neuronal subclasses between human and mouse. Top: Cortical-depth distributions of different subclasses of cells in the human MTG and STG. Bottom: Cortical-depth distributions of different subclasses of cells in the mouse cortex.


![Figure_S11](figures/Figure_S11.png)


Fig. S11. Cortical-depth distributions of the neuronal clusters in different mouse cortical areas. (A) Excitatory neuronal clusters. (B) Inhibitory neuronal clusters. The cortical-depth distributions of clusters with fewer than 10 cells are not depicted.

In situ identification of cell types by MERFISH allowed us to map their spatial organizations. In humans, we observed a laminar organization of IT neurons across the cortical depth, whereas other excitatory neurons (including L5 ET, L5/6 NP, L6 CT, and L6b) were populated mostly in the deep layers (Fig. 2 and figs. S9 and S10), as expected (8, 9, 22). Among inhibitory neurons, VIP and LAMP5 were enriched in the upper layers (L1 to L3), whereas PVALB and SST were more broadly distributed across the layers (Fig. 2 and figs. S9 and S10), consistent with previous observations (8, 9, 22). At the cluster level, inhibitory neurons also adopted a laminar organization, with many inhibitory clusters primarily restricted to one cortical layer or even a subportion of a layer (Fig. 2B, middle, and fig. S9), enriching and refining the knowledge of layer-restricted inhibitory neuron distributions (8). These spatial organizations of neurons were largely similar to those observed in the mouse cortex (figs. S10 and S11) (17).

![Figure_3](figures/Figure_3.png)


Fig. 3. Cortical-depth distributions of L6b, L4/5 IT, and excitatory-to-inhibitory neuronal ratio. (A and B) Spatial maps of L6b (A) and L4/5 IT (B) neurons in a human MTG slice (top), a human STG slice (upper middle), a VIS-containing region in a mouse slice (lower middle), and an AUD-containing region in a mouse slice (bottom). (C) Normalized cortical-depth distributions of excitatory (EXC) and inhibitory (INH) neurons, E:I ratio (i.e., the ratio of excitatory to inhibitory neurons), and E:I ratio z score in human (top) and mouse (bottom) cortices.

Despite the overall conservation of laminar organization, we also found differences between humans and mice for some neuronal cell types. For instance, the L6b neurons were broadly dispersed in L6 and extended into L5 and white matter in the human MTG and STG, whereas in mice L6b formed a thin layer at the bottom of L6 (Fig. 3A), consistent with previous findings (22, 23). The L4/5 IT neurons formed a dense and thin layer in the human MTG and STG, giving rise to a substantially higher density of excitatory neurons in L4 (Fig. 3, B and C, top). By contrast, the density of excitatory neurons in the mouse cortex was more uniform across L2/3 to L6 (Fig. 3C). L4 is known to vary between different cortical regions, so whether this difference is region- or species-specific remains an open question, although the several mouse cortical regions that we examined exhibited a similar density profile. We also observed a different cortical-depth dependence for the excitatory-to-inhibitory neuron ratio between humans and mice (Fig. 3C).

Non-neuronal cells also exhibited laminar organization in the human cortex. Oligodendrocytes were enriched in the deeper layers and white matter and depleted in the upper layers (L1 to L3) (fig. S10) (9). Although astrocytes, microglia, OPCs, endothelial cells, and mural cells were dispersed across all cortical layers at the subclass level (fig. S10), these cell types exhibited laminar organization at the cluster level (Fig. 2B, bottom). For example, the ASC i cluster was localized in L1, likely representing interlaminar astrocytes (24); ASC ii was enriched in L1 and L2/3; ASC iii and ASC iv were enriched in L2/3 and L4; ASC v to ix were dispersed across L2 to L6; and ASC x and xi were enriched in L6 and white matter (Fig. 2B, bottom), improving our understanding of astrocyte diversity and organization (8, 25, 26). Similarly, nearly all non-neuronal subclasses exhibited a gradually evolving cell composition across the cortical depth (Fig. 2B, bottom).

## Cell-cell interactions in the human and mouse cortices

![Figure_4](figures/Figure_4.png)


Fig. 4. Cell type-specific cell-cell interactions in the human and mouse cortices. (A) Spatial map of excitatory neurons, inhibitory neurons, and six major subclasses of non-neuronal cells in a human MTG slice (left) and a zoomed-in view of the boxed region (right). Colored shapes are cell nuclei segmentations. (B) Enrichment map of pairwise soma contact or proximity for subclasses of cells in human (left) and mouse (right) cortices. Dot color indicates the fold change between the observed frequency of soma contact or proximity and the average expected frequency from the spatial permutations that disrupt the spatial relationship between neighboring cells (fig. S13). Dot size indicates the significance level of the enrichment. False discovery rate (FDR): P value determined with upper-tailed z test and adjusted to FDR by the Benjamini-Hochberg (BH) procedure. (C) Distributions of the nearest-neighbor distances from cells in individual subclasses to cells in the same subclass ("to self"; red) or other subclasses ("to other"; blue) in human (top) and mouse (bottom) cortices. FDR: P value determined with the Wilcoxon rank-sum one-sided test and adjusted to FDR by the BH procedure.


![Figure_S12](figures/Figure_S12.png)


Fig. S12. Probing soma contact or proximity by centroid distance between cells. (A) Schematic for soma contact or proximity determination with a distance threshold between the centroid positions of neighboring cells. We used 15 μm as the distance threshold, which is close to soma sizes of both human and mouse samples, and we considered neighboring cells with distance smaller than 15 μm as being in contact or proximity. (B) Left and Middle: Soma sizes of different subclasses of cells in the human (left) and mouse (middle) cortex. Right: Human-to-mouse ratio of soma sizes in different subclasses. In the box plot, midline is the median, box edges are 75th and 25th percentiles, and whiskers indicate 1.5 times the interquartile range. Soma diameter for each cell was determined by first identifying the z plane in which a cell has the largest area size and then calculating \(2 \times \sqrt{\mathit{area} / \pi}\) as a proxy to the soma diameter. (C) Mean density of cells in the multiple human and mouse cortical regions examined. (D) Distributions of the centroid distances between nearest-neighbor cells in the human (left) and mouse (right) cortex.


![Figure_S13](figures/Figure_S13.png)


Fig. S13. Spatial permutations that disrupt the relationship between neighboring cells while preserving the laminar distribution and local density of each cell type. (A) Schematic of spatial permutation test that determines the significance of soma contact or proximity enrichment between cell types. Two cells were considered in contact or proximity if their nucleus centroids were within 15 μm in the imaging plane. Contact or proximity frequency between any two cell types was determined as the observed frequency. Then, spatial localization of each cell was randomized within a radius of 100 μm, unless otherwise mentioned. Expected contact or proximity frequency between any two cell types was determined in each permutation and such permutation was performed 1,000 times to obtain the distribution of expected contact or proximity frequencies. The significance of the enrichment of observed contact or proximity frequency over expected frequency was calculated by comparing the observed frequency with the distribution of the expected frequencies using one-tailed Z-test and P-values were corrected to FDR (false discovery rate) using Benjamini-Hochberg Procedure. (B) Spatial map of L2/3 IT cells in a human MTG slice. (Left) Measured spatial map. (Middle and right) Two example spatial maps after the spatial permutations described in (A). (C) Cortical depth distributions of L2/3 IT cells (light blue) and other cells (light red) in the human MTG slice shown in (B). (Left) Measured cortical depth distributions. (Middle and right) Cortical depth distributions after the two example spatial permutations as described in (A).


![Figure_S14](figures/Figure_S14.png)


Fig. S14. The effect of permutation radius on soma contact or proximity enrichment analysis. (A) Spatial map of a human MTG slice (top) and a VIS-containing region in a mouse cortex slice (bottom) (permutation radius = 0) followed by examples of spatial maps after spatial permutations with different permutation radius ranging from 35 μm to 150 μm. Excitatory neurons were colored by their subclass labels and other cells were shown in grey. (B) Pairwise soma contact or proximity enrichment map for subclasses of cells in human (up) and mouse (bottom) cortex shown in dot plots for different permutation radius from 35 μm to 150 μm. The similarity between enrichment maps obtained with different permutation radii indicates the robustness of the permutation results.


![Figure_S15](figures/Figure_S15.png)


Fig. S15. The effect of cell density on soma contact or proximity enrichment analysis. (A) Pairwise soma contact or proximity enrichment map for subclasses of cells in the mouse cortex down-sampled to different cell densities. From left to right: without down-sampling, with down-sampling to 70% and 30% of the original density. The latter case has a similar cell density to the human cortex. (B) Pairwise soma contact or proximity enrichment map for simulated data without cell-cell interactions at different cell densities. The simulation includes 20 cell types, approximately the number of observed subclasses of cells in the human and mouse cortex. We simulated cells with random spatial distributions (no cell-cell interactions) at densities in the range of 625 - 2,500 cells/mm2, the lower and upper bounds of which are similar to the cell densities in the human and mouse cortex, respectively. (C) As in (B) but with cell-cell interactions imposed between two cell types A and B: 5% of cells from cell type A interacting with 5% of cells from cell type B, while the remaining cells are randomly distributed.

High-resolution MERFISH measurements of the spatial relationship between cells allowed us to predict cell-cell interactions arising from somatic contact or paracrine signaling (27, 28), which can be inferred from soma contact or proximity that occurred at a higher frequency than random chance. Our MERFISH images showed frequent somatic contact or proximity between cells (Fig. 4A and fig. S12, A and B). Although the cell density in the human cortex was one-third of that in mice (fig. S12C), the median centroid distance between nearest-neighbor cells in humans was nearly identical to that in mice and comparable to the mean soma size (fig. S12, B and D), suggesting that specific mechanisms may exist to maintain or enhance cell-cell interactions in the expanded human cortex. To examine whether these potential cell-cell interactions were cell type specific, we considered cell types at the subclass level and calculated the frequency at which soma contact or proximity, determined on the basis of centroid distance (fig. S12A), was observed between two subclasses of cells. We then determined whether this frequency was significantly greater than random chance, thus reflecting an enrichment, by comparing the observed frequency with the expected frequencies from random spatial permutations that disrupted the spatial relationship between neighboring cells while preserving the local density of each cell type (figs. S13 to S15).

![Figure_S16](figures/Figure_S16.png)


Fig. S16. Pairwise soma contact or proximity enrichment map for subclasses of cells in the human MTG and STG. (A) MTG. (B) STG. The color and size of the dot are as describe in Fig. 4B.


![Figure_S17](figures/Figure_S17.png)


Fig. S17. Pairwise cell-cell contact enrichment map determined using segmented cell boundaries. (A) Schematic for soma contact determination using segmented cell boundaries. (B) Pairwise soma contact enrichment map for subclasses of cells in the human cortex. (C) Pairwise soma contact enrichment map for subclasses of cells in the mouse cortex. The color of the dots indicates the fold change between the observed frequency of soma contact and the average expected frequency from the spatial permutations that disrupt the spatial relationship between neighboring cells (fig. S13). The size of the dots indicates the significance level of the enrichment. FDR: P-value determined with upper-tailed Z-test and adjusted to FDR by the BH procedure.

We observed cell type–specific patterns for soma contact or proximity enrichment in the human cortex that were different from those in the mouse cortex (Fig. 4B and fig. S16). Similar human-mouse differences were observed when we used segmented cell boundaries instead of distances between cell centroids to determine contacting cell pairs (fig. S17). Inhibitory neurons and some deep-layer excitatory neurons in humans showed a tendency to form contacting or proximity pairs among cells within the same subclass (Fig. 4B, left, and fig. S17). These results were further supported by examining the distances from individual neurons to their nearest neighbors in the same or different types (Fig. 4C, top). This tendency was also observed in mice but to a lesser degree for some neuronal types (Fig. 4, B and C), consistent with the previous observation that inhibitory neurons in mice tend to form intrasubtype nearest-neighbor pairs (29). Some non-neuronal cell types also exhibited such tendency for intratype soma proximity, but with noticeable differences between humans and mice. For example, we observed enrichment for soma contact or proximity among astrocytes in humans but not in mice (Fig. 4B and fig. S17). It has been shown that the processes of neighboring astrocytes intermingle substantially more in humans than in mice (25, 26, 30). Whether these observations are related to our findings here remains an open question.

![Figure_5](figures/Figure_5.png)


Fig. 5. Interactions between glial and vascular cells and between glial cells and neurons in the human and mouse cortices. (A) Spatial map of subclasses of cells in a human STG slice. (Top right) Zoomed-in view of boxed region i. A blood vessel with juxtaposed glial cells is indicated by a dashed line. (Middle right) Zoomed-in view of boxed region ii. Multiway contacts between neurons and oligodendrocytes and/or OPCs are indicated by dashed lines. (Bottom right) Zoomed-in view of boxed region iii. Contacting pairs of neurons and microglia are indicated by dashed lines. Colored and gray shapes are cell nuclei segmentations. (B) Average numbers of microglia, oligodendrocytes, OPCs, and astrocytes adjacent to each identified blood vessel in humans (blue) and mice (orange). Error bars denote SDs (n = 3415 vascular structures). \*FDR < 1 × 10−3 (as determined in Fig. 4B). (C) Significance level of multiway contacts between neurons and oligodendrocytes and/or OPCs in human (blue) and mouse (orange) cortices. The significance level was determined by comparing the observed contact frequency with the expected frequencies from spatial permutations as described in fig. S13. FDR: P values determined with an upper-tailed Z test and adjusted to FDR by the BH procedure. (D) Ratio between observed contact frequency and expected contact frequency (from spatial permutations) between microglia and L2/3 IT, L4/5 IT, L5 IT, L6 IT, and inhibitory neurons in humans (left) and mice (right). In each box plot, the midline is the median, box edges are the 75th and 25th percentiles, and whiskers extend 1.5 times the interquartile range. \*FDR < 1 × 10−3 (as determined in Fig. 4B). (E) Enrichment of ligand-receptor pairs in contacting microglia and IT neurons. The color and size of the dots respectively correspond to the fold change and significance level of the observed ligand-receptor scores over their expected values. FDR was determined as indicated for (C).


![Figure_S18](figures/Figure_S18.png)


Fig. S18. Identification of vascular structures. (A) (Left) Spatial map of vascular cells in a human MTG slice. (Right) Identified clusters of vascular cells in the slice. Line-shaped vascular structures, presumably blood vessels, were identified based on the density of the vascular cells and shown in colors. A k-nearest neighbor (KNN) graph was created between vascular cells in which each node represents a vascular cell, and an edge was drawn between two nodes if their distance was within 40 μm in the imaging plane. We next identified connected components in the KNN graph and components with cells fewer than six were filtered out. (B) As in (A) but for a mouse slice that contained the VIS, AUD and TEa.

A notable difference between humans and mice was observed for glial-vascular interactions. The human, but not mouse, cortex exhibited enrichment for soma contact or proximity between glial and vascular cells (Fig. 4B and fig. S17). MERFISH images showed that the cell bodies of oligodendrocytes and microglia were often clustered around vascular structures formed by endothelial and mural cells (Fig. 5A). These observations are corroborated by a recent electron microscopy study (30), which showed that oligodendrocyte and microglial cell bodies are adjacent to blood vessels, whereas astrocytes contact blood vessels primarily with their end feet but not cell bodies. Quantifications of MERFISH images showed that more microglia and oligodendrocytes, but not astrocytes, formed somatic contacts with blood vessels in humans than in mice (Fig. 5B and fig. S18).

Cross-species differences in cell-cell interactions were also observed between neurons and glial cells—in particular, oligodendrocytes and microglia. We observed substantial enrichment for soma contact or proximity between neurons and oligodendrocytes, including both mature oligodendrocytes and OPCs, in humans (Fig. 4B and fig. S17). Although somatic contacts between neurons and oligodendrocytes were also observed in mice and could represent bona fide interactions, the frequency of such events did not significantly exceed that expected from random chance. Moreover, a single neuron often formed contacts with several oligodendrocytes and OPCs in humans, whereas such multiway contacts were not enriched above random chance in mice (Fig. 5, A and C).

![Figure_S19](figures/Figure_S19.png)


Fig. S19. Different levels of soma interactions between two different subpopulations of OPCs and neurons. (A) Normalized expression level of GAD1, GAD2 and SLC32A1 in subclasses of inhibitory neurons and glial cells in human MTG and STG determined by SMART-seq (top) and by 4,000-gene MERFISH (bottom). (B) Spatial maps of the excitatory neurons, inhibitory neurons, and GAD1-positive OPCs in an example region from a human MTG slice. Contacting OPCs and neurons are highlighted by dash line. (C) The log2 (fold change) of the contact frequency between GAD1-positive OPC and other cell types over the contact frequency between GAD1-negative OPC and other cell types.

In humans, among OPCs, a specific subpopulation exhibited a higher tendency to contact neurons. Our analyses of both MERFISH and SMART-seq data (8) showed that ~50% of the OPCs expressed glutamate decarboxylase 1 (GAD1), a gene encoding an enzyme that synthesizes γ-aminobutyric acid (GABA), whereas glutamate decarboxylase 2 (GAD2) and the GABA transporter gene VGAT (SLC32A1) were not expressed in OPCs (fig. S19A). Compared with GAD1-negative OPCs, GAD1-positive OPCs contacted neurons at a higher frequency (fig. S19, B and C).

Finally, our data revealed differences in microglia-neuron interactions in humans and mice. In the human MTG and STG, microglia were frequently juxtaposed with neurons (Fig. 5A), likely representing satellite microglia (31). In addition, these satellite microglia exhibited a greater degree of enrichment for soma contact with or proximity to excitatory neurons as opposed to inhibitory neurons (Fig. 4B, left; fig. S17; and Fig. 5, A and D). Moreover, among excitatory IT neurons, the tendency to contact microglia decreased with cortical depth (Fig. 5D). By contrast, no significant enrichment in microglia-neuron contact was observed in the mouse cortex (Fig. 4B, fig. S17, and Fig. 5D).

![Figure_S20](figures/Figure_S20.png)


Fig. S20. Enrichment of ligand-receptor pairs in contacting microglia and IT neurons measured by single-molecule FISH (smFISH). (A) Enrichment of the ten ligand-receptor pairs shown in Fig. 5E in contacting microglia and IT neurons measured by smFISH. The color and size of the dots correspond to the fold change and significance level of the observed ligand-receptor enrichment scores over their expected values. To probe ligand-receptor enrichment in a cell-type specific manner with smFISH, we used SELPLG to mark microglia and SLC17A7 to mark excitatory neurons, and characteristic layer morphology (i.e. L4 has a higher cell density than other layers; L1 has no excitatory neurons) to demarcate L2/3 and L4 approximately. Since in L2/3 and L4, essentially all (>98%) excitatory neurons are IT neurons, we did not use additional marker genes to mark IT neurons. This approach allowed us to identify L2/3 IT and L4/5 IT neurons in the smFISH data. We did not consider L5 and L6 excitatory neurons in the smFISH experiments. (B) Corresponding MERFISH results for the ten ligand-receptor pairs in contact microglia and IT neurons. Reproduced from Fig. 5E with only results for L2/3 IT and L4/5 IT neurons shown to facilitate comparison with the smFISH results.

Furthermore, we identified ligand-receptor pairs enriched in contacting pairs of microglia and IT neurons from the MERFISH data (Fig. 5E), further validated by single-molecule FISH measurements (fig. S20). Among these, several ligands and receptors are genetically associated with neurodegenerative diseases (Fig. 5E)—for instance, alpha-2-macroglobulin (A2M) is genetically associated with Alzheimer’s disease (32), low-density lipoprotein receptor-related protein 1 (LRP1) is a master regulator of tau uptake and spread (33), and neurexin (NRXN1/3) is implicated in autism (34).

## Discussion

In this study, we demonstrated 4000-gene MERFISH imaging of human brain tissues. Our MERFISH images enabled in situ identification of >100 neuronal and non-neuronal cell populations and comprehensive mapping of the spatial organization of these cells in the human MTG and STG, resulting in a molecularly defined and spatially resolved cell atlas with high granularity. The cell composition in these human cortical regions differed markedly from that observed in several mouse cortical regions. The spatial organization of cells showed both common and divergent features between humans and mice. Although we cannot exclude the possibility that some of these differences are due to different cortical regions, we consider this less likely because the different mouse cortical regions that we assessed exhibited similar cell type compositions and organizations, and the same was true for the human MTG and STG.

These high–spatial resolution cell atlases allowed us to systematically characterize proximity-based somatic interactions in a cell type–specific manner and revealed differences in cell-cell interactions between humans and mice. The differences were particularly pronounced for interactions between neuronal and non-neuronal cells. We observed substantially increased enrichment for soma contact or proximity between neurons and oligodendrocytes in the human cortex compared with the mouse cortex. Perineuronal oligodendrocytes (35) can provide metabolic support to neurons (36). Hence, the observed increase in contact enrichment between oligodendrocytes and neurons may be a result of evolutionary adaptation to higher energy demands during the firing of individual neurons in the human brain (37). In addition, we observed preferential enrichment for contact or proximity between microglia and excitatory neurons, compared with inhibitory neurons, in the human cortex, whereas the mouse cortex did not exhibit significant enrichment for such microglia-neuron contact. Satellite microglia can help maintain tissue homeostasis (38), and human genetics evidence suggests that microglia play a protective role that lowers the incidence of some neurodegenerative diseases (39). Our observation may thus represent a functional interaction between microglia and excitatory neurons in humans. Some ligand-receptor pairs genetically associated with neurodegenerative diseases were enriched in contacting microglia-neuron pairs as compared with non-interacting microglia and neurons, suggesting a possible molecular basis underlying the observed microglia-neuron interactions and a potential connection of these cell-cell interactions to neurodegenerative diseases. Evolution of non-neuronal cells has been suggested to follow a more complex pattern than simply increasing the cell abundance; it also involves the diversification of glial cells (40). Our observations of the enhanced enrichment for interactions between neurons and glia in the human cortex further expand on this view.

## REFERENCES AND NOTES

1. S. Herculano-Houzel, Front. Hum. Neurosci. 3, 31 (2009).

2. J. H. Lui, D. V. Hansen, A. R. Kriegstein, Cell 146, 18–36 (2011).

3. R. D. Fields, B. Stevens-Graham, Science 298, 556–562 (2002).

4. B. A. Barres, Neuron 60, 430–440 (2008).

5. C. Scuderi, A. Verkhratsky, in Progress in Molecular Biology and Translational Science (Elsevier, 2020), vol. 173, pp. 301–330.

6. H.-G. Bernstein, J. Steiner, B. Bogerts, Expert Rev. Neurother. 9, 1059–1071 (2009).

7. M. W. Salter, B. Stevens, Nat. Med. 23, 1018–1027 (2017).

8. R. D. Hodge et al., Nature 573, 61–68 (2019).

9. C. M. Langseth et al., Commun. Biol. 4, 998 (2021).

10. C. Luo et al., Science 357, 600–604 (2017).

11. T. E. Bakken et al., Nature 598, 111–119 (2021).

12. K. H. Chen, A. N. Boettiger, J. R. Moffitt, S. Wang, X. Zhuang, Science 348, aaa6090 (2015).

13. Y. Sun, A. Chakrabartty, Biochem. Cell Biol. 94, 545–550 (2016).

14. F. Chen, P. W. Tillberg, E. S. Boyden, Science 347, 543–548 (2015).

15. C. Xia, J. Fan, G. Emanuel, J. Hao, X. Zhuang, Proc. Natl. Acad. Sci. U.S.A. 116, 19490–19499 (2019).

16. G. Wang, J. R. Moffitt, X. Zhuang, Sci. Rep. 8, 4847 (2018).

17. M. Zhang et al., Nature 598, 137–143 (2021).

18. C. C. Sherwood et al., Proc. Natl. Acad. Sci. U.S.A. 103, 13606–13611 (2006).

19. C. S. von Bartheld, J. Bahney, S. Herculano-Houzel, J. Comp. Neurol. 524, 3865–3895 (2016).

20. D. Keller, C. Erö, H. Markram, Front. Neuroanat. 12, 83 (2018).

21. J. J. Letzkus, S. B. E. Wolff, A. Lüthi, Neuron 88, 264–276 (2015).

22. H. Zeng et al., Cell 149, 483–496 (2012).

23. M. Judaš, G. Sedmak, M. Pletikos, J. Anat. 217, 344–367 (2010).

24. J. A. Colombo, H. D. Reisin, Brain Res. 1006, 126–131 (2004).

25. N. A. Oberheim et al., J. Neurosci. 29, 3276–3287 (2009).

26. A. A. Sosunov et al., J. Neurosci. 34, 2285–2298 (2014).

27. E. Armingol, A. Officer, O. Harismendy, N. E. Lewis, Nat. Rev. Genet. 22, 71–88 (2021).

28. J. Fan, K. Slowikowski, F. Zhang, Exp. Mol. Med. 52, 1452–1465 (2020).

29. X. Wang et al., Science 361, eaat5691 (2018).

30. A. Shapson-Coe et al., A connectomic study of a petascale fragment of human cerebral cortex. bioRxiv 2021.05.29.446289 [Preprint] (2021); https://doi.org/10.1101/2021.05.29.446289.

31. V. Stratoulias, J. L. Venero, M. È. Tremblay, B. Joseph, EMBO J. 38, e101997 (2019).

32. D. Blacker et al., Nat. Genet. 19, 357–360 (1998).

33. J. N. Rauch et al., Nature 580, 381–385 (2020).

34. T. C. Südhof, Cell 171, 745–769 (2017).

35. N. Baumann, D. Pham-Dinh, Physiol. Rev. 81, 871–927 (2001).

36. T. Philips, J. D. Rothstein, J. Clin. Invest. 127, 3271–3280 (2017).

37. P. Lennie, Curr. Biol. 13, 493–497 (2003).

38. Q. Li, B. A. Barres, Nat. Rev. Immunol. 18, 225–242 (2018).

39. D. V. Hansen, J. E. Hanson, M. Sheng, J. Cell Biol. 217, 459–472 (2018).

40. A. Verkhratsky, M. S. Ho, V. Parpura, in Neuroglia in Neurodegenerative Diseases, A. Verkhratsky, M. S. Ho, R. Zorec, V. Parpura, Eds. (Springer, 2019), vol. 1175 of Advances in Experimental Medicine and Biology, pp. 15–44.

41. R. Fang et al., Conservation and divergence of cortical cell organization in human and mouse revealed by MERFISH, Dryad (2022); https://doi.org/10.5061/dryad.x3ffbg7mw.

42. H. Babcock et al., ZhuangLab/storm-control: v2019.06.28 release, Zenodo (2019); https://doi.org/10.5281/zenodo.3264857

43. R. Fang, S. Eichhorn, G. Emanuel, H. Babcock, X. Zhuang, r3fang/MERlin: v0.2.0\_20220413, Zenodo (2022); https://doi.org/10.5281/zenodo.6459546.

## ACKNOWLEDGMENTS

We thank T. Bakken, W. Allen, and C. E. Ang for helpful comments on the manuscript and R. Hodge and J. Nyhus for assistance in postmortem sample preparation. Funding: This work is supported in part by the National Institutes of Health and the Chan Zuckerberg Initiative. R.F. is a Howard Hughes Medical Institute Fellow of the Damon Runyon Cancer Research Foundation. X.Z. is a Howard Hughes Medical Institute Investigator. Author contributions: E.S.L. and X.Z. conceived the study. R.F., C.X., and X.Z. designed experiments with input from J.L.C., M.Z., J.H., B.L., J.A.M., and E.S.L. M.Z. and J.H. performed human tissue MERFISH protocol testing. C.X. and J.A.M. designed the MERFISH gene panel. J.L.C. performed human tissue processing and quality testing. R.F., C.X., Z.H., and A.R.H. performed MERFISH experiments. R.F. and C.X. performed data analysis. R.F., C.X., J.L.C., B.L., J.A.M., E.S.L., and X.Z. evaluated experimental results. R.F. and X.Z. wrote the paper with input from C.X., J.L.C., M.Z., J.H., Z.H., A.R.H., B.L., J.A.M., and E.S.L. X.Z. oversaw the project. Competing interests: C.X. and X.Z. are inventors on patents applied for by Harvard University related to MERFISH. X.Z. is a cofounder and consultant of Vizgen. Data and materials availability: MERFISH data are available at Dryad (41). The SMART-seq data are available at https://portal.brain-map.org/atlases-and-data/rnaseq/human-mtg-smart-seq. All other data are in the main paper or supplementary materials. The MERFISH image acquisition software is available at Zenodo (42). The analysis software is available at Zenodo (43). License information: Copyright © 2022 the authors, some rights reserved; exclusive licensee American Association for the Advancement of Science. No claim to original US government works. https://www.science.org/about/science-licenses-journal-article-reuse. This research was funded in whole or in part by the Howard Hughes Medical Institute, a cOAlition S organization. The author will make the Author Accepted Manuscript (AAM) version available under a CC BY 4.0 public copyright license.

## SUPPLEMENTARY MATERIALS

science.org/doi/10.1126/science.abm1741 Materials and Methods Figs. S1 to S20 Tables S1 to S6 References (44–54) MDAR Reproducibility Checklist View/request a protocol for this paper from Bio-protocol. Submitted 31 August 2021; accepted 11 May 2022 10.1126/science.abm1741

# Conservation and divergence of cortical cell organization in human and mouse revealed by MERFISH

Rongxin Fang, Chenglong Xia, Jennie L. Close, Meng Zhang, Jiang He, Zhengkai Huang, Aaron R. Halpern, Brian Long, Jeremy A. Miller, Ed S. Lein, and Xiaowei Zhuang

Science 377 (6601), . DOI: 10.1126/science.abm1741

## Mouse and human cortex cell comparisons

Studies of specific cellular types and their molecular phenotype in the cortex have been especially difficult in humans. Fang et al. applied an imaging technique called MERFISH to 4000 gene transcripts to identify the spatial distributions of cell types within the human and mouse cortexes. From this survey, they identified cell-type-specific association patterns that differ between the mouse and human brains. They found that humans have more specific neurons than mice, and that these cells have greater proximity to and interactions with similar neuronal cell types. Studying receptor-ligand pairs, the authors identified likely contacts between neurons and microglia, which may explain why certain genes are associated with neurodegenerative diseases. —LMZ and PJH

**View the article online**
https://www.science.org/doi/10.1126/science.abm1741

**Permissions**
https://www.science.org/help/reprints-and-permissions

Use of this article is subject to the Terms of service

*Science* (ISSN 1095-9203) is published by the American Association for the Advancement of Science. 1200 New York Avenue NW, Washington, DC 20005. The title *Science* is a registered trademark of AAAS.

Copyright © 2022 The Authors, some rights reserved; exclusive licensee American Association for the Advancement of Science. No claim to original U.S. Government Works

# Supplementary Materials for

# Conservation and divergence of cortical cell organization in human and mouse revealed by MERFISH

Rongxin Fang et al.

Corresponding author: Xiaowei Zhuang, zhuang@chemistry.harvard.edu

Science 377, 56 (2022) DOI: 10.1126/science.abm1741

The PDF file includes: Materials and Methods Figs. S1 to S20 References

Other Supplementary Material for this manuscript includes the following: Tables S1 to S6 MDAR Reproducibility Checklist

## Materials and Methods

### Ethical compliance

Surgical specimens were obtained from local hospitals (Harborview Medical Center, Swedish Medical Center and University of Washington Medical Center) in collaboration with local neurosurgeons. All patients provided informed consent and experimental procedures were approved by hospital institute review boards before commencing the study. De-identified postmortem human brain tissue was collected after obtaining permission from decedent next-of-kin. The Western Institutional Review Board (WIRB) reviewed the use of de-identified postmortem brain tissue for research purposes and determined that, in accordance with federal regulation 45 CFR 46 and associated guidance, the use of and generation of data from de-identified specimens from deceased individuals did not constitute human subjects research requiring institutional review board review. Postmortem tissue collection was performed in accordance with the provisions of the United States Uniform Anatomical Gift Act of 2006 described in the California Health and Safety Code section 7150 (effective 1/1/2008) and other applicable state and federal laws and regulations. Tissue procurement from neurosurgical donors was performed outside of the supervision of the Allen Institute at local hospitals, and tissue was provided to the Allen Institute under the authority of the institutional review board of each participating hospital. A hospital-appointed case coordinator obtained informed consent from donors before surgery. Tissue specimens were de-identified before receipt by Allen Institute personnel. The specimens collected for this study were apparently non-pathological tissues removed during the normal course of surgery to access underlying pathological tissues. Tissue specimens collected were determined to be non-essential for diagnostic purposes by medical staff and would have otherwise been discarded.

### Human brain processing

Postmortem human brains were transported on ice and processed as bisected hemispheres by embedding in Cavex Impressional alginate (Cavex Life Cast Normal Aglinate) prepared according to manufacturer’s instructions. Each cerebral hemisphere was then cut into 1 cm slabs and individually frozen in an isopentane and dry ice slurry. Each slab was then vacuum sealed and stored at -80 °C. STG samples were taken by allowing selected slabs to equilibrate to -20 °C for 2 hours. The region of interest was identified and dissected from the slab at -20 °C using a scalpel, vacuum sealed and stored at – 80 °C. Neurosurgical brain tissues, after resection, were bubbled in carbogen and artificial cerebrospinal fluid until vibratome sectioning at 100 µm thickness. Tissue slices were arranged against the flat surface of an embedding mold and covered in Optimum Cutting Temperature Compound (VWR,25608-930). Slices were then flash frozen in a dry ice and ethanol slurry, vacuum sealed, and stored at -80 °C.

### Animals

Adult C57BL/6 male mice aged 57-63 days were used in this study. Animals were obtained from Jackson Laboratory (RRID:IMSR\_JAX:000664) maintained on a 12 hour: 12-hour light/dark cycle (2pm-2am dark period) with ad libitum access to food and water. Animal care and experiments were carried out in accordance with NIH guidelines and were approved by the Harvard University Institutional Animal Care and Use Committee (IACUC, animal protocol #10-16-3). Mice were euthanized with CO2, and their brain were quickly harvested and cut into hemispheres and each hemisphere was frozen immediately on dry ice in optimal cutting temperature compound (Tissue-Tek O.C.T.; VWR, 25608-930), and stored at -80 °C until cutting. Frozen brain hemispheres were sectioned at -20 °C on a cryostat (Leica CM3050 S). Slices were removed and discarded until the middle of visual cortex region was reached. We then cut two consecutive 10-µm-thick slices near the middle of visual cortex from each mouse and placed them onto coverslips for imaging. In total two slices were collected for each animal and four slices were imaged.

### MERFISH gene selection

To identify transcriptionally distinct cell populations in the human MTG and STG with MERFISH, we designed a panel of 4,000 genes. In details, we first use a combination of two approaches, mutual information (MI) analysis and differentially expressed (DE) gene analysis, to select marker genes based on previously published single nucleus SMART-seq data in the human MTG (8), as described previously (17, 44). In the first approach, we selected the top 300 genes with the greatest MI values for excitatory neuronal clusters and inhibitory neuronal clusters, respectively. In the second approach, we included all DE genes for each cluster when compared to the remaining cells in its respective group, namely excitatory or inhibitory neuron group. This yielded 486 DE genes for excitatory neuronal clusters and 599 DE genes for inhibitory neuronal clusters. We then removed overlapping genes among these 4 groups of MI and DE genes, resulting in a total of 1,233 marker gene candidates. Next, we then added the manually and computationally selected genes provided by the Chan Zuckerberg Initiative SpaceTx Consortium that did not overlap with the 1,233 genes described above, resulting in 1,680 maker gene candidates. To finalize the maker gene list, we removed genes that were either not long enough to construct 60 target regions (each 30-nucleotide (nt) long) without overlap or whose expression levels were outside the range of 0.01 to 500 FPKM, as measured by bulk RNA-seq. This yielded 764 marker genes. For the remaining 3,236 genes, we randomly selected genes that satisfied the following three criteria: 1) the genes were long enough to construct 60 target regions without overlap; 2) the express levels of the genes were within the range of 0.01 to 500 FPKM; 3) the genes did not overlap with 764 cell type marker genes described above.

For MERFISH imaging of the mouse VIS, AUD and TEa, we used a gene panel similar to that previously described for the mouse MOp (17). This MOp panel included 242 genes for MERFISH imaging and 16 genes for sequential, two-color FISH imaging following the MERFISH run. Only the 242 genes were imaged here.

### Design and construction of the MERFISH encoding probes

Table S1. MERFISH codebook for 4,000-gene measurement. The first column is the gene name, the second column is the Ensembl transcript ID, and the following columns indicate the binary values for each of the 48 bits indicated by name of the corresponding readout sequence. Barcodes that were used as blank controls are denoted by a gene name that begins with “Blank-.”.

For human brain imaging, each RNA species was encoded with a unique binary codeword from a set of 48-bit, Hamming Distance 4 (HD 4), Hamming Weight 4 (HW 4), binary barcodes (Table S1). This codebook contains 4,140 unique barcodes and every barcode was separated by a Hamming distance of at least 4 from all other barcodes. Each of 4,000 selected RNA species was randomly assigned a unique binary barcode from all 4,140 possible 48-bit barcodes. The remaining unassigned 140 barcodes were left as blank controls for misidentification quantification.

Table S2. MERFISH encoding probe information for 4,000-gene measurement. For each encoding probe, the encoding probe name and encoding probe sequence are provided. Each encoding probe name also indicates the gene name and Ensembl ID of the targeted transcript, and the names of the associated readout sequences.

Table S3. MERFISH codebook for 250-gene measurement. The first column is the gene name, the second column is the Ensembl transcript ID, and the following columns indicate the binary values for each of the 48 bits indicated by name of the corresponding readout sequence. Barcodes that were used as blank controls are denoted by a gene name that begins with “Blank-.”.

Table S4. MERFISH encoding probe information for 250-gene measurement. For each encoding probe, the encoding probe name and encoding probe sequence are provided. Each encoding probe name also indicates the gene name and Ensembl ID of the targeted transcript, and the names of the associated readout sequences.

For each RNA species, we designed 60 non-overlapping encoding probes to imprint the selected binary codeword onto the corresponding transcript, each encoding probe containing a 30-nt target sequence complementary to one of the 30-nt target regions of the transcript. The target regions were identified using an algorithm as described previously (45). In brief, we selected target regions that had a GC fraction between 30% and 70%, a melting temperature TM within the range of 60-80 °C, an isoform-specificity index between 0.75 and 1, a gene-specificity index between 0.75 and 1, and no homology longer than 15 nt to rRNAs or tRNAs. Each of the 48 bits was then assigned a 20-nt three-letter readout sequence. Afterwards, each encoding probe was constructed to contain a unique 30-nt target region and three of the four 20-nt readout sequences corresponding to the four ‘1’ bits assigned to the transcript. The encoding probes additionally contained two priming regions for amplification: a 20-nt primer binding region at the 5’ end and the reverse complement of the T7 promoter at the 3’ end as previously described (45). The encoding probe libraries were purchased from Twist Biosciences and amplified as previously described (45). The encoding probe sequences for 4,000 genes are listed in Table S2. To test whether the molecular crowding associated with imaging 4,000 genes caused a substantial reduction in the detection efficiency, we also performed MERFISH imaging on 250 genes chosen from the 764 marker genes described above. The codebook for 250-gene is listed in Table S3 and encoding probe sequences for 250 genes are listed in Table S4. Encoding probes for the mouse brain imaging were as described previously (17).

### Design and construction of the MERFISH readout probes

Table S5. Readout probe information. For each of the bits, the bit number, the readout probe sequence name, the readout probe sequence is indicated.

For human brain imaging, 48 readout probes complementary to the 48 readout sequences were designed, each corresponding to one of the 48 bits in the barcodes. Readout probes were conjugated to one of the dye molecules (Alexa750, Cy5 and Atto565/Cy3B) via a disulfide linkage, as described before (45). These readout probes were synthesized and purified by Biosynthesis, Inc., resuspended immediately in Tris-EDTA (TE) buffer, pH 8 (Thermo Fisher) to a concentration of 100 μM and stored at -20 °C. The readout sequences used in this study are listed in Table S5. Readout probes for the mouse brain imaging were as described previously (17).

### Sample staining

Human tissue slices were allowed to briefly thaw on coverslips at room temperature, and then were fixed by treating with 4% PFA in 1×PBS for 10-15 minutes. We then washed coverslips three times with 1×PBS and stored them in 70% ethanol at 4°C for overnight to permeabilize cell membranes. After permeabilization, tissue slices were exposed under the multi-band light emitting diode arrays for three hours to eliminate the autofluorescence background (13). To perform MERFISH encoding probe staining, samples were incubated for 30 min in encoding wash buffer comprising 2× SSC (Ambion), 30% (vol/vol) formamide (Ambion), and 0.1% (vol/vol) murine RNase Inhibitor (New England Biolabs). A drop of 60 μL of 4,000- or 250-gene encoding probes (~1 nM per encoding probe, 60 probes per gene) and acrydite-modified poly(dT) locked nucleic acid (LNA) probes with a unique 20-nt readout sequence (2 μM) in encoding hybridization buffer was added to a parafilm in a 150mm-diameter dish and were covered with tissue-containing coverslips. Encoding hybridization buffer was comprised of encoding wash buffer supplemented with 0.1% (wt/vol) yeast tRNA (Thermo Fisher), 0.1% (vol/vol) murine RNase Inhibitor (New England Biolabs), and 10% (wt/vol) dextran sulfate (Sigma). The samples were then incubated in a cell culture incubator at 37 °C for ~48 hr, followed by washing with encoding wash buffer twice at 47 °C for 30 min. The samples then were incubated for 10 min with a 1:500 dilution of 0.12-μm-diameter light yellow beads (Spherotech, FP-0245-2), which were used as fiducial markers to align images obtained from sequential rounds of hybridization. Mouse brain sample staining was performed as described previously (17).

### Sample expansion and / or tissue clearing

To expand the human tissue samples labeled with MERFISH encoding probes, we adopted a previously published gel embedding and expansion protocol (15, 16, 46). Briefly, the samples were first incubated for 10 min in degassed monomer solution consisting of 2 M NaCl, 7.7% (wt/vol) sodium acrylate (Sigma), 4% (vol/vol) of 19:1 acrylamide/bisacrylamide, 60 mM Tris-HCl pH 8 and 0.2% (vol/vol) TEMED (for buffer exchange). The remaining monomer solution was then kept on ice and further added 0.2% (wt/vol) ammonium persulfate just before casting the expansion gel.

To cast the gel, 25 µL of the ice-cold monomer solution containing 0.2% (wt/vol) ammonium persulfate was added to the surface of a glass plate that had been treated with GelSlick (Lonza). Coverslips containing the encoding-probe-labeled tissue slices were dried quickly with KimWipes (Kimtech) and inverted onto the 25 µL droplet to form a uniform thin layer of gel solution between the coverslip and the glass plate. The sandwiched coverslip and glass plate with gel solution were then transferred to a nitrogen-filled chamber for 2 hours to complete gel polymerization. The coverslip and the glass plate were then separated by using a thin razor blade. The coverslips with expansion gels were transferred to a digestion buffer, which was made of 2% (wt/vol) Sodium dodecyl sulfate (SDS) (Thermo Fisher), 0.5% (vol/vol) Triton X-100 and 1% (vol/vol) Proteinase K (New England Biolabs) in 2× SSC. The samples were digested in digestion buffer overnight in a 37 °C incubator. After digestion, samples were expanded in 1 × SSC buffer supplemented with 0.2% (vol/vol) Proteinase K at room temperature. During expansion, the buffer was changed every 20 minutes for three times.

To stabilize the expanded gel for sequential rounds of readout probe hybridization and imaging, we re-embedded the expansion gel in a nonexpandable polyacrylamide gel. Briefly, expanded polyacrylite gel was buffer exchanged in re-embedding solution comprised of 4% (vol/vol) of 19:1 acrylamide/bis-acrylamide ,100 mM NaCl, 60 mM Tris ⋅HCl pH 8 and 0.2% (vol/vol) of TEMED for 20 min. The remaining re-embedding solution was kept on ice and further supplemented with 0.2% (wt/vol) ammonium persulfate just before casting the nonexpandable polyacrylamide gel. The expanded polyacrylate gels were transferred to silanized coverslips coated with fluorescent light yellow fiducial beads (Spherotech FP-0245-2), dried with KimWipes and added 100 μL re-embedding gel solution with ammonium persulfate. The samples were then put in a nitrogen chamber, covered with a GelSlick treated glass plate to facilitate polyacrylamide gel polymerization at room temperature for 1-2 hr. The coverslip and the glass plate were again separated by using a razor. The samples were either used for MERFISH measurement immediately or stored in 2 × SSC containing 0.1% (vol/vol) murine RNase inhibitor at 4°C for no longer than a week. Gel embedding and tissue clearing for unexpanded human and mouse brain sections were performed as described previously (17).

### MERFISH imaging

Human brain MERFISH imaging were carried out on the imaging platform as described previously (15). In the first round we imaged the cell nucleus stained with DAPI and poly-dT labeled readout probe complementary to the poly-dT LNA anchor probe. We then performed 16 rounds of three-color MERFISH imaging for the both 4,000- and 250-gene measurements of human tissues. Both DAPI and poly-dT were imaged at six focal planes separated by 1 μm in z. Each MERFISH round consisted of readout probe hybridization (10 min), washing (5 min), and imaging of ~1,000 tiled fields of view (FOV) (220 μm x 220 μm per FOV), readout fluorophore cleavage by TCEP (15 min), and rinsing with 2 x SSC (5 min). For each round, images were acquired with 750-nm, 650-nm, and 560-nm illumination at six focal planes separated by 1 μm in z to image the readout probes in addition to a single z-plane image with 405-nm illumination to image the fiducial beads on the glass surface for image registration. Specifically, the readout probes staining was done by flowing 10 nM (each) readout probes in hybridization buffer composed of 2 × SSC, 10% (vol/vol) ethylene carbonate (Sigma-Aldrich, E26258), 0.1% (vol/vol) murine RNase inhibitor (NEB), 0.5% (vol/vol) Triton X-100 and 0.4% (vol/vol) TWEEN 20 in nuclease-free water, following by washing with a wash buffer containing 2× SSC and 10% (vol/vol) ethylene carbonate in nuclease-free water. TWEEN 20 can passivate coverslip surface and reduce non-specific readout probe binding. Readout probe imaging was then performed in imaging buffer containing 5 mM 3,4- dihydroxybenzoic acid (Sigma), 2 mM trolox (Sigma), 50 µM trolox quinone, 1:500 recombinant protocatechuate 3,4-dioxygenase (rPCO; OYC Americas), 1:500 Murine RNase inhibitor, and 5 mM NaOH (to adjust pH to 7.0) in 2×SSC. After imaging, dyes on the readout probe were removed by flowing in cleavage buffer comprising 2 × SSC and 50 mM of Tris (2- carboxyethyl) phosphine (TCEP; Sigma) to cleave the disulfide bond connecting dyes to the probes. The imaging buffer and hybridization buffer were changed every 12-24 hours to prevent the decay of imaging quality. MERFISH imaging of mouse brain sections were performed as described previously (17).

### MERFISH decoding

To align the 3-dimensional x, y, z image stacks for all 48-bit MERFISH measurements, we calculated the offset between the corresponding high-pass filtered fiducial bead images with subpixel resolution by finding the peak of the image cross-correlation and applied these offsets to align the image stacks. To identify the RNA transcripts in the registered image stacks, we modified our previously published pixel-based decoding algorithm (15, 45). Our decoding framework included two stages: crude decoding and fine decoding. Each field of view (FOV) contained six z-planes and decoding between z-planes were independent. In the crude decoding, we first randomly selected one z-plane from each of the 100 randomly selected FOVs for pixel-based decoding. In short, we assigned barcodes to each pixel independently, then aggregated adjacent pixels with the same barcodes into putative RNA molecules and filtered the list of putative RNA molecules to enrich for correctly identified transcripts (15). In detail, to assign each pixel to one of the 4,140 (4,000 coding and 140 blank) barcodes, we compared the 48-dimensional intensity vectors measured for each pixel to the vectors corresponding to the 48-bit valid barcodes. To aid comparison, we first normalized intensity of each image in a bit by median intensity across the 100 random FOVs (using the randomly selected z-plane for each FOV) in the bit to eliminate the intensity variation between hybridizations and color channels. After intensity normalization, we further normalized intensity variations across pixels by dividing the 48-dimensional intensity vector for each pixel by its L2 norm, such that the magnitude in the 48-dimensional space was equal to 1 for each pixel. We similarly normalized each of the 4,140 valid 48-bit barcodes, such that the magnitude in the 48-dimensional space was equal to 1 for each valid barcode. To assign a barcode to each pixel, we identified the normalized barcode vector that was closest to the pixel’s normalized intensity vector in the 48-dimensional space. We excluded pixels with distance larger than 0.65 away from any valid barcode in the first step. To further reduce the chance of transcript misidentification, for each remaining pixel, we calculated two properties: the mean intensity, referred to as “pixel intensity”, and the distance between the normalized intensity vector of the corresponding pixel to the closest valid barcode, referred to as “pixel distance” hereafter. We anticipated that incorrectly identified barcodes would likely have a dimmer mean pixel intensity and a larger pixel distance as compared to correctly identified barcodes. To distinguish the valid pixel from the misassigned ones, we next trained a support vector machine (SVM) using pixels assigned to blank barcodes as negative control and pixels assigned to RNA-coding barcodes as positive ones. Because the RNA-coding pixels usually far outnumber the blank pixels, we down-sampled the RNA-coding pixels to the same number as the blank pixels to avoid sample imbalance. Using the trained SVM, we next predicted the probability of a pixel being a valid RNA-coding (positive) barcode. As expected, the pixels with dimmer pixel intensity or large pixel distance were predicted with lower probability while bright pixels with small pixel distance were assigned with a larger probability.

In the stage of fine decoding, we used the SVM classifier trained, and scaling factors estimated during the crude decoding to decode the rest of the z-planes. We first filtered any pixels that have a pixel distance greater than the distance cutoff (0.65). For the remaining pixels in each z-plane, we then assigned barcode ID to each pixel and grouped adjacent pixels if they were assigned to the same barcode ID to create a list of putative RNA molecules. We measured the confidence of the identified molecules by calculating the probability of at least one pixel being valid as following:

\[P(\mathit{barcode}\_{i}) = 1 - \prod\_{k=1}^{K}(1 - \mathit{Pixel}\_{k})\]

in which K is the total number of grouped adjacent pixels assigned to barcode\_i for this molecule and Pixel\_k represents the probability of pixel k is assigned to i-th barcode barcode\_i determined by SVM classifier. To avoid overfloating, instead of calculating the probability, we computed the log likelihood of the barcode:

\[L(\mathit{barcode}\_{i}) = \sum\_{k=1}^{K} \log(\mathit{Pixel}\_{k})\]

We next ranked all identified barcodes based on the barcode likelihood L(barcode\_i) and determined the likelihood cutoff that resulted in a gross barcode misidentification rate of 5%, where the gross barcode misidentification rate was estimated as (the mean count per blank control barcode) / (the mean count per RNA-coding barcode). Decoding of the MERFISH images of mouse brain samples were performed as described previously (17).

### MERFISH image segmentation

We performed cell segmentation using co-staining of DAPI and polyA RNA as demonstrated previously for MERFISH analysis (44). Using a deep learning-based cell segmentation algorithm (Cellpose) (47), we first segmented cell nuclei with the DAPI image with diameter parameter of 150 pixels in the “nuclei” mode. We segmented individual z-planes for each FOV. We then identified the centroid position of each segmented nucleus in each z-plane and connected the centroids across different z-planes if they were within distance of 2 µm in xy direction, representing the same nucleus imaged in different z-sections. Because each of these image operations was applied to the full z-stack of images for each FOV, the generated nuclei segmentation boundaries were naturally in 3D. This algorithm was able to largely address the situation in which two adjacent cells partially overlapped along the xy direction.

We next segmented cell soma by polyA RNA image also using Cellpose with diameter parameter of 200 in a “cytoplasm” mode. We then used the segmented nuclei as seeds and segmented cell bodies as a mask on image manifolds established by polyA RNA image and performed watershed algorithm. In this manner, we assigned unique IDs for each cell body based on its unique the nuclear seed. Nuclei and cell bodies were assigned consistent cell IDs for downstream analysis. We performed watershed for individual z planes for each FOV to create the 3D segmentations.

### Cloud-based massively parallel MERFISH decoding

Because MERFISH decoding is independent between z-planes, therefore, the decoding procedure can be divided into thousands of small independent tasks. This allowed us to speed up decoding of large-scale MERFISH datasets by leveraging the power of cloud computing platform. We set up an auto-scale SLURM cluster on Google cloud platform by following the instruction (https://cloud.google.com/architecture/deploying-slurm-cluster-compute-engine). The SLURM cluster had access to two types of compute engines including n1-standard-4 (4 vCPUs, 15 GB memory) and n1-standard-16 (16 vCPUs, 64 GB memory), up to 1,000 vCPUs and 2TB Standard persistent disk. n1-standard-4 machines with limited memory was used for decoding thousands of z-planes in parallel. n1-standard-16 was used for more memory-consuming tasks such as creating global mosaic image and barcode filtering. In both cases, preemptible nodes were used to reduce the cost. The decoding pipeline was managed using Snakemake - a tool to create reproducible and scalable data analyses (48). MERFISH data was stored in the Google bucket (STANDARDED) with unlimited storage that allowed the SLURM cluster to access.

### Unsupervised clustering of 4,000-gene human MERFISH data

Because the cell type marker genes were identified using single nucleus SMART-seq data (8), in this study, we used the RNA molecules identified in the nucleus for clustering analysis. With the nucleus-by-gene matrix, we first preprocessed the matrix by several steps. The segmentation approach described above generated a small fraction of putative “nuclei” with very small total volumes or low RNA abundance due to segmentation artifacts, as well as some cells that overlapped in 3D and were not properly separated. We first filtered any cells with segmentation appeared in less than three z-planes to avoid spurious segmentations. Second, we filtered cells whose centroid positions were within 100 pixels to the edge of a FOV to avoid edge effect. Third, we removed the segmented “cells” with a total area across all z-planes that was either less than 300 µm² or larger than 6000 µm². Fourth, we calculated the RNA molecule density in each nucleus and filtered out instances with density less than 0.1 molecule / µm² which was closed to the molecule density outside the cell body, likely representing “empty nucleus” introduced by spurious segmentations or out-of-focus signal.

Using the remaining nuclei, we next performed clustering analysis. In detail, we first normalized the nucleus-by-gene count matrix using “scTransform”, a modeling framework for the normalization and variance stabilization of molecular count data from scRNA-seq experiments (49). To remove the differences in RNA counts due to the incompleteness of nucleus, we further normalized the RNA counts per cell by regressing out the imaged volume of each cell using “scTransform” by setting the “vars.to.regress” to the volume size of the nucleus. Next, we performed dimensionality reduction using principal component analysis (PCA), restricted to the 30 principal components (PCs) with the highest eigenvalues, and finally visualized using a 2D UMAP embedding (50). In the UMAP space, the batch effect between MERFISH experiments was further eliminated using Canonical Correlation Analysis (CCA) which was implemented in Seurat V3 (51). To identify transcriptionally distinct cell clusters, we performed graph-based Leiden (52) community detection (k=15; resolution=0.5) in the 30 PCs-space initially.

We first annotated identified clusters to major cell types based on the expression of canonical marker genes (fig. S5). Next, we performed separate clustering of inhibitory neurons and excitatory neurons from MERFISH data and SMART-seq data independently using the Single-Cell Consensus Clustering method (SC3) (53) to examine the correspondence between the two data modalities (fig. S6). We next determined the excitatory and inhibitory neuronal clusters by integrated analysis of the SMART-seq data (8) and MERFISH data (fig. S7, A and B). In detail, we performed normalization using “scTransform” for MERFISH and SMART-seq independently. ScTransform automatically selected 2,000 variable genes in both datasets as “anchors” for integration. Second, we used the selected anchors and CCA to generate the joint low-dimensional embedding space between MERFISH and SMART-seq data. In the joint space, we identified clusters using graph-based clustering method (Leiden). A key parameter in Leiden is resolution, a higher resolution usually resulting in more clusters. How to choose the optimal resolution is described with more details below. First, for a clustering result generated by a given resolution, we trained a KNN classifier in the joint embedding space on 80% of the dataset and then estimated the prediction accuracy on the remaining 20%. We conducted this five times (also known as five-fold cross validation) to estimate the averaged prediction accuracy. As expected, we observed a decrease in prediction accuracy with increasing resolution, suggesting “over splitting” of clusters. In this study, we chose the resolution that yield 3% misidentification rate. To avoid the errors introduced by the integration algorithm, we next filtered any “outlier” clusters that were mostly identified by one dataset. In detail, for each cluster, we calculated the ratio between cell proportions determined by SMART-seq and MERFISH and then normalized these ratios to z-score across all clusters. We removed any clusters whose z-score was larger than 3 or smaller than -3. Finally, for each cluster, we performed differential expression (DE) analysis using Wilcoxon Rank Sum test in MERFISH and SMART-seq data separately (P-value < 1e-2; fold-change > 1.2). A cluster which failed to find a DE gene in both MERFISH and SMART-seq was merged with the closest clusters in the joint embedding space. This was repeated until no clusters could be merged anymore. 4000-gene MERFISH data from all MTG and STG sections were used for integrated MERFISH and SMART-seq analysis of neuronal clusters.

For clustering of non-neuronal cells, we used 4,000-gene MERFISH data alone (fig. S7C), because these cells were depleted in SMART-seq dataset. We first performed unsupervised clustering of the non-neuronal cells from neurosurgical MTG sections only, because the detected RNA copy numbers per cell were lower in the postmortem STG sections. We then performed supervised classification of non-neuronal cells in the postmortem STG data based on annotations from in the neurosurgical MTG data, using an approach similar to that described below for supervised classification of 250-gene MERFISH data.

### Supervised classification of 250-gene human MERFISH data

To make use of our 250-gene MERFISH datasets, we performed supervised classification to predict the cluster labels for cells measured in the 250-gene experiments at the cluster level for neurons and subclass level for non-neuronal cells based on the annotation of the 4,000-gene MERFISH datasets. We performed normalization using “scTransform” for 4,000-gene and 250-gene MERFISH dataset separately. In this case, ScTransform selected 2,000 variable genes for 4,000-gene MERFISH dataset and 250 variable genes for 250-gene MERFISH datasets. Second, we used CCA to generate the joint low-dimensional embedding space between 4,000- and 250-gene datasets. We next applied the neighborhood-based classifier to make a classification of labels for cells in 250-gene dataset. Briefly, we assigned a cluster label to each cell in 250-gene dataset based on the cluster labels of its neighboring cells in the annotated 4,000-gene dataset. The contribution of the neighboring cells in the 4,000-gene dataset was weighted by their distances to the query cell in the 250-gene dataset. In detail, for each cell c in 250-gene dataset, we identified the nearest s (s=50) cells in the 4,000-gene dataset in the joint embedding space in the first 30 dimensions. For each cell a\_i among the s cells, we calculated the Euclidean distance dist(c, a\_i) between the query cell c and reference cell a\_i. This distance was then weighted based on the distance to the s-th reference cell in the 4,000-gene dataset:

\[D\_{c,i} = 1 - \frac{\operatorname{dist}(c,a\_i)}{\operatorname{dist}(c,a\_s)}\]

The weighted distance was converted to weighted similarity:

\[S\_{c,i} = 1 - e^{\frac{-D\_{c,i}}{\left(\frac{2}{sd}\right)^2}}\]

where sd is set to 1 by default. Finally, we normalized the similarity across all s anchors:

\[W\_{c,i} = \frac{S\_{c,i}}{\sum\_{1}^{j=s} S\_{c,j}}\]

Hence W\_{c,i} is the weighted similarity between query cell c and reference cell a\_i.

Using the weighted similarity, we next predicted the cluster label for query cell c. In detail, let L ∈ 𝓡^{k×t} be the binary label matrix for k cells with t clusters. L\_{i,j} = 1 indicates that the class label for i-th 4,000-gene cell within the 50 nearest neighbor is j-th cluster. The row sum of L must be 1, because each 4,000-gene cell can only be assigned to one cluster label. We then compute label predictions for query cells as P^l:

\[\mathbf{P}^{l} = \mathbf{W}\mathbf{L}\]

The resulting P^l is a probability matrix, P^l\_{i,j} indicates the probability of a cell i assigned to cluster j. Each cell in the 250-gene measurement was assigned to the cluster label that had the maximum probability. Cells with the maximum assignment probability less than 0.4 was removed from downstream analysis.

### Unsupervised clustering of mouse MERFISH data

Cell classification for the mouse VIS, AUD and TEa regions were performed by integrated analysis of the 242-gene mouse MERFISH data and SMART-seq data, in the same manner as we did for 4,000-gene human MERFISH data.

### Cell-cell contact or proximity enrichment analysis

We defined two cells to be in contact or proximity if they were within 15 μm of each other, a distance that was close to the size of the somata of cells in both human and mouse cortex (fig. S12). We calculated the contact or proximity frequency between two cell types (i.e. A and B) by counting the number of cell pairs between A and B whose distance were below this 15 μm threshold in the 2D spatial map. We noticed and corrected the following biases in the interaction map. First, the cells in the regions of high cell density usually resulted in higher contact or proximity frequency as compared to those in the sparse regions. Second, cell types of similar laminar organization resulted in higher contact or proximity frequency. To correct for these biases, we randomized the cell position within a short-range distance to disrupt the proximity between neighboring cells while largely preserves the higher-order laminar organization and local cell density (fig. S13). In detail, we randomized the position of each cell within a radius of 100 μm of its measured position and determined the contact or proximity frequency between any two cell types, and we performed such spatial permutation 1,000 times to generate a null distribution. We then determined the fold change between the measured contact or proximity frequency and the mean expected frequency from the 1000 spatial permutations. By calculating the z-score for the observed contact or proximity frequencies based on the null distribution, we obtained a P-value for the significance of contact or proximity enrichment between two cell types. Finally, P-values were corrected using the Benjamini-Hochberg (BH) procedure. To examine the effect of permutation radius, we performed the spatial permutation test with different radii from 35 μm to 150 μm and observed similar results (fig. S14). To examine the effect of cell density on cell-cell contact or proximity enrichment analysis, we down-sampled the mouse cortex data to lower cell densities, the lowest being similar to the cell density of the human cortex, and observed similar cell-cell contact or proximity enrichment at these different cell densities (fig. S15, A). We also generated simulated data with and without cell-cell interactions at different cell densities and did not observe any appreciable effect of cell density on the determination of cell-cell contact or proximity enrichment (fig. S15, B and C).

As an alternative approach to determine whether two cells were in contact, we used the segmented cell boundaries. Two cells with segmented boundaries algorithmically touching each other (within 300 nm) were considered in contact. We then calculated the contact frequency between two cell types and determined how much and how significant this frequency was greater than the expected frequency by comparing with spatial permutations that disrupt the proximity between neighboring cells (fig. S13), as described above.

### Ligand-receptor analysis

To determine the enrichment of a ligand–receptor pair (L\_i-R\_i) in two cell types (i.e. A and B), we first identified cells pairs between A and B that were contacting or in proximity as described in the section above. For each contacting / proximal cell pairs, we calculated the product of the normalized expression (logCPM) of the ligand (L\_i) by one cell and receptor (R\_i) by another cell, and determined the sum of this product across all contacting cell pairs as the ligand-receptor score for cell types A and B. We then determined the enrichment significance using empirical shuffling. In each shuffling, we randomly selected the same number of cell pairs from A and B that satisfy the following criterion: each cell in cell type A having no cell in cell type B that is within 15 μm, and calculated the ligand-receptor score for L\_i - R\_i as described above. We repeated this for 1,000 times to obtain the null distribution. Using one-tailed Z-test, we obtained a P-value for the significance and adjusted the P-values using the BH procedure. The fold change was determined as the observed ligand-receptor score over the average of the expected ligand-receptor scores derived from the empirical shuffling.

### Single-molecule FISH

Table S6. smFISH probe information. For smFISH probe, the probe name and probe sequence are provided.

The single-molecule FISH (smFISH) primary probes were designed as described above for MERFISH encoding probes and were purchased from Integrated DNA Technologies (Table S6). The human tissue slices were fixed by treating with 4% PFA in 1×PBS for 10-15 minutes and were washed three times with 1×PBS and stored in 70% ethanol at 4°C for overnight to permeabilize the tissues. After permeabilization, tissue slices were exposed under the multi-band light emitting diode arrays for three hours to eliminate the autofluorescence background (13). The samples were incubated for 30 min in wash buffer comprising 2× SSC (Ambion), 30% (vol/vol) formamide (Ambion), and 0.1% (vol/vol) murine RNase Inhibitor (New England Biolabs). The sample was then stained with a drop of 100 μL of smFISH primary probes (~10 nM per primary probe) and acrydite-modified poly(dT) locked nucleic acid (LNA) probes (2 μM) in encoding hybridization buffer. The samples were then incubated in a cell culture incubator at 37 °C for ~24 hr, followed by washing with encoding wash buffer twice at 47 °C for 30 min. All tissue samples were gel-embedded and cleared to remove fluorescence background as we previously described (17). Briefly, the samples were embedded in a thin polyacrylamide gel and were then treated with a digestion buffer of 2% v/v sodium dodecyl sulfate (SDS; AM9823, Thermo Fisher), 0.5% v/v Triton X-100 (X100, Sigma) and 1% v/v proteinase K (P8107S, New England Biolabs) in 2× SSC for 36–48 hr at 37 °C. After digestion, the samples were washed in 2× SSC for 30 min for a total of four washes before imaging. The smFISH primarily probes were then detected using readout probes in sequential rounds of multi-color imaging to image the ligand, receptor and cell type marker genes (7 sequential rounds of three-color FISH imaging to measure 19 genes). Both smFISH probes and DAPI were imaged at six focal planes separated by 1 μm in z.

To identify the RNA molecules, we first performed high-pass-filter to the smFISH images to remove the cellular background. Filtered images from all six z-planes were maximum projected to a single image. Second, we used thunderSTORM (54) to identify the molecule localizations. To filter out the spurious localizations due to the off-target (non-specific) binding of probes, we removed the localizations with low intensity. In detail, we found that the logarithm-transformed localization intensity clearly obeyed a bimodal gaussian distribution, with the low intensity distribution representing the non-specific binding and high-intensity distribution representing the specific, on-target binding. Therefore, we used bimodal gaussian distribution to estimate the mean and variance for the low- and high-intensity peaks, and filtered out localizations belonging to the low-intensity peak. We also identified abnormally bright and large localizations that were likely due to lipofuscin in the human brain and filtered out these localizations.

We next determined the excitatory neurons and microglial cells based on the expression of corresponding marker genes – SLC17A7 and SELPLG. The L2/3 and L4/5 IT excitatory neurons were further identified based on the cortical layer morphology as L4 has higher cell density and L1 has no excitatory neurons. Finally, the ligand-receptor enrichment was determined in the same manner as described in the previous section.

### Replicates and statistics details

For human cortex analysis, we performed 4,000-gene MERFISH imaging on five sections from neurosurgical MTG samples (from two male individuals, 36 and 32 years old; donor ID: H18.06.006 and H22.26.401) and five sections from postmortem STG samples (from two male individuals, 29 and 42 years old; donor ID: H19.30.001 and H20.30.001). All 4,000-gene MERFISH experiment were performed on expanded tissue sections. We also performed 250-gene MERFISH measurements on two expanded tissue sections from two donors (H18.06.006 and H19.30.001) to assess the detection efficiency of the 4,000-gene measurements from the same donors. We additionally performed 250-gene measurements on three unexpanded sections from the other two donors. For mouse cortex analysis, we imaged four sections from two mouse brains (male, 57-63 days old) without sample expansion.

This study did not require the allocation of samples into different experimental groups. Hence, randomization and blinding were not needed for this study. We did not exclude any data from consideration. All MERFISH images were included in the primary analysis.

Some of the human MTG and STG sections did not cover the entire cortical depth from L1 to white matter, we thus only considered sections with a relatively complete coverage of the cortical depth from L1 to white matter for cell-type composition analyses in Fig. 1, D and E, and cortical depth distribution analyses in Figs. 2B and 3C, and figs. S9 and S10, including both 250-gene and 4,000-gene measurements unless otherwise mentioned. Because the non-neuronal cells in 250-gene measurements were classified only at the subclass level, the cortical depth distribution analyses of non-neuronal clusters in Fig. 2B and fig. S9 were derived from the 4,000-gene datasets only. Even for these sections with a relatively complete coverage of the cortical depth, the superficial layer L1 and the white matter tended to be incomplete. For soma contact or proximity analyses, 250-gene and 4,000-gene data from all tissue sections were considered, regardless of whether the sections had relatively complete coverage of the cortical depth. For ligand-receptor analysis, only 4,000-gene data were considered.

## Supplementary Figures

## References and Notes

1. S. Herculano-Houzel, The human brain in numbers: A linearly scaled-up primate brain. Front. Hum. Neurosci. 3, 31 (2009). doi:10.3389/neuro.09.031.2009 Medline

2. J. H. Lui, D. V. Hansen, A. R. Kriegstein, Development and evolution of the human neocortex. Cell 146, 18–36 (2011). doi:10.1016/j.cell.2011.06.030 Medline

3. R. D. Fields, B. Stevens-Graham, New insights into neuron-glia communication. Science 298, 556–562 (2002). doi:10.1126/science.298.5593.556 Medline

4. B. A. Barres, The mystery and magic of glia: A perspective on their roles in health and disease. Neuron 60, 430–440 (2008). doi:10.1016/j.neuron.2008.10.013 Medline

5. C. Scuderi, A. Verkhratsky, in Progress in Molecular Biology and Translational Science (Elsevier, 2020), vol. 173, pp. 301–330.

6. H.-G. Bernstein, J. Steiner, B. Bogerts, Glial cells in schizophrenia: Pathophysiological significance and possible consequences for therapy. Expert Rev. Neurother. 9, 1059–1071 (2009). doi:10.1586/ern.09.59 Medline

7. M. W. Salter, B. Stevens, Microglia emerge as central players in brain disease. Nat. Med. 23, 1018–1027 (2017). doi:10.1038/nm.4397 Medline

8. R. D. Hodge, T. E. Bakken, J. A. Miller, K. A. Smith, E. R. Barkan, L. T. Graybuck, J. L. Close, B. Long, N. Johansen, O. Penn, Z. Yao, J. Eggermont, T. Höllt, B. P. Levi, S. I. Shehata, B. Aevermann, A. Beller, D. Bertagnolli, K. Brouner, T. Casper, C. Cobbs, R. Dalley, N. Dee, S.-L. Ding, R. G. Ellenbogen, O. Fong, E. Garren, J. Goldy, R. P. Gwinn, D. Hirschstein, C. D. Keene, M. Keshk, A. L. Ko, K. Lathia, A. Mahfouz, Z. Maltzer, M. McGraw, T. N. Nguyen, J. Nyhus, J. G. Ojemann, A. Oldre, S. Parry, S. Reynolds, C. Rimorin, N. V. Shapovalova, S. Somasundaram, A. Szafer, E. R. Thomsen, M. Tieu, G. Quon, R. H. Scheuermann, R. Yuste, S. M. Sunkin, B. Lelieveldt, D. Feng, L. Ng, A. Bernard, M. Hawrylycz, J. W. Phillips, B. Tasic, H. Zeng, A. R. Jones, C. Koch, E. S. Lein, Conserved cell types with divergent features in human versus mouse cortex. Nature 573, 61–68 (2019). doi:10.1038/s41586-019-1506-7 Medline

9. C. M. Langseth, D. Gyllborg, J. A. Miller, J. L. Close, B. Long, E. S. Lein, M. M. Hilscher, M. Nilsson, Comprehensive in situ mapping of human cortical transcriptomic cell types. Commun. Biol. 4, 998 (2021). doi:10.1038/s42003-021-02517-z Medline

10. C. Luo, C. L. Keown, L. Kurihara, J. Zhou, Y. He, J. Li, R. Castanon, J. Lucero, J. R. Nery, J. P. Sandoval, B. Bui, T. J. Sejnowski, T. T. Harkins, E. A. Mukamel, M. M. Behrens, J. R. Ecker, Single-cell methylomes identify neuronal subtypes and regulatory elements in mammalian cortex. Science 357, 600–604 (2017). doi:10.1126/science.aan3351 Medline

11. T. E. Bakken, N. L. Jorstad, Q. Hu, B. B. Lake, W. Tian, B. E. Kalmbach, M. Crow, R. D. Hodge, F. M. Krienen, S. A. Sorensen, J. Eggermont, Z. Yao, B. D. Aevermann, A. I. Aldridge, A. Bartlett, D. Bertagnolli, T. Casper, R. G. Castanon, K. Crichton, T. L. Daigle, R. Dalley, N. Dee, N. Dembrow, D. Diep, S.-L. Ding, W. Dong, R. Fang, S. Fischer, M. Goldman, J. Goldy, L. T. Graybuck, B. R. Herb, X. Hou, J. Kancherla, M. Kroll, K. Lathia, B. van Lew, Y. E. Li, C. S. Liu, H. Liu, J. D. Lucero, A. Mahurkar, D. McMillen, J. A. Miller, M. Moussa, J. R. Nery, P. R. Nicovich, S.-Y. Niu, J. Orvis, J. K. Osteen, S. Owen, C. R. Palmer, T. Pham, N. Plongthongkum, O. Poirion, N. M. Reed, C. Rimorin, A. Rivkin, W. J. Romanow, A. E. Sedeño-Cortés, K. Siletti, S. Somasundaram, J. Sulc, M. Tieu, A. Torkelson, H. Tung, X. Wang, F. Xie, A. M. Yanny, R. Zhang, S. A. Ament, M. M. Behrens, H. C. Bravo, J. Chun, A. Dobin, J. Gillis, R. Hertzano, P. R. Hof, T. Höllt, G. D. Horwitz, C. D. Keene, P. V. Kharchenko, A. L. Ko, B. P. Lelieveldt, C. Luo, E. A. Mukamel, A. Pinto-Duarte, S. Preissl, A. Regev, B. Ren, R. H. Scheuermann, K. Smith, W. J. Spain, O. R. White, C. Koch, M. Hawrylycz, B. Tasic, E. Z. Macosko, S. A. McCarroll, J. T. Ting, H. Zeng, K. Zhang, G. Feng, J. R. Ecker, S. Linnarsson, E. S. Lein, Comparative cellular analysis of motor cortex in human, marmoset and mouse. Nature 598, 111–119 (2021). doi:10.1038/s41586-021-03465-8 Medline

12. K. H. Chen, A. N. Boettiger, J. R. Moffitt, S. Wang, X. Zhuang, RNA imaging. Spatially resolved, highly multiplexed RNA profiling in single cells. Science 348, aaa6090 (2015). doi:10.1126/science.aaa6090 Medline

13. Y. Sun, A. Chakrabartty, Cost-effective elimination of lipofuscin fluorescence from formalin-fixed brain tissue by white phosphor light emitting diode array. Biochem. Cell Biol. 94, 545–550 (2016). doi:10.1139/bcb-2016-0125 Medline

14. F. Chen, P. W. Tillberg, E. S. Boyden, Expansion microscopy. Science 347, 543–548 (2015). doi:10.1126/science.1260088 Medline

15. C. Xia, J. Fan, G. Emanuel, J. Hao, X. Zhuang, Spatial transcriptome profiling by MERFISH reveals subcellular RNA compartmentalization and cell cycle-dependent gene expression. Proc. Natl. Acad. Sci. U.S.A. 116, 19490–19499 (2019). doi:10.1073/pnas.1912459116 Medline

16. G. Wang, J. R. Moffitt, X. Zhuang, Multiplexed imaging of high-density libraries of RNAs with MERFISH and expansion microscopy. Sci. Rep. 8, 4847 (2018). doi:10.1038/s41598-018-22297-7 Medline

17. M. Zhang, S. W. Eichhorn, B. Zingg, Z. Yao, K. Cotter, H. Zeng, H. Dong, X. Zhuang, Spatially resolved cell atlas of the mouse primary motor cortex by MERFISH. Nature 598, 137–143 (2021). doi:10.1038/s41586-021-03705-x Medline

18. C. C. Sherwood, C. D. Stimpson, M. A. Raghanti, D. E. Wildman, M. Uddin, L. I. Grossman, M. Goodman, J. C. Redmond, C. J. Bonar, J. M. Erwin, P. R. Hof, Evolution of increased glia-neuron ratios in the human frontal cortex. Proc. Natl. Acad. Sci. U.S.A. 103, 13606–13611 (2006). doi:10.1073/pnas.0605843103 Medline

19. C. S. von Bartheld, J. Bahney, S. Herculano-Houzel, The search for true numbers of neurons and glial cells in the human brain: A review of 150 years of cell counting. J. Comp. Neurol. 524, 3865–3895 (2016). doi:10.1002/cne.24040 Medline

20. D. Keller, C. Erö, H. Markram, Cell Densities in the Mouse Brain: A Systematic Review. Front. Neuroanat. 12, 83 (2018). doi:10.3389/fnana.2018.00083 Medline

21. J. J. Letzkus, S. B. E. Wolff, A. Lüthi, Disinhibition, a Circuit Mechanism for Associative Learning and Memory. Neuron 88, 264–276 (2015). doi:10.1016/j.neuron.2015.09.024 Medline

22. H. Zeng, E. H. Shen, J. G. Hohmann, S. W. Oh, A. Bernard, J. J. Royall, K. J. Glattfelder, S. M. Sunkin, J. A. Morris, A. L. Guillozet-Bongaarts, K. A. Smith, A. J. Ebbert, B. Swanson, L. Kuan, D. T. Page, C. C. Overly, E. S. Lein, M. J. Hawrylycz, P. R. Hof, T. M. Hyde, J. E. Kleinman, A. R. Jones, Large-scale cellular-resolution gene profiling in human neocortex reveals species-specific molecular signatures. Cell 149, 483–496 (2012). doi:10.1016/j.cell.2012.02.052 Medline

23. M. Judaš, G. Sedmak, M. Pletikos, Early history of subplate and interstitial neurons: From Theodor Meynert (1867) to the discovery of the subplate zone (1974). J. Anat. 217, 344–367 (2010). doi:10.1111/j.1469-7580.2010.01283.x Medline

24. J. A. Colombo, H. D. Reisin, Interlaminar astroglia of the cerebral cortex: A marker of the primate brain. Brain Res. 1006, 126–131 (2004). doi:10.1016/j.brainres.2004.02.003 Medline

25. N. A. Oberheim, T. Takano, X. Han, W. He, J. H. C. Lin, F. Wang, Q. Xu, J. D. Wyatt, W. Pilcher, J. G. Ojemann, B. R. Ransom, S. A. Goldman, M. Nedergaard, Uniquely hominid features of adult human astrocytes. J. Neurosci. 29, 3276–3287 (2009). doi:10.1523/JNEUROSCI.4707-08.2009 Medline

26. A. A. Sosunov, X. Wu, N. M. Tsankova, E. Guilfoyle, G. M. McKhann 2nd, J. E. Goldman, Phenotypic heterogeneity and plasticity of isocortical and hippocampal astrocytes in the human brain. J. Neurosci. 34, 2285–2298 (2014). doi:10.1523/JNEUROSCI.4037-13.2014 Medline

27. E. Armingol, A. Officer, O. Harismendy, N. E. Lewis, Deciphering cell-cell interactions and communication from gene expression. Nat. Rev. Genet. 22, 71–88 (2021). doi:10.1038/s41576-020-00292-x Medline

28. J. Fan, K. Slowikowski, F. Zhang, Single-cell transcriptomics in cancer: Computational challenges and opportunities. Exp. Mol. Med. 52, 1452–1465 (2020). doi:10.1038/s12276-020-0422-0 Medline

29. X. Wang, W. E. Allen, M. A. Wright, E. L. Sylwestrak, N. Samusik, S. Vesuna, K. Evans, C. Liu, C. Ramakrishnan, J. Liu, G. P. Nolan, F.-A. Bava, K. Deisseroth, Three-dimensional intact-tissue sequencing of single-cell transcriptional states. Science 361, eaat5691 (2018). doi:10.1126/science.aat5691 Medline

30. A. Shapson-Coe, M. Januszewski, D. R. Berger, A. Pope, Y. Wu, T. Blakely, R. L. Schalek, P. H. Li, S. Wang, J. Maitin-Shepard, N. Karlupia, S. Dorkenwald, E. Sjostedt, L. Leavitt, D. Lee, L. Bailey, A. Fitzmaurice, R. Kar, B. Field, H. Wu, J. Wagner-Carena, D. Aley, J. Lau, Z. Lin, D. Wei, H. Pfister, A. Peleg, V. Jain, J. W. Lichtman, A connectomic study of a petascale fragment of human cerebral cortex. bioRxiv 2021.05.29.446289 [Preprint] (2021); https://doi.org/10.1101/2021.05.29.446289.

31. V. Stratoulias, J. L. Venero, M. È. Tremblay, B. Joseph, Microglial subtypes: Diversity within the microglial community. EMBO J. 38, e101997 (2019). doi:10.15252/embj.2019101997 Medline

32. D. Blacker, M. A. Wilcox, N. M. Laird, L. Rodes, S. M. Horvath, R. C. P. Go, R. Perry, B. Watson Jr., S. S. Bassett, M. G. McInnis, M. S. Albert, B. T. Hyman, R. E. Tanzi, Alpha-2 macroglobulin is genetically associated with Alzheimer disease. Nat. Genet. 19, 357–360 (1998). doi:10.1038/1243 Medline

33. J. N. Rauch, G. Luna, E. Guzman, M. Audouard, C. Challis, Y. E. Sibih, C. Leshuk, I. Hernandez, S. Wegmann, B. T. Hyman, V. Gradinaru, M. Kampmann, K. S. Kosik, LRP1 is a master regulator of tau uptake and spread. Nature 580, 381–385 (2020). doi:10.1038/s41586-020-2156-5 Medline

34. T. C. Südhof, Synaptic Neurexin Complexes: A Molecular Code for the Logic of Neural Circuits. Cell 171, 745–769 (2017). doi:10.1016/j.cell.2017.10.024 Medline

35. N. Baumann, D. Pham-Dinh, Biology of oligodendrocyte and myelin in the mammalian central nervous system. Physiol. Rev. 81, 871–927 (2001). doi:10.1152/physrev.2001.81.2.871 Medline

36. T. Philips, J. D. Rothstein, Oligodendroglia: Metabolic supporters of neurons. J. Clin. Invest. 127, 3271–3280 (2017). doi:10.1172/JCI90610 Medline

37. P. Lennie, The cost of cortical computation. Curr. Biol. 13, 493–497 (2003). doi:10.1016/S0960-9822(03)00135-0 Medline

38. Q. Li, B. A. Barres, Microglia and macrophages in brain homeostasis and disease. Nat. Rev. Immunol. 18, 225–242 (2018). doi:10.1038/nri.2017.125 Medline

39. D. V. Hansen, J. E. Hanson, M. Sheng, Microglia in Alzheimer’s disease. J. Cell Biol. 217, 459–472 (2018). doi:10.1083/jcb.201709069 Medline

40. A. Verkhratsky, M. S. Ho, V. Parpura, in Neuroglia in Neurodegenerative Diseases, A. Verkhratsky, M. S. Ho, R. Zorec, V. Parpura, Eds. (Springer, 2019), vol. 1175 of Advances in Experimental Medicine and Biology, pp. 15–44.

41. R. Fang et al., Conservation and divergence of cortical cell organization in human and mouse revealed by MERFISH, Dryad (2022); https://doi.org/10.5061/dryad.x3ffbg7mw.

42. H. Babcock et al., ZhuangLab/storm-control: v2019.06.28 release, Zenodo (2019); https://doi.org/10.5281/zenodo.3264857.

43. R. Fang, S. Eichhorn, G. Emanuel, H. Babcock, X. Zhuang, r3fang/MERlin: v0.2.0\_20220413, Zenodo (2022); https://doi.org/10.5281/zenodo.6459546.

44. J. R. Moffitt, D. Bambah-Mukku, S. W. Eichhorn, E. Vaughn, K. Shekhar, J. D. Perez, N. D. Rubinstein, J. Hao, A. Regev, C. Dulac, X. Zhuang, Molecular, spatial, and functional single-cell profiling of the hypothalamic preoptic region. Science 362, eaau5324 (2018). doi:10.1126/science.aau5324 Medline

45. J. R. Moffitt, J. Hao, G. Wang, K. H. Chen, H. P. Babcock, X. Zhuang, High-throughput single-cell gene-expression profiling with multiplexed error-robust fluorescence in situ hybridization. Proc. Natl. Acad. Sci. U.S.A. 113, 11046–11051 (2016). doi:10.1073/pnas.1612826113 Medline

46. F. Chen, A. T. Wassie, A. J. Cote, A. Sinha, S. Alon, S. Asano, E. R. Daugharthy, J.-B. Chang, A. Marblestone, G. M. Church, A. Raj, E. S. Boyden, Nanoscale imaging of RNA with expansion microscopy. Nat. Methods 13, 679–684 (2016). doi:10.1038/nmeth.3899 Medline

47. C. Stringer, T. Wang, M. Michaelos, M. Pachitariu, Cellpose: A generalist algorithm for cellular segmentation. Nat. Methods 18, 100–106 (2021). doi:10.1038/s41592-020-01018-x Medline

48. F. Mölder, K. P. Jablonski, B. Letcher, M. B. Hall, C. H. Tomkins-Tinch, V. Sochat, J. Forster, S. Lee, S. O. Twardziok, A. Kanitz, A. Wilm, M. Holtgrewe, S. Rahmann, S. Nahnsen, J. Köster, Sustainable data analysis with Snakemake. F1000Research 10, 33 (2021). doi:10.12688/f1000research.29032.2 Medline

49. C. Hafemeister, R. Satija, Normalization and variance stabilization of single-cell RNA-seq data using regularized negative binomial regression. Genome Biol. 20, 296 (2019). doi:10.1186/s13059-019-1874-1 Medline

50. E. Becht, L. McInnes, J. Healy, C.-A. Dutertre, I. W. H. Kwok, L. G. Ng, F. Ginhoux, E. W. Newell, Dimensionality reduction for visualizing single-cell data using UMAP. Nat. Biotechnol. 37, 38–44 (2018). doi:10.1038/nbt.4314 Medline

51. T. Stuart, A. Butler, P. Hoffman, C. Hafemeister, E. Papalexi, W. M. Mauck 3rd, Y. Hao, M. Stoeckius, P. Smibert, R. Satija, Comprehensive Integration of Single-Cell Data. Cell 177, 1888–1902.e21 (2019). doi:10.1016/j.cell.2019.05.031 Medline

52. V. A. Traag, L. Waltman, N. J. van Eck, From Louvain to Leiden: Guaranteeing well-connected communities. Sci. Rep. 9, 5233 (2019). doi:10.1038/s41598-019-41695-z Medline

53. V. Y. Kiselev, K. Kirschner, M. T. Schaub, T. Andrews, A. Yiu, T. Chandra, K. N. Natarajan, W. Reik, M. Barahona, A. R. Green, M. Hemberg, SC3: Consensus clustering of single-cell RNA-seq data. Nat. Methods 14, 483–486 (2017). doi:10.1038/nmeth.4236 Medline

54. M. Ovesný, P. Křížek, J. Borkovec, Z. Švindrych, G. M. Hagen, ThunderSTORM: A comprehensive ImageJ plug-in for PALM and STORM data analysis and super-resolution imaging. Bioinformatics 30, 2389–2390 (2014). doi:10.1093/bioinformatics/btu202 Medline

## Supplementary Tables
