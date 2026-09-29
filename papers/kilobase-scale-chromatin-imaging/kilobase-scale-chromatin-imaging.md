Review

# Advances in Chromatin Imaging at Kilobase-Scale Resolution

Alistair Boettiger[iD](https://orcid.org/0000-0002-3554-5196 "ORCID: 0000-0002-3554-5196")<sup>1,\*</sup> and Sedona Murphy<sup>2</sup>

<sup>1</sup> Department of Developmental Biology, Stanford University, Stanford, CA 94305, USA

<sup>2</sup> Department of Genetics, Stanford University, Stanford, CA 94305, USA

\*Correspondence: [boettiger@stanford.edu](mailto:boettiger@stanford.edu) (A. Boettiger).

Trends in Genetics, April 2020, Vol. 36, No. 4 · <https://doi.org/10.1016/j.tig.2019.12.010>

It is now widely appreciated that the spatial organization of the genome is non-random, and its complex 3D folding has important consequences for many genome processes. Recent developments in multiplexed, super-resolution microscopy have enabled an unprecedented view of the polymeric structure of chromatin – from the loose folds of whole chromosomes to the detailed loops of *cis*-regulatory elements that regulate gene expression. Facilitated by the use of robotics, microfluidics, and improved approaches to super-resolution, thousands to hundreds of thousands of individual cells can now be analyzed in an individual experiment. This has led to new insights into the nature of genomic structural features identified by sequencing, such as topologically associated domains (TADs), and the nature of enhancer–promoter interactions underlying transcriptional regulation. We review these recent improvements.

## Highlights

Microscopy now allows the measurement of the polymeric structure of chromatin in intact, fixed nuclei, with a resolution of a few kilobases.

Multiway contact interactions and physical separation of domains can be probed directly.

Structural information can be combined with measurements of nascent transcription, nuclear position, cellular position, and cellular morphology.

Single-cell imaging validates many of the features previously identified by bulk, proximity-based approaches, and challenges existing models of chromatin structure.

*In situ* super-resolution imaging offers new potential for multiomic single-cell analyses.

## Nuclear Microscopy Goes Molecular

Work in recent decades has shown that the spatial organization of the genome is nonrandom, and its complex 3D folding has important consequences for all genome processes including replication, segregation, repair, and transcriptional regulation [1–12]. Microscopy has long been a mainstay technique used by researchers to visualize nuclear organization, although the resolution of conventional approaches did not reach the important molecular scale of many of these processes. This is now changing because recent developments in **super-resolution microscopy** (see Glossary) approaches now provide access to an unprecedented view of the polymeric structure of chromatin – from the length-scales of whole chromosomes to the few kilobase interactions among nearby ***cis*-regulatory elements**. In place of pairwise or three-way interaction measurements, new highly multiplexed methods allow thousands of potential interactions to be probed simultaneously in each cell for unbiased image-based discovery. Facilitated by robotics and microfluidics, in conjunction with tricks to accelerate super-resolution imaging, thousands to hundreds of thousands of individual cells can be analyzed in an individual experiment, thereby providing robust statistical power to these methods. These advances have given us new insights into the relationships between chromatin structure and epigenetics [13–17], the nature of **topologically associated domains (TADs)** [16,18,19], and the nature of enhancer–promoter interactions that underlie transcriptional regulation [19], and have opened a multitude of new opportunities for future investigations.

We review the technologies that have driven these improvements. We first highlight significant technical advances in labeling and imaging which have marked a new chapter in microscopy studies of chromatin structure. In the process, we will also explain a labeling paradox – why a small-volume protocol outperforms a larger-volume alternative – and an imaging paradox – why some super-resolution techniques such as photoblinking fluors can worsen resolution in certain high-resolution chromatin imaging experiments. With this appreciation of recent technical developments, we will describe new insights into nuclear architecture revealed by these imaging techniques, highlighting some of the ways these newly revealed structures differ from the textbook picture and earlier reviews based on bulk approaches. Finally, we touch on exciting emerging frontiers and new challenges for the field.

## Glossary

***Cis* regulatory element:** a DNA sequence that influences the expression of genes on the same chromosome (in *cis*) but not of their homologs (in *trans*).

**Fluorescence *in situ* hybridization (FISH):** a method for labeling RNA or DNA by hybridization (base-pairing) with fluorescently tagged nucleic acid probes.

**Hi-C:** a genome-wide variant of chromosome conformation capture that uses restriction digestion followed by ligation and deep sequencing to assess the spatial proximity of DNA sequences.

**Oligopaints:** a method for producing renewable complex pools of synthetic oligonucleotides using array-based synthesis and PCR.

**Spectral overlap:** the portion of the light spectrum shared by two fluorescent probes.

**STORM:** stochastic optical reconstruction microscopy, a super-resolution approach which uses stochastic blinking of fluorescent molecules to separate detection events in time (in different image frames), allowing resolution of emitters. Also known as photo-activated localization microscopy (PALM), especially when the emitters are genetically encoded fluors instead of small-molecule dyes.

**Strand displacement:** a process by which a longer strand of DNA displaces a shorter strand from its longer complementary partner.

**Super-resolution microscopy:** fluorescence microscopy with a resolution better than the Abbe diffraction limit of the fluorescent label (wavelength).

**Tile:** (verb) to cover uniformly with separate nonoverlapping units.

**Topologically associated domains (TADS):** domains of the genome that exhibit higher intradomain contact than interdomain contact.

## Technical Advances

### Super-Resolution Imaging of Precisely Defined Genomic Coordinates

![Figure 1](figures/Figure_1.png)


Figure 1. Improvements in Labeling and Imaging Chromatin. (A) Schematic of evolution in probes targeting the bithorax complex (BX-C) from *Drosophila melanogaster* over the past decade, taken from our own experiments. Changes in probe cost and production time are noted. (B) Example images of the structure of the BX-C using the probe sets from (A) and the techniques indicated. Typical numbers of cells analyzed per experiment are indicated. The STORM (stochastic optical reconstruction microscopy) image is adapted, with permission, from [21]. In the ORCA (optical reconstruction of chromatin architecture) image, data are represented as colored spheres; the polymer interpolates these data in 3D to guide the eye in the correct order.

Two recent innovations have transformed sequence-specific imaging of chromatin organization – the ability to produce synthetic DNA at high complexity and large volumes, most notably through the **Oligopaints** technology [20–24] and the advent of super-resolution fluorescence microscopy techniques which allow a resolution of 50 nm or better [25–27] (Figure 1). To appreciate the contribution of these innovations and their foundations in earlier work, it will be helpful to briefly summarize earlier established approaches.

Oligonucleotide probes for imaging the 3D organization of genomic sequences have been produced through approaches that are dependent on molecular cloning, such as PCR and nick translation [28–32]. These classical methods have enabled numerous insights into the spatial organization of nucleic acids in cells and nuclei over the past 50 years [33–47]. Despite notable innovations [32,48,49], these methods provide limited control over the properties of the probe – a pool of double-stranded DNA carrying randomly interspersed modified bases, typically fragmented in variable lengths of 50–500 bp. Variability in probe quality in this approach arises owing to uncompensated variation in sequence composition across the genome in GC content, repeat content, and enzyme interaction bias. Many conventional experiments mitigate this variation by using larger genomic target windows. This has typically limited the genomic resolution of conventional **fluorescence *in situ* hybridization (FISH)** probes to 10s of kb.

### Oligopaints: Precision, Control, and Affordability

The advent of low-cost, high-complexity oligonucleotide synthesis, enabled by the proliferation of microarrays, has allowed synthetic, rationally and computationally designed oligonucleotides to circumvent many of the limitations of cloning-dependent approaches [20,32,50–52]. Control of the nucleic acid sequence at the basepair level allows computational design of an optimal array of short homologous sequences (typically 20–50-mers). All oligonucleotides can be made to the same length (for more uniform diffusion), and selected for similar GC content, melting point, and degree of secondary structure. Computational tools identify the best way to **tile** the oligonucleotides across the target to maximize their number and uniformity of hybridization properties, while avoiding potential off-target binding. Thus, although genomic targets vary substantially in features which affect hybridization, the computationally designed probes reduce this variation, enabling increasingly high-throughput and multitarget applications. The use of array-based oligonucleotide probes was introduced by several groups [20,51,52], although the variation called Oligopaints [20] has been most widely adopted, in part because of its clear and improving pipelines for computational design and probe synthesis [22,24,53] and the integration of synthetic handles for downstream applications [17,21,24,54].

Approaches for making Oligopaints have become steadily easier and more cost-efficient in recent years. An original emulsion PCR-based approach costing ~$900/μmol probe was replaced with a traditional PCR amplification and labeling step, requiring only 3 days at one tenth the cost in reagents [20]. Further improvements followed by removing gel-based purification [22] and minimizing the use of milliliter-scale PCR [24]. The evolved production protocols reduced reaction volumes needed for micromolar scale probe production by two orders of magnitude, cutting cost by at least an order of magnitude [24]. This was achieved by relying on *in vitro* transcription (IVT) as a key amplification step, followed by reverse transcription (RT) to convert probes back to more stable DNA [24,55,56].

How does a smaller volume reaction help to increase yield, and how can it be more cost- and time-efficient to convert from DNA to RNA and back, rather than cleaning up a labeled PCR product? The key insight is that IVT and RT reactions can be carried out at a very high concentration of substrate and product, unlike PCR. Amplification by IVT reduces the loss of diversity inherent in competitive exponential growth of PCR. RT also produces single-stranded DNA, removing the need for enzymatic or gel-based separation. Small-volume (high-concentration) protocols dramatically reduce enzyme and purification costs, and enable 96-well plate parallel processing. These advances have facilitated the production of the enormous amounts of probe required for hybridization-based spatial transcriptomic methods such as multiplex error robust FISH (MERFISH) [24] and subsequent massively parallel RNA imaging [53,57–63]. It also enabled targeted whole-chromosome-scale imaging [54,64,65] and subsequent super-resolution experiments probing genomic structure [14,17–19,21,64,66].

Another advantage of Oligopaints has been the ability to multiplex experiments using sequential rounds of imaging to expand the number of targets beyond the chromatic limits set by **spectral overlap**. This is achieved by appending distinct synthetic barcode sequences to the probes. These barcodes can then be labeled through hybridization with fluorescently labeled secondary oligonucleotides without requiring a distinct fluorescent dye for each target. The use of adapter/bridge oligonucleotides to link the unique barcode to a common fluorescently-labeled oligonucleotide can further increase the flexibility and decrease the cost of labeling [17–19,54]. Aided by advances in robotic fluid handling, the number of sequential labeling rounds used in published experiments has increased from 16 [24] to ~100 [19], with individual rounds requiring only 10–30 minutes [19,24,53]. Methods of extinguishing fluorescent signal after imaging have also evolved from photobleaching [24,64] (which requires significant time and is not compatible with relabeling controls) to DNase [67] (not compatible with DNA targets) to fluor cleavage [53] (fast, but not compatible with relabeling) to **strand displacement** [18,19]. The latter method is not only the fastest, because it can be performed in the same reaction in which new labels are added and thus adds no time, but is also cheaper than fluor cleavage – disulfide-linked fluors and TCEP [tris(2-carboxyethyl)phosphine] for cleavage are among the most costly reagents in the experiment – and allows repeated labeling of the same target.

### Super-Resolution Chromatin Imaging

![Figure 2](figures/Figure_2.png)


Figure 2. Similarities and Differences Explained: Diffraction-Limited, STORM Imaging, OligoSTORM, and ORCA. (A) In STORM (e.g., [14]) a sparse subset of fluors is activated at a time such that their detected diffraction patterns (also known as point-spread functions) do not overlap. The centroids can be fit computationally (red crosses). After many frames of photoswitching, the positions of all individual fluorophore centroids are combined to form a super-resolution image. Spectrally distinct fluorophores have been used for multicolor imaging, although different color channels have quantitatively different performance, affecting resolution [14,150]. (B) In OligoSTORM [17,18], different portions of the chromatin are labeled with different barcodes, enabling reliable STORM in an arbitrary number of pseudocolors by sequential rounds of STORM and then hybridization. (C) In ORCA [19], every short segment (1–10 kb) of chromatin is given its own barcode. No stochastic switching is used, allowing lower laser powers, a wider field of view, and faster imaging. More sequential hybridization rounds are necessary to complete the domain. A smooth interpolation of the recorded centroids approximates the chromatin path. In all the methods, temporally separated images circumvent the diffraction limit for spatial separation. Fiducial labels are imaged in parallel with data collection to correct for nanoscopic drift during imaging. (D) Table comparing the different features that can be measured with each approach, with example images adapted, with permission, from [14,17,19]. Measurement of TADs is taken to mean *de novo* mapping of TAD boundaries independently of 3C methods or related sequencing-dependent technologies. Abbreviations: Chr, chromosome; FOV, field of view; ORCA, optical reconstruction of chromatin architecture; STORM, stochastic optical reconstruction microscopy; TAD, topologically associated domain.

The ability to densely label chromatin with oligonucleotide-probes that specifically match genomic features such as chromatin boundaries, without restrictions based on the existing borders of bacterial artificial chromosomes (BACs) or other templates, has enabled new investigations into the links between epigenetic state and 3D chromatin structure. Single-molecule localization microscopy (SMLM)-based super-resolution methods such as **STORM**/PALM provided the resolution boost needed to exploit this dense, precise labeling. These methods circumvent the diffraction limit by separating in time fluorescent signals that are too close to resolve in space. To achieve this, all the fluorophores are initially converted into a nonfluorescent dark state, and a subset are then stochastically converted back into the bright state. This subset must be sufficiently sparse that no two molecules within a diffraction-limited distance are bright (Figure 2A). The position of these molecules can be found with high precision by fitting the center of their fluorescent signal, with a precision limited only by the number of photons (brightness) and the noise of the detector (camera). Other super-resolution methods such as structured illumination microscopy (SIM) have also been applied to chromatin imaging and can acquire data faster, although the more modest twofold increase in resolution of linear SIM is notably less than that afforded by SMLM [68]. STORM-based methods have been especially effective to study chromatin structural properties that do not depend on knowing the precise polymer trajectory of the chromosome, such as compaction, asphericity, variable or smooth density, and degree of intermixing of select regions (Figure 2D). The first major insights from super-resolution imaging explored how these structural properties varied with distinct epigenetic states (discussed below).

Instead of exploiting the precision labeling of Oligopaints, an innovative approach from Wang and colleagues exploited the use of orthogonal barcode sequences of Oligopaints to 'walk' along whole chromosomes in megabase-scale steps, providing a megabase-resolution view of the trajectory of individual chromosomes. The average interactions across the chromosomes from a mere ~100 cells exhibited remarkable agreement with the checkerboard compartment pattern seen in **Hi-C** experiments which average millions of cells – suggesting that these interactions are surprisingly stereotyped [64]. Merging these approaches, investigators have recently combined the higher degree of multiplexing enabled by barcoded Oligopaints with the resolution of densely labeled chromatin imaged by STORM [17,18] to study the finer, sub-megabase scale structure of chromosomes (Figure 2B). Nir and colleagues used sequential STORM imaging with larger 100–1000 kb step sizes, each matched to boundaries previously identified by Hi-C, and spanning up to 8 Mb of the chromosome [17]. Concurrently, Bintu, Mateo, and colleagues used uniform 30 kb steps. The degree of overlap between the 3D point clouds for any pair of steps showed a box-like organization that corresponded perfectly to the TADs identified by Hi-C, the first demonstration of mapping architectural features of TADs and loops *de novo* from microscopy approaches [18]. In all these experiments, the qualitative and quantitative agreement between indirect, sequencing-based Hi-C and the microscopy results have provided encouraging crossvalidation of both methods. Although Hi-C remains much superior in coverage, microscopy has opened new biological insights into higher-order physical 3D structures and cell–cell variation (discussed in the next section).

### An Imaging Paradox: Understanding Resolution

![Figure 3](figures/Figure_3.png)


Figure 3. Limits of Stochastic Optical Reconstruction Microscopy (STORM). For stochastic localization of individual fluors in STORM to be advantageous, the absolute spread of the fluorescent molecules positions (purple stars) should be greater than the precision at which individual fluors can be localized by photoswitching (red crosses). In this regime, the localizations from photoswitching (red crosses) provide a better description of the true location and physical extent of the fluors than the centroid (blue cross). If the distance between molecules is smaller than the localization precision, the centroid from the combined emission of all fluors provides a more accurate estimate of the position than individual photoswitching events.

As the step size for each barcode in OligoSTORM becomes smaller, the physical size of the domain approaches the resolution limit of STORM (Figure 3). At this point, using STORM – that is, localizing the fluors attached to the domain one at a time by stochastic activation – can actually reduce the resolution of the data. This leads to our second paradox – how can a super-resolution approach make the resolution worse? If the physical separation of the fluors is smaller than the photon-limited resolution of an individual fluor, a more accurate measurement is achieved merely by combining the photons of all fluors and ignoring the minute physical separation (Figure 3). Dispensing with photoswitching has further advantages for resolution. Because the molecules blink stochastically and briefly, STORM techniques must sacrifice *x–y* resolution to approximate the *z* position from a 2D image. Popular *z* estimation methods for STORM have limited dynamic range (typically <1 μm), making it necessary to sample several focal planes (typically >4 μm), during which time out-of-focus fluors are bleaching, reducing the resolution. By contrast, the centroid of each unresolved cluster of fluors yields many more photons to enhance localization precision, and can be scanned axially with no tradeoff in lateral resolution. Moreover, it allows the use of optimally bright nonphotoswitching fluors and buffers. Imaging is much faster because there is no need to record long movies of stochastic blinking events in which the region of interest is primarily blank. The high laser power density required for stochastic photoswitching can also be avoided, allowing the user to spread limited power over a larger field of view (laser power density is typically the major limitation to field-of-view size). Finally, the collected data occupies 10–100-fold less disk space. With typical STORM experiments requiring 5–50 Tb of storage, data volume is a major limitation in storage and data-processing costs. Collectively, these differences contribute substantially to the difference in the number of cells recently analyzed by STORM (e.g., <100–7000 cells) [14,17,18] and nonstochastic blinking super-resolution approaches that we will describe next (>100 000 cells) [18,19,69].

By reducing the step size of sequentially imaged regions to 2–10 kb, Mateo and colleagues were therefore able to scale up the throughput of data collection to easily acquire more cells, while still tracing domains ranging from 100 to 700 kb [19]. As discussed above, this smaller step size allows sub-diffraction spatial resolution without the need for STORM and provides enhanced genomic resolution, allowing a better measure of the path of the DNA polymer. Because the approach is still a single point-source-based optical reconstruction technique, like STORM, but is no longer stochastic, and unlike STORM is specific to DNA, it was named 'optical reconstruction of chromatin architecture' (ORCA; Figure 2C). This method builds on previous sequential imaging at megabase resolution [64] and the insights provided by labeling consecutive 30 kb domains with STORM versus centroid fitting only [18]. Mateo and colleagues optimized the approach for use in tissue sections, simultaneously mapping the cellular spatial context (its connectome in the embryo) with its genome structure. The authors combined it with sequential labeling of dozens of mRNAs to sample the transcriptome and provide information on the different cell types. In addition, nascent transcripts were labeled with intronic probes, enabling new studies of the effects of enhancer–promoter interactions on nascent transcription state. A conceptually similar approach appeared at the same time, termed ‘Hi-M’ (high-throughput, high-resolution, high-coverage microscopy). This differed in its use of a nonuniform distribution of barcode probes, resulting in an average resolution of 17 kb, and in its application in much thicker wholemount *Drosophila* embryos in place of cryosections [69].

### Technical Advances To Watch For

We expect to see considerable technical advances in imaging fixed cells in coming years, especially in terms of enhanced throughput, more analyses in primary tissues, new multimodal super-resolution imaging of DNA with protein, and the development of less perturbative methods (see Outstanding Questions). Although we anticipate some improvement in resolution, dramatic advances may need to await the development of different labeling approaches. Currently, labeling of sequence, rather than localization accuracy, is the major challenge to super-resolution of DNA, and this cannot be readily addressed through advances in light microscopy such as signal amplification [70–76] or electron microscopy with immunogold [77–80]. Moreover, it is uncertain to what extent chromatin structure has been preserved at length-scales finer than current super-resolution imaging described here.

Technological innovations that improve the throughput of these methods will enable their use in screens to identify how chromatin structure responds to a wide range of *cis* mutations, *trans* perturbations, and environmental perturbations, all with high temporal resolution relative to the time of perturbation. Given the large number of cells required by sequencing-based methods such as Hi-C, the stagnating costs of sequencing, and the poor scaling of resolution with sequencing depth, it will be expensive to conduct such screens across an array of timepoints using these methods. By contrast, ORCA is already able to image many different cell types within a single experiment and can identify unique and shared structural features of these populations. In place of using mRNA expression profiles to separate cell types [19], new methods using spatial position or barcodes will allow users to distinguish cells from different treatments, genetic backgrounds, and timepoints. Because as few as 100 cells can provide reasonable mapping of TADs, subTADs, and loops, increasing the number of cells per experiment to millions of cells will allow potentially hundreds of distinct conditions to be screened in a single experiment, rapidly and at low cost. Although it is unlikely that ORCA will provide a whole-genome view of response to perturbation, such whole-genome views are not essential to understanding the effects or dynamics of many perturbations. These same properties of spatial resolution and throughput will also greatly facilitate exploration of chromatin structure in tissue samples, which to date has largely been concentrated in cell lines. Although live-cell imaging methods will be necessary to resolve the stochastic dynamics in these experiments, live approaches are not poised to be able to map TADs or process large numbers of cells (Box 1).

### Box 1. When Is a TAD Not a TAD?

Methods with progressively finer resolution of the polymer trajectory of the chromatin have now started to clarify some of the most studied and debated questions of chromatin structure, such as the nature of the TAD. TADs were originally reported from Hi-C data [151–153] and have since also been found by related techniques that infer 3D structures from a sequencing readout of a large population of cells [154,155]. They were described as domains of the chromatin which exhibit more frequent intradomain than interdomain contacts and appear as boxes on the diagonal of a chromatin contact map. From flies to humans, the genome partitions into TADs of variable size, leading some to call them the ‘building blocks of the genome’ [156,157]. The correlation of TAD boundaries with other important biological features such as the boundaries of epigenetic domains, replication domains, and clusters of commonly coregulated genes suggests that these structures may be functionally important [1,2,10]. Consistent with this, mutations that disrupt TAD organization in many cases lead to aberrant gene expression [19,117,118,158,159]. Despite this interest, there has been much controversy over defining a TAD. Do these patterns in population average data reflect the existence of a globular domain, isolated from neighboring globular domains by loops pinched by CTCF and cohesin, as TADs are frequently depicted in reviews and summary figures? That is to say, are TADs a structural feature the way the nucleus is a structural feature – or are TADs only a property of an ensemble, much in the same way as the temperature of a room is an emergent property of the motion of many molecules. Polymer simulations can reproduce the population average distribution of TADs without globular domains or even detectably separated domains at the single-cell level [160].

#### Key FigureRecent Biological Insights from Advances in Super-Resolution Imaging of Chromatin

![Figure 4](figures/Figure_4.png)


Figure 4. (A) Epigenetic domains are generally not resolved using conventional microscopy but reveal structurally distinct organization such as compaction, asphericity, and lack-of-mixing when resolved in super-resolution [13–16,66]. An example image adapted, with permission, from [14]. (B) Heterogeneous topologically associated domain (TAD)-like domains are observed in single cells by using multiplexed super-resolution imaging. There is no one-to-one correspondence between the TAD-like domains of single cells and the TADs in the population data, but TAD-like domain boundaries occur more frequently at population TAD boundary positions [18]. Images adapted, with permission, from [18]. (C) In specific cell types in *Drosophila* embryos, neighboring active *Hox* genes are physically separated from one another into distinct TADs. This separation depends on boundary elements at the border of these TADs [19]. Image adapted, with permission, from [19]. Abbreviations: K27ac, histone H3 acetylated on lysine 27; K27me3, histone H3 trimethylated on lysine 27.

The single-cell contact maps of Bintu *et al.* and Mateo *et al.* frequently exhibit TAD-like structures – local domains of enhanced contact that are well separated from one another, so as to create boxes on the diagonal of the single-cell contact map (Figure 4B) [18,19]. In 3D these structures resemble separated globules, as TADs are commonly depicted in schematics and review articles. However, are they TADs? No. Where TAD boundaries are defined by particular genomic coordinates, these globular domain transitions can be found at different frequencies throughout the region. The transitions have a statistical preference for particular positions, and when all the transitions are averaged together in population data the TADs emerge from the microscopy data in the precise pattern measured with bulk Hi-C [18,19,69]. These data indicate that TADs are not structural building blocks in the way that the chromosome territory is a structure. Despite numerous reviews drawing the parallel between chromosome territories and TADs as different scales of genome folding, the microscopy data now show that one is a physical structure that can be seen in single cells whereas the other is a statistical feature which only exists in a population. The distinction is potentially confusing because single cells do exhibit globular domains which in some cells align with TADs. Nevertheless, imaging in perturbed cell lines makes the difference clear: the globular, TAD-like features of single cells persist in the absence of cohesin, whereas TADs within a common epigenetic state (e.g., A-compartment) disappear [161]. The microscopy data show exactly how this pattern emerges: the statistical positioning of the boundaries becomes uniform instead of biased to CTCF sites, such that the population average is free of boundaries even though individual cells retain globules [18]. These differences observed in the distribution of conformations at the single-cell level in both wild-type and perturbed conditions also provide valuable new data with which to distinguish competing mechanistic models of chromatin folding [160,162–166].

Imaging the nanoscale distribution of chromatin proteins in combination with ORCA is another developing area in which we expect progress. Significant advances too numerous to summarize here [81–96] have been made in imaging nuclear proteins in both live and fixed cells using super-resolution, although most protein-labeling data to date lack information on sequences associated with different features. A major challenge to multimodal (protein plus DNA) imaging will be to achieve sufficiently high labeling efficiency of the protein targets [97,98]. Recent advances in protein labeling [99–107] aided by new benchmarking approaches to measure efficiency [97,98] augur for exciting advances.

An essential area of research will be the development of less perturbative labeling and imaging strategies. Key to such work will be robust multiscale metrics of chromatin structure. For example, a common objection to hybridization-based approaches is that they denature the DNA double helix and generally unfold proteins. However, if proteins and DNA denature *in situ* (in place, to nanoscale accuracy) these molecular-scale perturbations would be unresolved and of no consequence to the nanoscale super-resolution methods discussed here. We look forward to the development of methods which chemically freeze DNA and protein in place with a physical constraint equal or better than the resolution. Some molecular-scale flexibility will still be desired in these approaches to facilitate the entry/diffusion and binding of labeled probes. The method will also need to be rapid – without time for degradation or activation of cell stress-response pathways during the chemical freezing process. Existing fixative approaches such as aldehyde crosslinking, high-pressure freezing, and heat fixation may be part of the way there. The use of heat denaturation-free methods such as exonuclease digestion down to single-stranded DNA, as in RASER-FISH [108], or Cas9-mediated denaturation and binding, as in CASFISH [109], provide promising new directions. In any case, imaging of relevant distance-scale markers (kilobase to megabase features separated by 10s of nanometers, not Ångstroms), should be used to assess perturbation. Considerable recent advances in labeling regions of chromatin for live imaging [110–114] will make these challenging measurements increasingly feasible.

## Biological Insights

### Links between Epigenetic State and Chromatin Folding

STORM-based chromatin studies that resolve compaction, spreading, and mixing of chromatin below the diffraction limit without resolving the polymer trajectory have provided exciting insights into the links between epigenetic state and chromatin folding. For example, a survey of three major epigenetic states of chromatin in *Drosophila* – active, inactive, and Polycomb (Pc)-repressed – have revealed that each chromatin state follows distinct power-law scaling of domain size as a function of length, suggesting that common physical principles that track with epigenetic state may dominate nuclear chromatin folding [14]. The three epigenetic classes also differed in their packaging density, the degree of self-interaction within a domain, and the degree to which they intermix or separate from one another (Figure 4A, Key Figure).

Super-resolution imaging has been particularly informative in revealing the organization of Pc-bound chromatin – an epigenetic state associated with facultatively repressed genes. In both *Drosophila* and mouse, Pc domains were found to be largely compact, globular structures, contrasting with the extended and often multilobed organization of active chromatin [13–16]. Pc-repressed domains also exhibit greater intradomain mixing and greater separation from neighboring active chromatin than other forms of transcriptionally silent chromatin [14]. The compacted, globular structure is lost upon removal of the Pc-group protein, Polyhomeotic (Ph) [14,15,115], which suggests that PRC1 activity (of which Ph is a core component), rather than the histone H3 lysine 27 trimethylation (K27me3) deposited by PRC2, is they key determinant of these structural features. Because Pc chromatin plays an important role in epigenetic memory, maintaining transcriptional silencing across cell divisions and for months to decades in post-mitotic cells, it has been postulated that its unique structural features contribute to this ability [14,15], although further investigation will be necessary to test this hypothesis and dissect the key features.

### Epigenetic-Independent Boundaries

Although recent super-resolution chromatin microscopy experiments have supported the conclusion that epigenetic states (e.g., active, Pc-repressed, HP1-repressed) contribute to the 3D partitioning of the genome through homotypic association, the roles of epigenetics-independent features have been less clear – especially outside *in vitro* mammalian cell culture. Taking advantage of the ability of ORCA to map even very small TADs (<20 kb) with high resolution in small populations of cells, Mateo and colleagues identified a strong, cell type-specific physical partition of the posterior Hox complex separating the transcriptionally active *Ubx* and *AbdA* genes (Figure 4C). Unlike most structural boundaries studied in cultured *Drosophila* cells *in vitro*, this separation does not correspond to a difference in epigenetic state and cannot be explained by homotypic association or heterotypic avoidance. Intriguingly, deleting a small (4 kb) element at the boundary of these two larger (~60 kb) physically separated domains abrogated this partitioning and led to misexpression of both genes [19]. This showed that epigenetic state is not the only structural organization mechanism functioning in *Drosophila* [116]. It also shows that border elements can contribute to the separation of much larger flanking regions of chromatin *in vivo*, consistent with interpretations from systems where much more abundant cell populations have made 3C analysis feasible [117-123]. How such relatively small border elements (also known as insulators) influence physical interactions across such substantial distances of a soft polymer remains a mystery. However, single-cell images of these separated domains should certainly help to resolve this question by allowing direct testing of some hypothesized models.

### New Biological Frontiers

These recent advances leave the community ready to investigate a range of exciting longstanding questions pertaining to chromatin structure (see Outstanding Questions). There has been considerable interest in the potential of multiway interactions to achieve novel forms of regulation. For example, it has been hypothesized that separate enhancers (or elements of a superenhancer) may interact with one another to seed a high local concentration of specific transcription factors (TFs) and trigger condensate formation to regulate gene expression [90,124–126]. It has also been hypothesized that the formation of TF condensates 100s of nanometers across could allow enhancer–promoter communication without proximity [110,125,127]. ORCA provides the ability to resolve clusters of enhancers and their target promoters, to test whether multiway hubs form and whether hub formation correlates with enhanced gene expression. Similarly, it provides a chance to test the action-at-a-distance proposal by relating enhancer–promoter positions to RNA expression, especially if combined with imaging of TF condensates.

Advances in imaging also promise to provide new insights into the longstanding mystery of insulation. Originally identified by transgenic approaches, insulators are genomic elements which can negate the effect of an enhancer specifically when positioned between the enhancer and its cognate promoter [128–137]. Several hypotheses have been posited over the years to explain this phenomenon, including that insulators function as a competitive promoter bait, a directed tether, an anchor of an isolating loop domain, or a stiff or greatly decondensed chromatin region [128–137]. With the ability to visualize the chromatin path on the length-scale of these enhancer–promoter–insulator interactions, many of these structural models may soon be tested directly for the first time.

## Outstanding Questions

How should we store, analyze, and annotate large imaging datasets measuring genome structure?

At what length-scale is the structure of chromatin preserved by current imaging and labeling methods, and at what length-scales is it perturbed? What is the best way to measure this?

How can we image protein and DNA structure simultaneously to better test models of how chromatin proteins shape chromatin structure?

What proteins play important roles in shaping chromatin structure in animals, and can we develop image-based screens to identify them? By what mechanisms do they work – as motors, as self-associating liquid droplets, as sticky tethers on a polymer, or as polymerizing agents? How can we image these factors in single cells with their DNA substrates to distinguish between these mechanisms?

How do multiple enhancers regulate a single gene?

How do insulators prevent aberrant interaction between enhancers and promoters?

## Concluding Remarks and Future Perspectives

From pairs of spots separated by hundreds of kilobases of unseen turns of DNA to nanoscale 3D trajectories with sequence features resolved at the level of ~2 kb in thousands of cells, the past decade has witnessed a significant revolution in chromatin imaging of fixed nuclei.

Although for the sake of brevity we have focused on advances in imaging fixed cells at high spatial resolution, recent advances in live imaging have confirmed the dynamic and frequently transient nature of these interactions as suggested by the heterogeneity of structural properties measured by fixed approaches [18,19,47]. The development of the CARGO system has allowed live imaging of nonrepetitive regulatory sequences using chimeric arrays of guide RNAs and dCas9 [138]. This approach has been combined with imaging of chromatin-associated proteins such as Mediator complex [89]. Tandem arrays of heterologous TF binding sites (such as TetO) have provided a first glimpse of the dynamics of chromatin interactions of sites proximal to interacting enhancers and promoters [110,113,114]. More widespread application of the MS2 system to label RNAs in live cells is providing new insight about transcriptional dynamics, including regulation of bursting kinetics [89,110,113,139–145], new evidence of rapidly encoded transcriptional memory [146], and coordinated activation of two genes by the same promoter [141,145]. We look forward to seeing more minimally perturbative imaging approaches with smaller arrays, approaches that allow fluorescent labels to be positioned closer to enhancer/promoter elements for more accurate tracking, brighter live-compatible labels to improve resolution, and more efficient protocols for engineering labels into cells and embryos.

Recent improvements in super-resolution microscopy for chromatin organization have the promise to address many gaps in the field, but, to achieve the impact of sequencing-based approaches, innovations will be necessary to make the technologies more widely accessible. Many features make microscopy appealing, such as the perseveration of spatial organization in tissues, the small number of cells required for detecting features such as TADs, the ability to process many thousands of cells per experiment easily and cheaply, integration with RNA detection, and the low cost per experiment once the equipment and expertise are in place. Sequencing-based approaches such as Hi-C have set a remarkable standard for portability of both experimental procedures and computational analysis pipelines. The advances in super-resolution and high-throughput microscopy have relied largely on home-built setups integrating optics and automated fluid handling [17–19,69]. Some commercial setups are emerging [17], although significant further advances will be necessary to match the throughput of home-built methods and to integrate with established optical setups. A variety of resources have emerged to aid probe design [20,53,147–149], but tools that combine both flexibility and ease of use are sorely needed. The large datasets produced highlight a need for improved tools for data analysis, data sharing, and data browsing. Given a robust computational community interested in genome structure, we hope to see advances in these tools in the coming years.

## Acknowledgments

We thank members of the laboratory of A.B. and Chao-ting Wu for helpful comments and suggestions on the manuscript. This work is supported by a National Institutes of Health (NIH) New Investigator grant to A.B. (DGM132935A).

## References

1. Szabo, Q. *et al.* (2019) Principles of genome folding into topologically associating domains. *Sci. Adv.* 5, eaaw1668

2. Yu, M. and Ren, B. (2017) The three-dimensional organization of mammalian genomes. *Annu. Rev. Cell Dev. Biol.* 33, 265–289

3. Rowley, M.J. and Corces, V.G. (2018) Organizational principles of 3D genome architecture. *Nat. Rev. Genet.* 19, 789–800

4. Spielmann, M. *et al.* (2018) Structural variation in the 3D genome. *Nat. Rev. Genet.* 7, 85–97

5. Spitz, F. (2016) Gene regulation at a distance: from remote enhancers to 3D regulatory ensembles. *Semin. Cell Dev. Biol.* 57, 57–67

6. van Steensel, B. and Furlong, E.E.M. (2019) The role of transcription in shaping the spatial organization of the genome. *Nat. Rev. Mol. Cell Biol.* 20, 327–337

7. Robson, M.I. *et al.* (2019) Regulatory landscaping: how enhancer–promoter communication is sculpted in 3D. *Mol. Cell* 74, 1110–1122

8. Mirny, L.A. *et al.* (2019) Two major mechanisms of chromosome organization. *Curr. Opin. Cell Biol.* 58, 142–152

9. Furlong, E.E.M. and Levine, M. (2018) Developmental enhancers and chromosome topology. *Science* 361, 1341–1345

10. Long, H.K. *et al.* (2016) Ever-changing landscapes: transcriptional enhancers in development and evolution. *Cell* 167, 1170–1187

11. Dekker, J. and Mirny, L.A. (2016) The 3D genome as moderator of chromosomal communication. *Cell* 164, 1110–1121

12. Bickmore, W. and Pombo, A. (2019) Editorial overview: genome architecture and expression. *Curr. Opin. Genet. Dev.* 55, iii–iv

13. Fabre, P.J. *et al.* (2015) Nanoscale spatial organization of the HoxD gene cluster in distinct transcriptional states. *Proc. Natl. Acad. Sci. U. S. A.* 112, 13964–13969

14. Boettiger, A.N. *et al.* (2016) Super-resolution imaging reveals distinct chromatin folding for different epigenetic states. *Nature* 529, 418–422

15. Kundu, S. *et al.* (2017) Polycomb repressive complex 1 generates discrete compacted domains that change during differentiation. *Mol. Cell* 65, 432–446

16. Szabo, Q. *et al.* (2018) TADs are 3D structural units of higher-order chromosome organization in *Drosophila*. *Sci. Adv.* 4, eaar8082

17. Nir, G. *et al.* (2018) Walking along chromosomes with super-resolution imaging, contact maps, and integrative modeling. *PLoS Genet.* 14, e1007872

18. Bintu, B. *et al.* (2018) Super-resolution chromatin tracing reveals domains and cooperative interactions in single cells. *Science* 362, eaau1783

19. Mateo, L.J. *et al.* (2019) Visualizing DNA folding and RNA in embryos at single-cell resolution. *Nature* 568, 49–54

20. Beliveau, B.J. *et al.* (2012) Versatile design and synthesis platform for visualizing genomes with Oligopaint FISH probes. *Proc. Natl. Acad. Sci. U. S. A.* 109, 21301–21306

21. Beliveau, B.J. *et al.* (2015) Single-molecule super-resolution imaging of chromosomes and in situ haplotype visualization using Oligopaint FISH probes. *Nat. Commun.* 6, 7147

22. Schmidt, T.L. *et al.* (2015) Scalable amplification of strand subsets from chip-synthesized oligonucleotide libraries. *Nat. Commun.* 6, 8634

23. Beliveau, B.J. *et al.* (2017) In situ super-resolution imaging of genomic DNA with OligoSTORM and OligoDNA-PAINT. *Methods Mol. Biol.* 1663, 231–252

24. Chen, K.H. *et al.* (2015) Spatially resolved, highly multiplexed RNA profiling in single cells. *Science* 348, 412

25. Betzig, E. *et al.* (2006) Imaging intracellular fluorescent proteins at nanometer resolution. *Science* 313, 1642–1645

26. Rust, M.J. *et al.* (2006) Sub-diffraction-limit imaging by stochastic optical reconstruction microscopy (STORM). *Nat. Methods* 3, 793–795

27. Huang, B. *et al.* (2008) Three-dimensional super-resolution imaging by stochastic optical reconstruction microscopy. *Science* 319, 810–813

28. Pardue, M.L. and Gall, J.G. (1969) Molecular hybridization of radioactive DNA to the DNA of cytological preparations. *Proc. Natl. Acad. Sci. U. S. A.* 64, 600–604

29. Bauman, J.G. *et al.* (1980) A new method for fluorescence microscopical localization of specific DNA sequences by in situ hybridization of fluorochromelabelled RNA. *Exp. Cell Res.* 128, 485–490

30. Itzkovitz, S. and van Oudenaarden, A. (2011) Validating transcripts with probes and imaging technology. *Nat. Methods* 8, S12–S19

31. Levsky, J.M. and Singer, R.H. (2003) Fluorescence in situ hybridization: past, present and future. *J. Cell Sci.* 116, 2833–2838

32. Huber, D. *et al.* (2018) Fluorescence in situ hybridization (FISH): history, limitations and what to expect from micro-scale FISH? *Nanoscale Microscale Thermophys. Eng.* 1, 15–24

33. McGinnis, W. *et al.* (1984) A conserved DNA sequence in homoeotic genes of the *Drosophila* antennapedia and bithorax complexes. *Nature* 308, 428–433

34. Harding, K. *et al.* (1985) Spatially regulated expression of homeotic genes in *Drosophila*. *Science* 229, 1236–1242

35. Chambeyron, S. and Bickmore, W.A. (2004) Chromatin decondensation and nuclear reorganization of the HoxB locus upon induction of transcription. *Genes Dev.* 18, 1119–1130

36. Eskeland, R. *et al.* (2010) Ring1B compacts chromatin structure and represses gene expression independent of histone ubiquitination. *Mol. Cell* 38, 452–464

37. Bantignies, F. *et al.* (2011) Polycomb-dependent regulatory contacts between distant Hox loci in *Drosophila*. *Cell* 144, 214–226

38. Cheutin, T. and Cavalli, G. (2012) Progressive polycomb assembly on H3K27me3 compartments generates polycomb bodies with developmentally regulated motion. *PLoS Genet.* 8, e1002465

39. Cheutin, T. and Cavalli, G. (2018) Loss of PRC1 induces higher-order opening of Hox loci independently of transcription during *Drosophila* embryogenesis. *Nat. Commun.* 9, 3898

40. Mahy, N.L. *et al.* (2002) Gene density and transcription influence the localization of chromatin outside of chromosome territories detectable by FISH. *J. Cell Biol.* 159, 753–763

41. Rabin, M. *et al.* (1985) Two homoeo box loci mapped in evolutionarily related mouse and human chromosomes. *Nature* 314, 175–178

42. Williamson, I. *et al.* (2016) Shh and ZRS enhancer colocalisation is specific to the zone of polarising activity. *Development* 143, 2994–3001

43. Joyce, E.F. *et al.* (2012) Identification of genes that promote or antagonize somatic homolog pairing using a high-throughput FISH-based screen. *PLoS Genet.* 8, e1002667

44. Bolzer, A. *et al.* (2005) Three-dimensional maps of all chromosomes in human male fibroblast nuclei and prometaphase rosettes. *PLoS Biol.* 3, e157

45. Shachar, S. *et al.* (2015) Identification of gene positioning factors using high-throughput imaging mapping. *Cell* 162, 911–923

46. Giorgetti, L. *et al.* (2015) High-resolution 3D DNA FISH using plasmid probes and computational correction of optical aberrations to study chromatin structure at the sub-megabase scale. *Methods Mol. Biol.* 1262, 37–53

47. Finn, E.H. *et al.* (2019) Extensive heterogeneity and intrinsic variation in spatial genome organization. *Cell* 176, 1502–1515

48. Bienko, M. *et al.* (2012) A versatile genome-scale PCR-based pipeline for high-definition DNA FISH. *Nat. Methods* 10, 122–124

49. Cremer, M. *et al.* (2008) Multicolor 3D fluorescence in situ hybridization for imaging interphase chromosomes. *Methods Mol. Biol.* 463, 205–239

50. Müller, P. *et al.* (2010) COMBO-FISH enables high precision localization microscopy as a prerequisite for nanostructure analysis of genome loci. *Int. J. Mol. Sci.* 11, 4094–4105

51. Boyle, S. *et al.* (2011) Fluorescence in situ hybridization with high-complexity repeat-free oligonucleotide probes generated by massively parallel synthesis. *Chromosom. Res.* 19, 901–909

52. Yamada, N.A. *et al.* (2011) Visualization of fine-scale genomic structure by oligonucleotide-based high-resolution FISH. *Cytogenet. Genome Res.* 132, 248–254

53. Moffitt, J.R. *et al.* (2016) High-throughput single-cell gene-expression profiling with multiplexed error-robust fluorescence in situ hybridization. *Proc. Natl. Acad. Sci. U. S. A.* 113, 11046–11051

54. Fields, B.D. *et al.* (2019) A multiplexed DNA FISH strategy for assessing genome architecture in *Caenorhabditis elegans*. *Elife* 8, e42823

55. Murgha, Y.E. *et al.* (2014) Methods for the preparation of large quantities of complex single-stranded oligonucleotide libraries. *PLoS One* 9, e94752

56. Murgha, Y. *et al.* (2015) Combined in vitro transcription and reverse transcription to amplify and label complex synthetic oligonucleotide probe libraries. *Biotechniques* 58, 301–307

57. Eng, C-H.L. *et al.* (2017) Profiling the transcriptome with RNA SPOTs. *Nat. Methods* 14

58. Eng, C-H.L. *et al.* (2019) Transcriptome-scale super-resolved imaging in tissues by RNA seqFISH. *Nature* 568, 235–239

59. Moffitt, J.R. *et al.* (2016) High-performance multiplexed fluorescence in situ hybridization in culture and tissue with matrix imprinting and clearing. *Proc. Natl. Acad. Sci. U. S. A.* 113, 14456–14461

60. Moffitt, J.R. *et al.* (2016) Spatial organization shapes the turnover of a bacterial transcriptome. *Elife* 5, e13065

61. Shah, S. *et al.* (2016) In situ transcription profiling of single cells reveals spatial organization of cells in the mouse hippocampus. *Neuron* 92, 342–357

62. Shah, S. *et al.* (2017) seqFISH accurately detects transcripts in single cells and reveals robust spatial organization in the hippocampus. *Neuron* 94, 752–758

63. Shah, S. *et al.* (2018) Dynamics and spatial genomics of the nascent transcriptome by intron seqFISH. *Cell* 174, 363–376

64. Wang, S. *et al.* (2016) Spatial organization of chromatin domains and compartments in single chromosomes. *Science* 353, 598–602

65. Rosin, L.F. *et al.* (2018) Condensin II drives large-scale folding and spatial partitioning of interphase chromosomes in *Drosophila* nuclei. *PLoS Genet.* 14, e1007393

66. Cattoni, D.I. *et al.* (2017) Single-cell absolute contact probability detection reveals chromosomes are organized by multiple low-frequency yet specific interactions. *Nat. Commun.* 8, 1753

67. Lubeck, E. *et al.* (2014) Single-cell in situ RNA profiling by sequential hybridization. *Nat. Methods* 11, 360–361

68. Sigal, Y.M. *et al.* (2018) Visualizing and discovering cellular structures with super-resolution microscopy. *Science* 361, 880–887

69. Cardozo Gizzi, A.M. *et al.* (2019) Microscopy-based chromosome conformation capture enables simultaneous visualization of genome organization and transcription in intact organisms. *Mol. Cell* 74, 212–222

70. Kishi, J.Y. *et al.* (2019) SABER amplifies FISH: enhanced multiplexed imaging of RNA and DNA in cells and tissues. *Nat. Methods* 16, 533–544

71. Battich, N. *et al.* (2013) Image-based transcriptomics in thousands of single human cells at single-molecule resolution. *Nat. Methods* 10, 1127–1133

72. Wang, F. *et al.* (2012) RNAscope: a novel in situ RNA analysis platform for formalin-fixed, paraffin-embedded tissues. *J. Mol. Diagn.* 14, 22–29

73. Ke, R. *et al.* (2013) In situ sequencing for RNA analysis in preserved tissue and cells. *Nat. Methods* 10, 857–860

74. Lee, J.H. *et al.* (2014) Highly multiplexed subcellular RNA sequencing in situ. *Science* 343, 1360–1363

75. Rouhanifard, S.H. *et al.* (2018) ClampFISH detects individual nucleic acid molecules using click chemistry-based amplification. *Nat. Biotechnol.* 37, 84–89

76. Choi, H.M.T. *et al.* (2018) Third-generation in situ hybridization chain reaction: multiplexed, quantitative, sensitive, versatile, robust. *Development* 145, dev165753

77. Albiez, H. *et al.* (2006) Chromatin domains and the interchromatin compartment form structurally defined and functionally interacting nuclear networks. *Chromosom. Res.* 14, 707–733

78. Solovei, I. *et al.* (2002) Spatial preservation of nuclear chromatin architecture during three-dimensional fluorescence in situ hybridization (3D-FISH). *Exp. Cell Res.* 276, 10–23

79. Iwano, M. *et al.* (2003) Three-dimensional architecture of ribosomal DNA within barley nucleoli revealed with electron microscopy. *Scanning* 25, 257–263

80. Ou, H.D. *et al.* (2017) ChromEMT: visualizing 3D chromatin structure and compaction in interphase and mitotic cells. *Science* 357, eaag0025

81. Ricci, M.A. *et al.* (2015) Chromatin fibers are formed by heterogeneous groups of nucleosomes in vivo. *Cell* 160, 1145–1158

82. Kieffer-Kwon, K-R. *et al.* (2017) Myc regulates chromatin decompaction and nuclear architecture during B cell activation. *Mol. Cell* 67, 566–578

83. Bystricky, K. (2015) Chromosome dynamics and folding in eukaryotes: insights from live cell microscopy. *FEBS Lett.* 589, 3014–3022

84. Chen, J. *et al.* (2014) Single-molecule dynamics of enhanceosome assembly in embryonic stem cells. *Cell* 156, 1274–1285

85. Hansen, A.S. *et al.* (2017) CTCF and cohesin regulate chromatin loop stability with distinct dynamics. *Elife* 6, e25776

86. Chong, S. *et al.* (2018) Imaging dynamic and selective low-complexity domain interactions that control gene transcription. *Science* 361, eaar2555

87. Cisse, I.I. *et al.* (2013) Real-time dynamics of RNA polymerase II clustering in live human cells. *Science* 341, 664–667

88. Guo, Y.E. *et al.* (2019) Pol II phosphorylation regulates a switch between transcriptional and splicing condensates. *Nature* 572, 543–548

89. Cho, W-K. *et al.* (2018) Mediator and RNA polymerase II clusters associate in transcription-dependent condensates. *Science* 361, 412–415

90. Sabari, B.R. *et al.* (2018) Coactivator condensation at super-enhancers links phase separation and gene control. *Science* 361, eaar3958

91. Holzmann, J. *et al.* (2019) Absolute quantification of cohesin, CTCF and their regulators in human cells. *Elife* 8, e46269

92. Shaban, H.A. *et al.* (2018) Formation of correlated chromatin domains at nanoscale dynamic resolution during transcription. *Nucleic Acids Res.* 46, e77

93. Otterstrom, J. *et al.* (2019) Super-resolution microscopy reveals how histone tail acetylation affects DNA compaction within nucleosomes in vivo. *Nucleic Acids Res.* 47, 8470–8484

94. Xu, J. *et al.* (2018) Super-resolution imaging of higher-order chromatin structures at different epigenomic states in single mammalian cells. *Cell Rep.* 24, 873–882

95. Fang, K. *et al.* (2018) Super-resolution imaging of individual human subchromosomal regions in situ reveals nanoscopic building blocks of higher-order structure. *ACS Nano* 12, 4909–4918

96. Nozaki, T. *et al.* (2017) Dynamic organization of chromatin domains revealed by super-resolution live-cell imaging. *Mol. Cell* 67, 282–293

97. Wang, S. *et al.* (2014) Characterization and development of photoactivatable fluorescent proteins for single-molecule-based superresolution imaging. *Proc. Natl. Acad. Sci. U. S. A.* 111, 8452–8457

98. Thevathasan, J.V. *et al.* (2019) Nuclear pores as versatile reference standards for quantitative superresolution microscopy. *Nat. Methods* 16, 1045–1053

99. Los, G.V. *et al.* (2008) HaloTag: a novel protein labeling technology for cell imaging and protein analysis. *ACS Chem. Biol.* 3, 373–382

100. Duc, H.N. and Ren, X. (2017) Labelling HaloTag fusion proteins with HaloTag ligand in living cells. *Bio Protoc.* 7, e2526

101. Keppler, A. *et al.* (2004) Labeling of fusion proteins with synthetic fluorophores in live cells. *Proc. Natl. Acad. Sci. U. S. A.* 101, 9955–9959

102. Grimm, J.B. *et al.* (2017) A general method to fine-tune fluorophores for live-cell and in vivo imaging. *Nat. Methods* 14, 987–994

103. Grimm, J.B. *et al.* (2017) General synthetic method for Si-fluoresceins and Si-rhodamines. *ACS Cent. Sci.* 3, 975–985

104. Grimm, J.B. *et al.* (2016) Bright photoactivatable fluorophores for single-molecule imaging. *Nat. Methods* 13, 985–988

105. Grimm, J.B. *et al.* (2017) Synthesis of Janelia fluor HaloTag and SNAP-Tag ligands and their use in cellular imaging experiments. *Methods Mol. Biol.* 1663, 179–188

106. Zheng, Q. *et al.* (2019) Rational design of fluorogenic and spontaneously blinking labels for super-resolution imaging. *ACS Cent. Sci.* 5, 1602–1613

107. Legant, W.R. *et al.* (2016) High-density three-dimensional localization microscopy across large volumes. *Nat. Methods* 13, 359–365

108. Brown, J.M. *et al.* (2018) A tissue-specific self-interacting chromatin domain forms independently of enhancer–promoter interactions. *Nat. Commun.* 9, 3849

109. Deng, W. *et al.* (2015) CASFISH: CRISPR/Cas9-mediated in situ labeling of genomic loci in fixed cells. *Proc. Natl. Acad. Sci. U. S. A.* 112, 11870–11875

110. Alexander, J.M. *et al.* (2019) Live-cell imaging reveals enhancer-dependent Sox2 transcription in the absence of enhancer proximity. *Elife* 8, e41769

111. Mariamé, B. *et al.* (2018) Real-time visualization and quantification of human cytomegalovirus replication in living cells using the ANCHOR DNA labeling technology. *J. Virol.* 92, e00571-18

112. Germier, T. *et al.* (2017) Real-time imaging of a single gene reveals transcription-initiated local confinement. *Biophys. J.* 113, 1383–1394

113. Chen, H. *et al.* (2018) Dynamic interplay between enhancer–promoter topology and gene activity. *Nat. Genet.* 50, 1296–1303

114. Lucas, J.S. *et al.* (2014) 3D trajectories adopted by coding and regulatory DNA elements: first-passage times for genomic interactions. *Cell* 158, 339–352

115. Wani, A.H. *et al.* (2016) Chromatin topology is coupled to Polycomb group protein subnuclear organization. *Nat. Commun.* 7, 10291

116. Wang, H-L.V. and Corces, V.G. (2019) Seeing is believing: ORCA allows visualization of three-dimensional genome organization at single-cell resolution. *Biochemistry* 58, 3477–3479

117. Lupiáñez, D.G. *et al.* (2015) Disruptions of topological chromatin domains cause pathogenic rewiring of gene–enhancer interactions. *Cell* 161, 1012–1025

118. Symmons, O. *et al.* (2016) The Shh topological domain facilitates the action of remote enhancers by reducing the effects of genomic distances. *Dev. Cell* 39, 529–543

119. Franke, M. *et al.* (2016) Formation of new chromatin domains determines pathogenicity of genomic duplications. *Nature* 538, 265–269

120. Williamson, I. *et al.* (2019) Developmentally regulated Shh expression is robust to TAD perturbations. *Development* 146, dev179523

121. Paliou, C. *et al.* (2019) Preformed chromatin topology assists transcriptional robustness of Shh during limb development. *Proc. Natl. Acad. Sci. U. S. A.* 116, 12390–12399

122. Despang, A. *et al.* (2019) Functional dissection of the Sox9–Kcnj2 locus identifies nonessential and instructive roles of TAD architecture. *Nat. Genet.* 51, 1263–1271

123. Rodríguez-Carballo, E. *et al.* (2017) The HoxD cluster is a dynamic and resilient TAD boundary controlling the segregation of antagonistic regulatory landscapes. *Genes Dev.* 31, 2264–2281

124. Hnisz, D. *et al.* (2017) A phase separation model for transcriptional control. *Cell* 169, 13–23

125. Boija, A. *et al.* (2018) Transcription factors activate genes through the phase-separation capacity of their activation domains. *Cell* 175, 1842–1855

126. Shrinivas, K. *et al.* (2019) Enhancer features that drive formation of transcriptional condensates. *Mol. Cell* 75, 549–561

127. Heist, T. *et al.* (2019) Large distances separate coregulated genes in living *Drosophila* embryos. *Proc. Natl. Acad. Sci. U. S. A.* 116, 15062–15067

128. Özdemir, I. and Gambetta, M.C. (2019) The role of insulation in patterning gene expression. *Genes* 10, E767

129. Stadler, M.R. *et al.* (2017) Convergence of topological domain boundaries, insulators, and polytene interbands revealed by high-resolution mapping of chromatin contacts in the early *Drosophila melanogaster* embryo. *Elife* 6, e29550

130. Li, H-B. *et al.* (2010) Insulators, not Polycomb response elements, are required for long-range interactions between Polycomb targets in *Drosophila*. *Mol. Cell. Biol.* 31, 616–625

131. Yang, J. and Corces, V.G. (2012) Insulators, long-range interactions, and genome function. *Curr. Opin. Genet. Dev.* 22, 86–92

132. Core, L.J. and Lis, J.T. (2009) Paused Pol II captures enhancer activity and acts as a potent insulator. *Genes Dev.* 23, 1606–1612

133. Kyrchanova, O. *et al.* (2015) The boundary paradox in the Bithorax complex. *Mech. Dev.* 138, 122–132

134. Bonchuk, A. *et al.* (2015) Functional role of dimerization and CP190 interacting domains of CTCF protein in *Drosophila melanogaster*. *BMC Biol.* 13, 63

135. Kyrchanova, O. *et al.* (2008) Orientation-dependent interaction between *Drosophila* insulators is a property of this class of regulatory elements. *Nucleic Acids Res.* 36, 7019–7028

136. Chetverina, D. *et al.* (2014) Making connections: insulators organize eukaryotic chromosomes into independent cis-regulatory networks. *Bioessays* 36, 163–172

137. Fujioka, M. *et al.* (2016) Determinants of chromosome architecture: insulator pairing in cis and in trans. *PLoS Genet.* 12, e1005889

138. Gu, B. *et al.* (2018) Transcription-coupled changes in nuclear mobility of mammalian cis-regulatory elements. *Science* 359, 1050–1055

139. Bothma, J.P. *et al.* (2014) Dynamic regulation of eve stripe 2 expression reveals transcriptional bursts in living *Drosophila* embryos. *Proc. Natl. Acad. Sci. U. S. A.* 7, 1–6

140. Bothma, J.P. *et al.* (2015) Enhancer additivity and non-additivity are determined by enhancer strength in the *Drosophila* embryo. *Elife* 4, e07956

141. Fukaya, T. *et al.* (2016) Enhancer control of transcriptional bursting. *Cell* 166, 358–368

142. Lim, B. *et al.* (2017) Transcriptional pre-patterning of *Drosophila* gastrulation. *Curr. Biol.* 27, 286–290

143. Fukaya, T. *et al.* (2017) Rapid rates of Pol II elongation in the *Drosophila* embryo. *Curr. Biol.* 27, 1387–1391

144. Garcia, H.G. and Gregor, T. (2018) Live imaging of mRNA synthesis in *Drosophila*. *Methods Mol. Biol.* 1649, 349–357

145. Lim, B. *et al.* (2018) Temporal dynamics of pair-rule stripes in living *Drosophila* embryos. *Proc. Natl. Acad. Sci. U. S. A.* 115, 8376–8381

146. Ferraro, T. *et al.* (2015) Transcriptional memory in the *Drosophila* embryo. *Curr. Biol.*

147. Rouillard, J-M. (2003) OligoArray 2.0: design of oligonucleotide probes for DNA microarrays using a thermodynamic approach. *Nucleic Acids Res.* 31, 3057–3062

148. Gelali, E. *et al.* (2019) iFISH is a publically available resource enabling versatile DNA FISH to study genome architecture. *Nat. Commun.* 10, 1636

149. Beliveau, B.J. *et al.* (2018) OligoMiner provides a rapid, flexible environment for the design of genome-scale oligonucleotide in situ hybridization probes. *Proc. Natl. Acad. Sci. U. S. A.* 115, E2183–E2192

150. Dempsey, G.T. *et al.* (2011) Evaluation of fluorophores for optimal performance in localization-based super-resolution imaging. *Nat. Methods* 8, 1027–1036

151. Sexton, T. *et al.* (2012) Three-dimensional folding and functional organization principles of the *Drosophila* genome. *Cell* 148, 458–472

152. Nora, E.P. *et al.* (2012) Spatial partitioning of the regulatory landscape of the X-inactivation centre. *Nature* 485, 381–385

153. Dixon, J.R. *et al.* (2012) Topological domains in mammalian genomes identified by analysis of chromatin interactions. *Nature* 485, 376–380

154. Quinodoz, S.A. *et al.* (2018) Higher-order inter-chromosomal hubs shape 3D genome organization in the nucleus. *Cell* 174, 744–757

155. Beagrie, R.A. *et al.* (2017) Complex multi-enhancer contacts captured by genome architecture mapping. *Nature* 543, 519–524

156. Ciabrelli, F. and Cavalli, G. (2015) Chromatin-driven behavior of topologically associating domains. *J. Mol. Biol.* 427, 608–625

157. Krefting, J. *et al.* (2018) Evolutionary stability of topologically associating domains is associated with conserved gene regulation. *BMC Biol.* 16, 87

158. Guo, Y. *et al.* (2015) CRISPR inversion of CTCF sites alters genome topology and enhancer/promoter function. *Cell* 162, 900–910

159. Flavahan, W.A. *et al.* (2015) Insulator dysfunction and oncogene activation in IDH mutant gliomas. *Nature* 529, 110–114

160. Fudenberg, G. *et al.* (2016) Formation of chromosomal domains by loop extrusion. *Cell Rep.* 15, 2038–2049

161. Rao, S.S.P. *et al.* (2017) Cohesin loss eliminates all loop domains. *Cell* 171, 305–320

162. Barbieri, M. *et al.* (2012) Complexity of chromatin folding is captured by the strings and binders switch model. *Proc. Natl. Acad. Sci. U. S. A.* 109, 16173–16178

163. Brackley, C.A. *et al.* (2018) Extrusion without a motor: a new take on the loop extrusion model of genome organization. *Nucleus* 1034, 1–10

164. Jost, D. *et al.* (2014) Modeling epigenome folding: formation and dynamics of topologically associated chromatin domains. *Nucleic Acids Res.* 42, 9553–9561

165. Sanborn, A.L. *et al.* (2015) Chromatin extrusion explains key features of loop and domain formation in wild-type and engineered genomes. *Proc. Natl. Acad. Sci. U. S. A.* 112, E6456–E6465

166. Giorgetti, L. *et al.* (2014) Predictive polymer modeling reveals coupled fluctuations in chromosome conformation and transcription. *Cell* 157, 950–963

© 2019 The Author(s). Published by Elsevier Ltd. This is an open access article under the CC BY license (<http://creativecommons.org/licenses/by/4.0/>).
