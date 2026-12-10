# Python 與 HTTP API

應用程式 0.3.1，HTTP API 1.4.0，環境快照版本 1。此介面是自訂回合制多玩家 API，不是 Gymnasium 或 PettingZoo。

HTTP 的機器可讀契約是 [openapi.json](openapi.json)。它由 `openapi_document()` 產生，執行中也可 `GET /api/openapi.json` 取得。

## 1. Python：DiceWarsEnv

```python
DiceWarsEnv(
    players: int = 6,
    territories: int = 30,
    seed: int | None = None,
    max_turns: int = 2000,
    max_steps: int = 30000,
    map_style: str = "original",
)
```

上面是文件型別表示；執行檔相容 Python 3.9，不使用必須 Python 3.10 才能執行的 union 註記。參數範圍見 [PARAMETERS.md](PARAMETERS.md)。建構時就建立可玩的環境；不需額外 start。

| 公開成員 | 輸入 | 回傳 / 行為 |
|---|---|---|
| reset(seed=None) | 合法 seed 或 None | 新局的目前玩家 Observation；None 產生新種子 |
| observe(player_id=None) | 0..P-1，None=當前玩家 | 獨立的 Observation 字典 |
| legal_actions(player_id=None) | 同上 | 整數動作列表；非當前或終局時 [] |
| step(action, player_id=None) | action 整數；可顯式指定當前玩家 | StepResult 字典；非法或錯誤回合先拋 ValueError，不改局面／RNG |
| attack_id(source,target) | 兩個合法領土索引 | 1+source*N+target；只編碼，不保證該攻擊合法 |
| decode_action(action) | 0..N² | 0→None；其餘→(source,target)，仍需合法性檢查 |
| largest_cluster(player_id, owners=None) | 玩家 ID，可選另份 owners | 最大連通領土數；演算法以地圖相鄰圖搜尋 |
| stats() | 無 | 長度 P 的統計列表 |
| snapshot() | 無 | 完整 EnvSnapshot，含 RNG；**不是政策輸入** |
| from_snapshot(data) | EnvSnapshot 字典，classmethod | 新環境，先驗證各項不變量；不執行地圖生成 |
| clone() | 無 | 獨立且 RNG 相同的環境 |
| validate() | 無 | 通過回傳 None，失敗拋 ValueError；格式缺漏可能拋 KeyError/TypeError |
| current_player | 唯讀 property | 當前絕對玩家 ID |
| done | 唯讀 property | terminated or truncated |
| action_count | 唯讀 property | 1+N² |

內部 owners、dice、order、rng 等屬維護／診斷狀態。正常玩家透過 step() 操作；直接修改內部陣列會繞過驗證，不是穩定的控制 API。

### 動作編碼

```text
0                         結束回合
1 + source * N + target    攻擊
```

Python 與 HTTP 的 ID 全部從 0 開始；畫面顯示 ID+1。型別要求為真正的 Python int；bool 不被接受為整數動作。N 改變時編碼跟著改變。

### Observation：全部欄位

| 欄位 | 型別 / 尺寸 | 語意 |
|---|---|---|
| player_id | int | 這份觀察所屬玩家 |
| current_player | int | 真正輪到的玩家 |
| players | int | P |
| territory_count | int | N |
| owners | int[N] | 絕對擁有者 ID |
| dice | int[N] | 每區 1–8 顆 |
| stock | int[P] | 預備骰 0–64 |
| destroyed_dice | int[P] >=0 | 累計消滅的敵方骰子；包含攻擊獲勝和成功防守 |
| lost_dice | int[P] >=0 | 累計己方在進攻或防守中被消滅的骰子 |
| gained_dice | int[P] >=0 | 累計實際部署到領土的增援，不含開局分配與尚未部署的預備骰 |
| neighbors | list[int][N] | 對称相鄰圖，各列排序 |
| adjacency | int[N][N] | 0/1 相鄰矩陣 |
| features | float[N][P+1] | 前 P 欄為相對玩家擁有者 one-hot；最後骰數/8 |
| turn_order | int[P] | 本局固定先後順序，包含已淘汰玩家 |
| round | int >=1 | 順序繞回計數 |
| turns | int >=0 | 已結束的玩家回合數 |
| steps | int >=0 | 已執行動作數 |
| max_turns, max_steps | int | 截斷上限 |
| legal_actions | list[int] | 該觀察玩家現在可送的動作 |
| action_mask | int[1+N²] | 0/1 合法遮罩 |
| terminated, truncated | bool | 終局旗標，不同時為真 |
| winner | int or null | 只在 terminated 時有值 |

