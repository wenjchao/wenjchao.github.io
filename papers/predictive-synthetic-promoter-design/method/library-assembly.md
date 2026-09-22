# 條碼化啟動子文庫的兩階段組裝

1. 引用自哪篇 paper: predictive-synthetic-promoter-design
2. Outline (任務主線): 條碼化啟動子文庫的兩階段組裝
3. Method:

   兩階段組裝先把「啟動子與識別標記」放進載體，再插入共同報導片段（two-step library cloning）。起始材料是 GenScript 合成的短 DNA 混合池（oligopool）。每條長 170 個核苷酸，包含一個啟動子、四個限制酶切點、兩個引子結合位點，以及專屬的 20 個核苷酸條碼（barcode）。成品使用同一個質體載體（pFTV1），把條碼放在報導蛋白編碼區後方、會被轉錄但不翻譯的 3′ 非轉譯區（3′ untranslated region）。
來源：操作流程見本論文 Methods〈Library cloning and growth〉；完整構造見補充圖 10。

   第一階段用短 DNA 引子指定範圍，反覆複製目標 DNA（聚合酶連鎖反應，PCR）。作者使用能減少複製錯誤的 Q5 High-Fidelity DNA Polymerase，搭配引子 1／2 做 20 個循環。接著用電泳按大小分開 DNA，從膠中回收目標片段。插入片段與 pFTV1 都用辨認序列並切開 DNA 的限制酶（BamHI／HindIII）處理。切好的 DNA 純化後，用接合末端的酵素（T7 DNA ligase）連接。連接產物再純化，準備送入細菌。最後以電脈衝將質體送進可接收 DNA 的大腸桿菌（NEB 5-alpha Electrocompetent E. coli）。
來源：流程見本論文 Methods〈Library cloning and growth〉。酵素來自 New England Biolabs（NEB）；PCR 英文全名為 polymerase chain reaction。

   質體轉入後，作者先讓細菌在預溫的營養復甦液（SOC）中恢復生長：1 mL、37°C、60 分鐘。接著分成兩份，各用 5 mL 營養培養液（LB）培養，加入 50 μg/mL 的抗生素氯黴素（chloramphenicol）。兩份都在 37°C 振盪過夜。一份冷凍保存，另一份抽取質體供第二階段使用。抗生素用來維持帶有相應抗藥性質體的細菌；復甦則讓受電脈衝影響的細菌恢復。這些是 Methods〈Library cloning and growth〉的實際條件，原文沒有比較其他用量或證明它們是最佳值。

   第二階段把抽出的質體依序用另一組限制酶 SpeI、EcoRI 切開，再用移除 DNA 末端磷酸的酵素（Shrimp Alkaline Phosphatase，rSAP）處理並膠回收。作者將同樣經 SpeI／EcoRI 切開的共同報導片段接入其中。這段 DNA 包含供核糖體開始翻譯的結合區（ribosome binding site，RBS），以及紅色螢光報導蛋白 mRFP1 的編碼序列。連接後純化，再轉入相同菌株，依前述過夜培養條件擴增並抽取成品質體。這讓不同啟動子都接上共同報導構造，條碼則留在 mRFP1 下游。
來源：操作流程見本論文 Methods〈Library cloning and growth〉。

   組裝能否接對，取決於切開後的 DNA 末端是否相容。兩種不同切酶讓片段兩端具有不同的配對限制，T7 DNA ligase 再把靠攏的 DNA 骨架接起來。rSAP 則拿掉載體末端可供連接的磷酸，減少相容末端重新接合、卻沒有接入目標片段的載體。SpeI 與 EcoRI 產生的末端並不相容，不能因此認定載體兩端一定會自行接回，或去磷酸處理非做不可。
