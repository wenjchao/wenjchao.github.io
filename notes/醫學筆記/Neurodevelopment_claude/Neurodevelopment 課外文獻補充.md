# Neurodevelopment 課外文獻補充

## 內文

**這一頁都不是上課內容。** 它收的是原始研究中，可以用 [[Neurodevelopment_claude|標題]] 的機制推出來的實驗結果；用途是自測能否由機制推出結果，不需要背。各條的限制一併寫出。

### 一、對立的 TF：移除一方，對方擴張

- **Ventral spinal cord（mouse 突變）**：Pax6、Nkx6.1、Nkx6.2 缺失都符合「移除一方 → 對方的表現範圍擴張，產物換成對方那一側的產物」；Nkx2.2 缺失時 Pax6 沒有擴張，但 p3 的產物仍換成背側相鄰 domain 的 motor neurons。

  | ==移除的 TF | 對方 TF 的表現範圍 | 產物的變化 |
  |---|---|---|
  | Pax6（Small eye mutant） | Nkx2.2 往背側擴張 | V3 增加，motor neurons 減少（[Ericson 1997](https://pubmed.ncbi.nlm.nih.gov/9230312/)、[Briscoe 1999](https://pubmed.ncbi.nlm.nih.gov/10217145/)） |
  | Nkx2.2 | Pax6 不變 | p3 的細胞改產生 motor neurons，不產生 V3（[Briscoe 1999](https://pubmed.ncbi.nlm.nih.gov/10217145/)） |
  | Nkx6.1 | Dbx2 往腹側擴張 | V1 增加 2–3 倍；V2 與 motor neurons 減少（[Sander 2000](https://pubmed.ncbi.nlm.nih.gov/10970877/)） |
  | Nkx6.2 | Dbx1 往腹側擴張到 p1 | V0 增加，V1 減少（[Vallstedt 2001](https://pubmed.ncbi.nlm.nih.gov/11567614/)） |

  四對的互相抑制主要來自 chick 的過度表現實驗；Dbx1｜Nkx6.2 這一對目前只證實 Nkx6.2 抑制 Dbx1（[Briscoe 2000](https://pubmed.ncbi.nlm.nih.gov/10830170/)、[Novitch 2001](https://pubmed.ncbi.nlm.nih.gov/11567616/)、[Vallstedt 2001](https://pubmed.ncbi.nlm.nih.gov/11567614/)）。
- **Forebrain**：chick 過度表現實驗中，Six3 與 Irx3 互相抑制對方的表現（[Kobayashi 2002](https://pubmed.ncbi.nlm.nih.gov/11782403/)）。ZLI 位於兩者交界只是位置對應；兩者的互相抑制是否決定 ZLI 的位置，尚未確立（[Scholpp & Lumsden 2010](https://pmc.ncbi.nlm.nih.gov/articles/PMC2954313/)）。
- **Midbrain｜hindbrain**：文獻把 isthmus 的 signaling center 稱為 isthmic organizer。Otx2 與 Gbx2 互相抑制（chick；[Katahira 2000](https://pubmed.ncbi.nlm.nih.gov/10704829/)）。Mouse Gbx2 缺失 → Otx2 往後擴張，organizer 的基因改在新的交界表現（[Millet 1999](https://pubmed.ncbi.nlm.nih.gov/10490024/)）。把 Otx2 表現到 anterior hindbrain → FGF8、Wnt1、Gbx2 的表現往後移，inferior colliculus 變大、anterior vermis 變小（[Broccoli 1999](https://pubmed.ncbi.nlm.nih.gov/10490025/)）。交界負責定位而非誘導：Otx2 與 Gbx2 都缺少時，FGF8 仍被誘導，只是範圍變寬、位置錯亂（[Li & Joyner 2001](https://pubmed.ncbi.nlm.nih.gov/11748135/)）。
- **Eye**：chick 在腹側表現 BMP4 → Tbx5 擴張，Vax、Pax2 被抑制；在腹側表現 Tbx5 → Vax、Pax2、EphB2／B3 被抑制，ephrin B1／B2 出現（[Koshiba-Takeuchi 2000](https://pubmed.ncbi.nlm.nih.gov/10615048/)）；表現 Vax → retina 被 ventralized（[Schulte 1999](https://pubmed.ncbi.nlm.nih.gov/10595508/)）。Mouse 的 Vax2 缺失並未改變 Tbx5，這組互相抑制目前只在 chick 成立（[Barbieri 2002](https://pubmed.ncbi.nlm.nih.gov/11830579/)）。
- **Dorsal spinal cord**：投影片圖譜（L1，31）列出 pd1 是 Atoh1、pd2 是 Neurog1、pd3 是 Ascl1。三者的表現區不重疊、互相抑制；Atoh1 缺失 → dI1 消失，Neurog1 往背側擴張，dI2 增加（[Gowan 2001](https://pubmed.ncbi.nlm.nih.gov/11502254/)）。Roof plate 退化時，Atoh1 與 Neurog1 的 progenitors 消失，Ascl1 的 progenitors 到達背側中線（[Lee 2000](https://pubmed.ncbi.nlm.nih.gov/10693795/)）；neural tube 缺少 BMP receptors → Atoh1 與 dI1 消失（[Wine-Lee 2004](https://pubmed.ncbi.nlm.nih.gov/15469980/)）。
- **Retina**：追蹤細胞去向的結果顯示，NeuroD 與 Math3 缺失時，原本要成為 amacrine cells 的細胞改成 ganglion cells 或 Müller glia，並非死亡（[Inoue 2002](https://pubmed.ncbi.nlm.nih.gov/11861467/)）。兩種突變中對方的 TF 表現都上升（[Mu 2005](https://pubmed.ncbi.nlm.nih.gov/15882586/)）；是否直接互相抑制尚未證實。

### 二、Notch：阻斷、活化，與移除推動分化的 TF

- **阻斷 Notch → 原本被留下的細胞也分化，之後 progenitors 耗盡。**
  - Neural progenitors：mouse 缺少 Notch1、Rbpj，或同時缺少 Hes1、Hes5 → neurons 提早大量產生，progenitors 耗盡，晚出生的細胞無法產生（[de la Pompa 1997](https://pubmed.ncbi.nlm.nih.gov/9102301/)、[Hatakeyama 2004](https://pubmed.ncbi.nlm.nih.gov/15496443/)）。
  - Cochlea：Jag2 缺失 → hair cells 過多（[Lanford 1999](https://pubmed.ncbi.nlm.nih.gov/10080181/)）；Hes1 或 Hes5 缺失 → hair cells 過多、Atoh1 上升（[Zine 2001](https://pubmed.ncbi.nlm.nih.gov/11425898/)）；新生 mouse cochlea 阻斷 Notch → supporting cell 區域出現 hair cells（[Yamamoto 2006](https://pubmed.ncbi.nlm.nih.gov/16283144/)）。
  - Retina：缺少 Notch1 → 提早分化、retina 變小，cone 或 rod photoreceptors 增加（[Jadhav 2006](https://pubmed.ncbi.nlm.nih.gov/16452096/)）。
  - Oligodendrocyte precursor cells（OPCs）：缺少 Notch1 → 提早分化成 oligodendrocytes（[Genoud 2002](https://pubmed.ncbi.nlm.nih.gov/12186854/)）。
- **活化 Notch 或增加 Hes → 分化被擋下。**
  - OPCs：rat optic nerve 中，retinal ganglion cell 的 axons 帶 Jagged1，OPCs 帶 Notch1；活化 Notch → oligodendrocyte differentiation 被抑制（[Wang 1998](https://pubmed.ncbi.nlm.nih.gov/9697852/)）。
  - Retina：出生後的 progenitors 表現 Notch1、Hes1 或 Hes5 → Müller glia 增加；Hes5 缺失 → Müller glia 減少 30–40%（[Furukawa 2000](https://pubmed.ncbi.nlm.nih.gov/10839357/)、[Hojo 2000](https://pubmed.ncbi.nlm.nih.gov/10821751/)）。
  - Cerebellar EGL：培養的 granule neuron precursors 中，活化 Notch2 或 Hes1 → 維持增殖、阻止分化（[Solecki 2001](https://pubmed.ncbi.nlm.nih.gov/11545715/)）。文獻中 Atoh1（Math1）也出現在增殖中的 precursors，與投影片把 Math1 標在 premigratory cells 的分期不完全一致；EGL 的 Notch 與 Atoh1 是否互相抑制，尚無定論。
- **移除推動分化的 TF → 該產物不形成。** Atoh1 缺失：cochlea 的 hair cells 不形成（[Bermingham 1999](https://pubmed.ncbi.nlm.nih.gov/10364557/)）；出生時沒有 EGL，也沒有 granule neurons（[Ben-Arie 1997](https://pubmed.ncbi.nlm.nih.gov/9367153/)）；granule cells 與 pons 的 precerebellar nuclei 都不形成（[Wang 2005](https://pubmed.ncbi.nlm.nih.gov/16202707/)）。Hindbrain 背側中線的 BMPs 能在培養的組織誘導 granule neuron markers（[Alder 1999](https://pubmed.ncbi.nlm.nih.gov/10448218/)）。
- **增加 Id → 該產物減少。** Mouse cochlear explant 中表現 Id3 的細胞，只有約 6% 成為 hair cells；表現 Atoh1 的細胞則全部成為 hair cells（[Jones 2006](https://pubmed.ncbi.nlm.nih.gov/16407553/)）。Atoh1 promoter 上的 Hes／Hey 結合位置，是分配 hair cell 與 supporting cell 所必需（[Abdolazimi 2016](https://pubmed.ncbi.nlm.nih.gov/26932672/)）。
- **已分化的 neurons 另外使用 Notch，對應老師的「Later，Notch On → maturation」。** Neurons 互相接觸後 Notch 活性上升，限制 neurite 延長（[Sestan 1999](https://pubmed.ncbi.nlm.nih.gov/10531053/)）；mouse hippocampus 缺少 Notch1 → long-term potentiation、long-term depression 與學習受損（[Alberi 2011](https://pubmed.ncbi.nlm.nih.gov/21315255/)）。
