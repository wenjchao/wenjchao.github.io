# 慢病毒的生產與定量（對照組）

1. 引用自哪篇 paper: majestic-aav-sb-cell-engineering
2. Outline (任務主線): 慢病毒的生產與定量（對照組）
3. Method:
   作者也要做一批 CAR 慢病毒，當作跟 MAJESTIC 正面比較的「對照組」，因為慢病毒是目前臨床上最常用的遞送方式。做法同樣是三質體轉染 HEK293T，但三張質體跟 AAV 那組不一樣：一張是帶 CAR 的 transgene 質體，一張是 psPAX2 包裝質體（提供病毒核心與酵素，Addgene），一張是 pMD2.G 套膜質體（提供外殼蛋白 VSV-G，Addgene）。這次用的轉染試劑換成一種脂質體（Lipofectamine 2000）。轉染 5 到 6 小時後就換新鮮培養基，把脂質毒性降下來。和 AAV 很不一樣的是，慢病毒會從細胞表面冒出來、釋放到培養液裡，所以 48 小時後收的是「上清液」而不是細胞，再用濃縮管（Amicon Ultra-15）或 Lenti-X Concentrator 濃縮。
   為什麼慢病毒從上清收、AAV 卻是收細胞？因為慢病毒成熟時會「出芽」穿過細胞膜、包著一層膜釋放到培養液；AAV 則是堆在細胞內部。這個差別直接決定了收病毒的時機與部位。慢病毒之所以被挑來當主要對照，是因為它能自己把基因整合進染色體、不必外加剪貼酵素，是現行臨床細胞製造的標準做法；MAJESTIC 要證明自己更好，就得跟這個標準正面對打。收完的病毒用 Lenti-X GoStix Plus 快速定量、分裝存 −80 °C，實驗時依文獻標準（ref 47）用 MOI（病毒對細胞的比例）1 到 10。
   這裡也有幾個容易壞掉的地方。如果照 AAV 的做法去收細胞、而不是收上清液，等於把釋放到培養液裡的病毒整批丟掉。如果轉染後沒有及時換掉含 Lipofectamine 的培養基，脂質會持續毒殺生產細胞，病毒產量跟著下降。這些閃失都會讓對照組的病毒品質不穩，進而讓「MAJESTIC 比慢病毒好」這個比較失去公平性。
4. 工具與材料:
   - **三質體慢病毒包裝**: 以 transgene、psPAX2、pMD2.G 三張質體在 HEK293T 包裝出慢病毒。
   - **psPAX2**: 提供病毒核心與酵素（gag/pol/rev）的包裝質體。
   - **pMD2.G / VSV-G**: 提供病毒外殼蛋白 VSV-G 的套膜質體。
   - **Lipofectamine 2000**: 把三張質體帶進 HEK293T 的脂質體轉染試劑。
   - **出芽釋放 / 上清收取**: 慢病毒成熟時出芽入培養液，故 48 h 收上清而非細胞。
   - **Amicon Ultra-15 / Lenti-X Concentrator**: 把上清液裡的慢病毒濃縮起來的工具。
   - **Lenti-X GoStix Plus**: 快速定量慢病毒的試劑。
   - **慢病毒 MOI 1–10**: 依文獻標準（ref 47）使用的病毒對細胞比例。
5. 與此篇文章的關係:
   在《AAV-mediated delivery of a Sleeping Beauty transposon and an mRNA-encoded transposase for the engineering of therapeutic immune cells》這篇文章中，作者為了給 MAJESTIC 一個主要臨床對照，用標準三質體包裝（psPAX2 + pMD2.G）在 HEK293T 製備 CAR 慢病毒，從上清收取並以 GoStix 定量。它解決的瓶頸是需要一個具代表性的現行標準來公平比較。這一步吃進 transgene 質體，產出定量後的慢病毒，供與 MAJESTIC 平行測試。