來源：rSAP 功能見 [NEB 酵素說明](https://www.neb.com/products/m0371-shrimp-alkaline-phosphatase-rsap)；本文操作見 Methods〈Library cloning and growth〉。

   兩階段組裝讓條碼遠離最先被轉錄的待測序列。不同條碼若接在 RNA 前端，可能改變起始過程，量到的差異便不只來自啟動子。放到 3′ 非轉譯區可降低前端干擾，但不表示條碼效應完全消失。共同 RBS 的目標翻譯起始強度設為約 5000，由預測這項強度的工具 RBS Calculator 設計。5000 是工具的相對尺度，不是每秒製造的蛋白數，也不是本文實測的最佳速率。
查閱資訊：RBS Calculator v2.1； Reis & Salis，ACS Synthetic Biology（2020），本文文獻 5。

   文庫組裝的失敗可能改變「有哪些啟動子」及「每種剩多少份」。依流程推論，複製錯誤可能使實際啟動子不再等於設計序列；切割不完全則可能留下未正確組裝的載體。若接收到質體的細菌不足，某些變體可能直接遺失，後面再大量培養也救不回。作者將啟動子—條碼區段做成 PCR 產物，交由定序平台 Illumina MiSeq 讀取，確認各種啟動子是否仍在文庫中及各有多少份。抗生素只能協助保留抗藥性質體，不能代替序列與文庫完整性的確認。這些失敗情境是流程推論，本文沒有逐項省略操作的對照實驗。
來源：操作流程見本論文 Methods〈Library cloning and growth〉。

   重現兩階段組裝時，引子與反應條件必須分開核對。兩條引子序列見補充表 3：引子 1 為 TGCTGGATCCCTACTCTGAG，引子 2 為 CTATAAGCTTGGTCCGACGG。完整共同報導片段也列在該表。原文未報 PCR 各段溫度與時間、酶切及連接時程、電穿孔設定，也未說明為何選 20 個循環而不是其他數字。文中「EZNA plasmid mini kit (Zymo)」的產品與品牌組合需要核對；轉形效率字串「1.2e10⁷ CFU per mL」也有記法歧義，其中 CFU 指可形成菌落的單位，不能擅自換成確定數值。pFTV1 未提供質體資料庫 Addgene 的登錄編號。

4. 工具與材料:

   - **oligopool**: 把多種短 DNA 混在一起的合成材料，每條長 170 個核苷酸。
   - **barcode**: 隨啟動子指定的 20 個核苷酸條碼，用來追溯定序訊號。
   - **3′ untranslated region**: 3′ 非轉譯區，位於報導蛋白編碼區後方，會被轉錄但不翻譯成蛋白。
   - **pFTV1**: 承載各啟動子與共同報導構造的質體載體。
   - **PCR**: 以引子指定兩端、反覆複製目標 DNA 的聚合酶連鎖反應。
   - **Q5 High-Fidelity DNA Polymerase**: 第一階段複製 DNA 使用的高保真聚合酶，目的在減少複製錯誤。
   - **BamHI／HindIII**: 第一階段用來切開插入片段與載體的兩種限制酶。
   - **SpeI／EcoRI**: 第二階段用來切開載體與共同報導片段的兩種限制酶。
   - **T7 DNA ligase**: 接合 DNA 末端的酵素，用於連接切開的片段與載體。
   - **rSAP**: 移除 DNA 末端磷酸的酵素，減少相容末端重新接合、卻沒有接入目標片段的載體。
   - **RBS**: 供核糖體開始翻譯的結合區，英文為 ribosome binding site。
   - **mRFP1**: 本研究共同使用的紅色螢光報導蛋白。
   - **NEB 5-alpha Electrocompetent E. coli**: 可藉電脈衝接收質體的大腸桿菌，用來保存並擴增文庫。
   - **SOC**: 轉入質體後供細菌復甦的營養培養液。
   - **LB**: 過夜擴增細菌使用的營養培養液。
   - **chloramphenicol**: 氯黴素，用來維持帶有相應抗藥性質體之細菌的抗生素。
   - **Illumina MiSeq**: 讀取啟動子與條碼片段，確認各種啟動子是否仍在文庫中及各有多少份的定序平台。
   - **RBS Calculator v2.1**: 預測翻譯起始強度的工具；本文共同 RBS 的目標強度約為 5000，採用工具的相對尺度。
   - **two-step library cloning**: 先放入啟動子與識別標記，再插入共同報導片段的兩階段組裝。

5. 與此篇文章的關係:

   在《Automated model-predictive design of synthetic promoters to control transcriptional profiles in bacteria》這篇文章中，作者為了依序列設計轉錄強度，採用條碼化啟動子文庫的兩階段組裝，把設計序列變成供體外量測的質體，並降低條碼干擾前端序列的問題。每種啟動子因此都有可追溯的標記。共同報導背景讓後續比較有一致基礎。
