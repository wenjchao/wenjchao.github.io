# 驗收紀錄

## 2026-10-22：macOS 雙擊啟動檔

- 新增可執行的 `啟動Dicewar.command`：切換到自身資料夾、檢查 Python 3.9 以上版本，再執行遊戲並傳遞命令列參數。
- `/bin/bash -n 啟動Dicewar.command` 通過；從 `/tmp` 以絕對路徑執行啟動檔，帶 `--no-browser --port 0` 成功啟動，首頁 HTTP 200 並包含 Dice Wars；Ctrl+C 正常結束且退出碼為 0。
- Python 3.9.6：內建 21 項測試及 `python3 -m unittest discover -s tests -v` 的 32 項測試全部通過。
- 本次未實際在 Finder 雙擊或驗證瀏覽器自動開啟；HTTP 檢查不視為視覺驗收。

## 2026-09-17：訓練 0.2.0 改為隨機混合內建對手

新訓練預設為每局每個非學習者座位，獨立按等權抽選 original／heuristic／random，允許重複，整局固定。神經網路仍只用自己的決策與勝負回報做 PPO，不將內建 AI 的動作當標籤。下面的 0.1.0 自我對戰結果保留為歷史紀錄，不是新版混合對手的成績。

- 全部 **77 項訓練測試通過**（原 64 項、新增 6 項 arena、7 項對手測試）；遊戲 21 項核心與 32 項契約測試亦全部通過。
- 逐一驗證三種真實 Agent 建構、權重只選單一類型、非法／全零權重拒絕、每個座位的獨立 RNG、固定種子重現、對手類型紀錄不進入模型輸入。用控制抽樣分支驗證算法，不使用可能不穩定的小樣本比例測試。
- 新保存格式為 checkpoint／collector／arena version 2，包含 builtin 對手各自的 RNG 與 heuristic 配置。續訓測試的進行中棋盤確實包含全部三種類型；保存／載入後再訓練兩批，資料、參數、Adam、棋盤及全部 RNG 與不中斷分支逐項完全相同。
- 舊格式 1 無對手設定時明確遷移為 self_play。除了合成舊格式測試，實際載入先前 `smoke-20260917/latest.pt` 的第 3 次更新並前進一批，模型、Adam、環境、對手池與 RNG 仍與改版前保存的第 4 次更新完全一致。未把舊實驗默默轉成混合對手。
- 用新版 smoke 設定實際訓練 3 批 × 128 決策，再從新 checkpoint 續訓 1 批；每批參數均實際改變。壓縮 rollout 與 outcome 顯示三種對手都有參與，同一 episode 的對手類型不變；builtin 模式沒有建立神經對手池。

新版模型位於本機 `training/runs/mixed-smoke-20260917/` 及 `training/runs/mixed-smoke-resume-20260917/`。完整設定、每批指標、按對局去重的對手分配和舊檔重現結果見 [mixed-opponents-20260917.json](../training/validation/mixed-opponents-20260917.json)。以上是功能與可重現性驗證，未據此宣稱模型強度。

## 2026-09-17：可選 GNN + PPO 訓練系統 0.1.0

遊戲程式仍為 0.3.1。訓練使用獨立的 CPython 3.12.13 / PyTorch 2.14.0、macOS arm64、CPU；核心測試另用原本 Python 3.9.6。這次沒有修改畫面或重新進行瀏覽器視覺驗收。

| 項目 | 實際結果 |
|---|---|
| 訓練測試 | `training/.venv/bin/python -m unittest discover -s training/tests -v`：64 項全部通過 |
| 遊戲回歸 | `python3 dicewars.py --self-test` 21 項、`python3 -m unittest discover -s tests -v` 32 項全部通過 |
| 圖與模型 | 公開欄位白名單、相對玩家重編號、領土重編號等變性、不同圖大小 padding、全部合法候選、真實對局動作合法、抽樣機率重算、梯度抵達各頭 |
| 逐玩家軌跡 | 攻擊後仍可同人行動、end-turn 後回到同一位學習者、首次行動前淘汰不偽造動作、淘汰不等於全局終局、正式上限與批次 bootstrap 分開 |
| PPO / GAE | 手算 λ=0/0.5/1、不同局交錯、終局不 bootstrap、切批 bootstrap、有限 loss、實際參數更新；強制單一動作排除 actor 且不被舊 Adam momentum 移動 actor heads；錯誤候選／index 拒絕 |
| 完整續訓 | 真實訓練 1 次更新後經磁碟 checkpoint 保存／載入，再做 2 次更新；資料、對局結果、參數、Adam、歷史池、未完成局面和 RNG 與不中斷分支逐項完全一致，tensor 使用 `torch.equal` |
| 保存與載入 | 對手保持凍結、同版本共用權重、episode ID 唯一、錯誤版本／權重映射拒絕；輸出不覆寫；Python/Torch 或引擎 SHA 不同拒絕精確續訓 |
| 評測與遊戲接入 | 完整對局及全場分母、座位輪換、可重現；使用真正本機 HTTP 伺服器測合法模型行動、人類接管、推論期間接管導致 409、一般 revision 衝突重新推論、換新局停止 |
| 安裝／CLI | `training/setup.sh` 在目前環境成功確認依賴；train/evaluate/play 的 help 與實際 train/resume/evaluate 指令完成 |

