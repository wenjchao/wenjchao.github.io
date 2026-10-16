# AAV-SB 混合載體的構建

1. 引用自哪篇 paper: majestic-aav-sb-cell-engineering
2. Outline (任務主線): AAV-SB 混合載體的構建
3. Method:
   這一步要做的，是一張「娃娃疊娃娃」的 DNA 設計圖。最裡層放要送進細胞的治療基因，例如能認出癌細胞的 CAR。治療基因外面先包一層 SB 轉座子兩端的辨識握把 (IR/DR, inverted repeats/direct repeats)，讓後面的剪貼酵素認得、能把這段整個剪下來；這整包再放進 AAV 兩端的封裝訊號 (ITR, inverted terminal repeat) 之間，讓 AAV 的打包機器認得、能把它裝進病毒外殼。做出來的就是一個同時聽得懂 AAV 和 SB 兩套語言的 DNA 質體 (chimeric plasmid)。AAV 的 ITR 專門給 AAV 打包機器認：它會沿著這對回文記號判斷「要裝進外殼的貨從哪裡到哪裡」；SB 的握把 (IR/DR) 則是完全不同的一套記號，專門給剪貼酵素 (SB 轉座酶) 認，酵素抓住它就能把握把之間那段整個剪下、貼進染色體。作者沒有從零開始，而是借用自己先前做過的一個 AAV-SB-CRISPR 載體當骨架 (Ye et al., Nat. Biotechnol. 2019)，把骨架中間原本放 CRISPR 元件的那段表現匣整段換掉、改放 CAR；CAR 序列要嘛從現有構建體用 PCR 複製一份，要嘛直接向廠商 (IDT) 下單合成。
   為什麼要特地把兩套不同的記號套在一起？因為這是把兩個工具的長處接在同一條 DNA 上。單用 AAV，基因不會縫進染色體，細胞一分裂就被稀釋掉；單用 SB 轉座子，過去得靠電穿孔把 DNA 硬送進細胞、非常傷細胞。嵌套設計讓 AAV 的封裝訊號 (ITR) 負責「低毒地把整包送進細胞」，SB 的握把 (IR/DR) 負責「進去之後被剪下、縫進基因組」。兩套記號之所以能並存而不打架，是因為它們各自只被自己那套機器認得——ITR 只有 AAV 打包機器理會，IR/DR 只有 SB 轉座酶理會。
   設計這個載體時有一個繞不開的硬限制：AAV 的病毒外殼大小固定，裡面能裝的 DNA 長度大約只有 4.75 kb（四千七百多個鹼基）。兩端的 SB 握把本身也要佔掉一些長度，扣掉之後真正留給治療基因的空間只剩約 4.3 kb。這個數字直接決定哪些基因塞得下——CAR 再加一個可用藥關掉細胞的自殺基因 (iCasp9) 剛好塞得進去，更大的組合就會超車，所以設計前必須先盤點長度。另外值得注意的是，剪貼酵素本身不走 AAV、而要另外做成 mRNA 送進去，因此作者把超活性剪貼酵素 SB100X 從舊載體剪下來 (次選殖 subclone)，用兩把會在特定位點切開的限制酶 (NcoI 與 HindIII) 當剪刀，接進一個常用的空載體 pcDNA3.1；這個空載體自帶轉錄所需的啟動子，之後就能拿它當模板大量做出 SB100X mRNA。
   這個嵌套載體有兩個各自致命的失敗點。第一，如果塞進去的治療基因超過約 4.3 kb，整包就裝不進 AAV 外殼，病毒要嘛做不出來、要嘛只裝進殘缺片段，後面全部白做。第二，如果內層忘了放 SB 握把 (IR/DR)，剪貼酵素就沒有地方抓，基因就算進了細胞也剪不下來、縫不進染色體，結果跟單用 AAV 一樣會隨細胞分裂被稀釋掉。兩端的 ITR 與 IR/DR 看似只是序列，少掉一套，整個 MAJESTIC 的 AAV 端組件就垮掉一半。
4. 工具與材料:
   - **ITR (inverted terminal repeat)**: AAV 兩端的回文記號，AAV 打包機器靠它判斷要裝進外殼的 DNA 從哪到哪。
   - **IR/DR (inverted repeats/direct repeats)**: SB 轉座子兩端的握把，剪貼酵素抓住它才能把握把之間的 DNA 剪下再貼進基因組。
   - **嵌合質體 (chimeric plasmid)**: 把 AAV ITR 與 SB IR/DR 兩套系統套在一起、同時聽得懂兩套語言的 DNA 設計圖。
   - **AAV-SB-CTx**: 把 CAR/TCR 等治療基因放進嵌合骨架後得到的載體質體。
   - **iCasp9**: 可用藥物啟動、把細胞自我清除的自殺基因，可與 CAR 一起塞進 4.3 kb 的空間。
   - **pcDNA3.1**: 自帶轉錄啟動子的常用空載體，SB100X 次選殖進去後當作做 mRNA 的模板。
   - **NcoI / HindIII**: 會在特定序列位點切開 DNA 的限制酶，當作把 SB100X 接進空載體的剪刀。
   - **次選殖 (subclone)**: 把一段既有基因從舊載體剪下、重新接進另一個載體的操作。
   - **AAV 封裝上限 (~4.75 kb)**: AAV 外殼能裝的 DNA 長度硬上限，扣掉 SB 握把後約 4.3 kb 留給治療基因。
5. 與此篇文章的關係:
   在《AAV-mediated delivery of a Sleeping Beauty transposon and an mRNA-encoded transposase for the engineering of therapeutic immune cells》這篇文章中，作者想做出一套不靠 CRISPR 也能穩定整合的免疫細胞改造系統。為此他們構建了 AAV-SB 嵌合載體，解決了「同一段 DNA 既要能被 AAV 裝進外殼、又要能被 SB 轉座酶剪下整合」的相容難題。這張設計圖往上游吃進 CAR、TCR 等治療基因序列，往下游交出可供 AAV 封裝的 transfer 質體，是整個 MAJESTIC 系統的 AAV 端起點。
