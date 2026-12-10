# 程式架構與維護邊界

版本 0.3.1。規則要求見 [SPEC.md](SPEC.md)，對外契約見 [API.md](API.md)。

## 目錄與唯一來源

```text
dicewar/
  dicewars.py                 唯一執行時檔案
  DICEWARS_README.md           使用入口
  docs/
    SPEC.md                   功能與驗收規格
    ARCHITECTURE.md            本文件
    PARAMETERS.md             所有公開參數、範圍與套用時機
    AI.md                     演算法、公式、限制及 RNG
    API.md                    Python 與 HTTP 契約
    openapi.json              由 openapi_document() 匯出，不手改
    VALIDATION.md             已通過與尚未通過的驗收
    CHANGELOG.md              版本差異與相容性
  examples/                   設定與可執行 AI 客戶端
  tests/                      額外契約／設定／前端邏輯測試
  training/                   可選 GNN + PPO；獨立依賴、規格與 API
```

使用者仍可單獨帶走 `dicewars.py` 執行。將來若放棄單檔要求，可依下列責任切成模組；現在不需要先引進打包器。

## Python 責任分層

| 符號 | 責任 | 不負責 |
|---|---|---|
| `HeuristicConfig`, `PresentationConfig` | 不可變、已驗證的公開設定 | 不更動遊戲 |
| `make_board`, `make_island_board` | 幾何、中心與相鄰圖；固定 N | 玩家政策、擲骰 |
| `original_map_regions`, `make_original_board` | 原版單次區域生成；固定 N 與連通重抽 | 初始軍隊分配或原網頁 RNG |
| `DiceWarsEnv` | 權威規則狀態、合法動作、單步轉移、觀察、快照與驗證 | UI、網路、睡眠、模型 |
| `win_probability` | 骰子總和分布的精確勝率；快取 | 不取隨機數 |
| `RandomAgent`, `HeuristicAgent` | 接收 observation，產生 action | 不接觸 Env 或 snapshot |
| `OriginalAgent`, `make_agent` | 原版決策及統一控制器建構；Session／讀檔／headless 共用 | 不修正原版排名規則，不使用 heuristic 權重 |
| `RewardAdapter` | 訓練專用獎勵回呼，保留核心規則 | 不保存模型或回呼 |
| `Session` | 多客戶端序列化、控制器、對局 phase、revision、紀錄、讀檔 | 不重算另一套戰鬥規則 |
| `openapi_document` | HTTP 機器可讀契約，設定預設值取自 dataclass | 不啟動伺服器 |
| `handler_for` | HTTP 輸入／輸出、loopback 檢查、錯誤轉換 | 不代替 Env 判斷攻擊 |
| `HTML` | 可讀的內嵌 HTML／CSS／JS；向量畫面與本地操作 | 不決定真實勝負 |
| `run_episode` | 無畫面的一場自我對戰；可被程序池呼叫 | 不提供模型訓練算法 |
| `main` | 解析設定與 CLI、模式分派、伺服器生命週期 | 不包含規則捷徑 |
| `self_test` | 無外部套件的基礎行為測試 | 不宣稱已完成 UI 視覺驗收 |

## 資料流

```mermaid
flowchart LR
    UI[瀏覽器] --> HTTP[HTTP handler]
    EXT[外部 AI 程式] --> HTTP
    HTTP --> S[Session + RLock]
    S --> E[DiceWarsEnv]
    S --> A[內建 Agent]
    A -->|action| S
    E -->|observation / event| S
    S -->|State JSON| HTTP
    TRAIN[Python 訓練迴圈] --> E
    E -->|逐玩家結果| TRAIN
```

訓練迴圈直接呼叫 Env，因此不需 Session、HTTP 或瀏覽器。這條路徑沒有動畫等待時間。`run_episode` 的每個工作程序建立自己的環境與 Agent；跨程序不共享可變遊戲狀態。

可選的 `training/` 使用自身的 `LearnerArena → Collector → GAE/PPO → Trainer` 路徑，直接重用 Env，不使用 `run_episode` 的程序池。第一版是單程序 CPU、多環境交錯；encoder、GNN、checkpoint、評測與遊戲接入各自分離。詳細介面與資料流見 [訓練 API](../training/docs/API.md)、[訓練設計](../training/docs/DESIGN.md)。訓練模組可依賴 PyTorch，反向依賴被禁止：`dicewars.py` 不 import training。

