# 低豐度蛋白的電泳與免疫驗證

1. 引用自哪篇 paper: independent-transcriptional-regulation
2. Outline (任務主線): 低豐度蛋白的電泳與免疫驗證
3. Method:

   作者用三種啟動子比較 DnaJ 產量隨誘導程度的變化。第一組由抑制蛋白 TetR 控制，使用的啟動子 P_LtetO-1 裝在 pZE21-dnaJ 質體上。第二組改由抑制蛋白 LacR 控制，啟動子 P_LlacO-1 裝在 pZE22-dnaJ 上。第三組除了由 LacR 抑制，還由幫助啟動基因抄讀的蛋白 AraC 提高 DnaJ 產量。這組啟動子 P_lac/ara-1 裝在 pZE24-dnaJ 上。三種質體分別放入固定供應抑制蛋白的宿主細菌（DH5αZ1）。作者在不同誘導狀態取全細胞蛋白，以電場讓蛋白通過凝膠並分開（聚丙烯醯胺凝膠電泳，polyacrylamide gel electrophoresis；操作見圖 4 圖說），再用免疫偵測確認 DnaJ。圖 4 上方另以發光酵素（luciferase）的活性呈現誘導反應。這些資料來自相應的另一組質體，可與下方 DnaJ 蛋白量比較，兩者並非同份樣本的同步測量。

   DnaJ 的誘導條件要讀圖 4 的蛋白部分。TetR 控制組加入能解除抑制的誘導物（aTc），濃度依次為 0、10、50 ng/ml。LacR 控制組則加入能解除其抑制的誘導物（IPTG），濃度為 0、0.05、1 mM。旁邊標為 h 的一列蛋白條帶，即 h 泳道，來自未帶質體的宿主。接受 AraC 活化的一組還使用阿拉伯糖（L(+)-arabinose）。三個條件依序是兩種誘導物都不加（IPTG 為 0 mM，阿拉伯糖為 0%），只加 1 mM IPTG，以及加 1 mM IPTG 與 0.5% 阿拉伯糖。這裡的 0.5% 與表 1 的 0.05%、劑量曲線文字的 0.03% 是不同條件。這些濃度涵蓋關閉、中間與較高輸出，並非三種啟動子的等效劑量。本文未報告 DnaJ 圖的精確收樣時間。

   DnaJ 的總蛋白先在 12% 聚丙烯醯胺凝膠上分離，再用讓蛋白條帶顯色的 Coomassie 染料觀察。另取相當於總蛋白膠上樣量的 1/50，分離後將蛋白移到膜上，再用抗體辨認目標（Western blot）。作者先用自製、能辨認 DnaJ 的兔抗血清（anti-DnaJ serum），稀釋 1:7500。接著用第二支抗體辨認兔抗體（anti-rabbit IgG，IgG 為 G 類免疫球蛋白）。這支抗體帶有可使訊號顯色的鹼性磷酸酶（alkaline phosphatase），由 Promega 提供。免疫偵測沿用 Harlow 與 Lane 的操作方法（1988，《Antibodies: A Laboratory Manual》，文獻[29]）。本文的抗體設定見方法段，電泳與上樣設定見圖 4 圖說。

   Coomassie 能顯示一整群蛋白，條帶變深表示該位置累積較多可染色的蛋白，但其中可能混有其他蛋白。Western blot 則先讓 anti-DnaJ serum 辨認 DnaJ，再由第二支抗體所帶的鹼性磷酸酶，把結合結果轉成顯色訊號。兩者搭配，才有「總蛋白中產物增加」與「免疫訊號支持其為 DnaJ」兩層證據。12% 是本文使用的凝膠濃度，會影響蛋白在膠中的分離情形。作者沒有比較不同膠濃度，不能說這是所有 DnaJ 樣本的唯一最佳選擇。以上是電泳與免疫偵測的機制說明，不代表作者另行鑑定了每條蛋白帶。

   為什麼 DnaJ 驗證要保留未帶質體的宿主作對照？因為細胞本來就製造 DnaJ。作者引用的生理背景約為每細胞 100 個 DnaJ 分子（Neidhard 與 VanBogelen 1987，文獻[43]），並非靠這張膠重新計數。h 泳道讓讀者看出未誘導訊號是否接近宿主原有水準。Western blot 使用總蛋白膠 1/50 的上樣量，搭配稀釋 1:7500 的抗血清。抗體辨認與酵素顯色讓較少樣本也能顯示目標蛋白。原文未比較不同上樣量或稀釋倍數的效果，因此不能把 1/50 當成兩種偵測方法的固定換算倍率。

   DnaJ 條帶判讀若漏掉宿主對照，就可能把細胞原有蛋白誤認成質體在未誘導時的產物。若只看總蛋白膠，還可能把同位置的其他蛋白算成 DnaJ。依免疫偵測機制推論，上樣太多或顯色太強也可能讓差異難以分辨，但本文沒有測試訊號是否飽和。作者觀察到未誘導訊號接近宿主背景，誘導後總蛋白與免疫訊號均增加。這支持蛋白量可調，不能證明額外表現完全為零。DnaJ 偶爾有比例不定的雙條帶，原因未知，不能自行認定是修飾或降解。重建實驗時，材料與操作資訊仍有缺口。DnaJ 表現質體由 B. Bukau 提供，但致謝未列原始質體編號。本文也未報告上樣蛋白質量、轉膜條件、第二支抗體稀釋與顯色底物，也未交代條帶深淺的定量方法或影像分析軟體。另須留意本論文書目[28]將 Laemmli 的年份列為 1974，圖說卻未明確引用它。不能據此把外部完整膠配方當成本文已報告條件。

