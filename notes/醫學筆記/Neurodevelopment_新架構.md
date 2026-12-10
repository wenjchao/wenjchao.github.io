# Neurodevelopment_新架構

## 內文
### 主線：受精卵如何發育成神經系統

[[1、受精卵 → gastrulation → 三胚層 → neural tube]]

[[2、Neural tube 如何分區：不同位置的細胞收到不同的訊號]]

[[3、細胞如何分裂與分化]]

[[4、細胞如何遷移]]

[[5、細胞如何生長：axon growth]]

[[6、Glia 與血管最後加入]]

### 表一：決定變成哪一種細胞

| 決定方式 | 部位 | 誰分泌 | 訊號 | 細胞內的 TF | 形成 | 課堂實驗 |
|---|---|---|---|---|---|---|
| **依位置：頭尾** | [[Caudal-Rostral：前腦、中腦、後腦和脊髓\|前端]] | AVE | FGF → 指定前腦與 ANR | Six3（前）／Irx3（後） | 前腦 | 大量表現 Dkk → 頭部變大 |
| ^^ | ^^ | ANR | FGF8 | ^^ | ^^ | ^^ |
| ^^ | ^^ | organizer | Cerberus、Dkk、sFRP → 抑制 Wnt | ^^ | ^^ | ^^ |
| ^^ | [[Caudal-Rostral：前腦、中腦、後腦和脊髓\|中腦–後腦交界]] | isthmus | FGF8、Wnt | Otx2（前）／Gbx2（後） | 中腦、小腦 | 前腦後方放 FGF8 小珠 → 多長出中腦、小腦 |
| ^^ | [[Caudal-Rostral：前腦、中腦、後腦和脊髓\|後段]] | somites | RA（retinoic acid） | Hox 組合 | 後腦各段、脊髓各段 | — |
| **依位置：背腹** | [[脊髓的背腹：腹側 Shh、背側 BMP 方向相反，各高度產生不同神經元\|脊髓腹側]] | notochord、floor plate | Shh | Class I（被 Shh 抑制）／Class II（被 Shh 活化），例：Pax6／Nkx2.2 | motor neuron、腹側 interneuron | 切除 notochord → 無 motor neuron<br>側邊多移植 notochord → 旁邊多出 motor neuron<br>用藥物增強 Shh 訊號 → 更多幹細胞分化成腹側神經元 |
| ^^ | [[脊髓的背腹：腹側 Shh、背側 BMP 方向相反，各高度產生不同神經元\|脊髓背側]] | 表皮、roof plate | BMP | 投影片未交代 | 背側 interneuron（處理感覺） | 切除 roof plate → dI1–dI3 不形成 |
| ^^ | [[眼：前腦長出 optic cup，之後分出背腹、形成視網膜各層\|眼]] | optic cup 背側 | BMP4 | Tbx5（背）／Vax（腹） | 眼的上半、下半 | 用藥物 cyclopamine 阻斷 Shh 訊號 → 單眼症 |
| ^^ | ^^ | 前腦腹側中線 | Shh | ^^ | ^^ | ^^ |
| **依鄰居** | [[Notch：先分化的細胞以 Delta 活化鄰居的 Notch，鄰居暫不分化（neural tube、內耳）\|neural tube]] | 先分化的細胞（Delta 留在細胞表面，不分泌） | Delta → 活化鄰居的 Notch | — | 先分化者：神經元<br>鄰居：保留為 progenitor | 阻斷 Notch → progenitor 提早分化 |
| ^^ | [[Notch：先分化的細胞以 Delta 活化鄰居的 Notch，鄰居暫不分化（neural tube、內耳）\|內耳]] | 先分化的細胞（同上） | Delta → 活化鄰居的 Notch | Atoh1（先分化者較多） | 先分化者：hair cell<br>鄰居：supporting cell | — |
| **依出生時間** | [[3、細胞如何分裂與分化\|大腦皮質]] | 投影片未交代 | 投影片未交代 | — | progenitor 先產生深層神經元，再產生淺層神經元，最後產生 glia | — |
| ^^ | [[3、細胞如何分裂與分化\|視網膜]] | 投影片未交代 | 投影片未交代 | Math5 等 | 先產生 cone、horizontal、amacrine、ganglion cell，再產生 rod、bipolar、Müller glia | 剔除 Math5 → ganglion cell 減少、amacrine cell 增加 |

### 表二：決定移動到哪裡、如何連接

