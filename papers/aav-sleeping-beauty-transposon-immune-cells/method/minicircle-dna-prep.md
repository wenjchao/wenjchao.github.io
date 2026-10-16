# 微環 (MC) DNA 的製備（對照組）

1. 引用自哪篇 paper: majestic-aav-sb-cell-engineering
2. Outline (任務主線): 微環 (MC) DNA 的製備（對照組）
3. Method:
   作者還要準備另一種對照，叫微環 DNA（minicircle，簡稱 MC）。它顧名思義是一種特別小的環狀 DNA，最大特色是把細菌骨架整段拿掉、只留下真正要用的表現匣。作者把兩樣東西都各自先選殖進一個「母質體」（parental plasmid，System Biosciences）：一是帶 CAR 的睡美人卡匣（SB-CAR），二是剪貼酵素（SB100X）。接著用 MC-Easy Kit（System Biosciences）在細菌裡觸發一個反應，把母質體上多餘的細菌骨架切掉，讓剩下的表現匣自己收成一個小環，再純化出 MC DNA。流程中作者刻意省略了 kit 裡一個非必要的 dNTP removal 步驟。
   為什麼要特地把細菌骨架拿掉？因為一般質體上帶著細菌自我複製用的起點和抗生素抗性基因，這些序列在人類細胞裡毫無用處，還會被細胞當成外來入侵者而「關靜音」、甚至引發免疫反應，讓基因很快失效。拿掉骨架後，環變小、表現匣能撐得更久、也更不惹免疫系統。作者之所以連剪貼酵素（SB100X）也做成 MC，是為了讓這組對照成為「最強的非病毒版本」：貨物和酵素都用改良過的微環形式，MAJESTIC 要比就跟最強的非病毒方法比。至於省略 dNTP removal，是因為那一步對下游使用並非必要，省掉可以少一道損耗。
   不過微環有兩個先天劣勢，讓它終究只能當對照、而非主角。第一，微環還是得靠電穿孔送進細胞，而電穿孔對免疫細胞毒性很大，存活率因此偏低。第二，這裡的剪貼酵素是用穩定的 DNA（微環）形式供應，不像 MAJESTIC 改用短命的 mRNA；穩定的 DNA 會讓酵素一直存在、反覆剪貼，長期有把染色體搞亂的風險。另外，如果細菌骨架沒切乾淨、殘留的母質體混進產物，前面說的關靜音與免疫問題就會回來，等於白做了微環。
4. 工具與材料:
   - **微環 DNA (MC)**: 去掉細菌骨架、只留表現匣的小環狀 DNA，屬改良型非病毒遞送。
   - **細菌骨架**: 質體上給細菌複製用的起點與抗生素抗性基因，在人類細胞無用且促沉默。
   - **母質體 (parental plasmid)**: 先把目標卡匣選殖進去、再被切出微環的來源質體。
   - **MC-Easy Kit**: 在細菌裡觸發反應去骨架、產出微環的套組（System Biosciences）。
   - **dNTP removal**: MC-Easy Kit 中被作者刻意省略的非必要清理步驟。
   - **SB-CAR / SB100X 構建體**: 分別被做成微環的睡美人卡匣與剪貼酵素。
   - **關靜音 (silencing)**: 外來序列被細胞當入侵者而關掉表現的現象。
5. 與此篇文章的關係:
   在《AAV-mediated delivery of a Sleeping Beauty transposon and an mRNA-encoded transposase for the engineering of therapeutic immune cells》這篇文章中，作者為了給 MAJESTIC 一個最強的非病毒對照，把 SB-CAR 轉座子與 SB100X 轉座酶都做成去除細菌骨架的微環 DNA（MC-Easy Kit）。它解決的瓶頸是一般質體骨架會引起沉默與免疫、表現不持久。這一步吃進母質體，產出微環 DNA，供電穿孔與 MAJESTIC 頭對頭比較。