features 的擁有者欄 k 表示絕對玩家 `(player_id+k)%P`，不是依名次或陣營強弱排序。觀察不含 seed、幾何圖形、RNG 或上一步 event；若訓練模型需要過去軌跡，應自行記錄 step result。

非當前玩家的狀態仍可讀，但 legal_actions=[]、mask 全為 0。當前玩家尚存活且未終局時，0 永遠是合法動作。

### StepResult

```python
{
    "observation": {...},      # 動作後當前玩家的觀察，可能仍是同一人
    "rewards": [0.0, ...],     # 長度 P，絕對玩家順序
    "terminated": False,
    "truncated": False,
    "info": {...},             # 下述 Event
}
```

終局 winner 得 +1，其他玩家 -1；中途、非終局淘汰與截斷都為 0。想修改時使用 RewardAdapter，而非修改規則。

### Event 與 HistoryEvent

兩種 Event 共有 `type`、`player`、`step`、`action`、`eliminated`（本步新淘汰的玩家 ID 陣列）。

| type | 額外必要欄位 |
|---|---|
| attack | source, target, defender: int；attack_rolls, defense_rolls: list[int 1..6]；won: bool |
| end_turn | reinforcement: int；placed: list[[territory_id, count]]，依領土 ID 排序 |

placed 是增援的每區加總，不保留逐顆抽樣時的排序。瀏覽器可依這份加總逐顆顯示，但不得聲稱它是原始抽樣順序。

Session 的 HistoryEvent 在上述欄位外加入動作後的 current_player、round、turns、stock、winner、terminated、truncated。`last_event` 是原始 Event；`history` 是 HistoryEvent。

### Stat

`{id, territories, dice, destroyed_dice, lost_dice, gained_dice, cluster, stock, alive}`。territories 是總領土數，dice 是目前領土上的總骰子數，cluster 才是最大連通數。三者不可混用。

destroyed_dice 與 gained_dice 是該玩家的累計顆數，定義見 [SPEC.md](SPEC.md)。攻擊成功時，攻方消滅數加守方擲骰顆數；失敗或平手時，守方消滅數加攻方擲骰顆數減 1。增加數為該玩家所有 end_turn 的 placed 顆數合計。累計值由 Env.step() 更新；不會因讀取或輪詢重複計分，亦不影響既有 features 的 N×(P+1) 維度。

lost_dice 為累計己方戰鬥損失：進攻失敗為攻方骰數減 1；防守失敗為守地全部骰數。它也出現在 Observation、Stat 及 EnvSnapshot。

EnvSnapshot 同時保存這三個 int[P] 陣列。v1 輸入允許缺少：單獨 EnvSnapshot 無動作歷史可追溯，缺失的計數自載入點從 0 累計；舊 SessionSave 有完整 history，載入時從 initial 重播補算缺失欄位。已提供的數值仍需與重播完全一致，不會靜默覆寫錯誤數字。原有 action 編碼、Event 欄位和 RNG 行為不變。

## 2. Python：Agent 與 RewardAdapter

```python
OriginalAgent(seed=None).act(observation) -> int
RandomAgent(seed=None).act(observation) -> int
HeuristicAgent(seed=None, config=None).act(observation) -> int
HeuristicConfig(**parameters)
PresentationConfig(**parameters)
RewardAdapter(env, reward_fn)
```

