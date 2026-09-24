Nature Reviews Genetics | Volume 27 | August 2026 | 585–602  
Review article  
<https://doi.org/10.1038/s41576-026-00945-3>

# Next-generation programmable cell therapies for precision medicine

Ana Palma Teixeira <sup><a aria-label="Ana Palma Teixeira ORCID: 0000-0002-9208-8737" href="http://orcid.org/0000-0002-9208-8737" title="ORCID: 0000-0002-9208-8737">iD</a></sup><sup>1</sup>, Dominique Aubel<sup>2</sup> & Martin Fussenegger <sup><a aria-label="Martin Fussenegger ORCID: 0000-0001-8545-667X" href="http://orcid.org/0000-0001-8545-667X" title="ORCID: 0000-0001-8545-667X">iD</a></sup><sup>1,3</sup>

## Abstract

Engineered cell therapies are transforming precision medicine by enabling real-time, context-responsive interventions that act upon disease-specific cues. Inspired by the success of CAR-T cells in oncology, next-generation platforms are being developed using diverse immune cells and stem cells to address a broader spectrum of diseases. These living therapeutics harness synthetic gene circuits to induce targeted cytotoxicity, to modulate the secretion of effector proteins or to coordinate both functions in response to endogenous signals or externally delivered molecular and physical triggers. Ex vivo engineering of autologous cells remains the norm, but challenges in scalability, cost and accessibility are fuelling efforts towards allogeneic products and in vivo reprogramming. Advances in targeted delivery — using viral vectors, mRNA-loaded nanoparticles and virus-like particles — are expanding the toolkit for direct programming of cells within the body. This Review discusses emerging strategies for engineering human cells with therapeutic functions, highlighting modular control systems, delivery innovations and the translational hurdles that lie ahead.

## Sections

