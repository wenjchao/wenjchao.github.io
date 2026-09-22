# 體外轉錄與成對核酸定序建庫

1. 引用自哪篇 paper: predictive-synthetic-promoter-design
2. Outline (任務主線): 體外轉錄與成對核酸定序建庫
3. Method:

   作者在試管內，用 RNA 聚合酶搭配協助辨認啟動子的蛋白質 sigma-70，組成轉錄複合體（RNAP/σ⁷⁰）。它讀取各啟動子版本的環狀 DNA 集合（質體文庫），製作 RNA，這就是體外轉錄（in vitro transcription）。每次先提供 1 μg 文庫 DNA 作為模板，再供應合成 RNA 的核苷三磷酸原料（nucleoside triphosphates，NTP），每種各加至 0.5 mM。反應用 1 倍濃度的緩衝液維持化學環境，並加入 1 μL 已含 sigma-70 的大腸桿菌轉錄酵素。反應在 37°C 進行 3 小時。文中未報告總體積與酵素活性單位，因此無法從 1 μL 換算酵素莫耳濃度，也不能將這組條件視為經比較後的最佳值。

   為了讓定序儀讀取樣本，作者先把樣本製成可供定序的片段集合，這個準備過程稱為建庫。RNA 建庫的第一步是去除原來的 DNA 模板。作者用 TURBO DNase 分解 DNA，用量為 2.5 活性單位。反應在 37°C 進行 30 分鐘。接著以 RNA Clean & Concentrator Kit（Zymo）純化 RNA。作者再用 200 活性單位的反轉錄酵素 SuperScript IV（Invitrogen），把 RNA 複製成互補 DNA（complementary DNA，cDNA）。這一步搭配 1× 對應緩衝液，以及讓酵素從轉錄本指定位置開始複製的短序列，也就是引子 2。反轉錄的溫度與時長未報告。

   RNA 建庫以 5 ng cDNA 為模板，用引子 2／3 指定範圍，反覆複製目標 DNA。這稱為聚合酶連鎖反應（polymerase chain reaction，PCR）。經過 25 輪反應，得到含身分條碼的 121 鹼基對片段。條碼是辨識啟動子版本的序列；此處的 RNA 定序（RNA-Seq）靠它統計各版本的 RNA 產出。DNA 建庫則從 10 ng 質體文庫出發，以引子 1／2 做 25 輪 PCR，取得同時涵蓋啟動子與條碼的 847 鹼基對片段。這條 DNA 定序（DNA-Seq）支線提供各版本的模板豐度。

   DNA 建庫把較長片段的兩端靠在一起，以縮短讀取啟動子與條碼所需的距離。作者先用補上 DNA 末端磷酸的酵素 T4 Polynucleotide Kinase處理，再用連接酵素 T4 DNA Ligase將首尾接合。作者從膠中回收一份片段自己接成的單體 DNA 圓環（monomer DNA circle），再以引子 3／4 做 25 輪 PCR，得到 271 鹼基對片段。RNA 與 DNA 兩類建庫產物都送至 Illumina HiSeq 2500 定序平台。每個片段從兩個末端各讀取 150 個鹼基，稱為雙端定序（paired-end sequencing）。環化重新安排了啟動子與條碼的距離，並不表示定序讀完了原本的 847 鹼基對。

   RNA 與 DNA 分開處理，是為了分清產物與模板。TURBO DNase 先去掉 RNA 樣本中的 DNA，反轉錄才把 RNA 的序列轉成後續 PCR 可使用的 cDNA。DNA-Seq 則另外測量原文庫中每個啟動子的份數。相同條碼把兩組計數配對後，才能判斷 RNA 多是因為每份模板產出高，還是模板本來就多。後續還需校正兩種文庫的總定序量；本文將結果作為相對轉錄量，不是直接量到每秒啟動幾次。

   精簡反應的設計讓所有啟動子面對相同的 RNAP/σ⁷⁰ 與原料，減少其他辨認因子及細胞內 RNA 降解帶來的混雜。作者做 3 次獨立體外轉錄，各自取得對應 RNA-Seq 與 DNA-Seq。這樣才能比較整套反應的重現程度，而不只是同一管產物反覆定序的穩定性。三小時後的 RNA 累積量仍是整段反應的產物；單一終點不能證明全程速率固定，也不能單獨分辨每個中間步驟的快慢。

   RNA 建庫若殘留模板 DNA，後續 PCR 可能直接擴增它，讓部分訊號被誤當成 RNA 產物。DNA 建庫若讓不同分子彼此接合，啟動子與條碼的對應也可能錯配；回收單體圓環正是為了保留一份片段內的連結。若末端未具備連接所需磷酸，圓環產量可能降低，後續可讀片段也會減少。這些是依酵素作用與建庫結構推論的失敗模式，本文未提供逐項省略操作的對照結果。

   成對建庫的引子序列列於本論文補充表 3（Supplementary Table 3）。各引子的用途如下。