訓練 0.2.0 由 `opponents.mode` 決定對手來源：預設 builtin，每局每座位獨立按權重抽選原版／策略／隨機 AI（預設等機率、可重複），各自保存遊戲預設策略設定與 RNG；self_play 才建立神經網路歷史對手池。兩模式都只收集學習者自己的決策來更新 PPO，對手動作不是標籤。對手名單屬紀錄 metadata，不能進 encoder 的公開輸入白名單。

訓練 checkpoint、arena 與 collector 新格式為 2，可讀舊格式 1。完整舊 checkpoint 缺少 opponents 時明確以 self_play 補齊；`--resume` 保留保存的模式、既有對手與 RNG，不套用新訓練的 builtin 預設。兩模式仍共享交錯環境與 checkpoint 保存間隔，但 builtin 不生成神經網路對手池。這些保存格式與遊戲的 SessionSave 格式 1 分開。

## 核心資料與不變量

- `board.cells[i]`：領土 i 的 axial 六角座標集合，每格只屬於一區。
- `board.centers[i]`：必須是該領土的一個格，用於畫骰子。
- `board.neighbors[i]`：排序、無重複、對稱，且須與幾何邊界吻合。
- `owners[i]`, `dice[i]`：同為長度 N，分別是絕對玩家 ID 與 1–8 骰子數。
- `stock[p]`：長度 P、0–64。
- `destroyed_dice[p]`、`gained_dice[p]`：長度 P 的非負累計整數，由 step() 在戰鬥或增援結算時更新；reset() 歸零。消滅合計不超過 8×steps，增加合計不超過 64×turns。
- `order`：0..P-1 的排列；`cursor` 指向目前位置，不是玩家 ID。
- `turns`：已結束的玩家回合數。`steps`：已提交的決策數。`round`：回合順序繞回次數加 1。
- `terminated` 與 `truncated` 不同時為真；只有 terminated 才有 winner。

Geometry 不影響戰鬥隨機性；Env 的 `validate()` 驗證快照格式與跨欄位不變量。資料 ID 在一局中不變，畫面才將 ID + 1 顯示給人類。

## 隨機性與搜尋

初始化 RNG = `random.Random(seed)`；規則 RNG = `random.Random(seed ^ 0xD1CEBEEF)`；內建玩家 p 的 RNG 種子 = `seed+p+1`。

回傳的 observation 是獨立資料副本。Agent 不能藉修改它更動 Env。`snapshot()` 包含未來可預測的 RNG 狀態，僅供保存／診斷；不提供給模型。

`clone()` 精確複製真實 RNG，適合除錯重現。公平的蒙地卡羅搜尋應從公開局面另建立獨立隨機抽樣分支；直接用真實 RNG 搜尋可能偷看未來。此版沒有隱藏地替使用者提供不洩漏資訊的 MCTS adapter。

## 多客戶端與原子性

`POST /api/controllers` 是 Session 層的控制器替換，不呼叫 Env.step/reset。先驗證固定 P 的完整清單，再為改動的座位建立 Agent 並移交原 RNG 狀態，最後一次提交 controllers、agents 與 controller_history。未改座位保留原 Agent。所有現有內建 Agent 除設定與 RNG 外無持久策略記憶；未來加入有記憶的 Agent 時，須另定義其轉移與保存契約。外部模型狀態由外部程序管理。瀏覽器收到清單變更會清除來源選取及淘汰觀戰旗標，依最新控制器判斷能否操作；既有 seatOwner 本視窗限制保留。

controller_history 起始於 initial.steps，每次實際換人追加 `{step, controllers}`；同 step 的順序由陣列保留，沒有改動則不增加 revision。保存／載入保留此歷史並檢查順序、玩家數、型別及最後清單一致性。舊 v1 存檔缺失時建立相容起始紀錄。