| 方式 | 部位 | 參與分子 | 結果 | 課堂實驗 |
|---|---|---|---|---|
| **沿 glia 遷移** | [[4、細胞如何遷移\|大腦皮質]] | radial glia（路徑）、Reelin（停止訊號） | 由內往外移動；後產生的越過先產生的 → 先產生者在深層 | 缺 Reelin（reeler 小鼠）→ 皮質層序顛倒 |
| ^^ | [[4、細胞如何遷移\|小腦]] | Bergmann glia（路徑） | granule cell 先到表面，再由外往內移動 | — |
| **接觸排斥** | [[Caudal-Rostral：前腦、中腦、後腦和脊髓\|後腦]] | 第 3、5 段（r3、r5）帶 EphA；相鄰段帶 ephrin | 相鄰段不混合 | 缺 Krox20（製造 EphA 所需的 TF）→ r3、r5 消失 |
| ^^ | [[5、細胞如何生長：axon growth\|肢體]] | 肢體腹側帶 ephrin A5；axon 帶 EphA | 帶 EphA 的 axon 避開腹側 → 往背側生長 | — |
| ^^ | [[5、細胞如何生長：axon growth\|中線]] | 中線分泌 Slit；axon 帶 Robo | 跨過中線的 axon 不再跨回 | 缺 Robo（果蠅）→ axon 反覆穿越中線 |
| **黏附** | [[5、細胞如何生長：axon growth\|肢體]] | NCAM（黏附）、PSA（降低黏附） | 途中成束 → 接近肌肉時 PSA 增加 → 分開、在肌肉上分枝 | — |

### 課堂實驗的推理規則

課堂上預測實驗結果的題目，都可以用下列規則推出，不另外背：

| 做了什麼 | 會怎樣 | 課堂例子 |
|---|---|---|
| 拿掉訊號來源 | 依賴它的細胞不形成 | [[脊髓的背腹：腹側 Shh、背側 BMP 方向相反，各高度產生不同神經元\|切除 notochord]] → 沒有 floor plate 與 motor neuron<br>[[脊髓的背腹：腹側 Shh、背側 BMP 方向相反，各高度產生不同神經元\|切除 roof plate]] → dI1–dI3 不形成 |
| 在別處多放一個訊號來源 | 那裡也形成同樣的細胞 | [[脊髓的背腹：腹側 Shh、背側 BMP 方向相反，各高度產生不同神經元\|側邊多移植一個 notochord]] → 側邊多出 floor plate 與 motor neuron<br>[[Caudal-Rostral：前腦、中腦、後腦和脊髓\|前腦後方放 FGF8 小珠]] → 多長出中腦與小腦組織 |
| 增強或減弱訊號 | 增強 → 變成原本靠近訊號來源的細胞<br>減弱 → 變成原本遠離訊號來源的細胞 | [[脊髓的背腹：腹側 Shh、背側 BMP 方向相反，各高度產生不同神經元\|用藥物 purmorphamine 增強 Shh 訊號]] → V2a 增加、V0 減少<br>[[Caudal-Rostral：前腦、中腦、後腦和脊髓\|大量表現 Dkk 抑制 Wnt]] → 頭部變大<br>[[眼：前腦長出 optic cup，之後分出背腹、形成視網膜各層\|用藥物 cyclopamine 阻斷 Shh 訊號]] → 單眼症 |
| 拿掉決定某種細胞的 TF | 這種細胞減少，另一種增加 | [[3、細胞如何分裂與分化\|剔除 Math5]] → ganglion cell 減少、amacrine cell 增加 |
| 阻斷 Notch | progenitor 提早分化 | [[Notch：先分化的細胞以 Delta 活化鄰居的 Notch，鄰居暫不分化（neural tube、內耳）\|阻斷人類 OSVZ progenitor 的 Notch]] → 提早分化成神經元 |
| 拿掉排斥分子 | 原本分開的細胞混合，或 axon 越界 | [[5、細胞如何生長：axon growth\|缺 Robo（果蠅）]] → axon 反覆穿越中線 |
| 拿掉停止訊號 | 層序顛倒 | [[4、細胞如何遷移\|缺 Reelin（reeler 小鼠）]] → 皮質層序顛倒 |

### 查詢

這些模組是整份筆記都用得到的背景知識，需要時點開查：

[[訊號路徑：ligand 結合受體，經細胞內傳遞改變細胞]]

[[基因表現的調控：染色質標記、TF、轉譯後修飾]]

[[方位：頭尾、背腹、內外]]

[[神經系統的組成：CNS、PNS 與感覺細胞]]

[[研究方法：依想看的東西選工具]]

### 來源

`本地/3_Lecture Slides/` 的投影片（BIOE 538 Engineering the Nervous System，Neural Development module）：

- L1：1. Course Overview
- L2：2. Neural Development Overview
- L3：3. Embryogenesis and Hands on Activity
- L4：4. AP and DV Patterning
- L5：5. DV Patterning and Cell Fate（含 V2）
- L6：6. Neurodevelopment_PNS and Axon Guidance
- L7：7. Rapid Fire