HeuristicAgent 的 config 接受 HeuristicConfig 或同欄位 dict；None 使用預設。act 只應在有合法動作時呼叫，否則 ValueError。

RewardAdapter.step(action, player_id=None) 先執行 Env.step，再把 `(previous_observation, action, copied_result)` 傳給回呼，並以回呼返回的 P 個有限數值取代 rewards。其他屬性／方法轉交 Env。回呼未序列化，報錯不會回滾已結算動作。

`Session` 是畫面服務的協調層，不是訓練環境 adapter。其 `command(path,payload)` 與 HTTP 使用相同指令；直接訓練應選 Env，避免動畫節奏與管理欄位。

## 3. HTTP 通則

基底例：`http://127.0.0.1:8765`，請使用終端機實際印出的埠。

- 只有 loopback；不開放 CORS；Host 必須是 localhost/127.0.0.1 加實際埠。
- 有 Origin 時只接受相同本地來源；沒有 Origin 的本機 Python 程式可呼叫。
- POST 必須使用 `Content-Type: application/json`，body 為 JSON object，最多 16 MiB。
- 所有 POST 都需 `game_id: string`、`revision: integer`。取最新 State 或 ObservationEnvelope 中的值，不能自己假設 revision+1。
- 所有成功 POST 回傳完整 State。GET config 不是 State，所以沒有 revision。
- 400 回 `{error: string}`：錯誤型別、範圍、非法動作、錯誤玩家、預覽尚未開始等。
- 409 回 `{error: string}`：game_id 或 revision 過期。重讀局面，重新決策；不要盲目重送舊動作。
- 不保證 error 字串穩定，客戶端應依狀態碼處理。未列出的 GET 回 404；未知 POST 指令目前回 400。
- 沒有玩家密碼或 seat token。本機受信任程式可以送任一 human/external 座位的合法指令；不是公開多人服務。

## 4. HTTP 端點

| 方法與路徑 | 請求（POST 都另加 game_id/revision） | 回傳 |
|---|---|---|
| GET /api/state | 無 | State |
| GET /api/observation?player=N | N 選填，省略為目前玩家 | ObservationEnvelope |
| GET /api/config | 無 | 有效 Config（含 app/api version） |
| GET /api/openapi.json | 無 | OpenAPI 3.1 文件 |
| GET /api/save | 無 | SessionSave，下載檔名 dicewars-save.json |
| POST /api/action | player_id:int, action:int | State；目前座位須為 human/external 且 phase=playing |
| POST /api/tick | delay_ms:int 選填，預設450，80–5000 | State；至多走一個內建 AI 動作，也可能不變 |
| POST /api/control | paused:bool | State；只管內建 AI |
| POST /api/controllers | controllers:list[str] 必填，長度必須等於本局玩家數 | State；原子切換選手，保留局面／game_id／RNG／paused |
| POST /api/new | controllers:list[str] 必填；seed:null/int；territories:int 預設30；map_style:original/classic/island 選填；preview:bool 預設true | 新 State，game_id 換新，revision 提高 |
| POST /api/start | 無其他欄位 | 預覽進入 playing；不重抽棋盤與順序 |
| POST /api/config | heuristic:partial object、presentation:partial object，皆選填 | 驗證後更新；不重設 Agent RNG；下一步生效 |
| POST /api/load | session:SessionSave | 驗證回放後替換；新 game_id，paused=true |

POST new 未指定 map_style 時沿用目前樣式；指定後只在新棋盤生效。max_turns、max_steps、AI 與顯示設定仍沿用 Session；要用不同規則上限，啟動新環境／程序。preview=false 是 API 直接開始的選項；畫面使用 preview=true。

Config patch 及 controllers 指令拒絕未知頂層欄位，設定物件也拒絕未知欄位。其他指令的未知頂層欄位目前會被忽略，不應依賴它們產生效果。

### 同一局換人

取得 GET /api/state 後，複製 `controllers`，修改欲更換玩家的索引，再送 `POST /api/controllers`，附該 State 的 game_id/revision。例如兩人局的 `controllers: ["human", "original"]` 讓玩家 1 由人操作、玩家 2 使用原版 AI。

