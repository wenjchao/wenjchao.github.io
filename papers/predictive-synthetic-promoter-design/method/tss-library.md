# 轉錄起始端接頭標記與條碼連結

1. 引用自哪篇 paper: predictive-synthetic-promoter-design
2. Outline (任務主線): 轉錄起始端接頭標記與條碼連結
3. Method:

   起始定位要把「RNA 從哪裡開始」和「它屬於哪個啟動子」留在同一個可定序片段中。RNA 開始製造的位置叫轉錄起始點（transcription start site，TSS）。作者使用體外轉錄產物，先在 RNA 的起始端，也就是 5′ 端，接上已知序列（5′ RNA adapter）。片段也保留與啟動子配對的序列條碼。讀到接頭與 RNA 相接的邊界，便能找出接頭後第一個原有鹼基的座標。
這套轉錄起始位置定位法的操作見本文方法章節，片段構造見補充圖 10。
來源小節：Transcriptional start site mapping。

   起始端處理先用分解 DNA 的酵素（TURBO DNase）去除模板，再純化 RNA。接著，用調整 RNA 5′ 端磷酸狀態的酵素（RNA 5′ polyphosphatase）處理，再次純化。最後，用接合 RNA 末端的酵素（T4 RNA Ligase）連上接頭，然後純化。
接頭序列為 AACAGGAUCCACGCACUCUANN，依方法列表摘錄自 Supplementary Table 3。末尾的 N 表示該位置可為任一種 RNA 鹼基。原文未列這些反應的酵素用量、溫度與時間。

   起始端處理的關鍵是留下可連接的單磷酸。新製造 RNA 的 5′ 端通常帶三個磷酸。RNA 5′ polyphosphatase 去除外側磷酸，留下單磷酸，讓 T4 RNA Ligase 能把接頭的另一端（3′ 端）接到 RNA 的 5′ 端。
