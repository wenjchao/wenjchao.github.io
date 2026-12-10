# 版本紀錄

## 2026-09-17 — 可選訓練系統 0.2.0

- 新訓練預設改為 builtin 混合對手：每局每個對手座位獨立按權重抽選 original／heuristic／random，預設 1:1:1，允許同類重複，整局固定；內建對手沿用遊戲預設策略參數，各自保留獨立 RNG。
- 模型仍從隨機權重開始，只以自己的動作、舊機率／估值及勝負回報更新 PPO；沒有模仿對手動作或把既有策略評分加入 input。保留可選 `opponents.mode="self_play"`。
- 新增對手模式及三種非負權重設定；builtin 不建立神經網路對手池。`self_play.num_envs`、`snapshot_interval` 兩模式均有效，latest probability／pool size 只影響 self_play。Default 與 smoke 明確指定 builtin。
- Rollout 與 outcome 新增逐座位 `opponents` 名單，記錄 kind、神經網路對手才另含 version；相容欄位 `opponent_versions` 只含神經網路座位。
- 訓練 checkpoint、arena、collector 新保存格式均為 2，支援舊格式 1。舊 checkpoint 缺對手設定時明確補 self_play，保存既有對手與 RNG；`--resume` 不默默切換模式。要改為混合內建 AI 須新開 run，本版不新增 warm-start 選項。
- 遊戲版本、HTTP API、遊戲存檔及內建 AI 演算法均不變。更新訓練規格、API、設計、參數與維護入口；新增驗收另記 [VALIDATION.md](VALIDATION.md)，不覆寫 0.1.0 的歷史實跑證據。

## 2026-09-17 — 可選訓練系統 0.1.0

- 新增 `training/`：GNN、公開觀察編碼、逐玩家軌跡、多環境交錯收集、固定模型對手池、GAE 與 masked PPO。
- 隨機初始化、自我對戰；勝利 1，其餘確定結果 0，正式超時另列，gamma 固定 1。既有 original/heuristic/random 只用於評測。
- 提供獨立 Python 3.12 / PyTorch 環境、設定與啟動腳本、完整 checkpoint 續訓、壓縮決策資料、獨立評測，以及可交還人類的 external 模型客戶端。
- 規格、架構／損失推導、輸入輸出 API、參數與測試放在訓練資料夾。驗收見 [VALIDATION.md](VALIDATION.md)。短試跑不代表已驗證模型強度。
- 遊戲仍是 0.3.1、HTTP API 1.4.0、遊戲存檔格式 1；沒有修改 `dicewars.py`、內建 AI 或遊戲畫面。訓練 checkpoint 為獨立格式 1，不是遊戲的 SessionSave。

## 0.3.1 — 2026-09-11

- 設定新增「套用選手到本局」：固定陣營可在人類、原版／策略／隨機 AI 和外部 AI 之間互換，不重新生成棋盤或跳過回合。
- HTTP API 1.4.0 新增 POST /api/controllers，整批原子套用，保留規則狀態、統計、每座位 RNG、暫停與動畫等待。game_id 不變，實際變更提高 revision；舊指令以 409 拒絕。
- 存檔格式保持 1，新增 controller_history；舊檔缺少此欄時建立起始紀錄，讀檔驗證歷史及最後控制器清單。人類／AI 使用相同權威環境，內建 AI 算法不變。
- ObservationEnvelope 新增所查詢玩家的 controller；外部 AI 範例交還人類後停止代走，再切回 external 時恢復。模型觀察結構不變。
- 新增換人、無效請求、競爭指令、存檔延續與前端按鈕測試；更新規格、參數、架構、AI、API 與產生的 OpenAPI。

## 0.3.0 — 2026-09-11

