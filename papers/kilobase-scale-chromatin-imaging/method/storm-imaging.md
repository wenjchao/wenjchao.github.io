# STORM 單分子定位超解析成像

1. 引用自哪篇 paper: kilobase-scale-chromatin-imaging
2. Outline (任務主線): STORM 單分子定位超解析成像
3. Method:
   STORM 的第一步，是用 Oligopaints 把目標的一整段染色質 (典型 10–1000 kb) 密密麻麻標上染料。接著把所有染料轉成不發光的暗態，再讓其中極少數隨機回到亮態；這種在亮暗之間切換的特性叫光切換 (photoswitching)。每拍一張影格 (一幀)，就對每個亮點擬合出中心座標；這批染料暗下後，下一幀換另一批亮起。累積成千上萬幀後，把所有中心座標疊在一起，就得到一團由定位點組成的超解析影像 (Fig. 2A)。這類一顆顆定位的方法統稱單分子定位顯微術 (single-molecule localization microscopy, SMLM)：STORM (Rust et al. 2006 Nat. Methods) 用小分子染料，PALM (Betzig et al. 2006 Science) 則多用基因編碼的螢光蛋白。
為什麼要這樣繞一圈？一個發光分子在相機上不是一個點，而是一團鐘形分布的光暈，專業上叫點擴散函數 (point spread function, PSF)，寬度落在繞射極限的尺度。只要光暈是孤立的，就能用數學擬合找出正中心，準確度 (定位精度, localization precision) 遠小於光暈本身的寬度。本文強調，這個精度只受兩件事限制：分子發出多少光子 (亮度)，以及相機本身的雜訊；一般 SMLM 的經驗關係是 $\sigma_{\mathrm{loc}} \approx \sigma_{\mathrm{PSF}}/\sqrt{N}$，收集到的光子數 $N$ 變成 100 倍，誤差縮成十分之一 (此式為背景知識，本文未列)。
前提是光暈必須孤立。兩個分子若同時亮、又靠得比繞射極限還近，光暈疊成一團，擬合只會找出一個介於兩者之間的假中心。所以每一幀亮起的分子必須稀少到任兩顆之間都超過繞射極限的距離；STORM 靠隨機讓分子輪流發光，把原本擠在同一空間的分子分散到不同時間，這就是「以時間分離取代空間分離」。亮點一旦太密，影像上會出現實際不存在的定位點，也會把兩個緊鄰的結構糊成一個；這種錯誤看起來清楚、其實是錯的，比單純解析度不夠更難察覺。
STORM 適合量什麼？同一段 10–1000 kb 的染色質全部用同一種顏色標記，得到的是一團沒有順序的定位點 (點雲, point cloud)：看得出整團的形狀，卻不知道哪個點屬於序列上的哪一段，所以描不出 DNA 線怎麼走。但很多性質只看整團就夠：體積、密度、表面積與體積的比值、偏離圓球的程度 (非球度, asphericity)，以及兩個區域互相滲透的程度 (混合程度, intermixing)。Fig. 2D 的範例是果蠅第 2 號染色體右臂上約 400 kb 的一段 (Chr2R 15.8–16.2 Mb；Boettiger et al. 2016 Nature)，Fig. 1B 的 STORM 範例分析了 60 個細胞。既然要看這麼細的形狀，為什麼不用更快的方法？另一種超解析法叫結構照明顯微術 (structured illumination microscopy, SIM)，用條紋狀的光照明樣本，拍得比較快；但線性 SIM 只能把解析度提升約兩倍，遠不如單分子定位 (Sigal et al. 2018 Science)。Oligopaints 能把染色質標得又密又準，要看出這些細節，需要 STORM 這類能到 50 奈米或更好的方法 (3D 版本見 Huang et al. 2008 Science；Oligopaints 配 STORM 的 OligoSTORM 見 Beliveau et al. 2015 Nat. Commun.、2017 Methods Mol. Biol.)。
多色 STORM 也可行，但各色染料的亮度與閃爍表現不同，各色通道的解析度也就不同 (Boettiger et al. 2016；染料評比見 Dempsey et al. 2011 Nat. Methods)。拿兩色量到的區域大小直接比較時，要先確認差異不是來自染料本身。
STORM 的代價集中在三處。第一是 z 軸：分子只短暫隨機閃一下，只能從一張平面影像裡光暈的形狀去估深度，為了讓光暈帶有深度資訊，得犧牲平面 (x–y) 方向的解析度。常用的 z 估計方法只涵蓋不到 1 μm 的深度，細胞核卻通常要掃超過 4 μm，只好分好幾個焦平面輪流拍；拍某一層時，其他層的染料也被照射而漂白，輪到它們時可用的分子變少，解析度跟著下降。第二是視野：隨機光切換需要很高的雷射功率密度 (laser power density，單位面積上的雷射強度)，雷射總功率有限，只能集中照一小塊區域，這正是一次能拍到的範圍 (視野, field of view) 的主要限制；結果每個視野只有 2–10 個細胞，每色又要拍 10–60 分鐘。第三是資料量：大部分幀裡目標區其實一片空白，卻仍得存下來，單次實驗動輒 5–50 TB (兆位元組)。已發表的 STORM 研究因此只分析了不到 100 到約 7000 個細胞，統計力有限。
4. 工具與材料:
   - **單分子定位顯微術 (SMLM)**: 讓發光分子輪流亮起、一顆顆擬合中心再疊加成影像的超解析法總稱。
   - **STORM**: 以小分子染料隨機光切換的 SMLM (Rust et al. 2006 Nat. Methods)，可把密集標記的染色質成像到 50 奈米或更好。
   - **PALM**: 同屬 SMLM，多用基因編碼的螢光蛋白 (Betzig et al. 2006 Science)。
   - **光切換 (photoswitching)**: 染料在亮、暗兩種狀態之間切換的特性；先全部轉暗，再隨機讓極少數回到亮態。
   - **點擴散函數 (PSF)**: 一個發光分子在相機上擴散成的鐘形光暈，寬度落在繞射極限的尺度。
   - **定位精度 (localization precision)**: 擬合光暈中心的準確度，只受光子數與相機雜訊限制；一般約 $\sigma_{\mathrm{loc}} \approx \sigma_{\mathrm{PSF}}/\sqrt{N}$ (背景知識)。
   - **點雲 (point cloud)**: 單色標記一段染色質所得的一團無順序定位點，看得出形狀但描不出路徑。
   - **非球度 (asphericity)**: 點雲偏離圓球的程度，與體積、密度、表面積／體積比同為 STORM 可量的性質。
   - **混合程度 (intermixing)**: 兩個區域互相滲透的程度。
   - **結構照明顯微術 (SIM)**: 以條紋光照明的超解析法，較快但線性版只提升約兩倍解析度 (Sigal et al. 2018 Science)。
   - **OligoSTORM**: Oligopaints 搭配 STORM 的流程 (Beliveau et al. 2015 Nat. Commun.、2017 Methods Mol. Biol.)。
   - **3D 版本 (Huang et al. 2008 Science)**: 從平面影像的光暈形狀估計深度 (Huang et al. 2008 Science)；z 範圍通常不到 1 μm，且需犧牲 x–y 解析度。
   - **雷射功率密度 (laser power density)**: 單位面積上的雷射強度；光切換需要高功率密度，是視野大小的主要限制。
   - **視野 (field of view)**: 一次拍到的範圍；STORM 每個視野只有 2–10 個細胞、每色 10–60 分鐘。
5. 與此篇文章的關係:
   在《Advances in Chromatin Imaging at Kilobase-Scale Resolution》這篇文章中，作者為了說明超解析成像如何看清密集標記的染色質，介紹了 STORM 單分子定位成像。一般顯微鏡受繞射極限所限，看不出一團 DNA 有多緊、多圓、和鄰居混得多深。STORM 以 Oligopaints 密集標記的樣本為原料，產出約 50 奈米級的影像，最早讓人看到不同開關狀態的區段摺疊方式各不相同。但它通量低、資料量大，也描不出 DNA 的走向，成為後來改用質心定位的起點。