整批驗證成功才替換 Agent。各座位沿用自己的 RNG 狀態，切回先前演算法也不重新設種子。實際改動提高 revision 一次；相同清單回傳原 State，不新增歷史或提高 revision。此操作不算遊戲步數，不推進回合、不執行動作、不改 paused 或動畫等待。下一個 tick 或 action 按新控制器判斷；其他客戶端的舊請求得到 409，必須讀取新 State 重新判斷，不能自動重送。換人與動作競爭時依 Session 鎖順序結算，已成功的動作不撤回。

可在 title／preview／playing／終局使用；終局或已淘汰陣營不會因此恢復遊戲。API 仍是可信任本機客戶端共用，human/external 沒有帳號或獨占座位認領。

### State 外層

```text
game_id, revision, phase, config, seed, controllers, paused,
board, observation, stats, history, last_event
```

phase=title/preview/playing。board 是完整繪圖／相鄰資料。history 只包含最後 8 筆；完整紀錄用 GET save。管理 State 含 seed，**外部模型請只吃 observation 子物件**。

### ObservationEnvelope

```json
{
  "game_id": "伺服器產生的識別碼",
  "revision": 3,
  "phase": "playing",
  "controller": "external",
  "observation": {}
}
```

以上 observation 在真實回傳中有前述全部欄位。controller 是所查詢玩家的目前控制器，與 observation 和 revision 在同一把鎖內取得。Session 處於 preview 時底層 Env 的 action_mask 仍描述規則合法性；客戶端還必須確認 phase=playing，才能送 action。外部 AI 應同時確認 controller=external，在交還人類時停止送動作；該欄屬 Session 管理資料，不加入模型的 observation。

### 一次外部 AI 決策

```python
message = get("/api/observation?player=0")
o = message["observation"]
if message["phase"] == "playing" and message["controller"] == "external" and o["legal_actions"]:
    result = post("/api/action", {
        "game_id": message["game_id"],
        "revision": message["revision"],
        "player_id": 0,
        "action": agent.act(o),
    })
```

完整可執行範例見 [external_agent.py](../examples/external_agent.py)。新局可能使用同一個網址，必須依 game_id 重建每局策略記憶。HTTP 200 不代表換人，應看新 observation.current_player。

## 5. 保存資料契約

EnvSnapshot 包含 version、config、seed、board、owners、dice、stock、destroyed_dice、lost_dice、gained_dice、order、cursor、turns、round、steps、winner、terminated、truncated、last_event、rng_state。

SessionSave 另包 format="dicewars-session"、version=1、game_id、revision、phase、controllers、controller_history、paused、heuristic、presentation、configuration_history、environment、initial、history、agent_rng。

controller_history 是非空陣列，每筆 `{step, controllers}` 使用完整控制器清單。首筆 step 等於 initial.steps，後續 step 單調不減且不超過 environment.steps；同一步可多次換人，依陣列順序生效。最後一筆須等於目前 controllers。step=k 的改動發生於第 k 個動作完成後、下一個動作之前。它是操作者紀錄，不重播或驗證 Agent 的決策，也不包含外部模型私有狀態。舊 v1 輸入缺少此欄時建立一筆 `{step: initial.steps, controllers: 已存清單}`；不能據此推知舊版未記錄的人工改動。非法歷史會拒絕整份存檔，保留目前對局。

configuration_history 的每筆是 `{step, heuristic, presentation}`。它記錄設定生效時的步數，並不重播 Agent 推論；動作回放使用已記錄的 action 驗證規則 RNG。批次 CLI 輸出只包含實驗設定、每局 winner/steps/turns/truncated 等統計，不等同 SessionSave，也不能拿來讀檔。

read/load 錯誤會保留原對局；普通 action 錯誤不消耗 RNG。`RewardAdapter` 回呼錯誤屬訓練層，遵循前述不同語意。