引子 1：TGCTGGATCCCTACTCTGAG。與引子 2 配對，擴增質體中的啟動子與條碼片段。
引子 2：CTATAAGCTTGGTCCGACGG。用於反轉錄，也與引子 1 或 3 配對，分別擴增質體或 cDNA 片段。
引子 3：TCCCACAACGAAGACTACACC。與引子 2 配對擴增 cDNA 中的條碼，或與引子 4 配對擴增環化後的 DNA。
引子 4：CTCTTTGATAACGTCTTCAGAGC。與引子 3 配對，取得環化後的 271 鹼基對片段。

   上述轉錄、反轉錄與建庫操作，統一依據本論文方法章節的「in vitro transcription rate measurements」一節。轉錄反應的商品名稱如下。
緩衝液：E. coli RNA Polymerase Reaction Buffer，以 1 倍濃度使用。
完整轉錄酵素：E. coli RNA Polymerase Holoenzyme，每次加入 1 μL。
完整轉錄酵素及兩種 T4 酵素的供應商均為 New England Biolabs。
本文未另列本節 PCR 的聚合酶名稱與完整溫度程序，也未提供末端磷酸處理及環化的完整條件。不能直接將其他文庫組裝步驟使用的 DNA 聚合酶，視為本節已確認的酵素。

4. 工具與材料:

   - **RNAP/σ⁷⁰**: RNA 聚合酶搭配協助辨認啟動子的 sigma-70，組成製作 RNA 的轉錄複合體。
   - **NTP**: 合成 RNA 所用的核苷三磷酸原料。
   - **TURBO DNase**: 在轉錄後分解殘留 DNA 模板的酵素。
   - **SuperScript IV**: 把 RNA 複製成 DNA 的反轉錄酵素。
   - **cDNA**: 由 RNA 反轉錄得到的互補 DNA。
   - **PCR**: 由短引子指定範圍、反覆複製目標 DNA 的聚合酶連鎖反應。
   - **RNA-Seq**: 本項由 RNA 衍生的條碼定序計數。
   - **DNA-Seq**: 本項由質體衍生的啟動子與條碼定序計數。
   - **T4 Polynucleotide Kinase**: 讓 DNA 末端具備連接所需磷酸的酵素。
   - **T4 DNA Ligase**: 將 DNA 片段末端連成圓環的酵素。
   - **monomer DNA circle**: 由一份擴增片段首尾連接而成的單體 DNA 圓環。
   - **paired-end sequencing**: 從同一片段兩端讀取序列的雙端定序。
   - **E. coli RNA Polymerase Holoenzyme**: 已含 sigma-70 的大腸桿菌轉錄酵素，每次加入 1 μL；供應商為 New England Biolabs。
   - **E. coli RNA Polymerase Reaction Buffer**: 以 1 倍濃度使用、維持轉錄反應化學環境的緩衝液。
   - **RNA Clean & Concentrator Kit**: 去除 DNA 後用於 RNA 純化的套組。
   - **Illumina HiSeq 2500**: RNA 與 DNA 兩類建庫共同使用的定序平台。
   - **3 次獨立體外轉錄**: 每次各自取得配對 RNA 與 DNA 計數，用於評估整套反應的重現程度。
   - **in vitro transcription**: 讓 RNAP/σ⁷⁰ 在試管內讀取質體文庫並製作 RNA 的體外轉錄。
   - **引子 1**: TGCTGGATCCCTACTCTGAG；與引子 2 配對，擴增質體中的啟動子與條碼片段。
   - **引子 2**: CTATAAGCTTGGTCCGACGG；用於反轉錄，並與引子 1 或 3 配對擴增質體或 cDNA 片段。
   - **引子 3**: TCCCACAACGAAGACTACACC；與引子 2 或 4 配對，分別擴增 cDNA 條碼或環化後的 DNA。
   - **引子 4**: CTCTTTGATAACGTCTTCAGAGC；與引子 3 配對，取得環化後的 271 鹼基對片段。
   - **sigma-70**: 協助 RNA 聚合酶辨認啟動子的蛋白質。
   - **質體文庫**: 帶有各啟動子版本的環狀 DNA 集合，每次轉錄反應使用 1 μg。
   - **建庫**: 把樣本製成可供定序儀讀取的片段集合。

5. 與此篇文章的關係:

   在《Automated model-predictive design of synthetic promoters to control transcriptional profiles in bacteria》這篇文章中，作者為了建立啟動強度預測模型，採用體外轉錄與成對核酸定序建庫，將質體文庫轉為供後續校正的產物及模板計數，分清模板多與產出高的影響。精簡反應減少細胞內降解的干擾。配對資料支援模型估計序列對轉錄的作用。