實際模型與 rollout 保留在忽略 git 的 `training/runs/`，輕量設定、每批指標、逐場結果與 checkpoint SHA 證據另保存於 [results-20260917.json](../training/validation/results-20260917.json)。

- `smoke-20260917`：3 人、12 地、32 維 2 層 GNN，3 次更新 × 128 決策，共 384 次學習者決策、918 次引擎步數。各批都有有限損失及非零參數更新。
- `smoke-resume-20260917`：從上面的完整存檔續訓 1 次更新，新增 128 次學習者決策、330 次引擎步數；出現 2 筆勝利回報，驗證正獎勵也進入真實 PPO 更新。這是訓練過程資料，不是固定難度的勝率。
- `six-player-20260917`：正式圖／模型尺寸 6 人、30 地、128 維 4 層，減為 2 環境、64 決策、2 epochs 做流程檢查；完成 454 引擎步數與非零參數更新。未聲稱跑過完整 16 環境 × 4096 決策預設的長訓練。
- 第 3 次更新的小型模型獨立評測：對 random 12 場為 3 勝 9 負 0 超時；對 original 12 場為 2 勝 10 負 0 超時。均為 3 人、12 地、正式上限 300 步／100 回合，輪換學習者座位，策略 seed=2026，環境 seed 分別由 1000000、2000000 起算。

這些小樣本只驗證能訓練、能續訓、能評測，**不能據此宣稱模型已學會策略或已超越原版 AI**。尚未做長訓練、多個訓練種子、超參數比較、正式留出測試集與勝率信賴區間，也未驗證其他作業系統、GPU 或跨程序訓練。

## 既有遊戲驗收（2026-09-11）

日期：2026-09-11。程式版本 0.3.1，Python 3.9.6，macOS。核心、契約及前端來源測試已對此版本重跑；批次對戰數據保留先前 0.2.0／0.3.0 的測量。

## 已完成的程式驗證

