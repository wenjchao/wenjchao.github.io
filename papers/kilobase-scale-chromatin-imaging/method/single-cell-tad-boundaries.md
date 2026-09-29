# 單細胞 TAD-like 結構域邊界的統計分析與聚合物模型比對

1. 引用自哪篇 paper: kilobase-scale-chromatin-imaging
2. Outline (任務主線): 單細胞 TAD-like 結構域邊界的統計分析與聚合物模型比對
3. Method:
   這項分析要回答一個問題：單細胞裡看到的小球，到底是不是 TAD？上游已從每個細胞的條碼中心點算出任兩段 DNA 的 3D 距離，排成這個細胞自己的接觸圖（Bintu et al. 2018 Science；Mateo et al. 2019 Nature）。研究者在圖上找沿對角線、內部彼此很近、又和鄰居明顯分開的方塊；換回 3D 空間，它們就是一顆顆分開的小球，稱為單細胞 TAD-like 球狀域 (TAD-like domain)。接著，把每個細胞裡一顆小球結束、下一顆開始的位置記為交界 (domain boundary)，再逐一數每個基因組位置在所有細胞中當上交界的比例，得到一條邊界頻率曲線，拿去和 Hi-C 族群圖上的 TAD 邊界對照（Fig. 4B）。
對照的結果是：單一細胞的交界並不固定落在 TAD 邊界上，兩者沒有一對一對應，但交界確實比較常落在那幾個位置。這就像一條公車路線上，每位旅客換車的站都不一樣，可是把所有人的換車站疊成長條圖，幾個熱門轉乘站就會冒出尖峰。Hi-C 的接觸圖本來就是許多細胞的加總，所以把所有細胞的交界平均起來，TAD 便以和 Hi-C 一模一樣的圖樣浮現；同期的另一套顯微方法 Hi-M 也看到同樣結果（Cardozo Gizzi et al. 2019 Mol. Cell）。對照每條染色體在細胞核裡各佔一塊的地盤 (chromosome territory)：地盤在每個細胞裡都看得到，是實體結構；TAD 卻只在許多細胞疊加的族群平均 (population average) 裡出現，是統計特徵。
為了檢驗小球是不是靠一種被認為會把 DNA 掐成環的蛋白 (cohesin) 撐起來的，研究者把它拿掉。教科書常把 TAD 畫成被環隔開的小球，環的兩端由 cohesin 和一種會結合特定 DNA 序列的蛋白 (CTCF) 捏住；Hi-C 也顯示，拿掉 cohesin 後，由環圍出的方塊 (loop domain) 全部消失（Rao et al. 2017 Cell）。比較時要挑開關狀態相同的區段，因為開關狀態不同的 DNA 會因同類相聚 (homotypic association) 而自己分開，不靠 cohesin 也能畫出邊界。如果小球真是 cohesin 撐起來的，拿掉 cohesin 後，這些區段裡的小球也該跟著消失。結果顯微鏡看到，單細胞裡的小球依舊存在，只是交界不再偏好 CTCF 結合的位點，而是均勻散落；各位置當上交界的比例變得差不多，平均起來就沒有方塊（Bintu et al. 2018）。換句話說，旅客照樣換車，只是熱門轉乘站失去了吸引力。
單細胞分布最後被用來區辨「是什麼力量把 DNA 摺起來」。用物理規則模擬 DNA 長鏈摺疊的電腦模型 (polymer model) 各有各的假設，包括由蛋白把 DNA 逐步擠出成環的模型 (loop extrusion)、靠黏合分子把 DNA 聚成團的模型 (strings-and-binders switch)，以及表觀基因組摺疊模型與預測性聚合物模型（依序見 Fudenberg et al. 2016 Cell Rep.、Sanborn et al. 2015 PNAS、Brackley et al. 2018 Nucleus；Barbieri et al. 2012 PNAS；Jost et al. 2014 NAR；Giorgetti et al. 2014 Cell）。麻煩的是，不同的單細胞樣貌可以平均出同一張圖：Fudenberg 等人的模擬裡，每個細胞都沒有分開的小球，平均起來照樣長出 TAD 方塊，所以族群資料分不出誰對。單細胞資料則讓模型必須同時過好幾關：第一關，平均後要重現 Hi-C 的 TAD；第二關，單細胞裡要有小球，交界要偏好 CTCF 位點；第三關，拿掉 cohesin 後小球要留下，交界卻要均勻散布。只會重現平均圖的模型，就會在後兩關被淘汰。
這套分析也點出兩種常見的誤判。第一種是只看單一細胞：有些細胞的小球剛好和 TAD 對齊，只挑這些細胞下結論，就會把 TAD 誤認成像染色體地盤一樣、每個細胞都有的固定積木。第二種是只看族群：拿掉 cohesin 後 Hi-C 的方塊消失，很容易被讀成「小球散掉了」；顯微鏡卻顯示，cohesin 改變的是交界「落在哪」的偏好，不是小球「有沒有」。另外，細胞太少時，長條圖上的尖峰可能只是少數細胞碰巧落在同一處；本文估計約 100 個細胞就能合理畫出 TAD，而 ORCA 一次能收到數千到十萬個細胞，足以把邊界頻率估穩。
4. 工具與材料:
   - **單細胞接觸圖**: 由每個細胞所有條碼中心點兩兩之間的 3D 距離排成的圖，是本分析的輸入（Bintu et al. 2018 Science；Mateo et al. 2019 Nature）。
   - **TAD-like domain**: 單細胞接觸圖上沿對角線、內部彼此很近又和鄰居明顯分開的方塊；換回 3D 空間是一顆顆分開的小球。
   - **domain boundary**: 每個細胞裡一顆小球結束、下一顆開始的位置，也就是交界。
   - **邊界頻率曲線**: 每個基因組位置在所有細胞中當上交界的比例，用來和 Hi-C 族群圖上的 TAD 邊界對照（Fig. 4B）。
   - **population average**: 許多細胞疊加的族群平均；TAD 只在這個層級出現，是統計特徵。
   - **chromosome territory**: 每條染色體在細胞核裡各佔一塊的地盤；在每個細胞裡都看得到的實體結構，用來和 TAD 對照。
   - **cohesin**: 被認為會把 DNA 掐成環的蛋白；拿掉後單細胞小球仍在，但交界不再偏好 CTCF 結合的位點。
   - **CTCF**: 一種會結合特定 DNA 序列的蛋白，常被畫成和 cohesin 一起捏住環的兩端；正常細胞的交界偏好它的結合位點。
   - **loop domain**: Hi-C 上由環圍出的方塊，cohesin 缺失後全部消失（Rao et al. 2017 Cell）。
   - **homotypic association**: 開關狀態相同的 DNA 互相靠攏、不同的彼此分開；不靠 cohesin 也能畫出邊界，所以擾動比較要挑開關狀態相同的區段。
   - **polymer model**: 用物理規則模擬 DNA 長鏈摺疊的電腦模型；以單細胞構型分布檢驗誰的假設對。
   - **loop extrusion**: 由蛋白把 DNA 逐步擠出成環的模型（Fudenberg et al. 2016 Cell Rep.；Sanborn et al. 2015 PNAS；Brackley et al. 2018 Nucleus）；其模擬沒有單細胞小球也能平均出 TAD。
   - **strings-and-binders switch**: 靠黏合分子把 DNA 聚成團的模型（Barbieri et al. 2012 PNAS）。
   - **表觀基因組摺疊模型／預測性聚合物模型**: 另外兩類候選摺疊模型（Jost et al. 2014 NAR；Giorgetti et al. 2014 Cell）。
   - **Hi-M**: 同期的另一套顯微方法（Cardozo Gizzi et al. 2019 Mol. Cell）；平均後同樣重現 TAD。
5. 與此篇文章的關係:
   在《Advances in Chromatin Imaging at Kilobase-Scale Resolution》這篇文章中，作者為了釐清 TAD 究竟是什麼，採用了單細胞 TAD-like 結構域的邊界統計分析。只看 Hi-C 的族群平均，分不出 TAD 是每個細胞都有的實體結構，還是平均出來的圖樣。邊界統計分析接收上游重建的單細胞接觸圖，產出邊界位置的分布，讓作者把 TAD 重新定義為統計特徵，也為區辨摺疊模型提供新約束。
