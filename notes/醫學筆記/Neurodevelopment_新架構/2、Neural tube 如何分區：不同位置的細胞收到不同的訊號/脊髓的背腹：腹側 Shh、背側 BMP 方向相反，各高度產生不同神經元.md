# 脊髓的背腹：腹側 Shh、背側 BMP 方向相反，各高度產生不同神經元

## 內文
- 脊髓同一段裡，不同高度（背腹）的細胞產生不同的神經元：
  - 腹側：motor neuron（控制肌肉的神經元）和腹側的 interneuron（連接其他神經元的神經元）
  - 背側：處理感覺的 interneuron
- 這個模組回答：不同高度的細胞，為什麼產生不同的神經元
- 只要記住第一節的訊號源和第二節的細胞反應，第三節的分區和第四節的課堂實驗都推得出來；推不通的地方，標了待補

### 一、訊號源：誰、在哪裡、發出什麼

| 訊號源 | 在哪裡 | 發出什麼 |
|---|---|---|
| Notochord | neural tube 腹側下方的桿狀組織 | Shh |
| Floor plate | neural tube 腹側中線的細胞；notochord 的 Shh 使這些細胞變成 floor plate | Shh |
| 表皮 | neural tube 背側上方 | BMP4、BMP7 |
| Roof plate | neural tube 背側中線的細胞；表皮的 BMP 使這些細胞變成 roof plate | dorsalin-1、BMP、activin、GDF7（都屬 TGF-β superfamily，見[[訊號路徑：ligand 結合受體，經細胞內傳遞改變細胞\|訊號路徑]]） |
| Paraxial mesoderm | neural tube 兩旁 | RA |

- 腹側的 Shh、背側的 BMP，梯度方向相反 → 每個背腹高度收到的訊號組合不同。

![背側 BMP 與腹側 Shh 形成方向相反的梯度](../圖片/dv-opposing-gradients.png)

### 二、細胞收到訊號後的反應

| 收到什麼 | 在哪裡 | 細胞的反應 |
|---|---|---|
| Shh（notochord，直接接觸） | 腹側中線 | 成為 floor plate（見第四節 COS cells 實驗） |
| Shh（可擴散） | 腹側 | 越靠腹側，Shh 越強；抑制 Class I TF、活化 Class II TF（見下表） |
| BMP（表皮） | 背側中線 | 成為 roof plate |
| Roof plate 的訊號 | 背側 | dI1、dI2、dI3 形成（需要 roof plate 本身，見第四節） |
| RA（paraxial mesoderm） | 背側 | dI4、dI5、dI6 較依賴它 |

Shh 對 Class I、Class II TF 的作用相反：

| 類別 | Shh 的作用 | TF |
|---|---|---|
| Class I | 抑制 | Dbx1、Dbx2、Irx3、Pax6 |
| Class II | 活化 | Nkx6.2、Nkx6.1、Olig2、Nkx2.2 |

**細胞裡的 TF 怎麼互相抑制**

- 成對互相抑制：Dbx1／Nkx6.2、Dbx2／Nkx6.1、Irx3／Olig2、Pax6／Nkx2.2 → 每對的交界位於不同的背腹高度；一側促進的基因，會被另一側抑制。共同的道理見[[成對的 TF 互相抑制：每個細胞只表現其中一個，相鄰兩區的界線因此清楚|成對的 TF 互相抑制]]。
- 記憶鉤子：Class I 依字母排列（Dbx1、Dbx2、Irx3、Pax6）；Class II 除了 Olig2 都是 Nkx，編號遞減；Olig2 所在的 pMN，產生唯一不叫 V 的 motor neuron。

![Shh 梯度、Class I／II TF 與各 progenitor domain](../圖片/ventral-patterning.png)

（待補 by claude：背側的 BMP 梯度經哪些 TF 分出 dI1–dI6）

### 三、推出分區：每個高度產生什麼神經元，長大後變成什麼

