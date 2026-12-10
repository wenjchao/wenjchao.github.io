# 參數與設定契約

版本 0.3.1。機器可讀型別來自 `HeuristicConfig`、`PresentationConfig` 和 [openapi.json](openapi.json)。

## 設定載入與優先順序

```sh
python3 dicewars.py --config examples/default.json
python3 dicewars.py --config examples/default.json --players 4 --controllers human,heuristic,random,external
python3 dicewars.py --config examples/default.json --print-config
```

JSON 只接受 `game`、`controllers`、`heuristic`、`presentation` 四個頂層區塊，未知名稱會被拒絕。缺少欄位採預設值。順序為：**內建預設 < JSON < 明確命令列旗標**。AI 和顯示參數使用 JSON、Python dataclass，或畫面設定；沒有為每一個權重另外設一個 CLI 旗標。

`--print-config` 顯示合併後設定，不建立地圖或啟動伺服器。seed=null 表示啟動時產生種子。開始後 `GET /api/config` 回傳有效設定與實際 seed。

`--load` 的保存內容為還原依據，會覆蓋該局的玩家、地圖、AI 設定等；CLI 不會悄悄改寫已保存對局的規則或 RNG。

## game 區塊

| 參數 / CLI | 預設 | 範圍與型別 | UI | 套用時機 / 影響 |
|---|---:|---|---|---|
| players / --players | 6 | 整數 2–8 | 可調 | 新局；改變模型玩家特徵維度 |
| territories / --territories | 30 | 整數 players–64 | 可調 | 新局；動作空間 1+N²、相鄰矩陣 N×N |
| seed / --seed | null | null 或整數 0–9,007,199,254,740,991 | 可調 | 新局；初始化與環境 RNG；不進 observation |
| map_style / --map-style | original | original / classic / island | 可調 | 新局；畫面或 POST new 可指定，舊棋盤不會重建 |
| max_turns / --max-turns | 2000 | 整數 1–1,000,000 | 唯讀設定摘要 | 新環境；已結束玩家回合數上限 |
| max_steps / --max-steps | 30000 | 整數 1–10,000,000 | 唯讀設定摘要 | 新環境；攻擊與結束回合都算一個 step |

territories 必須至少等於 players；設定彼此不相容時拒絕，不自動猜測。未指定 players 而指定 controllers 時，由 controllers 長度推得玩家數。

## controllers 區塊 / --controllers

JSON 是長度 P 的字串陣列，CLI 是逗號分隔字串。值為 human、original、heuristic、random、external。

畫面版預設 `[human, heuristic, ...]`；無畫面 CLI 預設全部 heuristic。headless CLI 接受 original/random/heuristic；自訂模型請直接匯入 Env。兩個 human 不需要共用同一個控制器；每個陣營仍獨立。

中途換人：開啟「設定 / AI」，選擇各陣營控制器，再按「套用選手到本局」。對應 `POST /api/controllers`，必須送長度等於本局玩家數的完整陣列；可同時換多個陣營，也可在人類、三種內建 AI 與 external 間互換。保留棋盤、回合、統計及每個座位的 RNG，變更寫入存檔的 controller_history。不變更 AI 暫停狀態；需要時按「繼續 AI」。玩家數、地圖樣式、領土數與種子仍須產生新地圖；「套用 AI / 顯示」只更新權重與顯示，不提交選手變更。

## heuristic 區塊

以下都是 0.1 版實際寫死的值；0.2 將它們正式變成可驗證、可保存的設定。所有內建 heuristic 玩家共用設定，但各自持有獨立 RNG；Python 直接操作時可給不同 Agent 不同設定。