4. 工具與材料:

   - **DH5αZ1**: 固定供應抑制蛋白的共同表現宿主。
   - **P_LtetO-1**: 在本驗證中由 TetR 控制 DnaJ 的啟動子。
   - **P_LlacO-1**: 在本驗證中由 LacR 控制 DnaJ 的啟動子。
   - **P_lac/ara-1**: pZE24-dnaJ 上控制 DnaJ、接受 LacR 抑制與 AraC 活化的啟動子。
   - **aTc**: 解除 TetR 抑制的誘導物，全名為 anhydrotetracycline；本實驗使用 0、10、50 ng/ml。
   - **IPTG**: 解除 LacR 抑制的誘導物，全名為 isopropyl β-D-thiogalactopyranoside；LacR 控制組使用 0、0.05、1 mM。
   - **L(+)-arabinose**: 供 AraC 活化的阿拉伯糖。
   - **polyacrylamide gel electrophoresis**: 讓蛋白通過凝膠並分離，本文使用 12% 凝膠。
   - **Coomassie**: 顯示總蛋白條帶的染料。
   - **Western blot**: 分離蛋白後轉膜，再用抗體辨認目標。
   - **anti-DnaJ serum**: 本文以 1:7500 使用、辨認 DnaJ 的兔抗血清。
   - **anti-rabbit IgG**: 辨認兔抗體的第二支抗體，IgG 為 G 類免疫球蛋白。
   - **alkaline phosphatase**: 接在第二支抗體上、把辨認結果轉成顯色訊號的酵素。
   - **DnaJ**: 細胞本來就製造、用於比較天然背景與誘導產量的蛋白。
   - **luciferase**: 以發光活性呈現誘導反應的酵素；資料來自另一組質體。
   - **pZE21-dnaJ**: 由 TetR 控制，搭配 P_LtetO-1 的 DnaJ 表現質體。
   - **pZE22-dnaJ**: 由 LacR 控制，搭配 P_LlacO-1 的 DnaJ 表現質體。
   - **pZE24-dnaJ**: 接受 LacR 抑制與 AraC 活化，搭配 P_lac/ara-1 的 DnaJ 表現質體。
   - **TetR**: 控制第一組 DnaJ 表現的抑制蛋白，可用 aTc 解除抑制。
   - **LacR**: 控制第二、三組 DnaJ 表現的抑制蛋白，可用 IPTG 解除抑制。
   - **AraC**: 幫助啟動基因抄讀的蛋白，在第三組配合阿拉伯糖提高 DnaJ 產量。

5. 與此篇文章的關係:

   在《Independent and tight regulation of transcriptional units in Escherichia coli via the LacR/O, the TetR/O and AraC/I1-I2 regulatory elements》這篇文章中，作者為了建立可分別調控的基因開關，採用 DnaJ 電泳與免疫偵測，將受控細胞的蛋白樣本轉成系統驗證所需的蛋白量證據，補足發光訊號無法直接確認目標蛋白量的缺口。未誘導樣本與宿主背景的比較，可檢查額外產量是否夠低。誘導後的增加則驗證開關能提高蛋白產量。
