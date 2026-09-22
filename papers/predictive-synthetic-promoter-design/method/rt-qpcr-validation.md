# 選定啟動子的反轉錄定量驗證

1. 引用自哪篇 paper: predictive-synthetic-promoter-design
2. Outline (任務主線): 選定啟動子的反轉錄定量驗證
3. Method:

   這項驗證從先前研究的非重複啟動子資料選出 10 個版本（文獻 12），放入大腸桿菌（E. coli）的測試基因電路。作者量測承載蛋白質製造指令的信使 RNA（messenger RNA，mRNA），並同步用逐顆讀取細胞亮度的流式細胞分析（flow cytometry）測螢光報導蛋白。論文在模型訓練與驗證一節描述這項實驗（Results「Model training and validation」；補充圖 5）。先前研究提供的是受測序列；本文未說明定量操作也沿用該研究。

   反轉錄定量先把 RNA 複製成 DNA，再利用擴增期間的訊號估計起始量（reverse transcription quantitative polymerase chain reaction，RT-qPCR）。前半段產生與 RNA 對應的互補 DNA（complementary DNA，cDNA）。後半段以短 DNA 引子指定要複製的區域，並在每輪複製時追蹤訊號，稱為定量聚合酶連鎖反應（quantitative PCR，qPCR）。這是 RT-qPCR 的方法原理；本文只報告採用此方法，未給出可逐項照做的完整操作流程。

   反轉錄定量依靠起始量與訊號累積速度的關係。若各樣本的 RNA 轉成 DNA 的比例相近，且每輪複製增加的倍數相近，起始 cDNA 較多的樣本通常較早達到相同訊號。每輪目標 DNA 增加的程度稱為擴增效率（amplification efficiency）；效率不同，也會改變達到相同訊號所需的輪數。因此這項推估需要知道反轉錄與擴增條件，不能只把最終訊號強弱當作起始 mRNA 份數。本文未交代訊號如何產生，也未報告效率校正方式或計算公式。

   先前把許多啟動子版本集合成文庫，一起定序來比較 RNA 產量；RT-qPCR 則另量選定版本在細胞內的 mRNA。若只看螢光，RNA 翻譯及蛋白成熟也可能影響結果；補量 mRNA，可檢查模型預測是否同樣反映在 RNA 層。這裡是重新選取十個版本進入細胞做實驗，不是只把既有資料換一種算法重分析。不過，細胞內 mRNA 的多寡取決於製造與分解的速度，所以量到多少 mRNA，不能直接代表轉錄啟動得多快。

   反轉錄定量可能把殘留 DNA 誤算成 RNA 訊號，因為 qPCR 本來就能複製 DNA。樣本投入量不同、反轉錄效率不同，或擴增效率不同，也都可能讓兩個啟動子的 mRNA 比較失真。用於比較樣本投入量等差異的參考基因（reference gene）必須有合適的穩定性，否則校正本身也會引入變化。以上風險由方法原理推得。本文未交代本項如何去除 DNA、選哪個參考基因，或如何校正反應效率，因此無法確認這些干擾已被排除。

   要重現 RT-qPCR 驗證，仍需補齊 RNA 萃取試劑、qPCR 引子、參考基因及反轉錄酵素。擴增反應混合液、儀器、溫度程序、效率校正與計算公式也未見於所讀的 Methods 與方法列表。補充表 3 的六組引子原本用來組裝文庫、準備定序片段，以及找出 RNA 從哪裡開始製作，不能直接當成本項 qPCR 引子。其他實驗把 RNA 複製成 DNA 時使用了酵素 SuperScript IV，但本文未說明本項也使用它。現有來源可說明樣本與量測目的，仍不足以重建可直接執行的完整 RT-qPCR 操作流程。

4. 工具與材料:

   - **mRNA**: 承載蛋白質製造指令的信使 RNA。
   - **RT-qPCR**: 先將 RNA 轉成 DNA，再追蹤擴增訊號以估計起始量的反轉錄定量方法。
   - **cDNA**: 反轉錄時由 RNA 複製得到的互補 DNA。
   - **qPCR**: 在 DNA 擴增過程持續量測訊號的定量聚合酶連鎖反應。
   - **E. coli**: 本項基因電路測試使用的大腸桿菌。
   - **flow cytometry**: 逐顆量測細胞螢光的流式細胞分析。
   - **reference gene**: 用於比較樣本投入量等差異的參考基因。
   - **amplification efficiency**: 每輪反應讓目標 DNA 增加的程度。
   - **引子**: 指定 DNA 要複製區域的短 DNA；本文未提供本項 qPCR 引子。
   - **SuperScript IV**: 其他實驗將 RNA 複製成 DNA 時使用的酵素；本文未確認本項使用它。

5. 與此篇文章的關係:

   在《Automated model-predictive design of synthetic promoters to control transcriptional profiles in bacteria》這篇文章中，作者為了驗證細菌啟動子的預測強度，採用 RT-qPCR，將選定序列的細胞內 RNA 轉成供模型比較的定量資料，補上螢光無法直接量到 RNA 的缺口。這批資料與同組螢光量測互相對照，檢查模型預測的強弱是否也反映在細胞內 RNA 的多寡。細胞內 RNA 仍會分解，因此這項驗證不能直接代表轉錄啟動的速度。