機制依據：[Lucigen RNA 5′ Polyphosphatase 說明書](https://biosearchtech.a.bigcontent.io/v1/static/manual_RP8092H_RNA-5prime-Polyphosphatase)。本文 Methods 僅簡寫為去除 5′ 端磷酸；上述說明補充酵素功能，未將說明書的用量或時間當成作者條件。

   接頭連接完成後，作者用能把 RNA 複製成 DNA 的反轉錄酵素（SuperScript IV），製成互補 DNA（complementary DNA，cDNA）。這一步配合專門辨認該 RNA 的引子 2；引子是指定複製起點的短 DNA。再取 10 ng cDNA，以引子 2／5 反覆複製目標 DNA，共做 30 個循環（聚合酶連鎖反應，polymerase chain reaction，PCR）。引子 5 對應接頭序列，另一端由引子 2 限定。接頭旁的原有 RNA 序列，才是定位起始點的資訊。
操作與引子出處：本論文 Methods〈Transcriptional start site mapping〉及 Supplementary Table 3。

   起始端與條碼相距較遠，作者靠 DNA 環化縮短讀取路徑。先用替 DNA 5′ 端補上磷酸的酵素（T4 Polynucleotide Kinase）處理第一輪 PCR 產物，再用接合 DNA 的酵素（T4 DNA Ligase）使其成環。接著，以電泳膠分離產物，取回只由一份片段形成的單體圓環。以引子 3／6 做 25 個循環 PCR，便得到同時包含條碼與起始位置資訊的擴增片段（barcode–TSS amplicon）。作者用定序儀 Illumina HiSeq 2500 從片段兩端各讀 150 個鹼基（雙端定序，paired-end sequencing）。兩輪擴增分別做 30 與 25 個循環，但原文未證明各種起始片段的回收效率都相同。本文也未報告這些定序片段的最終長度。
流程出處：本論文 Methods〈Transcriptional start site mapping〉。

   端點與條碼必須同行，才能把轉錄起點歸到正確啟動子。只讀條碼會知道產物來自哪個設計，卻分不出同一設計是否從不同位置開始。只讀起始端，則可能在多個共享相似序列的設計之間無法唯一歸屬。條碼先指出參考序列，起始端再指出該序列上的座標；這正是製作定序片段時，要同時標記接頭並使 DNA 成環的理由。

   起始定位最脆弱的是 RNA 端點與原有身分的完整性。依機制推論，若 RNA 在標記前已斷裂，某些可連接的斷端可能被誤當起始端；但不是每種斷端都能被這套反應捕捉。磷酸處理或接頭連接不足，則會漏掉原本存在的 RNA，改變各起點的相對計數。若把不同分子的 DNA 接成同一圓環，又未排除多片段產物，則可能錯配條碼與起點。本文沒有提供這些錯誤的實測比例；因此某起點讀數較少，不能單憑建庫結果就斷言它的真實起始頻率同幅降低。

   起始端文庫取得逾 3.23 億筆已能配對條碼與 TSS 的定序讀段。全庫合計有 182 個起始位置各得到至少 1000 筆讀段支持，並非每個啟動子各有 182 個起始點。多數起點集中在主要區域；沿 RNA 製造方向往後，另有較少見的起點。後者來自原先未打算讓它啟動轉錄的隱藏啟動子。
以下逐列保留重做所需的引子序列，依方法列表摘錄自 Supplementary Table 3：
引子 2：CTATAAGCTTGGTCCGACGG
引子 3：TCCCACAACGAAGACTACACC
引子 5：AACAGGATCCACGCACTCTA
引子 6：CGGACGACCTTCACCTTCA
本文未提供本項 PCR 酵素、溫度程序、環化完整條件及最終片段長度，需另向原始實驗紀錄核對。

4. 工具與材料:

   - **TSS**: 轉錄起始點（transcription start site），也就是 RNA 開始製造的位置。
   - **5′ RNA adapter**: 接在 RNA 起始端前方的已知接頭序列，供定序辨認起始邊界。
   - **RNA 5′ polyphosphatase**: 將 RNA 5′ 端多個磷酸修整成單磷酸、讓後續能連接接頭的酵素。本文使用 Epicentre 產品。
   - **T4 RNA Ligase**: 把 RNA 接頭與已處理的 RNA 末端接起來的酵素。本文使用 New England Biolabs 產品。
   - **TURBO DNase**: 在起始端建庫前分解殘留 DNA 模板的酵素。
   - **SuperScript IV**: 把帶有接頭的 RNA 複製成 DNA 的反轉錄酵素。本文使用 Invitrogen 產品。
   - **cDNA**: 以 RNA 為模板做出的互補 DNA，供後續建庫。
   - **PCR**: 以引子指定兩端、反覆複製目標 DNA 的聚合酶連鎖反應。
   - **T4 Polynucleotide Kinase**: 為 DNA 5′ 末端補上連接所需磷酸的酵素。
   - **T4 DNA Ligase**: 把 DNA 片段末端接成圓環的酵素。
   - **barcode–TSS amplicon**: 同時帶有啟動子識別條碼與起始位置資訊的擴增片段。
   - **paired-end sequencing**: 從同一 DNA 片段兩端各讀一次的雙端定序。
   - **Illumina HiSeq 2500**: 本項起始端文庫使用的定序平台，每端讀 150 個鹼基。
   - **transcriptional start site mapping**: 把 RNA 起始端位置與啟動子條碼連結的定位流程。
   - **引子 2／5**: 第一輪 PCR 使用的引子組，以 10 ng cDNA 為模板擴增 30 個循環；引子 2 也用於反轉錄。
   - **引子 3／6**: 以單體圓環為模板，經 25 個循環 PCR 取得條碼與起始位置片段的引子組。
   - **單體圓環**: 只由一份 DNA 片段形成的圓環，經電泳膠分離後取回。

5. 與此篇文章的關係:

   在《Automated model-predictive design of synthetic promoters to control transcriptional profiles in bacteria》這篇文章中，作者為了依序列設計啟動子，採用轉錄起始端接頭標記與條碼連結，將體外 RNA 轉成供下游模型使用的起點資料，解決總產量混合多個起點的問題。條碼讓每個起點能歸屬到對應的啟動子。下游據此按實測座標辨認作用區域，避免把序列作用歸到錯誤位置。