| 項目 | 結果與證據 |
|---|---|
| 核心規則／存檔／多人競爭指令 | `python3 dicewars.py --self-test`：21 項通過 |
| 設定／契約／外部客戶端 | `python3 -m unittest discover -s tests -v`：32 項通過 |
| 中途換人（0.3.1） | 新增 8 項測試：全部控制器互換並逐欄保留局面、統計、動作及 RNG；未改座位保留 Agent；相同清單無變動；無效清單／歷史原子拒絕；換人與 action 競爭只提交一次；人類／外部／內建 AI 操作限制；preview／終局不重啟；舊檔遷移；多次換人後保存並重現 30 個 AI 動作 |
| 換人 HTTP 與外部 AI | 真正 HTTP POST controllers 回傳 State 符合契約；外部範例先對 external 送一步，改為 human 後再次執行不送動作且整份 SessionSave 保持一致。ObservationEnvelope 提供同一版本的 controller，模型 observation 不變 |
| 換人前端來源測試 | 實際按鈕 handler 配合模擬 HTTP：只呼叫 controllers、不開新局；玩家數不符不提交；人類→AI 停止人類操作並清除選取，AI→人類恢復；本視窗 seatOwner 限制保留；接收狀態後統計仍一致。`node tests/test_ui.cjs` 通過，未做瀏覽器實點或新設定區排版驗收 |
| 執行中升級至 0.3.1 | 備份升級當下 8 人、0 步對局並完成 Session.load 驗證；除提高 revision 外，所有既有存檔欄位逐項一致，含 game_id、paused、棋盤、控制器、事件與 RNG。新增相容 controller_history。原網址提供的新 HTML 與程式完全一致，OpenAPI 1.4.0 及真實保存歷史已核對；使用者的對局沒有重新建立 |
| 原版 AI 與原碼對照 | 原網頁 game.js 產生的 72 組固定測例，逐一比較所選 action 及 uniform 亂數消耗數，全部一致；fixtures 記錄來源 URL 和 SHA-256，測試本身離線執行 |
| 原版地圖與固定 N | 12 組 28×32、31 候選領土的單次區域與中心雜湊和原碼一致；另對 N=2/12/30/31/48/64、seed=0..9 共 60 張 original 棋盤驗證精確 N、連通性和幾何 |
| 原版控制器接入 | 驗證 tick 自動走原版 AI、存讀檔後同 RNG 的 30 步延續、headless 混合 original/heuristic/random、切換地圖的原子性及恢復舊地圖 |
| 執行中升級至 0.3.0 | 已備份當前 8 人、78 步對局，從完整紀錄補算 lost_dice；原棋盤、控制器、所有舊快照欄位與 RNG 逐欄保持一致。同一個本機網址提供新介面，State 計數與 API 1.3.0 已核對 |
| 被消滅骰子數 | 進攻／防守損失分別計入己方，逐玩家核對開局骰子 + 增援 − 損失 = 目前骰子；全局消滅數 = 被消滅數。0.2.1 舊檔缺少 lost_dice 時完整補算 |
| 前端來源層測試 | `node tests/test_ui.cjs` 通過：HTML ID、JS 可執行、原版八色、三種尺寸幾何拾取、骰子繪圖路徑、戰鬥顯示狀態、回放、phase gate、過期回應拒絕 |
| 統計表與縮短動畫（後續修正） | 重新通過 21 項核心、24 項契約與原版參考及前端來源層測試。表格數值逐欄比對 Python 的 stats；驗證收到攻擊／增援結果後、不呼叫 draw 即更新數值，舊動畫不覆蓋最新數字；回放首尾、返回即時局面、過期回應、淘汰玩家列與勝者皆通過。預設戰鬥動畫為 430 ms |
| 累計消滅／增加骰子 | 驗證攻方獲勝、守方平手獲勝、搬移不算增加、預備骰延後部署才計分、200 步內逐步核對地圖骰子收支守恆、reset 歸零、觀察隔離、快照保留、舊 Session 完整回補、偽造／非法計數拒絕；前端重複輪詢不重計，舊檔回放重建兩欄 |
| 真實舊局升級至 0.2.1 | 對正在運行的 8 人、220 步舊局保存備份，完整重播補算兩項計數，另由事件列表直接加總核對。原規則狀態、AI／環境 RNG 和紀錄逐欄一致，保留相同對局並提高 revision 後更新服務；HTTP 新頁面、State 計數及 OpenAPI 1.2.0 均核對通過 |
| 執行中介面更新 | 已備份並還原目前對局，更新同一個本機服務。HTTP 回傳 HTML 等於最新程式；原始局面、完整已執行動作及 RNG 均保留。這是服務與資料驗證，不是瀏覽器視覺驗收 |
| 執行中對局設定更新 | 使用真正的 POST /api/config 套用 200/250/180/25 ms；回應的 observation 與 game_id 和更新前相同，音效／編號設定保持原值。OpenAPI 已重新匯出並通過一致性測試 |
| 地圖不變量 | classic 的 N=2/12/30/48/64、各 seed=0..39，共 200 張；P=min(N,8)，全部精確 N、領土連通、全圖連通、鄰接與幾何一致 |
| 真正的 HTTP 端點 | GET state/observation/config/save/openapi；POST new/start/config/control/tick/action/load；錯誤版本與外部範例實際送指令皆驗證 |
| OpenAPI 一致性 | 匯出檔等於程式內契約；所有引用存在，真實 State/Observation/Config/Snapshot/Save 回傳符合使用到的 schema 子集合；事件依種類要求必要欄位 |
| AI 參數真的生效 | 門檻設 1 可結束回合；改淘汰加分可改變被選中的目標；參數更新不重置 Agent RNG |
| 舊檔相容 | 缺少 map_style 與新 Session 設定的 v1 檔，可還原為 island 並重現原局面 |
| 範例 | `examples/self_play.py` 完成四種控制器混合對戰；external_agent.py 對真正本機 HTTP seat 送出一步 |

OpenAPI 測試使用本專案所需 JSON Schema 關鍵字的輕量驗證器，不宣稱它是通用 OpenAPI 工具的完整合規驗證。

## 批次對戰證據（0.2.0）

命令：

```sh
python3 dicewars.py --headless --games 100 --workers 4 --seed 100 --output results.json
```