- 新增 original／原版 AI，保留原碼排名標籤交換、40% 篩選、同骰數與候選亂數順序。heuristic 行為與預設控制器不變。
- 新增 lost_dice／被消滅骰子數，含進攻與防守損失，舊 Session 從完整紀錄補算。API 升至 1.3.0，存檔維持格式 1。
- 新預設 original 地圖採原版區域生成及中心定位；為固定 N 與連通性重抽，classic/island 保留。相同 seed 的新局若未指定樣式，棋盤會因新預設而不同；舊存檔不變。
- 設定／POST new 新增地圖樣式選項，原版 AI 可逐玩家選擇。
- 骰子改為深色圓角、分陣營骰面、14 px 堆疊；領土改為整區填色，修除內部格縫。戰鬥攻守先後擲入、彈跳及陰影，仍沿用 250/180 ms 的短節奏。
- 新增原碼產生的 72 組 AI 及 12 組地圖參考測例、60 張固定 N 地圖驗證與本地 Canvas 圖形預覽。實際瀏覽器驗收仍受工具政策阻擋。

## 0.2.1 — 2026-09-11

- 即時統計新增「消滅骰子數」及「增加骰子數」，從開局累計，包含成功防守摧毀的骰子，增加數只計實際部署的增援。
- Env、Python 觀察與 HTTP API 1.2.0 新增 destroyed_dice/gained_dice；兩項不影響內建 AI、動作編碼、特徵維度或 RNG。
- 舊 v1 SessionSave 從完整動作紀錄補算；原有累計欄位會驗證重播一致性。舊單獨 EnvSnapshot 無歷史時，缺失計數自載入點起算。
- 回放同步重建兩項累計；窄視窗可橫向捲動統計表。

## 0.2.0 — 2026-09-11

這次修正 0.1 介面偏離原版、參數寫死與維護文件不足的問題。

後續依使用者回饋：

- 在畫布外恢復各玩家統計表：領土數、骰子數、最大連通數、預備骰和狀態。收到最新局面就更新數字，不等待動畫；回放跟隨所選步數，保留淘汰玩家。
- 預設擲骰／結果停留由 650／450 ms 縮短為 250／180 ms；每顆增援由 70 縮短為 25 ms，AI 決策間隔由 450 縮短為 200 ms。明確保存的舊設定仍原樣載入。

主要改版內容：

- 遊戲區改為 840×840 白色畫布、原版八色、彩色立體堆疊骰子、下方玩家列。
- 加入 title → preview → playing 流程，START／Play this board?／YES／NO／End turn；AI 不在預覽時自動走。
- 來源使用黑底紅邊；再點來源取消；額外 AI 控制移出遊戲區。
- 加入真實結果的擲骰動畫、結果停頓、逐顆增援與本地合成音效；節奏可調，不影響 Env RNG。
- 新預設 classic 地圖按核心擴張＋外圈的方式形成不規則連通領土；保留舊 island 生成器。
- HeuristicConfig 明確公開 9 個 AI 參數；PresentationConfig 公開 6 個顯示／節奏參數。
- 新增 JSON 設定、CLI 優先覆蓋、--print-config、設定保存與修改紀錄。
- HTTP API 1.1.0 新增 GET/POST config、POST start、GET openapi.json；new 預設先進入 preview，可用 preview=false 直接開始。
- 新增 SPEC、ARCHITECTURE、PARAMETERS、AI、API、OpenAPI、驗收紀錄、範例與契約測試。
- JavaScript 改為有分段與註解的可讀程式，移除原本壓在幾行的維護障礙。

### 相容性

- `DiceWarsEnv` 原有位置參數不變，map_style 新增於最後；舊合法動作編碼不變。
- **相同 seed 的新局預設棋盤會改變**，因 map_style 預設改成 classic；需要 0.1 起始棋盤時指定 map_style="island"。
- 環境存檔仍為格式 1；缺少 map_style 的舊檔視為 island，使用已保存棋盤與 RNG，不重新生成。
- Session 舊檔缺少新設定時補相容預設；仍須通過完整動作回放。
- 外部客戶端應確認 phase=playing。使用 POST new 的舊客戶端可加 preview=false，或之後 POST start。
- 這不是原版 AI 移植；heuristic 預設算法保持 0.1 評分方式，現在可調並有完整文件。
- 未宣稱像素完全一致；尚未完成的視覺驗收見 VALIDATION.md。

## 0.1 — 首次本地實作

提供基本規則、啟發式／隨機 AI、HTML 畫面、存檔、回放、HTTP 介面及無畫面对戰。介面採了未經要求的深色儀表板；缺少正式規格、完整參數與算法文件，不作為「已完成原版還原」的基準。