| 名稱 | 預設 | 範圍 | 精確意義 |
|---|---:|---|---|
| attack_threshold | 0.68 | 數值 [0,1] | 非 8 顆來源的最低攻擊勝率 |
| full_stack_threshold | 0.43 | 數值 [0,1] | 恰有 8 顆來源的最低攻擊勝率 |
| probability_weight | 4.0 | 有限非負數 | 勝率的評分係數 |
| friendly_weight | 0.15 | 有限非負數 | 目標每一個目前己方鄰地的加分 |
| exposure_penalty | 0.1 | 有限非負數 | 來源每個有威脅敵鄰地的扣分 |
| elimination_bonus | 0.8 | 有限非負數 | 目標所屬敵人只剩一塊領土時的加分 |
| full_stack_bonus | 0.25 | 有限非負數 | 來源是 8 顆時的加分 |
| noise | 0.2 | 有限非負數 | 每個合格候選加入 U[0,noise) 擾動；設為 0 移除擾動 |
| exposure_min_dice | 3 | 整數 1–8 | 判定來源附近敵地是否有威脅的最低骰子數 |

布林值不被當作數值接受。NaN、Infinity、未知欄位被拒絕。threshold=0 不代表會攻擊所有目標：仍只選最高分的一個。threshold=1 僅保留必勝攻擊。詳見 [AI.md](AI.md)。

可在畫面或 `POST /api/config` 即時改動；下一次內建 AI 決策生效，不回溯更改已執行動作。保存內容包含目前值及修改發生時的 step。

## presentation 區塊

| 名稱 | 預設 | 範圍 | 作用 |
|---|---:|---|---|
| ai_delay_ms | 200 | 整數 0–5000 | 瀏覽器請求下一個內建 AI 決策前的額外間隔；HTTP tick 最小間隔仍為 80 ms |
| roll_ms | 250 | 整數 0–5000 | 擲骰動畫長度；0 直接顯示結果 |
| hold_ms | 180 | 整數 0–5000 | 真實點數與勝負停留長度 |
| supply_ms | 25 | 整數 0–5000 | 每一顆增援的顯示時間，總長度取決於放置數量 |
| sound | true | boolean | 使用本地合成音效；瀏覽器須先有使用者互動才能播放 |
| show_ids | false | boolean | 顯示地圖領土編號；原版式預設不顯示 |

這些值不改變 Env 的計算結果，也不消耗規則 RNG。無畫面模式不等待任何動畫。`POST /api/tick` 的 delay_ms 與上述 ai_delay_ms 不同：前者是單次請求要求的最小節奏間隔，預設 450，允許 80–5000；瀏覽器會使用 max(80, ai_delay_ms)。

目前預設每次戰鬥為 250 + 180 = 430 ms，原先為 650 + 450 = 1100 ms。畫面「設定 / AI → 節奏與顯示」可即時調整。讀檔保留存檔內的明確設定值，不強制改成新預設。

## 其他 CLI 參數

| 旗標 | 預設 / 型別 | 功能與限制 |
|---|---|---|
| --config | 無 / 路徑 | JSON 設定來源 |
| --print-config | false | 印有效設定並離開 |
| --port | 8765 / 整數 0–65535 | 0 自動選埠；8765 已被佔用時自動改用可用埠，其他指定埠衝突則報錯 |
| --no-browser | false | 啟動伺服器但不自動開網頁 |
| --load | 無 / JSON 路徑 | 還原畫面存檔；不支援搭配 headless |
| --headless | false | 無畫面自我對戰 |
| --games | 10 / 整數 1–1,000,000 | headless 場數；第 i 場 seed=base_seed+i |
| --workers | 1 / 整數 1–128 | headless 工作程序數；不承諾超過 CPU 核數會更快 |
| --output | 無 / 路徑 | headless JSON 統計及逐局結果；畫面版用存檔按鈕 |
| --self-test | false | 跑內建規則測試後離開 |
| --export-openapi | 無 / 路徑 | 匯出契約後離開 |
| --help | — | 顯示命令說明 |

games/workers 不在 JSON 設定檔內，屬於一次執行的排程參數。若要修改它們，使用 CLI。模型的學習率、網路結構、折扣係數、訓練批次量都不屬於此遊戲環境；本版沒有假裝提供這些設定。

## 不公開為可調參數的實作值

畫布 840×840、原版格距 27×18、邊線顏色、骰子向量、classic 核心擴張 8 格與基礎 28×32 底格、特徵骰子數 /8、HTTP 16 MiB 請求上限、loopback 綁定與 UI 24fps 都是實作／相容性常數。它們在相應函式有註解，修改時需同步檢查規格和測試，不能當作已支持的 runtime knobs。