- 6 位預設 heuristic，30 領土，classic 地圖，seed 100–199。
- 100 場全部決出勝者，0 場截斷。
- 依玩家 ID 的勝場數：23、25、12、16、17、7。
- 平均 356.4 次決策；該次執行花費 8.939 秒。這是此電腦的一次觀測，不是效能保證。
- 前 10 場另用 workers=1 執行，逐局 seed/winner/steps/turns/truncated 與 workers=4 一致。
- 原始逐場資料與重現比較記錄見 [validation-results.json](validation-results.json)。

這些數字只證明對局完成與可重現，不代表 AI 強度或視覺還原程度。

## 已完成：離線畫布圖形檢視

使用內嵌 JS 與開發工具 @napi-rs/canvas 渲染實際 draw/cube/stack/drawBattle 路徑，已檢視 [地圖](previews/map.png)、[戰鬥](previews/battle.png) 和 [骰子](previews/dice.png)。檢視後修掉逐格填色的內部接縫，核對深色圓角骰子、不同陣營點數／顏色、14 px 堆疊、固定底格定位、攻右守左的戰鬥落點。

這些是離線 Canvas 圖，不含 HTML 按鈕、統計表與瀏覽器排版，**不是瀏覽器截圖或原版並排驗收**。遊戲不依賴 @napi-rs/canvas；只有可選的 tests/render_preview.cjs 使用它。

## 原版 AI 批次驗證（0.3.0）

`--headless --controllers original,original,original,original,original,original --map-style original --games 20 --workers 4 --seed 300`：20 場全部決出勝者，0 截斷，平均 557.9 步；該次耗時 3.162 秒。此紀錄不代表原版 AI 比 heuristic 強。原始結果見 [validation-original-results.json](validation-original-results.json)。

## 未完成：瀏覽器視覺與操作節奏驗收

0.3 本次再次嘗試用瀏覽器工具開啟原版時，工具因無法驗證管理員強制政策而拒絕存取；先前開啟本機頁面的嘗試也遇到同類阻擋。沒有繞過限制。

因此，以下項目**仍未實際驗證**：

- 原版與本版並排的視覺接近程度。
- 真正瀏覽器的字體、骰子遮擋、窄視窗布局與所有點選位置。
- 擲骰、勝負停留與增援節奏是否接近原版。
- 統計表（包含三項累計欄位）在真實瀏覽器中的排版、窄視窗水平捲動，以及縮短後動畫的實際操作感受。
- 實際音效播放、音量與使用者互動解鎖。
- 瀏覽器存檔下載、檔案選擇讀檔、回放滑桿的完整互動。

目前是**依原版程式中的畫布大小、格距、配色與座標完成的 UI 修改**。Canvas 假物件測試只能驗證程式路徑與幾何，不能證明像素或體驗一致。

## 可重複執行的人工驗收清單

1. 啟動程式，確認白色方形遊戲區、2–8 人選項、START，未開始前 AI 不自行走。
2. START 後預覽棋盤，NO 換圖，YES 開始；確認下方橫向玩家數字是最大連通數。
3. 選己方兩顆以上的領土，確認黑底紅邊；再點來源取消；點相鄰敵地開始戰鬥。
4. 核對畫面上的骰子點數總和與戰鬥結果，觀察停頓與來源留一顆的變化。
5. End turn 確認增援逐顆呈現，滿八顆不再增加，預備骰留存。
6. 將兩名玩家設為 human，用兩視窗分別選座位，確認非當前玩家不能操作。
7. 所有人類陣營淘汰時確認 GAME OVER；WATCH 繼續觀戰；最終贏家顯示正確。
8. 存檔、走幾步、讀檔，確認返回相同局面且 AI 暫停；再繼續。
9. 打開紀錄，首尾局面與本局一致；退出紀錄不倒轉正在進行的權威狀態。
10. 同時開原版，逐項核對 SPEC 的 U01–U09；未通過項目應列出具體差異再修正。
11. 核對畫布外統計表：每位玩家的領土數、骰子數、最大連通與預備骰；收到結果即更新，不等待動畫；淘汰後保留該列，回放時跟隨所選步數。
12. 實玩較快的預設動畫，確認仍能看清戰鬥結果，並在設定中調整各段時間。
13. 核對消滅數在攻擊成功／防守成功後加到正確玩家；增加數在實際部署增援時更新。存讀檔及回放首尾保持累計，開新局歸零。

在這份清單完成前，不應把目前版本描述為「已完全還原原版介面」。

14. 在設定中選 original 控制器與 original 地圖，產生新地圖，確認原版 AI 自動操作；再以 classic 舊檔還原確認棋盤不變。