- [Introduction](#p7)
- [Engineering cells with therapeutic programs](#p13)
- [Enhancing cell therapies with synthetic biology](#p34)
- [Ex vivo engineering of autologous cells](#p47)
- [Engineering allogeneic therapies for broad access](#p58)
- [In vivo programming of therapeutic cells](#p67)
- [Conclusions](#p93)

<sup>1</sup>Department of Biosystems Science and Engineering, ETH Zurich, Basel, Switzerland. <sup>2</sup>Département Génie Biologique, IUTA, Université Claude Bernard Lyon 1, Villeurbanne, France. <sup>3</sup>Faculty of Science, University of Basel, Basel, Switzerland. e-mail: [martin.fussenegger@bsse.ethz.ch](mailto:martin.fussenegger@bsse.ethz.ch)

## Introduction

Living therapeutics are reshaping modern medicine by utilizing cells as programmable entities capable of continuously surveilling their surroundings and executing therapeutic programs in response to specific signals to mitigate disease. Unlike conventional small-molecule drugs or biologics, which are generally administered at pre-defined doses regardless of patient physiology or disease-state variability, engineered cells can adapt and respond in real time, offering a more precise and sustained therapeutic effect.

The clinical approval of T cells engineered with chimeric antigen receptors (CARs) to target B cell malignancies was a milestone, establishing the therapeutic potential of genetically enhanced immune cells. Despite their success, the widespread application of CAR-T cell therapies remains constrained by their reliance on autologous cell sources, complex patient-specific manufacturing processes and treatment-associated toxicities<sup class="citation">1,2</sup>.

To broaden the therapeutic reach of living medicines, other engineered immune cells, such as macrophages and natural killer (NK) cells, are being explored in preclinical and clinical settings<sup class="citation">3,4</sup>. These platforms may offer advantages such as improved safety profiles, reduced risk of graft-versus-host disease and intrinsic activity in solid-tissue environments. Applications are also expanding beyond oncology, with engineered-cell therapies under development for autoimmune disorders<sup class="citation">5,6</sup>, fibrotic diseases<sup class="citation">7</sup>, metabolic diseases<sup class="citation">8</sup> and senescence-related diseases<sup class="citation">9</sup>. Furthermore, other cellular sources, including pluripotent and adult stem cells, are being explored as platforms for therapeutic reprogramming, enabling the generation of diverse cell types with tailored functionalities<sup class="citation">10–12</sup>.

Concurrently, advances in synthetic biology are further refining engineered-cell therapies by incorporating sophisticated gene circuits that enable Boolean-like logic functions to enhance specificity, efficacy and safety while minimizing off-target effects<sup class="citation">13,14</sup>. Strategies for engineering therapeutic circuits into cells have predominantly relied on ex vivo approaches, using viral vector transduction of patient-derived cells. However, the complexity and high costs associated with autologous cell therapies are driving efforts to develop allogeneic cell therapies — ‘off-the-shelf’ products derived from healthy donors. In parallel, in vivo reprogramming is gaining traction as a strategy to circumvent the challenges of ex vivo manipulation. Preclinical studies have demonstrated the feasibility of in vivo reprogramming using delivery platforms such as viral vectors<sup class="citation">15,16</sup>, polymer- or lipid-based nanocarriers loaded with mRNA<sup class="citation">17</sup> and genetically encoded virus-like particles<sup class="citation">18,19</sup>, although challenges related to targeting specificity, delivery efficiency and immunogenicity remain.

In this Review, we examine emerging strategies for programming therapeutic functions into living cells, discussing regulation modes, functional outputs and delivery technologies for both ex vivo and in vivo approaches. We focus on engineered cells designed to regulate therapeutic protein secretion, to initiate cytotoxic responses against antigen-expressing target cells or to coordinate both outputs. We do not cover classical gene therapy approaches involving constitutive, ubiquitous or tissue-specific transgene expression delivered ex vivo or in vivo, which have been reviewed elsewhere<sup class="citation">20,21</sup>. Finally, we highlight the translational challenges related to manufacturing, delivery and clinical deployment. Together, these advances are paving the way towards more adaptive, accessible and effective living medicines.

## Engineering cells with therapeutic programs

There are two main types of engineered-cell therapy. The first type involves engineering various immune cells to express synthetic recognition modules (that is, CARs). CAR constructs couple antibody-derived extracellular domains with intracellular signalling motifs and co-stimulatory domains that engage the endogenous activation pathways of the host cell; CAR-engineered cells recognize target pathogenic or dysfunctional cells by their surface antigen expression and eliminate them by eliciting potent cytotoxic, phagocytic or immunomodulatory responses. The second type involves engineering programmable sensing circuits into different effector cells to enable them to detect disease-associated cues and release therapeutic proteins in a controlled manner, providing new strategies to correct chronic diseases.

### Engineering CAR cells to eliminate target cells

![Fig. 1](figures/Figure_1.png)

**Fig. 1 | Engineering cells with therapeutic programs.** **a**, CAR-T cells in action. Engagement of chimeric antigen receptors (CARs) with their target antigen on neighbouring cells activates T cells, triggering the release of perforin- and granzyme-containing granules, and activation of death receptor pathways such as Fas/Fas ligand (FasL), leading to apoptosis and necrosis of target cells. Activated CAR-T cells also secrete interferon-γ (IFNγ) and tumour necrosis factor (TNF), which can promote natural killer (NK) cell cytotoxicity. **b**, CAR-NK cells in action. NK cells recognize dysfunctional cells through activating receptors and induce cell lysis by releasing perforin and granzyme B. They induce apoptosis via the secretion of cytokines TNF and IFNγ, which engage the FasL and TNF-related apoptosis-inducing ligand (TRAIL) pathways, and by mediating antibody-dependent cellular cytotoxicity (ADCC) via CD16. NK cells also have the ability to secrete chemokines, which recruit T cells, dendritic cells and other immune cells to engage in collaborative cytotoxicity against target cells. CAR-NK cells are engineered to recognize specific antigens in target cells, thereby potentiating these cytotoxic mechanisms. **c**, CAR-macrophages in action. CAR engagement with tumour associated antigens (TAA) in tumour cells induces phagocytosis, secretion of pro-inflammatory cytokines, release of matrix metalloproteinases (MMPs) that remodel the extracellular matrix (ECM) and tumour microenvironment (TME), activation of T cells, and recruitment of additional immune cells. **d**, Stimulus-responsive effector secretion. Synthetic gene circuits enable cells to sense increased endogenous disease biomarkers, either soluble or membrane-bound, and activate therapeutic programs, allowing dynamic regulation of dysregulated signals. MHC, major histocompatibility complex; TCR, T cell receptor.

**CAR-T cells for targeted killing.** T cells modified with CARs are the most clinically advanced form of engineered cell therapy. Upon antigen engagement, CAR-T cells kill target cells via two routes: granule exocytosis, involving immune synapse formation, perforin-mediated pore formation and granzyme-induced caspase-3-dependent apoptosis; and death receptor signalling, whereby FasL on CAR-T cells binds Fas on target cells to trigger apoptosis<sup class="citation">22</sup>. Activated CAR-T cells also release cytokines such as IFNγ and TNF, which help to recruit and activate other immune cells<sup class="citation">23</sup>, including NK cells (Fig. 1a). Approved CAR-T cell therapies targeting the B-cell-restricted antigens CD19 and BCMA (B cell maturation antigen) show high efficacy against haematological malignancies, often leading to durable remission<sup class="citation">1</sup>. However, these benefits are often accompanied by substantial toxicities, including cytokine release syndrome, which involves excessive immune activation leading to high systemic cytokine levels, and immune-effector-cell-associated neurotoxicity syndrome, a neurotoxic complication often linked to cytokine release syndrome<sup class="citation">2,24–26</sup>. Managing these toxicities remains a key translational challenge and has driven the development of controllable or self-regulating cell therapy systems (see section ‘Enhancing cell therapies with synthetic biology’).

The clinical success of CD19- and BCMA-directed products has catalysed efforts to expand CAR-T cell therapies beyond haematological cancers<sup class="citation">27</sup>. Ongoing trials are evaluating CAR-T cells targeting tumour-associated antigens such as EGFR, HER2 and mesothelin in glioma, lung, gastric, prostate and ovarian cancers<sup class="citation">27,28</sup>. Yet efficacy in solid tumours remains limited, largely owing to tumour antigen heterogeneity, poor T cell persistence and restricted infiltration into tumours caused by dense extracellular matrix barriers and immunosuppressive tumour microenvironments, which are often enriched with regulatory T cells, myeloid-derived suppressor cells, tumour-associated macrophages and inhibitory cytokines<sup class="citation">29</sup>. To enhance persistence and antitumour activity, CAR-T cells have been further modified to overexpress transcription factors (such as FOX1, BAFT and IRF4)<sup class="citation">30,31</sup> and multiple cytokines (such as the interleukins IL-2, IL-12, IL-15 and IL-18)<sup class="citation">32–35</sup> from promoters with tumour-restricted activity to minimize systemic toxicity<sup class="citation">36</sup>. Such ‘cytokine-armoured’ CAR-T cells are now showing promising outcomes in clinical trials for both haematological and solid malignancies<sup class="citation">33,35</sup>.

CD19 CAR-T cells have also been trialled on autoimmune disease, showing positive clinical responses in depleting B cells and restoring immune tolerance in systemic lupus erythematosus, idiopathic inflammatory myositis and systemic sclerosis<sup class="citation">5,37</sup>, with a favourable safety profile and induction of long-term remission<sup class="citation">38</sup>. More specific approaches employ chimeric autoantibody receptors (CAAR), which incorporate fragments of the specific autoantigen to enable selective targeting of autoreactive B cells. For example, individuals with myasthenia gravis have life-threatening muscle weakness caused by autoantibodies against muscle-specific tyrosine kinase (MuSK) that disrupt neuromuscular junction signalling. In preclinical mouse models of myasthenia gravis, MuSK–CAART cells reduced pathogenic immunoglobulin γ levels while sparing healthy B cells and global antibody production<sup class="citation">6</sup>.

CAR-T cells also represent a promising approach with which to address infectious diseases, pathological fibrosis and cellular senescence. In the context of HIV, T cells engineered with CARs derived from broadly neutralizing antibodies targeting the CD4-binding site of the viral envelope can selectively recognize and eliminate infected cells. In a recent clinical study, allogeneic Env-specific CAR-T cells that co-expressed the follicle-homing receptor CXCR5 were well tolerated, and were associated with reductions in plasma viraemia and cell-associated HIV-1 RNA in the majority of individuals undergoing treatment<sup class="citation">39</sup>. In fibrotic diseases, CAR-T cells targeting fibroblast activation protein reduced activated fibroblasts and improved organ function in murine models of cardiac and liver fibrosis<sup class="citation">7,40</sup>. Cellular senescence, characterized by persistent DNA damage and a pro-inflammatory secretory phenotype, contributes to chronic inflammation and age-related diseases. In mouse and non-human primate models of senescence, CAR-T cells engineered to recognize senescence-associated markers, such as uPAR or NKG2D ligands, efficiently cleared senescent cells and restored tissue function without substantial toxicity<sup class="citation">9,41,42</sup>.

**CAR-NK cells as ready-to-use cytotoxic effectors.** NK cells recognize abnormal or stressed cells using a balance of activating and inhibitory receptors. Activating receptors (such as NKG2D and NKp30) detect specific cell-surface markers that are largely absent from healthy cells and initiate a cascade of events that leads to calcium flux, degranulation and the release of perforins and granzymes. By contrast, inhibitory receptors (such as NKG2A) bind to human leukocyte antigens (HLAs) and suppress NK cell activation by dampening intracellular signalling. Unlike donor T cells, which can mount strong allogeneic responses when their T cell receptors encounter mismatched HLAs on healthy tissues of patients, NK cells primarily sense the loss or alteration of HLAs, an indicator of malignant transformation or infection. This feature makes NK cells inherently more compatible across individuals, resulting in low alloreactivity and minimal risk of graft-versus-host disease. Accordingly, CAR-engineered NK cells are suitable for use as off-the-shelf therapies that can be manufactured in advance and administered without the need for patient-specific matching. These cells combine direct, targeted cytotoxicity with their natural tumour-surveillance functions and secrete chemokines that recruit T cells and other immune cells. This enables coordinated elimination of target cells (Fig. 1b).

NK cells can be isolated from peripheral blood, where they represent approximately 5–15% of lymphocytes, or from umbilical cord blood, which can contain up to 30% NK cells<sup class="citation">3</sup>. Clinical studies of allogeneic CAR-NK cells, including anti-CD19 CAR-NK cells derived from cord blood, have demonstrated both safety and antitumour activity. There has been minimal high-grade cytokine release syndrome and no graft-versus-host disease, even when the donor and recipient had different HLA profiles. This highlights their inherently low alloreactivity<sup class="citation">43,44</sup> and contrasts with the higher toxicity rates often observed in CAR-T cell therapies. To enhance the persistence and expansion capacity of CAR-NK cells, they have been engineered to co-express NK-cell-promoting cytokines, such as IL-15 (ref. 45). Anti-CD19 CAR-NK cells are also being explored for autoimmune diseases in clinical trials<sup class="citation">46</sup>.

Although the genetic modification of NK cells has been less efficient than that of T cells, advances in transduction methods and culture systems are gradually improving engineering outcomes<sup class="citation">47</sup>. Induced pluripotent stem cells (iPSCs) or CD34<sup>+</sup> haematopoietic stem cells offer scalable sources of NK cells that are more amenable to genetic modification<sup class="citation">48–50</sup> (see section ‘Allogeneic stem-cell-derived therapeutic cells’). Still, CAR-NK cells face similar challenges to CAR-T cells in solid tumours, including antigen escape and poor tumour-infiltration capacity.

**CAR-macrophages for tumour remodelling and clearance.** Macrophages are promising candidates for solid tumour therapy owing to their natural infiltration capacity, phagocytic function, and immunomodulatory role. When equipped with CARs, macrophages are redirected to recognize and engulf tumour cells, while simultaneously enhancing antigen presentation and local immune activation (Fig. 1c). Depending on the cytoplasmic signalling domains incorporated into the CAR construct, CAR-macrophages may secrete immune-modulating cytokines and chemokines, as well as the matrix metalloproteinases that remodel the extracellular matrix, thereby facilitating immune infiltration and tumour clearance<sup class="citation">4,51</sup>. Preclinical studies have demonstrated that a single infusion of CAR-macrophages reduces tumour burden and extends survival in solid tumour xenograft models by reshaping the tumour microenvironment through multiple mechanisms, including the secretion of inflammatory cytokines and the enhanced presentation of antigens to T cells<sup class="citation">52</sup>. Similarly, engineered anti-HER2 CAR-macrophages improved survival and immune cell infiltration, while inducing antigen spreading in a syngeneic mouse tumour model<sup class="citation">53</sup>. Moreover, CAR-macrophages incorporating a TLR4-based signalling module demonstrated superior antitumour activity relative to first-generation, T-cell-derived CD3ζ-based constructs by inducing a robust pro-inflammatory phenotype and suppressing anti-inflammatory programming in an NF-κB–dependent manner upon antigen engagement<sup class="citation">54</sup>. Autologous macrophages transduced with a chimeric adenoviral vector encoding an anti-HER2 CAR demonstrated favourable safety and tolerability when infused into patients with HER2-positive breast and gastro-oesophageal tumours<sup class="citation">55</sup>.

Despite their therapeutic potential, macrophages are more difficult to expand and transduce ex vivo than T cells or NK cells. Differentiation of genetically modified pluripotent stem cells provides an alternative. In one study, a CAR targeting the neuroectodermal tumour-associated antigen (TAA) GD2 was inserted into the AAVS1 safe-harbour locus of iPSCs, which were then differentiated into macrophages with potent antitumour effects in neuroblastoma mouse models<sup class="citation">56</sup>. Likewise, engineered human pluripotent stem cells expressing a CAR targeting a TAA that is highly expressed in pancreatic cancers and membrane-bound IL-15 yield macrophages that suppressed tumour growth and extended survival in a pancreatic cancer mouse model<sup class="citation">57</sup>.

Nevertheless, the therapeutic performance of CAR-macrophages may vary depending on the specific tumour environment. Macrophages are highly plastic cells whose behaviour is shaped by local signals, which differ across tumour types and disease stages, and this remains an important consideration for translating CAR-macrophage therapies into the clinic.

**Engineering alternative immune cell platforms.** Alternative immune effector cells with innate antitumour properties, such as γδ T cells and invariant natural killer T (iNKT) cells, are also being explored as therapeutic platforms for CAR expression. γδ T cells are more difficult to expand ex vivo than conventional T cells and occur at much lower frequency (less than 10% of all T cells in peripheral blood), but they recognize targets largely independently of major histocompatibility complex (MHC) class I presentation, making them suitable for MHC-deficient tumours and allogeneic applications. Early clinical studies using allogeneic anti-CD20 CAR γδ T cells in individuals with relapsed or refractory non-Hodgkin lymphoma have shown promising activity<sup class="citation">58</sup>, though persistence remains limited. Cytokine co-expression has improved persistence in preclinical studies<sup class="citation">59</sup>, but still falls short of CAR-T cell persistence. iNKT cells are even less common in the peripheral blood (0.1% of lymphocytes), but protocols to isolate and expand them ex vivo are improving<sup class="citation">60</sup>. They express an invariant T cell receptor that recognizes glycolipids presented by CD1d, an MHC-like molecule expressed in target cells, and some express NK receptors that elicit potent cytotoxicity and rapid cytokine secretion. In preclinical models, CAR-iNKT cells outperformed CAR-T cells by eliminating immunosuppressive CD1d<sup>+</sup> macrophages, promoting epitope spreading through dendritic cell activation and consequent endogenous T cell responses<sup class="citation">61</sup>. Clinically, autologous iNKT cells expressing a GD2-specific CAR and IL15 expanded in the peripheral blood after infusion in children with relapsed or resistant neuroblastoma, trafficked to metastatic sites and induced tumour regression<sup class="citation">62</sup>. Dendritic cells, which function as professional antigen-presenting cells, are also being engineered for immunotherapy, for example, by overexpressing cytokines to enhance endogenous T cell priming and antitumour immunity. Dendritic cell progenitors differentiated from haematopoietic stem and progenitor cells (HSPCs) and engineered to secrete immunostimulatory cytokines reduced tumour growth in mouse models, which was associated with NK and T cell infiltration and activation<sup class="citation">63</sup>. These cytokine-armed dendritic cell progenitors also worked in concert with CAR-T cells to eradicate established tumours in a glioma mouse model, whereas each monotherapy achieved only limited responses<sup class="citation">63</sup>.

In summary, engineered T cells remain potent cytotoxic effectors against target cells owing to their proliferative capacity and memory subsets, but they are associated with increased risk of cytokine release syndrome and immune-effector-cell-associated neurotoxicity syndrome. NK cells offer rapid cytotoxic responses with lower toxicity risks but have a shorter lifespan and inhibitory receptors that may limit efficacy. Macrophages provide both phagocytic and immunomodulatory functions, making them promising candidates for reprogramming to counteract the immunosuppressive tumour microenvironment. Leveraging iPSCs as a renewable source for engineered immune cells and combining multiple immune cell types may provide synergistic strategies to improve efficacy and overcome resistance across diverse indications. In addition, off-the-shelf multi-specific antibodies are being developed to co-engage activating immune receptors and tumour-associated antigens, redirecting endogenous T cell or NK cell cytotoxicity towards cancer cells with CAR-like specificity without the need for ex vivo cell engineering<sup class="citation">64,65</sup>.

### Synthetic circuits for controlled effector secretion

Engineered cells can function as autonomous therapeutic factories by integrating synthetic gene circuits that couple disease-specific inputs to controlled effector output. These circuits enable feedback-regulated secretion of effector proteins in response to endogenous molecular cues, allowing the cell to sense and counteract pathological signals in a context-specific manner (Fig. 1d).

**Circuit design and stimulus responsiveness.** Whereas most clinical applications of CAR-T cells have focused on cytotoxic CD8⁺ T cells, similar strategies can be adapted to harness alternative immune cell types for therapeutic benefit in other diseases. For example, recent studies have engineered human CD4<sup>+</sup> T cells with synthetic Notch receptors (synNotch) that trigger localized immunomodulation upon sensing targeted antigens<sup class="citation">66,67</sup>. In one example, synNotch receptors were designed to sense antigen-expressing cytotoxic T cells and trigger the production of immunosuppressive proteins<sup class="citation">66</sup>. Another design targeted brain extracellular matrix components. In this design, implanted engineered T cells induced the expression of anti-inflammatory cytokines that protected target tissues in murine models of autoimmunity, transplantation and neuroinflammation without causing systemic immunosuppression<sup class="citation">67</sup>. Other efforts have used CRISPR–Cas9-mediated genome engineering to insert anti-inflammatory genes (such as IL-1 receptor antagonist (IL-1RA) and soluble tumour necrosis factor receptor) into the genomic locus containing the chemokine MCP-1 gene (*CCL2*) and its promoter, which is activated by inflammatory cytokines. This allows mesenchymal stem cells to express these anti-inflammatory proteins in response to local inflammation driven by IL-1 and TNF cytokines<sup class="citation">68</sup>. The resulting feedback-controlled circuits conferred sustained therapeutic benefit in mouse models of inflammatory arthritis, with minimal systemic exposure to the secreted proteins. Similar feedback-controlled circuits have also been developed for the treatment of phenylketonuria, gouty arthritis, metabolic syndrome, liver injury, hypercholesterolaemia, psoriasis and other inflammatory conditions<sup class="citation">8,69–73</sup>. In these systems, human cell lines were engineered with transcriptionally regulated gene circuits that leverage synthetic or endogenous membrane receptors or transcription factors as biosensors of disease-associated biomarkers. Upon detection, the circuits trigger the production of therapeutic proteins. Encapsulation in alginate beads and implantation into mouse models enabled the engineered cells to autonomously restore physiological homeostasis and correct disease phenotypes. Extending this concept beyond disease-associated cues, a recent study developed circadian-hormone-responsive switches that sense oscillatory melatonin or thyroid-stimulating hormone levels to enable once-daily transgene activation. When encapsulated and implanted in type-2 diabetic mice, melatonin-responsive circuits drove nocturnal secretion of the transgene *GLP-1* (also known as *GCG*) to regulate glucose homeostasis and stimulate insulin secretion, highlighting the potential of leveraging endogenous circadian signals for temporally programmed therapeutic delivery<sup class="citation">74</sup>.

**Cell-type choice and considerations.** A crucial factor for clinical translation of these systems is the choice of cellular platform (also known as a cellular chassis). An ideal host should support stable genome engineering and feature low immunogenicity, a lack of tumorigenic potential, and the ability to survive and function in vivo over the required therapeutic time frame. In autoimmune diseases, transient secretion may suffice to reset immune homeostasis or resolve inflammation. However, chronic conditions, such as type 1 diabetes, may require long-term persistence of engineered cells or repeated infusions. Mesenchymal stem/stromal cells (MSCs, derived from adipose tissue, umbilical cord blood or bone marrow) have been extensively studied in clinical trials, primarily owing to their innate immunomodulatory and regenerative properties<sup class="citation">75</sup>. In addition to these native functions, MSCs have been genetically engineered to produce therapeutic proteins upon implantation, showing promise in preclinical studies<sup class="citation">76,77</sup>. For example, systemically infused MSCs engineered with lentiviral vectors to secrete an antitumour enzyme in response to mechanical stimuli characteristic of the tumour microenvironment were able to selectively target and kill metastatic cells while sparing healthy tissues in mice<sup class="citation">76</sup>, illustrating the potential of MSCs as a platform for stimulus-responsive therapeutic delivery. However, poor in vivo survival and tissue retention continue to limit their therapeutic effect. Multiple strategies, including encapsulation and priming, are under investigation to enhance MSC viability and persistence<sup class="citation">75</sup>.

Memory T cells offer another compelling chassis, given their longevity and capacity for systemic circulation. A recent study demonstrated the therapeutic potential of memory T cells engineered to secrete alpha-L-iduronidase (IDUA), the enzyme deficient in individuals with mucopolysaccharidosis type I<sup class="citation">78</sup>. CRISPR–Cas9-mediated integration of *IDUA* into the AAVS1 locus and subsequent adoptive transfer of these cells into mice resulted in long-term secretion of IDUA, achieving metabolic correction of glycosaminoglycan accumulation in multiple organs, including the brain, for up to 22 weeks. B cells and their terminally differentiated plasma cells represent other promising chassis. Similar to memory T cells, they can be isolated from peripheral blood and engineered prior to differentiation. Plasma cells are long-lived, capable of homing to relevant tissues and possess exceptional secretory capacity, thereby probably enabling the use of lower cell doses to achieve therapeutic protein levels. Proof-of-concept animal studies have demonstrated the ability of B cells or plasma cells to deliver biologics in the context of protein deficiency disorders<sup class="citation">79,80</sup>, viral infections<sup class="citation">81</sup> and cancer<sup class="citation">82</sup>. Advances in B cell engineering have enabled both antibody- and non-antibody-based protein secretion, with integration either into immunoglobulin loci<sup class="citation">81</sup> or safe-harbour sites such as *CCR5* (refs. 79,80). However, B cell engineering remains less efficient than T cell engineering, and both platforms have so far relied largely on constitutive expression of transgenes. Stimulus-responsive gene circuits have yet to be fully demonstrated in these systems.

## Enhancing cell therapies with synthetic biology

Synthetic biology is advancing cell therapies by enabling programmable control over cellular behaviour. Strategies to enhance the safety, specificity and efficacy of engineered cell therapies include the integration of synthetic gene circuits, logic gates, kill switches and externally regulatable control systems.

### Synthetic control systems at multiple levels

![Fig. 2](figures/Figure_2.png)

**Fig. 2 | Inducible control of target protein function at the DNA, RNA and protein levels.** **a**, Transcriptional control: the input signal ultimately activates a transcription regulator, enabling its DNA-binding activity and thereby inducing expression of the downstream gene of interest (GOI). **b**, Translational control: regulatory RNA elements in the 5′ or 3′ untranslated regions (UTRs) modulate translation of the protein of interest (POI) upon signal binding. For example, input signals can inhibit an aptazyme in the 3′ UTR, preventing self-cleavage and stabilizing the mRNA for translation by keeping the polyadenylation signal (A<sub><i>n</i></sub>) attached to the mRNA. **c**, Post-translational control: protein stability is regulated by fusing destabilizing domains (degrons) to the POI via a protease cleavage site, which is recognized by a signal-responsive protease. In the absence of a signal (a protease inhibitor), the protease is active and the degron is cleaved off, stabilizing the POI. When the signal is present, the protease is inhibited and the degron remains attached, targeting the POI for degradation. AD, activation domain; DBD, DNA binding domain; P<sub>min</sub>, minimal promoter; TF, transcription factor.

An extensive and ever-larger toolbox of modular and well-characterized molecular parts operating at the DNA, RNA and protein levels (Fig. 2) supports the assembly of advanced control systems<sup class="citation">83</sup>. At the transcriptional level, extracellularly controlled synthetic transcriptional networks can be constructed, based on three main strategies. First, by relying on heterologous transcription factors whose binding to cognate DNA sequences is modulated by specific input signals<sup class="citation">84–86</sup>. Second, by leveraging natural or synthetic receptors that initiate endogenous or orthogonal signalling cascades upon input detection, culminating in transcriptional activation<sup class="citation">87–90</sup> (Fig. 2a). Third, through the use of split transcription factors that reconstitute activity upon input detection to drive expression of endogenous genes or transgenes<sup class="citation">91–93</sup>. Inducible CRISPR activation and interference systems often follow this split design, in which deactivated Cas proteins and transactivators or transrepressors co-localize at target loci in an input-dependent manner<sup class="citation">94,95</sup>. Recent large-scale screening efforts have further expanded the regulatory design space by identifying potent human-derived activators and repressors compatible with CRISPR–Cas systems, zinc-finger domains and other DNA-binding domains or proteins<sup class="citation">96,97</sup>.

Inducible translational switches may rely on RNA-binding proteins, whose binding to specific RNA structures located at the untranslated regions of the gene of interest can be modulated by an input signal to inhibit translation<sup class="citation">98,99</sup>, or on signal-responsive RNA structures, such as ribozymes and alternative splicing devices<sup class="citation">100,101</sup> (Fig. 2b). At the protein level, post-translational switches can enable fast control using inducible degradation domains<sup class="citation">102</sup> or inhibitable proteases<sup class="citation">14,94</sup> that regulate protein stability or activity (Fig. 2c).

### Precision regulation of CARs

![Fig. 3](figures/Figure_3.png)

**Fig. 3 | Enhancing cell therapies with synthetic biology.** **A,B**, External control of chimeric antigen receptor (CAR)-engineered cells. **A**, Universal CARs rely on adaptor molecules to bridge CAR-expressing cells and their target antigens (TAA<sub>1</sub> and TAA<sub>2</sub>), enabling conditional activation. By changing the adaptor, the same engineered cells can be redirected to different antigens. **B**, Conditional CARs are designed to function only in the presence of specific environmental cues. **Ba**, In SNIP (signal neutralization by an inhibitable protease) CARs, small-molecule inhibition (for example, by grazoprevir) of hepatitis C virus proteases anchored in the membrane prevents cleavage of CAR molecules carrying a protease recognition site. The CARs remain intact and fully functional, thereby allowing antigen engagement to trigger cell activation. In the absence of protease inhibitors SNIP CARs are inactivated by protease cleavage. **Bb**, CAR activity can also be regulated by inducible degradation domains, such as a dihydrofolate reductase degradation domain (DHFR<sub>DD</sub>). When fused to intracellular CAR domains, the small molecule trimethoprim acts as a domain stabilizer to stabilize DHFR<sub>DD</sub> and enable T cell activation. In the absence of the small-molecule stabilizer, DHFR<sub>DD</sub> promotes rapid CAR degradation, thereby preventing T cell activation. **C**, Logic-gated CAR designs responsive to multiple environmental signals. **Ca**, HypoxiCAR. The CAR targeting the tumour-associated antigen (TAA) is expressed from a hypoxia-inducible promoter containing hypoxia-responsive elements (HREs) and fused to the oxygen-dependent degradation domain (ODD) of HIF1α. This dual system enables CAR expression and stability under hypoxia via HIF1α activation, while promoting degradation in normoxia through ODD-mediated ubiquitination (Ub). **Cb**, AND-gated CARs require engagement with multiple antigens for activation. In LINK–CAR, two separate receptors must each bind their respective antigens (TAA1 and TAA2) to trigger assembly of LAT and SLP-76 scaffolds, which are both required to propagate signalling via phospholipase C-γ1 (PLCγ1) and activate T cells. **Cc**, In synNotch–CAR systems, recognition of antigen 1 (TAA1) by synNotch receptors releases a synthetic transcription factor that induces expression of a conventional CAR targeting antigen 2 (TAA2), enabling sequential AND-logic (IF–THEN) control. TF, transcription factor.

**Temporal CAR regulation.** Building on these synthetic control systems, several platforms have been developed to regulate CAR activity in a precise and tuneable manner. Externally regulated CAR systems provide temporal and reversible control over effector functions. Universal CAR platforms, for example, use adaptor molecules that connect a generic CAR scaffold to diverse antigens, allowing flexible redirection of T cell specificity<sup class="citation">103–105</sup> (Fig. 3a). Conditional strategies that use post-translational control mechanisms (Fig. 3b), including cleavage systems based on inhibitable viral proteases, small-molecule-induced receptor degradation and split CARs controlled by chemical dimerizers, enable titratable CAR activity via drug dosing<sup class="citation">106–110</sup>. These strategies offer enhanced CAR-T cell efficacy, specificity and persistence in preclinical studies, motivating exploration of their translational potential in clinical settings.

**Spatial specificity and logic-gated CARs.** In addition to temporal control, spatial specificity is a critical challenge and inducible logic-gated CAR systems have been developed in which effector function is activated only within the tumour microenvironment. For example, HypoxiCAR T cells implement an IF–THEN logic, whereby IF hypoxia is present, THEN CAR expression and stabilization occur through a combination of hypoxia-sensitive promoters and oxygen-dependent degradation domains. This design restricts cytotoxicity to tumour regions while limiting off-tumour toxicity in normoxic environments<sup class="citation">13</sup> (Fig. 3Ca). Further specificity can be achieved by incorporating other forms of Boolean logic into synthetic receptor design. AND-gated CARs allow engineered cells to respond only when multiple TAAs are present. In the LINK–CAR system, T cells express two distinct receptors that recognize two TAAs. Engagement of both receptors is necessary to assemble the LAT and SLP-76 signalling scaffolds, which propagate the downstream signalling necessary for T cell activation (Fig. 3Cb). Another widely used strategy involves synNotch receptors, which sense a priming antigen and induce the transcription of a CAR targeting a second, killing antigen. This two-step activation reduces the risk of attacking healthy tissues that express only one of the antigens. This concept was expanded to develop a soluble-ligand-sensing synNotch platform that activates CAR expression in response to immunosuppressive signals such as transforming growth factor-β (TGFβ) or vascular endothelial growth factor (VEGF)<sup class="citation">111</sup> (Fig. 3Cc). These IF–THEN logic-gated CAR-T cells demonstrated enhanced tumour suppression and reduced off-target effects in xenograft models of lung adenocarcinoma and melanoma, compared to constitutively active CAR-T cells. Multi-antigen recognition systems have demonstrated improved safety and durability in preclinical models<sup class="citation">112–116</sup>.

### Synthetic circuits for diseases other than cancer

Beyond oncology, therapeutic gene circuits regulated by externally administered small molecules or physical cues are being tested in preclinical models of diabetes, chronic pain and muscle atrophy, among others<sup class="citation">87,117–121</sup>. Physical signals such as light<sup class="citation">121,122</sup>, ultrasound<sup class="citation">123</sup>, electromagnetic fields<sup class="citation">124</sup> and electrical signals<sup class="citation">125,126</sup>, allow precise spatiotemporal regulation without systemic drug exposure. However, their use may require complex external hardware and can be limited by tissue-penetration depth. Ideal molecular inducers should be safe, orally bioavailable, and able to reach the target site, and they should remain orthogonal to endogenous mammalian pathways. Recent examples involve aspirin-regulated synthetic circuits using the plant-derived transcriptional regulators NPR1 and NPR4, whose association is dependent on salicylic acid, a metabolite of aspirin<sup class="citation">118,127</sup>. Other circuits have been developed to respond to dietary molecules such as xylose<sup class="citation">85</sup>, gluconate<sup class="citation">128</sup>, ferulate<sup class="citation">86</sup>, caffeine<sup class="citation">117</sup> and menthol<sup class="citation">87</sup>, expanding the range of clinically viable inputs. However, a potential limitation of some of these systems is their reliance on non-human components, which may elicit immune responses. Initial studies found no substantial cytokine induction following in vivo delivery to liver cells, but long-term safety assessments are still needed. Additionally, many designs prioritize maximum fold activation while overlooking unintended basal circuit activity in the absence of the target input (leakiness), which can be critical for safe in vivo deployment. Network motifs such as coherent feedforward loops or mutually inhibitory switches can substantially reduce basal activity without compromising maximal output, thereby improving functional performance<sup class="citation">129</sup>.

Taken together, synthetic biology frameworks are enabling the design of smart, responsive and tuneable cell therapies capable of precise intervention across diverse diseases. The continued refinement of these tools will unlock the full potential of living medicines.

## Ex vivo engineering of autologous cells

### Sources of autologous cells

![Fig. 4](figures/Figure_4.png)

**Fig. 4 | Autologous, ex vivo engineered cell therapies.** **A**, Peripheral-blood-derived cell therapies. T cells, natural killer (NK) cells, or other immune subsets are isolated from the patient’s peripheral blood, genetically modified ex vivo using viral or non-viral delivery systems, expanded and reinfused to exert cytotoxic or immunomodulatory effects. **B**, Stem-cell-derived therapies. Autologous stem cells, isolated from peripheral blood, bone marrow or adipose tissue and expanded or reprogrammed from patient-derived fibroblasts or peripheral blood mononuclear cells (PBMCs) into induced pluripotent stem cells (iPSCs), are genetically engineered ex vivo with therapeutic constructs and differentiated into lineage-specific cell types prior to transplantation. **C**, Overview of ex vivo gene delivery platforms and synthetic circuits used to program autologous cells including systems that function in an episomal manner, integrate into the genome through random or site-specific mechanisms, or use transiently delivered CRISPR-based systems to introduce permanent edits. **Ca**, Retroviral or lentiviral delivery of CAR and SynNotch–CAR constructs to T cells and other lymphocytes, supporting stable genomic integration and long-term expression. **Cb**, Chimeric adenoviral vectors adapted for the efficient delivery of CARs in an episomal manner to macrophages, enabling transient expression. **Cc**, Electroporation-based delivery of transposase DNA or RNA together with transposon vectors to enable stable, semi-random genomic integration. **Cd**, CRISPR–Cas9-mediated targeted genome editing via electroporation of ribonucleoprotein complexes with donor DNA templates, allowing precise and permanent genetic modification following transient exposure to the editor. CAR, chimeric antigen receptor; FAP, fibroblast activation protein; HSPC, haematopoietic stem and progenitor cell; ITR, inverted terminal repeats; LTR, long terminal repeats; MSC, mesenchymal stem/stromal cell; sgRNA, single guide RNA; TM, transmembrane; TR, terminal repeats; uPAR, urokinase-type plasminogen activator receptor.

All currently approved engineered cell therapies rely on the ex vivo modification of T cells isolated from the patient’s peripheral blood, which are genetically engineered with retroviral vectors, expanded and subsequently re-infused (Fig. 4A). This personalized approach minimizes the risk of immune rejection of the implanted cells but is constrained by logistical and manufacturing challenges, including the need for individualized processing and quality control. Additional autologous sources include HSPCs isolated from peripheral blood or bone marrow, MSCs from bone marrow or adipose tissue, and iPSCs generated from the patient’s somatic cells via reprogramming with Yamanaka factors (OCT4, SOX2, KKF4 and MYC) (Fig. 4B). Stem cells can be genetically modified with the synthetic constructs and then differentiated into the desired therapeutic cell type prior to transplantation. Nevertheless, several challenges remain, including ensuring genomic stability, and developing robust, scalable protocols for differentiation and functional maturation. Autologous approaches advancing through preclinical and clinical development rely on a variety of viral and non-viral delivery strategies to introduce synthetic constructs or edit endogenous genes (Fig. 4C), each offering distinct advantages and trade-offs.

### Viral delivery

Viral vectors remain the most efficient approach for gene transfer into primary human cells. Lentiviral vectors pseudotyped with the envelope protein vesicular stomatitis virus glycoprotein (VSV-G) are widely used for stable gene integration and long-term transgene expression. T cells are efficiently transduced with these vectors, but performance varies across cell types, with much lower transduction observed in NK cells and macrophages. NK cells are particularly resistant to viral infection. Various strategies have been explored to improve lentiviral transduction, such as inhibiting antiviral receptor signalling, exploiting viral tropism for rapidly dividing cells, or using alternative envelope proteins<sup class="citation">130,131</sup>. Nevertheless, a persistent concern with retroviral or lentiviral vectors is the potential for insertional mutagenesis, because integration into the host genome may disrupt essential genes or regulatory elements.

By contrast, adenoviral and adeno-associated viral (AAV) vectors deliver transgenes in an episomal form, thereby avoiding genomic integration and reducing the associated risk of insertional mutagenesis. Although the expression of transgenes delivered in this way is typically transient, it may suffice in therapeutic contexts where short-term immune modulation or the temporary delivery of effectors is enough to reset pathological processes, such as in autoimmune and fibrotic diseases. Adenoviral platforms have been used in preclinical and early clinical studies<sup class="citation">52,132</sup>. Most immune cells lack receptors for the widely used adenoviral serotype Ad5, but, for example, macrophages express CD46, the primary receptor for Ad35. Accordingly, chimeric adenoviral vectors engineered by replacing the Ad5 fibre gene with that of Ad35 have demonstrated enhanced anti-HER2 CAR expression in human macrophages<sup class="citation">52</sup>.

### Non-viral delivery

Non-viral strategies rely on physical or chemical methods to introduce DNA, mRNA or protein cargoes into cells. Non-viral delivery has been primarily applied for targeted genome editing to achieve site-specific knock-ins or knock-outs or the random integration of synthetic constructs via transposase systems. Electroporation remains the dominant method for co-delivering DNA, mRNA and proteins into the target cells, despite its cytotoxicity<sup class="citation">133</sup>. Transposase systems, particularly the Sleeping Beauty and piggyBac systems, have gained traction as a viral alternative. These systems consist of a donor vector containing the gene of interest flanked by inverted terminal repeats, and a plasmid encoding a transposase enzyme that mediates semi-random integration of the cargo into the genome. Transposons support stable integration and can accommodate larger transgene cassettes than most viral vectors. High-efficiency delivery has been achieved via electroporation of mRNA encoding the Sleeping Beauty transposase along with a minicircle DNA vector encoding the transposon. Because these vectors lack bacterial backbone sequences, they exhibit reduced toxicity and enhanced integration efficiency in primary human T cells and haematopoietic stem cells<sup class="citation">134</sup>.

For targeted transgene insertion using CRISPR–Cas9 technology, ribonucleoprotein (RNP) complexes of recombinant Cas9 with the single-guide RNA (sgRNA) are typically delivered to cells via electroporation together with a DNA donor template to enable homology-directed repair. AAV vectors can also be used to provide the donor template<sup class="citation">135,136</sup>. A landmark clinical application involved the ex vivo editing of HSPCs from individuals with sickle cell disease and β-thalassaemia, which are both caused by mutations in the beta-globin gene (*HBB*). Cas9 RNPs were electroporated into HSPCs to disrupt the BCL11A enhancer or to correct *HBB* gene mutations. The edited cells were then reinfused, resulting in robust engraftment and clinical benefit, leading to the first regulatory approval of a CRISPR-based therapy<sup class="citation">137,138</sup>.

Overall, ex vivo modification permits greater control over the genetic engineering process and the quality of the final cell product and places less stringent demands on delivery vector specificity or systemic tolerability, compared to in vivo strategies. High transduction or transfection efficiency is prioritized to reduce the duration and complexity of expansion workflows while maximizing product consistency.

## Engineering allogeneic therapies for broad access

![Fig. 5](figures/Figure_5.png)

**Fig. 5 | Designing off-the-shelf allogeneic engineered cell therapies.** **a**, Naturally hypoimmune cells. Natural killer (NK) cells, γδ T cells and invariant NK T (iNKT) cells isolated from peripheral or cord blood of healthy donors have naturally reduced alloreactivity and have been explored for CAR-engineered cell therapies. **b**, Engineered hypoimmune cells. Haematopoietic stem and progenitor cells (HSPCs) isolated from cord blood or bone marrow, or induced pluripotent stem cells (iPSCs) derived from adult somatic cells can be genetically modified to evade host immune recognition: for example, CRISPR–Cas-mediated knockout of human leukocyte antigen (HLA) class I/II to avoid T cell-mediated rejection and overexpression of HLA-E, HLA-G or CD47 to inhibit NK cell or macrophage responses. **c**, Manufacturing process: following genetic modification and incorporation of therapeutic functions, the cells are expanded, and then engineered HSPCs and iPSCs are differentiated into the desired lineage and cryopreserved to enable off-the-shelf use.

Important barriers remain to the broad application of autologous cells, including variability in starting material, risk of manufacturing failure, lack of product consistency and purity following genetic engineering, and production delays that may be unacceptable for individuals with aggressive diseases. Allogeneic cell therapies can help to overcome some of the problems with autologous therapies. These ‘off-the-shelf’ treatments can be ready in advance and chosen as appropriate for individual patients (Fig. 5). However, they come with important risks, such as graft-versus-host disease and host-versus-graft rejection.

### Naturally or engineered hypoimmune primary cells

Immune cell types with inherently low alloreactivity, such as the NK cells, macrophages, γδ T cells and iNKT cells discussed above, have been explored as allogeneic therapeutic platforms<sup class="citation">44,55,139</sup> (Fig. 5a). Their ability to evade recognition of mismatched host tissues reduces the risk of graft-versus-host disease. However, these cell types are often rare in peripheral blood and require extensive ex vivo expansion, which can affect the consistency and quality of the final therapy. Alternatively, immune engineering strategies have been developed to enable the use of more abundant primary cells in allogeneic settings<sup class="citation">140</sup>. One strategy involves co-expression of a cell surface receptor that selectively recognizes 4-1BB, which is transiently upregulated on activated lymphocytes. By targeting this activation marker, allogeneic T cells expressing this receptor can resist cellular rejection by selectively eliminating alloreactive lymphocytes while sparing resting ones, resulting in improved persistence in mouse studies<sup class="citation">141</sup>. Peripheral blood and umbilical-cord-blood-derived T cells from healthy donors have also been used in clinical allogeneic CAR-T cell therapies<sup class="citation">142–144</sup> (Fig. 5b). To minimize the risk of graft-versus-host disease, these cells are typically gene-edited to disrupt the T cell receptor alpha constant (TRAC) locus. Additional genetic modifications can reduce immunogenicity and enhance persistence in the host, including knockout of selected HLA class I molecules or their complete ablation via β<sub>2</sub>-microglobulin (B2M) deletion, as well as knockout of the transcription factor class II transactivator (CIITA) to prevent HLA class II expression. In vivo durability can be further enhanced by overexpressing immune checkpoint inhibitors, such as CD47 and PDL1, or by knocking out the inhibitory receptor PD-1, which restricts T cell activation and persistence<sup class="citation">144–146</sup>. This approach has been also applied to primary pancreatic islets from rhesus monkeys. They were rendered hypoimmune by CRISPR–Cas9-mediated depletion of HLA class I and II molecules and overexpression of CD47 via lentiviral transduction. When transplanted into diabetic monkeys, these engineered islets were able to control blood glucose levels and restore insulin production without any immunosuppression for over six months<sup class="citation">147,148</sup>. These results provide proof-of-concept that engineered hypoimmune primary cells can persist and function in allogeneic recipients, supporting their potential for long-term glycaemic control in individuals with diabetes.

### Allogeneic stem-cell-derived therapeutic cells

Stem-cell-derived platforms offer a renewable and standardized source of effector cells for allogeneic therapies. iPSCs or adult tissue-resident stem cells can be expanded in vitro and differentiated into various therapeutic effector cells<sup class="citation">149</sup>. These off-the-shelf products provide on-demand availability, enabling broader patient access and reducing treatment delays. In oncology, HSPCs isolated from bone marrow or umbilical cord blood can be engineered with CARs and other effector proteins and then differentiated into NK cells, macrophages or other immune effectors<sup class="citation">10,150</sup>. However, these processes are time-consuming owing to the low abundance of HSPCs and the lengthy differentiation protocols required. iPSCs provide a more flexible and scalable platform. Genetic modifications can be introduced at the pluripotent stage, allowing for the large-scale production of functionally uniform cell products. Preclinical and clinical studies have validated the safety and feasibility of iPSC-derived immune therapies<sup class="citation">11,12,50,56,57,151–154</sup>. Phase 1 clinical results using an iPSC-derived allogeneic CAR-NK product engineered to express an anti-CD19 CAR, a high-affinity non-cleavable CD16 receptor to mitigate antigen escape, and an IL-15 receptor fusion to enhance persistence showed favourable tolerability and only mild toxicities in a subset of patients<sup class="citation">50</sup>.

To minimize rejection, advanced gene-editing approaches have been employed to generate hypoimmunogenic iPSC lines via knockout of HLA molecules and other immune recognition factors<sup class="citation">147,155</sup>. Ongoing research is focused on ensuring stable expression of transgenes<sup class="citation">156</sup> and on optimizing differentiation protocols<sup class="citation">157</sup> for complete and functional maturation of the resulting effector cells. One strategy to enhance therapeutic cell yield and functionality is the use of iPSCs generated from the same lineage as the intended effector cell. These lineage-primed iPSCs retain epigenetic memory, enabling more efficient differentiation into the desired phenotype<sup class="citation">158</sup>. To ensure clinical safety, residual undifferentiated cells must be eliminated prior to administration, typically by sorting for lineage-specific markers and against multipotency markers. For an added layer of safety, kill switches can be included to eliminate aberrant cells post-administration.

Allogeneic therapies are uniquely compatible with industrial-scale manufacturing (Fig. 5c). They can be expanded in bulk, rigorously quality-controlled, and cryopreserved as uniform therapeutic lots. This allows immediate clinical use without the delays inherent in autologous products and broadens patient access.

## In vivo programming of therapeutic cells

![Fig. 6](figures/Figure_6.png)

**Fig. 6 | In vivo programming of therapeutic cells.** **a**, Viral delivery: lentiviral, adenoviral and adenoviral-associated viral (AAV) vectors are the most used viral systems for in vivo gene transfer, with third-generation adenoviral vectors providing the largest cargo capacity. The expression kinetics of these vectors differ. Lentiviral vectors support long-term expression through genomic integration. AAV vectors enable sustained, but episomal expression over months to years. Adenoviral vectors drive transient expression lasting days to weeks. **b**, Non-viral delivery: lipid nanoparticles, polymeric nanoparticles and virus-like particles are under development as non-viral platforms for in vivo delivery of transiently expressed genetic material to target cell populations. dsDNA, double-stranded DNA; Gag-Pro-Pol, group-specific antigen-protease-polymerase; PEG, polyethylene glycol; RNP, ribonucleoprotein; ssRNA, single-stranded RNA.

In vivo reprogramming involves directly delivering genetic constructs to patients to generate therapeutic cell populations within the body. In contrast to ex vivo approaches, this strategy bypasses the need for cell isolation, expansion and reinfusion, offering a streamlined route to therapy. By enabling in situ cell engineering, it has the potential to target diverse cell types, tissues and organs, overcoming the constraints of physical isolation and ex vivo engineering. Moreover, in vivo reprogramming opens the door to off-the-shelf therapeutic solutions, which can reduce manufacturing complexity, lower costs and decrease the time to treatment. The use of non-integrating delivery methods further reduces risks associated with insertional mutagenesis, offering a safety advantage over permanently gene-modified ex vivo products. However, the critical challenge for in vivo delivery is reconciling the potential to target any tissue with the necessity for cell-type specificity. Effective delivery must be carefully targeted to the intended cell populations, because off-target delivery can dilute therapeutic effects and compromise efficacy. Current strategies to deliver gene-editing and gene-regulating components in vivo include viral vectors, polymer or lipid nanoparticles and virus-like particles, each offering distinct advantages and challenges (Fig. 6).

### Viral delivery for sustained reprogramming

AAVs are particularly attractive for delivering therapeutic constructs in vivo owing to their relatively low immunogenicity, broad tissue tropism and episomal persistence. AAVs have been extensively employed in gene-editing applications, including clinical trials, as well as in vivo delivery of CAR molecules in animal studies. Smaller genome editors, such as the archaeal Un1Cas12f1<sup class="citation">159</sup> or dual AAV vector approaches<sup class="citation">160</sup> have been adopted to cope with their restricted cargo capacity (~4.7 kb). Localized delivery, such as intra-thymic administration, has been explored to achieve preferential gene transfer into T cells for treating autoimmune and infectious diseases. Furthermore, through capsid engineering, AAV vectors have achieved some tropism, for example, for T cells<sup class="citation">161</sup>, muscle cells<sup class="citation">16</sup> and brain cells<sup class="citation">162</sup>. High-affinity ligands (such as CD8 on T cells) can be incorporated into capsid loops using optimized linker designs to preserve structural integrity and maximize targeting efficiency<sup class="citation">161</sup>. AAVs have also been used to deliver compact gene circuits responsive to external stimuli; in particular, post-transcriptionally regulated switches that avoid reliance on accessory proteins are compatible with AAVs owing to their small genetic footprint<sup class="citation">100,163</sup>.

Lentiviral vectors, although primarily used for ex vivo engineering, have been also explored for in vivo applications<sup class="citation">164</sup> owing to their larger cargo capacity (up to 10 kb), offering greater flexibility in payload design. Lentiviral vectors have been modified to express targeting ligands, such as scFvs or DARPins, genetically fused to envelope glycoproteins to enhance cell specificity. Additionally, mutant versions of the VSV-G envelope protein, which reduce binding to the broadly expressed low-density-lipoprotein receptor while retaining fusogenicity, have improved the selectivity and efficiency of lentiviral targeting<sup class="citation">164</sup>. These strategies have enabled selective in vivo targeting of T cell subsets and NK cells in non-human primates<sup class="citation">15,164</sup>. Nonetheless, concerns remain regarding their integrating nature, which raises the risk of insertional mutagenesis. Furthermore, the presence of host-derived membrane proteins in the viral envelope can trigger immune responses, reducing vector stability in the circulation and limiting the feasibility of repeat dosing<sup class="citation">165</sup>.

Adenoviral vectors have been used to deliver systems for regulatable expression of effector proteins. One example is the delivery of an inducible IL-12 expression system, in which transcriptional activation is controlled by the ecdysone receptor and triggered by the orally administered ecdysone analogue veledimex. This system, packaged in AV5 vectors and delivered intratumourally to patients with glioblastoma, has demonstrated feasibility and tolerability across multiple induction regimens<sup class="citation">166,167</sup>. Because IL-12 is highly potent yet systemically toxic, localized and drug-inducible expression provides a safer therapeutic window.

Despite their advantages, all viral vector-based approaches share limitations in genome-editing applications. The prolonged expression of gene-editing machinery increases the risk of off-target effects compared to transient delivery modalities, such as mRNA or protein-based approaches.

### Nanoparticle delivery systems for transient payloads

Lipid nanoparticles (LNPs) and polymer-based nanoparticles offer a non-viral alternative for transient in vivo expression of therapeutic proteins, such as CARs or genome editors, by delivering mRNA. These platforms avoid genomic integration, reducing long-term genotoxic risks. mRNA molecules are typically produced via in vitro transcription using T7 RNA polymerase and are optimized for stability, reduced immunogenicity and efficient translation through sequence engineering of untranslated regions, codon usage, synthetic caps, poly-A tails, and nucleotide analogues<sup class="citation">168</sup>. To prolong the duration of expression, self-amplifying RNAs and circular RNAs are being explored<sup class="citation">169,170</sup>.

Structurally, LNPs resemble liposomes and typically consist of ionizable cationic lipids that form complexes with negatively charged nucleic acids and facilitate endosomal escape; phospholipids for particle structure; cholesterol for stability and membrane fusion; and PEGylated lipids to prolong circulation time. Their modular formulation, scalability and ability to package longer nucleic acid payloads than AAVs make them particularly attractive for in vivo gene editing. Co-encapsulation of Cas9 mRNA and sgRNAs in LNPs has achieved therapeutic editing levels in mouse and primate livers<sup class="citation">171,172</sup>. Nonetheless, achieving efficient delivery to extrahepatic tissues remains a major hurdle, often requiring ligand-based targeting or surface modifications. In one example, CD5-targeted LNPs were used to deliver mRNA encoding a CAR targeting fibroblast activation protein to T cells in a mouse model of cardiac fibrosis<sup class="citation">7</sup>, resulting in transient CAR expression in about 20% of splenic T cells, targeted fibroblast depletion and functional cardiac recovery. More recently, LNPs decorated with anti-CD8 antibodies and carrying anti-CD19 CAR mRNA were administered to nonhuman primates, achieving tumour control as well as transient B cell depletion in autoimmune animals, indicative of an immune reset effect<sup class="citation">173</sup>.

Polymer-based nanoparticles have also demonstrated promise for in vivo CAR-T cell generation. For example, nanoparticles complexed with CAR mRNA and decorated with anti-CD8 antibodies enabled targeted delivery to T cells and induced therapeutic responses in mouse models of lymphoma, prostate cancer and HBV-induced hepatocellular carcinoma. The efficacy was comparable to that achieved with ex vivo virus-transduced CAR-T cells<sup class="citation">17</sup>. In another study, angiopep-2-conjugated polymer nanoparticles were designed to cross the blood–brain barrier and selectively target glioblastoma cells in mice, underscoring the potential of nanoparticle-based delivery systems for minimally invasive targeting of immune-privileged sites<sup class="citation">174</sup>.

Importantly, the transient expression enabled by nanoparticle-mediated mRNA delivery aligns well with therapeutic settings in which long-term persistence of engineered cells is unnecessary or undesirable. For example, durable remissions in B cell malignancies and autoimmune diseases can be achieved without sustained CAR-T cell activity<sup class="citation">173,175</sup>, making transient reprogramming in vivo a compelling strategy for such indications.

<aside aria-labelledby="p80" class="glossary-sidebar">
<p class="glossary-title" data-source-pages="14" id="p80">Glossary</p>
<p class="glossary" data-source-pages="14" id="p81"><strong>Allogeneic cell therapies</strong><br/>Therapies using cells from a healthy donor and administered to a different recipient.</p>
<p class="glossary" data-source-pages="14" id="p82"><strong>Autologous cell therapies</strong><br/>Therapies using the patient’s own cells, modified ex vivo and re-infused.</p>
<p class="glossary" data-source-pages="14" id="p83"><strong>Encapsulation</strong><br/>The physical confinement of cells within semi-permeable materials that protect them from immune attack while allowing diffusion of nutrients, oxygen and therapeutic molecules.</p>
<p class="glossary" data-source-pages="14" id="p84"><strong>Envelope protein</strong><br/>Viral surface protein embedded in the lipid envelope that mediates host-cell binding and membrane fusion, determining tropism and entry efficiency.</p>
<p class="glossary" data-source-pages="14" id="p85"><strong>Immune reset</strong><br/>A transient therapeutic reprogramming of the immune system, with ablation of pathogenic cells, enabling immune reconstitution towards a healthier state.</p>
<p class="glossary" data-source-pages="14" id="p86"><strong>Kill switches</strong><br/>Engineered safety mechanisms that trigger selective elimination of therapeutic cells to prevent adverse effects.</p>
<p class="glossary" data-source-pages="14" id="p87"><strong>Logic gates</strong><br/>Engineered genetic circuits implementing Boolean rules (such as AND, OR, NOT, IF–THEN) so that effector functions occur only under specific combinations of molecular or environmental cues.</p>
<p class="glossary" data-source-pages="14" id="p88"><strong>Priming</strong><br/>Transient ex vivo conditioning of cells to enhance therapeutic function without permanent genetic modifications.</p>
<p class="glossary" data-source-pages="14" id="p89"><strong>Safe-harbour locus</strong><br/>Genomic site that supports stable transgene expression without disrupting endogenous gene function.</p>
</aside>

### Virus-like particles for transient payloads

Virus-like particles (VLPs) offer a hybrid solution that combines the efficiency of viral delivery with the transient, non-integrating features of non-viral systems. VLPs can be engineered to deliver proteins, mRNAs or RNPs without carrying viral genomes. For example, engineered VLPs have been constructed by fusing cargo proteins to retroviral Gag proteins using protease-cleavable linkers, allowing for protease-mediated release and cell specificity control via pseudotyping with envelope glycoproteins<sup class="citation">19</sup>. These systems have achieved efficient in vivo base editing in mouse liver and retina, with reduced off-target effects compared to AAVs. Further developments have enabled engineered VLPs to deliver prime editor complexes by recruiting RNPs through Cas components and coiled-coil adapters, allowing transient, in vivo delivery with minimal off-target editing and no risk of transgene insertion<sup class="citation">18</sup>. Capsid protein optimization through directed evolution (using barcoded guide RNAs to track beneficial mutations) has enhanced RNP packaging and delivery efficiency by up to 4-fold, with mutations that disrupted viral-genome packaging interactions, improving the selectivity for synthetic RNP cargo<sup class="citation">176</sup>. To overcome the spatial separation between RNP complex formation in the nucleus and VLP budding at the membrane, guide RNAs have been engineered with RNA aptamers and localization signals to promote nucleocytosolic shuttling and to stabilize the RNA, enabling correction of genetic mutations and restoration of visual function in a mouse model of Leber congenital amaurosis<sup class="citation">177</sup>. A distinct advantage of VLPs over nanoparticles lies in their tuneable tropism via envelope pseudotyping. Engineering of glycoproteins is being actively pursued to refine and restrict cell tropism towards specific immune cell subsets<sup class="citation">178</sup>.

Unlocking the full potential of in vivo programmable therapies will require coordinated advances across delivery technologies and close attention to translational constraints. Key challenges include scalable, cost-effective manufacturing of vectors and payloads; comprehensive characterization of biodistribution and persistence; and assessment of off-target editing, genotoxicity and immunogenicity. Long-term safety monitoring, particularly for therapies that persist or integrate into the genome, remains a regulatory priority. Working closely with regulatory agencies early in the process helps to ensure that the right tests are in place to detect any unintended effects and to define what long-term monitoring is required. Addressing all these points is critical to the safe translation of in vivo reprogramming into the clinic.

## Conclusions

Programmable cell therapies are becoming established as a central pillar of precision medicine, enabling dynamic, context-specific interventions across a range of diseases. Although CAR-T cell therapies have demonstrated the clinical viability of engineered cells, next-generation approaches seek to improve specificity, safety, durability and accessibility. Ongoing efforts are focused on integrating logic-gated decision-making and layered regulatory systems to allow therapeutic cells to interpret complex signals and respond in a controlled, adaptive manner. At the same time, leveraging scalable allogeneic stem-cell sources and advancing towards more controlled ex vivo reprogramming will be essential to broaden access, reduce manufacturing burdens and increase cell product safety. Clinical setbacks emphasize the importance of rigorous safety engineering. For example, a recent case of T cell lymphoma following PiggyBac-mediated CAR integration into allogeneic haematopoietic stem cells highlights the urgent need for safer vector systems and more stringent quality control measures<sup class="citation">179</sup>. As synthetic circuits become more complex, manufacturability must be considered alongside performance to ensure reliable clinical deployment. Looking ahead, a transformative shift towards in vivo reprogramming (in which therapeutic cells are generated directly within the patient) offers a promising route to expand access and simplify delivery. An important milestone in this direction was the successful treatment of a child with a rare metabolic disorder using LNP-mediated delivery of gene-editing tools to correct a liver-expressed gene<sup class="citation">180</sup>. Although further work is needed to confirm long-term safety and editing fidelity, as well as to expand delivery to tissues beyond the liver, this case exemplifies the promise of in vivo programmable therapies and provides hope for treating similar monogenic disorders.

Meanwhile, enabling technologies continue to improve. Highly efficient prime editors can now achieve over 75% editing efficiency in ex-vivo-modified HPSCs<sup class="citation">181</sup> and CRISPR-associated transposase variants enable specific integration of large genetic components with high efficiency without creating double-stranded breaks, thereby reducing the risk of unintended insertions, deletions or chromosomal rearrangements<sup class="citation">182</sup>. Directed evolution in human cells is yielding improved protein variants, including tetracycline-like transcription factors that provide more effective gene regulation in response to small molecules<sup class="citation">183,184</sup>. In parallel, a preprint demonstrates the potential of artificial intelligence (AI) to accelerate the design of novel biomolecules and enhance the efficacy of genome-editing tools, including next-generation CRISPR systems<sup class="citation">185</sup>. Ultimately, the convergence of synthetic biology, gene editing, AI-driven design and precision delivery technologies will enable the development of increasingly better programmable therapies tailored to diverse disease landscapes.

Published online: 11 March 2026

## References

1. Cappell, K. M. & Kochenderfer, J. N. Long-term outcomes following CAR T cell therapy: what we know so far. *Nat. Rev. Clin. Oncol.* **20**, 359–371 (2023).

2. Majzner, R. G. & Mackall, C. L. Clinical lessons learned from the first leg of the CAR T cell journey. *Nat. Med.* **25**, 1341–1355 (2019).

3. Jorgensen, L. V., Christensen, E. B., Barnkob, M. B. & Barington, T. The clinical landscape of CAR NK cells. *Exp. Hematol. Oncol.* **14**, 46 (2025).

4. Sloas, C., Gill, S. & Klichinsky, M. Engineered CAR-macrophages as adoptive immunotherapies for solid tumors. *Front. Immunol.* **12**, 783305 (2021).

5. Mackensen, A. et al. Anti-CD19 CAR T cell therapy for refractory systemic lupus erythematosus. *Nat. Med.* **28**, 2124–2132 (2022).

6. Oh, S. et al. Precision targeting of autoantigen-specific B cells in muscle-specific tyrosine kinase myasthenia gravis with chimeric autoantibody receptor T cells. *Nat. Biotechnol.* **41**, 1229–1238 (2023).

7. Rurik, J. G. et al. CAR T cells produced in vivo to treat cardiac injury. *Science* **375**, 91–96 (2022).

8. Galvan, S., Xie, Y. Q., Teixeira, A. P. & Fussenegger, M. Synthetic closed-loop gene circuit for phenylalanine regulation. *Nucleic Acids Res.* **53**, gkaf1151 (2025).

9. Amor, C. et al. Prophylactic and long-lasting efficacy of senolytic CAR T cells against age-related metabolic dysfunction. *Nat. Aging* **4**, 336–349 (2024).

10. Arias, J., Yu, J., Varshney, M., Inzunza, J. & Nalvarte, I. Hematopoietic stem cell- and induced pluripotent stem cell-derived CAR-NK cells as reliable cell-based therapy solutions. *Stem Cell Transl. Med.* **10**, 987–995 (2021).

11. Iriguchi, S. et al. A clinically applicable and scalable method to regenerate T-cells from iPSCs for off-the-shelf T-cell immunotherapy. *Nat. Commun.* **12**, 430 (2021).

12. Ueda, T. et al. Optimization of the proliferation and persistency of CAR T cells derived from human induced pluripotent stem cells. *Nat. Biomed. Eng.* **7**, 24–37 (2023).

13. Kosti, P. et al. Hypoxia-sensing CAR T cells provide safety and efficacy in treating solid tumors. *Cell Rep. Med.* **2**, 100227 (2021).

14. Li, H. S. et al. Multidimensional control of therapeutic human cell function with synthetic gene circuits. *Science* **378**, 1227–1234 (2022).

15. Nicolai, C. J. et al. In vivo CAR T-cell generation in nonhuman primates using lentiviral vectors displaying a multidomain fusion ligand. *Blood* **144**, 977–987 (2024).

16. Tabebordbar, M. et al. Directed evolution of a family of AAV capsid variants enabling potent muscle-directed gene delivery across species. *Cell* **184**, 4919–4938.e4922 (2021).

17. Parayath, N. N., Stephan, S. B., Koehne, A. L., Nelson, P. S. & Stephan, M. T. In vitro-transcribed antigen receptor mRNA nanocarriers for transient expression in circulating T cells in vivo. *Nat. Commun.* **11**, 6080 (2020).

18. An, M. et al. Engineered virus-like particles for transient delivery of prime editor ribonucleoprotein complexes in vivo. *Nat. Biotechnol.* **42**, 1526–1537 (2024).

19. Banskota, S. et al. Engineered virus-like particles for efficient in vivo delivery of therapeutic proteins. *Cell* **185**, 250–265.e216 (2022).

20. Bulcha, J. T., Wang, Y., Ma, H., Tai, P. W. L. & Gao, G. Viral vector platforms within the gene therapy landscape. *Signal. Transduct. Target. Ther.* **6**, 53 (2021).

21. Dunbar, C. E. et al. Gene therapy comes of age. *Science* **359**, eaan4672 (2018).

22. Halle, S., Halle, O. & Forster, R. Mechanisms and dynamics of T cell-mediated cytotoxicity in vivo. *Trends Immunol.* **38**, 432–443 (2017).

23. Benmebarek, M. R. et al. Killing mechanisms of chimeric antigen receptor (CAR) T cells. *Int. J. Mol. Sci.* **20**, 1283 (2019).

24. Goff, S. L. et al. Pilot trial of adoptive transfer of chimeric antigen receptor-transduced T cells targeting EGFRvIII in patients with glioblastoma. *J. Immunother.* **42**, 126–135 (2019).

25. O’Rourke, D. M. et al. A single dose of peripherally infused EGFRvIII-directed CAR T cells mediates antigen loss and induces adaptive resistance in patients with recurrent glioblastoma. *Sci. Transl. Med.* https://doi.org/10.1126/scitranslmed.aaa0984 (2017).

26. Raje, N. et al. Anti-BCMA CAR T-cell therapy bb2121 in relapsed or refractory multiple myeloma. *N. Engl. J. Med.* **380**, 1726–1737 (2019).

27. Du, B. et al. CAR-T therapy in solid tumors. *Cancer Cell* **43**, 665–679 (2025).

28. Qi, C. et al. Claudin-18 isoform 2-specific CAR T-cell therapy (satri-cel) versus treatment of physician’s choice for previously treated advanced gastric or gastro-oesophageal junction cancer (CT041-ST-01): a randomised, open-label, phase 2 trial. *Lancet* **405**, 2049–2060 (2025).

29. Uslu, U. & June, C. H. Beyond the blood: expanding CAR T cell therapy to solid tumors. *Nat. Biotechnol.* **43**, 506–515 (2025).

30. Doan, A. E. et al. FOXO1 is a master regulator of memory programming in CAR T cells. *Nature* **629**, 211–218 (2024).

31. Seo, H. et al. BATF and IRF4 cooperate to counter exhaustion in tumor-infiltrating CAR T cells. *Nat. Immunol.* **22**, 983–995 (2021).

32. Feng, B. et al. The type 2 cytokine Fc-IL-4 revitalizes exhausted CD8(+) T cells against cancer. *Nature* **634**, 712–720 (2024).

33. Steffin, D. et al. Interleukin-15-armoured GPC3 CAR T cells for patients with solid cancers. *Nature* **637**, 940–946 (2025).

34. Zhao, Y. et al. IL-10-expressing CAR T cells resist dysfunction and mediate durable clearance of solid tumors and metastases. *Nat. Biotechnol.* **42**, 1693–1704 (2024).

35. Svoboda, J. et al. Enhanced CAR T-cell therapy for lymphoma after previous failure. *N. Engl. J. Med.* **392**, 1824–1835 (2025).

36. Chen, A. X. Y. et al. Rewiring endogenous genes in CAR T cells for tumour-restricted payload delivery. *Nature* **644**, 241–251 (2025).

37. Muller, F. et al. CD19-targeted CAR T cells in refractory antisynthetase syndrome. *Lancet* **401**, 815–818 (2023).

38. Muller, F. et al. CD19 CAR T-cell therapy in autoimmune disease — a case series with follow-up. *N. Engl. J. Med.* **390**, 687–700 (2024).

39. Mao, Y. et al. Efficacy and safety of novel multifunctional M10 CAR-T cells in HIV-1-infected patients: a phase I, multicenter, single-arm, open-label study. *Cell Discov.* **10**, 49 (2024).

40. Yashaswini, C. N. et al. In vivo anti-FAP CAR T therapy reduces fibrosis and restores liver homeostasis in metabolic dysfunction-associated steatohepatitis. Preprint at *bioRxiv* https://doi.org/10.1101/2025.02.25.640143 (2025).

41. Amor, C. et al. Senolytic CAR T cells reverse senescence-associated pathologies. *Nature* **583**, 127–132 (2020).

42. Yang, D. et al. NKG2D-CAR T cells eliminate senescent cells in aged mice and nonhuman primates. *Sci. Transl. Med.* **15**, eadd1951 (2023).

43. Liu, E. et al. Use of CAR-transduced natural killer cells in CD19-positive lymphoid tumors. *N. Engl. J. Med.* **382**, 545–553 (2020).

44. Marin, D. et al. Safety, efficacy and determinants of response of allogeneic CD19-specific CAR-NK cells in CD19(+) B cell tumors: a phase 1/2 trial. *Nat. Med.* **30**, 772–784 (2024).

45. Van den Eynde, A. et al. IL-15-secreting CAR natural killer cells directed toward the pan-cancer target CD70 eliminate both cancer cells and cancer-associated fibroblasts. *J. Hematol. Oncol.* **17**, 8 (2024).

46. Askanase, A. et al. A phase 1 study of NKX019, an allogeneic chimeric antigen receptor natural killer (CAR-NK) cell therapy in patients with systemic lupus erythematosus. *Blood* **144**, 4846.4841–4846.4841 (2024).

47. Maia, A., Tarannum, M. & Romee, R. Genetic manipulation approaches to enhance the clinical application of NK cell-based immunotherapy. *Stem Cell Transl. Med.* **13**, 230–242 (2024).

48. Dong, H. et al. Memory-like NK cells armed with a neoepitope-specific CAR exhibit potent activity against NPM1 mutated acute myeloid leukemia. *Proc. Natl Acad. Sci. USA* **119**, e2122379119 (2022).

49. Li, Y. et al. KIR-based inhibitory CARs overcome CAR-NK cell trogocytosis-mediated fratricide and tumor escape. *Nat. Med.* **28**, 2133–2144 (2022).

50. Ghobadi, A. et al. Induced pluripotent stem-cell-derived CD19-directed chimeric antigen receptor natural killer cells in B-cell lymphoma: a phase 1, first-in-human trial. *Lancet* **405**, 127–136 (2025).

51. Zhang, W. et al. Chimeric antigen receptor macrophage therapy for breast tumours mediated by targeting the tumour extracellular matrix. *Br. J. Cancer* **121**, 837–845 (2019).

52. Klichinsky, M. et al. Human chimeric antigen receptor macrophages for cancer immunotherapy. *Nat. Biotechnol.* **38**, 947–953 (2020).

53. Pierini, S. et al. Chimeric antigen receptor macrophages (CAR-M) sensitize HER2<sup>+</sup> solid tumors to PD1 blockade in pre-clinical models. *Nat. Commun.* **16**, 706 (2025).

54. Lei, A. et al. A second-generation M1-polarized CAR macrophage with antitumor efficacy. *Nat. Immunol.* **25**, 102–116 (2024).

55. Reiss, K. A. et al. CAR-macrophage therapy for HER2-overexpressing advanced solid tumors: a phase 1 trial. *Nat. Med.* **31**, 1171–1182 (2025).

56. Zhang, J. et al. Generation of anti-GD2 CAR macrophages from human pluripotent stem cells for cancer immunotherapies. *Stem Cell Rep.* **18**, 585–596 (2023).

57. Shah, Z. et al. Human anti-PSCA CAR macrophages possess potent antitumor activity against pancreatic cancer. *Cell Stem Cell* **31**, 803–817.e806 (2024).

58. Nishimoto, K. P. et al. Allogeneic CD20-targeted ɣδ T cells exhibit innate and adaptive antitumor activities in preclinical B-cell lymphoma models. *Clin. Transl. Immunol* **11**, e1373 (2022).

59. Lu, B. et al. Effects of IL-2 and IL-15 on the proliferative and antitumor capacities of allogeneic CD20 CAR-engineered γδ T cells in a 3D B cell lymphoma spheroid assay. *J. ImmunoTher. Cancer* https://doi.org/10.1136/jitc-2020-SITC2020.0107 (2021).

60. Boonchalermvichian, C. et al. invariant natural killer T cell therapy as a novel therapeutic approach in hematological malignancies. *Front. Transpl.* **3**, 1353803 (2024).

61. Zhou, X. et al. CAR-redirected natural killer T cells demonstrate superior antitumor activity to CAR-T cells through multimodal CD1d-dependent mechanisms. *Nat. Cancer* **5**, 1607–1621 (2024).

62. Heczey, A. et al. Anti-GD2 CAR-NKT cells in relapsed or refractory neuroblastoma: updated phase 1 trial interim results. *Nat. Med.* **29**, 1379–1388 (2023).

63. Ghasemi, A. et al. Cytokine-armed dendritic cell progenitors for antigen-agnostic cancer immunotherapy. *Nat. Cancer* **5**, 240–261 (2024).

64. Demaria, O. et al. A tetraspecific engager armed with a non-alpha IL-2 variant harnesses natural killer cells against B cell non-Hodgkin lymphoma. *Sci. Immunol.* **9**, eadp3720 (2024).

65. Gauthier, L. et al. Multifunctional natural killer cell engagers targeting NKp46 trigger protective tumor immunity. *Cell* **177**, 1701–1713.e1716 (2019).

66. Reddy, N. R. et al. Engineering synthetic suppressor T cells that execute locally targeted immunoprotective programs. *Science* **386**, eadl4793 (2024).

67. Simic, M. S. et al. Programming tissue-sensing T cells that deliver therapies to the brain. *Science* **386**, eadl4237 (2024).

68. Choi, Y. R. et al. A genome-engineered bioartificial implant for autoregulated anticytokine drug delivery. *Sci. Adv.* **7**, eabj1414 (2021).

69. Bai, P. et al. A synthetic biology-based device prevents liver injury in mice. *J. Hepatol.* **65**, 84–94 (2016).

70. Kemmer, C. et al. Self-sufficient control of urate homeostasis in mice by a synthetic circuit. *Nat. Biotechnol.* **28**, 355–360 (2010).

71. Schukur, L., Geering, B., Charpin-El Hamri, G. & Fussenegger, M. Implantable synthetic cytokine converter cells with AND-gate logic treat experimental psoriasis. *Sci. Transl. Med.* **7**, 318ra201 (2015).

72. Smole, A., Lainscek, D., Bezeljak, U., Horvat, S. & Jerala, R. A synthetic mammalian therapeutic gene circuit for sensing and suppressing inflammation. *Mol. Ther.* **25**, 102–119 (2017).

73. Unal, G., Xie, Y. Q. & Fussenegger, M. A closed-loop cholesterol shunt controlling experimental dyslipidemia. *Cell Metab.* **37**, 2066–2075.e2063 (2025).

74. Franko, N. et al. Regulation of therapeutic protein release in response to circadian biomarkers. *Nat. Commun.* **16**, 9812 (2025).

75. Levy, O. et al. Shattering barriers toward clinically meaningful MSC therapies. *Sci. Adv.* **6**, eaba6884 (2020).

76. Liu, L. et al. Mechanoresponsive stem cells to target cancer metastases through biophysical cues. *Sci. Transl. Med.* https://doi.org/10.1126/scitranslmed.aan2966 (2017).

77. Pollock, K. et al. Human mesenchymal stem cells genetically engineered to overexpress brain-derived neurotrophic factor improve outcomes in Huntington’s disease mouse models. *Mol. Ther.* **24**, 965–977 (2016).

78. Kleinboehl, E. W. et al. Engineering memory T cells as a platform for long-term enzyme replacement therapy in lysosomal storage disorders. *Mol. Ther.* **32**, 3865–3878 (2024).

79. Cheng, R. Y. et al. Ex vivo engineered human plasma cells exhibit robust protein secretion and long-term engraftment in vivo. *Nat. Commun.* **13**, 6110 (2022).

80. Liu, H. et al. A precision gene-engineered B cell medicine producing sustained levels of active factor IX for hemophilia B therapy. *Mol. Ther.* **34**, 266–280 (2026).

81. Moffett, H. F. et al. B cells engineered to express pathogen-specific antibodies protect against infection. *Sci. Immunol.* **4**, eaax0644 (2019).

82. Hill, T. F. et al. Human plasma cells engineered to secrete bispecifics drive effective in vivo leukemia killing. *Mol. Ther.* **32**, 2676–2691 (2024).

83. Teixeira, A. P. & Fussenegger, M. Synthetic macromolecular switches for precision control of therapeutic cell functions. *Nat. Rev. Bioeng.* **2**, 1005–1022 (2024).

84. Bertschi, A. et al. Controlling therapeutic protein expression via inhalation of a butter flavor molecule. *Nucleic Acids Res.* **51**, e28 (2023).

85. Galvan, S., Madderson, O., Xue, S., Teixeira, A. P. & Fussenegger, M. Regulation of transgene expression by the natural sweetener xylose. *Adv. Sci.* **9**, e2203193 (2022).

86. Wang, Y. et al. A versatile genetic control system in mammalian cells and mice responsive to clinically licensed sodium ferulate. *Sci. Adv.* **6**, eabb9484 (2020).

87. Bai, P. et al. A fully human transgene switch to regulate therapeutic protein production by cooling sensation. *Nat. Med.* **25**, 1266–1273 (2019).

88. Mahameed, M., Wang, P., Xue, S. & Fussenegger, M. Engineering receptors in the secretory pathway for orthogonal signalling control. *Nat. Commun.* **13**, 7350 (2022).

89. Scheller, L., Strittmatter, T., Fuchs, D., Bojar, D. & Fussenegger, M. Generalized extracellular molecule sensor platform for programming cellular behavior. *Nat. Chem. Biol.* **14**, 723–729 (2018).

90. Zhu, I. et al. Modular design of synthetic receptors for programmed gene regulation in cell therapies. *Cell* **185**, 1431–1443.e1416 (2022).

91. Bertschi, A., Wang, P., Galvan, S., Teixeira, A. P. & Fussenegger, M. Combinatorial protein dimerization enables precise multi-input synthetic computations. *Nat. Chem. Biol.* **19**, 767–777 (2023).

92. Franko, N., Teixeira, A. P., Xue, S., Charpin-El Hamri, G. & Fussenegger, M. Design of modular autoproteolytic gene switches responsive to anti-coronavirus drug candidates. *Nat. Commun.* **12**, 6786 (2021).

93. Nihongaki, Y., Otabe, T., Ueda, Y. & Sato, M. A split CRISPR–Cpf1 platform for inducible genome editing and gene activation. *Nat. Chem. Biol.* **15**, 882–888 (2019).

94. Franko, N. et al. Integrated compact regulators of protein activity enable control of signaling pathways and genome-editing in vivo. *Cell Discov.* **10**, 9 (2024).

95. Nihongaki, Y., Yamamoto, S., Kawano, F., Suzuki, H. & Sato, M. CRISPR–Cas9-based photoactivatable transcription system. *Chem. Biol.* **22**, 169–174 (2015).

96. Tycko, J. et al. Development of compact transcriptional effectors using high-throughput measurements in diverse contexts. *Nat. Biotechnol.* **43**, 1525–1538 (2025).

97. Tycko, J. et al. High-throughput discovery and characterization of human transcriptional effectors. *Cell* **183**, 2020–2035.e2016 (2020).

98. Liu, R. et al. Optogenetic control of RNA function and metabolism using engineered light-switchable RNA-binding proteins. *Nat. Biotechnol.* **40**, 779–786 (2022).

99. Saito, H. et al. Synthetic translational regulation by an L7Ae-kink-turn RNP switch. *Nat. Chem. Biol.* **6**, 71–78 (2010).

100. Monteys, A. M. et al. Regulated control of gene therapies by drug-induced splicing. *Nature* **596**, 291–295 (2021).

101. Xiang, J. S. et al. Massively parallel RNA device engineering in mammalian cells with RNA-Seq. *Nat. Commun.* **10**, 4327 (2019).

102. Nakahara, E., Mullapudi, V., Collier, G. E., Joachimiak, L. A. & Hulleman, J. D. Development of a new DHFR-based destabilizing domain with enhanced basal turnover and applicability in mammalian systems. *ACS Chem. Biol.* **17**, 2877–2889 (2022).

103. Cho, J. H. et al. Engineering advanced logic and distributed computing in human CAR immune cells. *Nat. Commun.* **12**, 792 (2021).

104. Minutolo, N. G. et al. Quantitative control of gene-engineered T-Cell activity through the covalent attachment of targeting ligands to a universal immune receptor. *J. Am. Chem. Soc.* **142**, 6554–6568 (2020).

105. Stepanov, A. V. et al. Control of the antitumour activity and specificity of CAR T cells via organic adapters covalently tethering the CAR to tumour cells. *Nat. Biomed. Eng.* **8**, 529–543 (2024).

106. Labanieh, L. et al. Enhanced safety and efficacy of protease-regulated CAR-T cell receptors. *Cell* **185**, 1745–1763.e1722 (2022).

107. Li, H. S. et al. High-performance multiplex drug-gated CAR circuits. *Cancer Cell* **40**, 1294–1305.e1294 (2022).

108. Giordano Attianese, G. M. P. et al. Dual ON/OFF-switch chimeric antigen receptor controlled by two clinically approved drugs. *Proc. Natl Acad. Sci. USA* **121**, e2405085121 (2024).

109. Giordano-Attianese, G. et al. A computationally designed chimeric antigen receptor provides a small-molecule safety switch for T-cell therapy. *Nat. Biotechnol.* **38**, 426–432 (2020).

110. Weber, E. W. et al. Transient rest restores functionality in exhausted CAR-T cells through epigenetic remodeling. *Science* **372**, eaba1786 (2021).

111. Piraner, D. I. et al. Engineered receptors for soluble cellular communication and disease sensing. *Nature* **638**, 805–813 (2025).

112. Choe, J. H. et al. SynNotch-CAR T cells overcome challenges of specificity, heterogeneity, and persistence in treating glioblastoma. *Sci. Transl. Med.* **13**, eabe7378 (2021).

113. Hernandez-Lopez, R. A. et al. T cell circuits that sense antigen density with an ultrasensitive threshold. *Science* **371**, 1166–1171 (2021).

114. Hyrenius-Wittsten, A. et al. SynNotch CAR circuits enhance solid tumor recognition and promote persistent antitumor activity in mouse models. *Sci. Transl. Med.* **13**, eabd8836 (2021).

115. Lajoie, M. J. et al. Designed protein logic to target cells with precise combinations of surface antigens. *Science* **369**, 1637–1643 (2020).

116. Tousley, A. M. et al. Co-opting signalling molecules enables logic-gated control of CAR T cells. *Nature* **615**, 507–516 (2023).

117. Bojar, D., Scheller, L., Hamri, G. C., Xie, M. & Fussenegger, M. Caffeine-inducible gene switches controlling experimental diabetes. *Nat. Commun.* **9**, 2318 (2018).

118. Huang, J. et al. Aspirin-responsive gene switch regulating therapeutic protein expression. *Nat. Commun.* **16**, 2028 (2025).

119. Wang, H., Xie, M., Charpin-El Hamri, G., Ye, H. & Fussenegger, M. Treatment of chronic pain by designer cells controlled by spearmint aromatherapy. *Nat. Biomed. Eng.* **2**, 114–123 (2018).

120. Zhao, H., Xue, S., Hussherr, M. D., Teixeira, A. P. & Fussenegger, M. Autonomous push button-controlled rapid insulin release from a piezoelectrically activated subcutaneous cell implant. *Sci. Adv.* **8**, eabm4389 (2022).

121. Zhou, Y. et al. A small and highly sensitive red/far-red optogenetic switch for applications in mammals. *Nat. Biotechnol.* **40**, 262–272 (2022).

122. Mansouri, M. et al. Smart-watch-programmed green-light-operated percutaneous control of therapeutic transgenes. *Nat. Commun.* **12**, 3388 (2021).

123. Huang, J., Xue, S., Teixeira, A. P. & Fussenegger, M. A mediator-free sonogenetic switch for therapeutic protein expression in mammalian cells. *Nucleic Acids Res.* **53**, gkaf191 (2025).

124. Lin, Z., Guha Ray, P., Huang, J., Buchmann, P. & Fussenegger, M. Electromagnetic wireless remote control of mammalian transgene expression. *Nat. Nanotechnol.* **20**, 1071–1078 (2025).

125. Huang, J., Xue, S., Buchmann, P., Teixeira, A. P. & Fussenegger, M. An electrogenetic interface to program mammalian gene expression by direct current. *Nat. Metab.* **5**, 1395–1407 (2023).

126. Krawczyk, K. et al. Electrogenetic cellular insulin release for real-time glycemic control in type 1 diabetic mice. *Science* **368**, 993–1001 (2020).

127. Wang, T. et al. Repurposing salicylic acid as a versatile inducer of proximity. *Nat. Chem. Biol.* **21**, 1444–1456 (2025).

128. Teixeira, A. P., Xue, S., Huang, J. & Fussenegger, M. Evolution of molecular switches for regulation of transgene expression by clinically licensed gluconate. *Nucleic Acids Res.* **51**, e85 (2023).

129. De Carluccio, G., Fusco, V. & di Bernardo, D. Engineering a synthetic gene circuit for high-performance inducible expression in mammalian systems. *Nat. Commun.* **15**, 3311 (2024).

130. Allan, D. S. J. et al. Systematic improvements in lentiviral transduction of primary human natural killer cells undergoing ex vivo expansion. *Mol. Ther. Methods Clin. Dev.* **20**, 559–571 (2021).

131. Colamartino, A. B. L. et al. Efficient and robust NK-Cell transduction with baboon envelope pseudotyped lentivector. *Front. Immunol.* **10**, 2873 (2019).

132. Abdou, Y. et al. Abstract P2-12-17: a phase 1, first-in-human study of autologous monocytes engineered to express an anti-HER2 chimeric antigen receptor (CAR) in participants with HER2 overexpressing solid tumors. *Clin. Cancer Res.* https://doi.org/10.1158/1557-3265.SABCS24-P2-12-17 (2025).

133. Fiumara, M. et al. Genotoxic effects of base and prime editing in human hematopoietic stem cells. *Nat. Biotechnol.* **42**, 877–891 (2024).

134. Holstein, M. et al. Efficient non-viral gene delivery into human hematopoietic stem cells by minicircle Sleeping Beauty transposon vectors. *Mol. Ther.* **26**, 1137–1153 (2018).

135. Eyquem, J. et al. Targeting a CAR to the TRAC locus with CRISPR/Cas9 enhances tumour rejection. *Nature* **543**, 113–117 (2017).

136. Suchy, F. P. et al. Genome engineering with Cas9 and AAV repair templates generates frequent concatemeric insertions of viral vectors. *Nat. Biotechnol.* **43**, 204–213 (2025).

137. Frangoul, H. et al. CRISPR–Cas9 gene editing for sickle cell disease and β-thalassemia. *N. Engl. J. Med.* **384**, 252–260 (2021).

138. Wong, C. UK first to approve CRISPR treatment for diseases: what you need to know. *Nature* **623**, 676–677 (2023).

139. Ramos, C. A. et al. Allogeneic NKT cells expressing a CD19-specific CAR in patients with relapsed or refractory B-cell malignancies: an interim analysis. *Blood* **138**, 2819 (2021).

140. Martin, K. E., Hammer, Q., Perica, K., Sadelain, M. & Malmberg, K. J. Engineering immune-evasive allogeneic cellular immunotherapies. *Nat. Rev. Immunol.* **24**, 680–693 (2024).

141. Mo, F. et al. Engineered off-the-shelf therapeutic T cells resist host immune rejection. *Nat. Biotechnol.* **39**, 56–63 (2021).

142. Benjamin, R. et al. UCART19, a first-in-class allogeneic anti-CD19 chimeric antigen receptor T-cell therapy for adults with relapsed or refractory B-cell acute lymphoblastic leukaemia (CALM): a phase 1, dose-escalation trial. *Lancet Haematol.* **9**, e833–e843 (2022).

143. Liu, D. D. et al. Umbilical cord blood: a promising source for allogeneic CAR-T cells. *Front. Oncol.* **12**, 944248 (2022).

144. Wang, X. et al. Allogeneic CD19-targeted CAR-T therapy in patients with severe myositis and systemic sclerosis. *Cell* **187**, 4890–4904.e4899 (2024).

145. Hu, X. et al. Hypoimmune anti-CD19 chimeric antigen receptor T cells provide lasting tumor control in fully immunocompetent allogeneic humanized mice. *Nat. Commun.* **14**, 2020 (2023).

146. Jo, S. et al. Endowing universal CAR T-cell with immune-evasive properties using TALEN-gene editing. *Nat. Commun.* **13**, 3453 (2022).

147. Hu, X. et al. Hypoimmune induced pluripotent stem cells survive long term in fully immunocompetent, allogeneic rhesus macaques. *Nat. Biotechnol.* **42**, 413–423 (2024).

148. Hu, X. et al. Hypoimmune islets achieve insulin independence after allogeneic transplantation in a fully immunocompetent non-human primate. *Cell Stem Cell* **31**, 334–340.e335 (2024).

149. Mehta, A. et al. Interim phase I clinical data of FT819-101, a study of the first-ever, off-the-shelf, iPSC-derived TCR-less CD19 CAR T-cell therapy for patients with relapsed/refractory B-cell malignancies. *Blood* **140**, 4577–4578 (2022).

150. Paasch, D. et al. Ex vivo generation of CAR macrophages from hematopoietic stem and progenitor cells for use in cancer therapy. *Cells* **11**, 994 (2022).

151. Jing, R. et al. EZH1 repression generates mature iPSC-derived CAR T cells with enhanced antitumor activity. *Cell Stem Cell* **29**, 1181–1196.e1186 (2022).

152. Li, Y., Hermanson, D. L., Moriarity, B. S. & Kaufman, D. S. Human iPSC-derived natural killer cells engineered with chimeric antigen receptors enhance anti-tumor activity. *Cell Stem Cell* **23**, 181–192.e185 (2018).

153. Shen, J. et al. Activating innate immune responses repolarizes hPSC-derived CAR macrophages to improve anti-tumor activity. *Cell Stem Cell* **31**, 1003–1019.e1009 (2024).

154. Wang, Z. et al. 3D-organoid culture supports differentiation of human CAR<sup>+</sup> iPSCs into highly functional CAR T cells. *Cell Stem Cell* **29**, 515–527 (2022).

155. Wang, B. et al. Generation of hypoimmunogenic T cells from genetically engineered allogeneic human induced pluripotent stem cells. *Nat. Biomed. Eng.* **5**, 429–440 (2021).

156. Cabrera, A. et al. The sound of silence: transgene silencing in mammalian cell engineering. *Cell Syst.* **13**, 950–973 (2022).

157. Jing, R. et al. Maturation and persistence of CAR T cells derived from human pluripotent stem cells via chemical inhibition of G9a/GLP. *Cell Stem Cell* **32**, 71–85 (2025).

158. van der Stegen, S. J. C. et al. Generation of T-cell-receptor-negative CD8αβ-positive CAR T cells from T-cell-derived induced pluripotent stem cells. *Nat. Biomed. Eng.* **6**, 1284–1297 (2022).

159. Kim, D. Y. et al. Efficient CRISPR editing with a hypercompact Cas12f1 and engineered guide RNAs delivered by adeno-associated virus. *Nat. Biotechnol.* **40**, 94–102 (2022).

160. Tornabene, P. et al. Intein-mediated protein trans-splicing expands adeno-associated virus transfer capacity in the retina. *Sci. Transl. Med.* **11**, eaav4523 (2019).

161. Demircan, M. B. et al. T-cell specific in vivo gene delivery with DART-AAVs targeted to CD8. *Mol. Ther.* **32**, 3470–3484 (2024).

162. Hanlon, K. S. et al. Selection of an efficient AAV vector for robust CNS transgene expression. *Mol. Ther. Methods Clin. Dev.* **15**, 320–332 (2019).

163. Cripe, T. P. et al. Leveraging gene therapy to achieve long-term continuous or controllable expression of biotherapeutics. *Sci. Adv.* **8**, eabm1890 (2022).

164. Andorko, J. I. et al. Targeted in vivo delivery of genetic medicines utilizing an engineered lentiviral vector platform results in CAR T and NK cell generation. *Mol. Ther.* **33**, 4937–4952 (2025).

165. Milani, M. et al. Genome editing for scalable production of alloantigen-free lentiviral vectors for in vivo gene therapy. *EMBO Mol. Med.* **9**, 1558–1573 (2017).

166. Chiocca, E. A. et al. Combined immunotherapy with controlled interleukin-12 gene therapy and immune checkpoint blockade in recurrent glioblastoma: an open-label, multi-institutional phase I trial. *Neuro Oncol.* **24**, 951–963 (2022).

167. Chiocca, E. A. et al. Regulatable interleukin-12 gene therapy in patients with recurrent high-grade glioma: results of a phase 1 trial. *Sci. Transl. Med.* **11**, eaaw5680 (2019).

168. Chen, H. et al. Branched chemically modified poly(A) tails enhance the translation capacity of mRNA. *Nat. Biotechnol.* **43**, 194–203 (2025).

169. Bloom, K., van den Berg, F. & Arbuthnot, P. Self-amplifying RNA vaccines for infectious diseases. *Gene Ther.* **28**, 117–129 (2019).

170. Vo, J. N. et al. The landscape of circular RNA in cancer. *Cell* **176**, 869–881.e813 (2019).

171. Rothgangl, T. et al. In vivo adenine base editing of PCSK9 in macaques reduces LDL cholesterol levels. *Nat. Biotechnol.* **39**, 949–957 (2021).

172. Villiger, L. et al. In vivo cytidine base editing of hepatocytes without detectable off-target mutations in RNA and DNA. *Nat. Biomed. Eng.* **5**, 179–189 (2021).

173. Hunter, T. L. et al. In vivo CAR T cell generation to treat cancer and autoimmune disease. *Science* **388**, 1311–1317 (2025).

174. Zou, Y. et al. Blood–brain barrier-penetrating single CRISPR–Cas9 nanocapsules for effective and safe glioblastoma gene therapy. *Sci. Adv.* **8**, eabm8011 (2022).

175. Granit, V. et al. Safety and clinical activity of autologous RNA chimeric antigen receptor T-cell therapy in myasthenia gravis (MG-001): a prospective, multicentre, open-label, non-randomised phase 1b/2a study. *Lancet Neurol.* **22**, 578–590 (2023).

176. Raguram, A., An, M., Chen, P. Z. & Liu, D. R. Directed evolution of engineered virus-like particles with improved production and transduction efficiencies. *Nat. Biotechnol.* **43**, 1635–1647 (2025).

177. Geilenkeuser, J. et al. Engineered nucleocytosolic vehicles for loading of programmable editors. *Cell* **188**, 2637–2655.e2631 (2025).

178. Hamilton, J. R. et al. In vivo human T cell engineering with enveloped delivery vehicles. *Nat. Biotechnol.* **42**, 1684–1692 (2024).

179. Schambach, A., Morgan, M. & Fehse, B. Two cases of T cell lymphoma following Piggybac-mediated CAR T cell therapy. *Mol. Ther.* **29**, 2631–2633 (2021).

180. Musunuru, K. et al. Patient-specific in vivo gene editing to treat a rare genetic disease. *N. Engl. J. Med.* **392**, 2235–2243 (2025).

181. Ji, R. J. et al. Epitope prime editing shields hematopoietic cells from CD123 immunotherapy for acute myeloid leukemia. *Cell Stem Cell* **31**, 1650–1666 e1658 (2024).

182. Witte, I. P. et al. Programmable gene insertion in human cells with a laboratory-evolved CRISPR-associated transposase. *Science* **388**, eadt5199 (2025).

183. Cole, A. J. et al. A chimeric viral platform for directed evolution in mammalian cells. *Nat. Commun.* **16**, 4250 (2025).

184. Ma, L. & Lin, Y. Orthogonal RNA replication enables directed evolution and Darwinian adaptation in mammalian cells. *Nat. Chem. Biol.* **21**, 451–463 (2025).

185. Ruffolo, J. A. et al. Design of highly functional genome editors by modeling the universe of CRISPR–Cas sequences. Preprint at *BioRxiv* https://doi.org/10.1101/2024.04.22.590591 (2024).

## Acknowledgements

We thank A. Fussenegger-Aubel for advice on the figure design.

## Author contributions

All authors contributed to all aspects of the manuscript.

## Competing interests

The authors declare no competing interests.

## Additional information

**Peer review information** Nature Reviews Genetics thanks Melita Irving, Graham Lord, who co-reviewed with Isabella Barbutti, and Katayoun Rezvani, who co-reviewed with Rafet Basar, for their contribution to the peer review of this work.

**Publisher’s note** Springer Nature remains neutral with regard to jurisdictional claims in published maps and institutional affiliations.

Springer Nature or its licensor (e.g. a society or other partner) holds exclusive rights to this article under a publishing agreement with the author(s) or other rightsholder(s); author self-archiving of the accepted manuscript version of this article is solely governed by the terms of such publishing agreement and applicable law.

© Springer Nature Limited 2026