1. **腹側：成對 TF 的交界，分出 progenitor domain**（產生同一類神經元的 progenitor 區段）

   | Progenitor domain（由背往腹） | 產生的神經元 |
   |---|---|
   | p0 | V0 interneuron |
   | p1 | V1 interneuron |
   | p2 | V2 interneuron（V2a、V2b） |
   | pMN | motor neuron |
   | p3 | V3 interneuron |

   - Marker（用來辨認細胞的分子）：pMN 表現 Olig2 → 產生的 motor neuron 表現 Hb9、Isl1/2；p2 產生的 V2a 表現 Chx10，V2b 表現 Gata2。

   ![背腹各 progenitor domain 與分化後神經元的 marker](../圖片/spinal-domain-markers.png)

2. **背側：dI1–dI6 依是否需要 roof plate 分成兩類**

   | 類別 | 包含 | 形成條件 |
   |---|---|---|
   | Class A | dI1、dI2、dI3 | 需要 roof plate |
   | Class B | dI4、dI5、dI6 | 不需要 roof plate；較依賴兩旁 paraxial mesoderm 的 RA |

   ![表皮 BMP → roof plate → 背側 neural tube](../圖片/dorsal-patterning.png)

3. **長大後：背側處理感覺，腹側處理運動**
   - 背側 alar plate → dorsal horn（處理感覺）；腹側 basal plate → ventral horn（處理運動）
   - 兩者之間的溝：sulcus limitans

   ![胚胎 alar／basal plate 與脊髓背腹角的對應](../圖片/alar-basal-plates.png)

眼也用同樣的訊號分背腹，見[[眼：前腦長出 optic cup，之後分出背腹、形成視網膜各層|眼]]。

### 四、課堂實驗：用前三節推結果

| 做了什麼 | 改變了什麼 | 推出的結果 |
|---|---|---|
| 切除 notochord | 少了腹側的 Shh 來源 | 不形成 floor plate 與 motor neuron |
| 在 neural tube 側邊多移植一個 notochord | 多了一個 Shh 來源 | 側邊多出 floor plate，兩旁多出 motor neuron |
| Human iPSC 分化時，用藥物 purmorphamine 增強 Shh 訊號（100 nM → 1 μM） | Shh 訊號變強 | V2a 增加（來自 p2，較靠腹側）、V0 減少（來自 p0） |
| 小鼠以 diphtheria toxin 基因取代只在 roof plate 表現的 GDF7 | roof plate 退化，表皮的 BMP 仍在 | dI1–dI3 不形成；dI4 往背側擴張 |

- Roof plate 那個實驗表示：dI1–dI3 需要 roof plate 本身，單靠表皮的 BMP 不夠。
- purmorphamine 實驗計數的 marker：V2a 用 CHX10，V0 用 LHX5。

![正常、切除 notochord、側邊多移植 notochord 的比較](../圖片/notochord-removal-graft.png)

![purmorphamine 100 nM 與 1 μM 下 CHX10+、LHX5+ 細胞的比例](../圖片/purmorphamine-dose.png)

![移除 roof plate 後 dI1–dI3 消失、dI4 往背側擴張](../圖片/roof-plate-deletion.png)

**COS cells 實驗：Shh 可擴散，floor plate 需要直接接觸**

- COS cells：猴腎來源的細胞株，用來大量製造指定的蛋白
- 做法：讓 COS cells 表現 Shh，再與 neural tube explant 共培養

| COS cells 與 explant 的關係 | Floor plate | Motor neuron |
|---|---|---|
| 直接接觸 | 形成 | 形成 |
| 以濾膜隔開 | 不形成 | 形成 |
| 在培養皿中分開放 | 不形成 | 形成 |
| 加入抗 Shh 抗體 | 不形成 | 不形成 |

- 隔開仍形成 motor neuron → Shh 可擴散；floor plate 需要直接接觸。

![COS cells 與 explant 在各條件下的結果](../圖片/shh-cos-experiment.png)