HTTP 修改請求在 Session 的 `RLock` 中檢查 game_id/revision，再更動狀態。兩個基於相同 revision 的合法動作競爭，第一個成功會提高 revision，第二個得到 409。GET 在鎖內取得一致快照。

`/api/tick` 不一定修改：暫停、未開始、已終局、當前非內建 AI、節奏間隔尚未到，都回傳原狀。成功 action、新對局、start、load、control、config patch 及實際控制器變更提高 revision。

權威環境立即結算；瀏覽器只延後呈現。Session 另保留 `next_bot_at` 避免多視窗讓內建 AI 跳過動畫節奏，但外部 AI 與直接 Env 路徑不受動畫鎖阻擋。快速外部動作導致觀察跨過多步時，前端直接同步最新局面，不杜撰漏掉的動畫。

## UI 內部責任

內嵌 JS 按註解分六段：傳輸與狀態、地圖幾何、立體骰子、動畫、額外設定、紀錄回放。

`live` 是最近收到的權威快照；`animation.before` 是顯示用舊觀察；`replay.observation` 是回看用局面。三者不互相寫入。`selected` 僅是本視窗選取狀態。

戰鬥畫面使用事件內真實 `attack_rolls/defense_rolls` 顯示結果。動畫的暫時骰面與合成音效不消耗環境 RNG。地圖上的骰面只是圖示。

畫布外的統計表由 `syncControls()` 呼叫 `renderStatistics(current())`，`playerStatistics()` 做唯讀統計。收到 State 或切換回放步數時同步更新 DOM，不依賴 `draw()` 或 animation.before；戰鬥、增援仍可播放，但不能把表格倒退到動畫前的數字。遊玩使用 live.observation，回放使用 replay.observation。它不提交 action 或修改環境。API 的 `State.stats` 仍是即時權威狀態的統計，契約不變。

## 保存相容性

0.3 新增 lost_dice，同樣由 Env.step() 更新並經 observe/stats/snapshot 提供；總和上限為 8×steps。舊 SessionSave 缺少時使用完整重播補算，單獨舊快照從載入點起算。舊存檔保留 map_style 與原始棋盤，已存的 classic/island 不轉成 original。新對局可在 POST new 指定 map_style，先建構驗證成功才替換。

畫布以閉合領土輪廓填色，避免逐格填色產生接縫。original 樣式按底格定位；classic/island 保留原先適配方式。roundedFace/cube/stack 是獨立繪製的骰子：八組深色材質、點數與 14 px 堆疊間距；drawBattle 在既有 roll_ms 內先攻方再守方，加入位移、彈跳與陰影。這些幾何與視覺亂數不更動 Env RNG。

環境格式 VERSION=1 不變。0.2 新增 `config.map_style`；舊檔缺少此欄時正規化為 island，保留舊棋盤及 RNG。Session 新增 heuristic、presentation、phase、configuration_history；舊檔缺少時使用原先相容預設／playing。完整回放仍須重現。

0.2.1 增加 destroyed_dice/gained_dice，Env 的 observe、stats、snapshot 都提供唯讀副本或整數值。前端直接讀累計值，不從最後 8 筆 history 推測；回放則從 initial 的累計值逐筆加上事件貢獻。舊 SessionSave 缺少計數時，Session.load() 使用已驗證的完整重播結果補回，再比較完整快照；保留舊規則狀態及 RNG。單獨的舊 EnvSnapshot 無歷史可補算，缺失計數從載入點開始。

程式不承諾任意舊 Python 版本與未來 Python 版本永遠具有相同 RNG 實作；正式實驗應記錄 Python 版本與程式版本。

## 變更流程

1. 先修改相關規格／參數／API，明確寫出相容性影響。
2. 修改唯一實作來源；不手改產生出的 OpenAPI。
3. 加入能抓到行為退化的測試；不只檢查同一個函式回傳自己的值。
4. 執行 `python3 dicewars.py --self-test`、`python3 -m unittest discover -s tests -v`。
5. API 改動後執行 `python3 dicewars.py --export-openapi docs/openapi.json`，確認契約測試通過。
6. UI 改動必須更新視覺驗收紀錄；沒有實際看過時明確標示未驗證。
7. 更新 CHANGELOG，不以測試場數代替規格或架構文件。
