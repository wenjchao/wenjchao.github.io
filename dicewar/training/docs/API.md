# 訓練 API 與資料契約

版本：training 0.2.0，encoder 1，訓練 checkpoint 2（可讀取 1）。規範以 [SPEC.md](../SPEC.md) 與實作為準；遊戲原有 API 見 [docs/API.md](../../docs/API.md)。本文件描述訓練資料夾新增的 Python 介面，不變更 `dicewars.py` 的規則、HTTP API、預設 AI 或單檔遊玩方式。

## 1. 三個資料邊界

| 邊界 | 傳入 | 傳出 |
|---|---|---|
| 遊戲 → 模型編碼器 | 公開 observation | 領土、相鄰關係、公開全局資料及合法候選 |
| 模型 → 遊戲 | observation 經模型推論 | 原有整數 `action_id` |
| 收集器 → PPO | 學習者逐次決策、舊機率、舊估值、結果 | 更新後的權重與診斷數值 |

Env 的 `snapshot()` 含 seed、RNG 及繪圖資料，只供保存與還原。不能把 snapshot 或整份 HTTP `/api/state` 當成模型 input。網頁端的訓練模型仍是原本的 `external` 控制器。

## 2. 地圖 input：先描述資料，再轉成 tensor

以 5 塊領土 A、B、C、D、E 為例，編號為 0、1、2、3、4：

| 領土 | 擁有者 | 骰子 | 鄰居 |
|---|---:|---:|---|
| A / 0 | 0 | 4 | B、D |
| B / 1 | 1 | 2 | A、C、D、E |
| C / 2 | 1 | 5 | B、E |
| D / 3 | 0 | 1 | A、B |
| E / 4 | 2 | 3 | B、C |

`owners[i]` 與 `dice[i]` 是領土 i 的可變狀態；`adjacency[i][j]` 是固定相鄰關係，相鄰為 1，否則 0。矩陣必須對稱、對角線為 0。攻下領土會改主人和骰子，不會改相鄰關係。

下面是可交給 encoder 的最小示例；實際 Env observation 還有其他欄位：

```python
observation = {
    "player_id": 0,
    "current_player": 0,
    "players": 3,
    "territory_count": 5,
    "owners": [0, 1, 1, 0, 2],
    "dice": [4, 2, 5, 1, 3],
    "adjacency": [
        [0, 1, 0, 1, 0],
        [1, 0, 1, 1, 1],
        [0, 1, 0, 0, 1],
        [1, 1, 0, 0, 0],
        [0, 1, 1, 0, 0],
    ],
    "stock": [0, 2, 1],
    "turn_order": [1, 2, 0],
    "steps": 0,
    "turns": 0,
    "max_steps": 100,
    "max_turns": 50,
    "legal_actions": [0, 2],
}
```

此例 0 代表結束回合，2 代表 A 攻擊 B。D 只有一顆骰，不能攻擊；A 不能攻擊己方 D，亦不能直接攻擊不相鄰的 C、E。沒有按勝率進一步刪除候選。

### 2.1 相對玩家編號

編碼器把觀察者放在相對槽 0，其他玩家沿本局 `turn_order` 循環排列。

```text
turn_order = [2, 0, 3, 1]
player_id  = 3

相對槽      0  1  2  3
絕對玩家    3  1  2  0
```

玩家淘汰後仍保留其槽位，`alive` 改成 0；不能每次只將存活者重新排列。最多 8 位，不存在的槽補零。回傳的 `action_id` 使用原有領土 ID，不使用相對玩家槽編碼。

原 Env observation 的 `features` 使用另一種 `(player_id+k) % P` 排法。訓練 encoder **不使用那個欄位**，而是按本節契約重新產生特徵。

### 2.2 `encode_observation(observation) -> dict`

位置：[encoding.py](../encoding.py)。輸出未補齊的 Python 數字列表，不需 PyTorch 即可呼叫。

| 欄位 | 尺寸 | 順序與意義 |
|---|---|---|
| `nodes` | N × 9 | 前 8 格是相對擁有者 one-hot，第 9 格是 dice/8 |
| `adjacency` | N × N | 相鄰 1.0，否則 0.0 |
| `node_mask` | N | 每格 True |
| `context` | 28 | 下表所列公開全局資訊 |
| `pairs` | K × 2 | 攻擊為 `[source, target]`，結束回合為 `[-1, -1]` |
| `action_mask` | K | 每格 True；是候選遮罩，不是原 Env 的 N²+1 遮罩 |
| `action_ids` | K | 所有合法原生 action ID，升序排列，0 在第一格 |

固定 28 維 `context` 的欄位順序如下。這是將先前設計中的「8 × 3 玩家資料」及「4 維全局資料」合成一條向量：

| 索引 | 意義 |
|---|---|
| `3*k`，k = 0..7 | 相對槽 k 是否存在，0 或 1 |
| `3*k+1` | 該玩家是否仍有領土，0 或 1 |
| `3*k+2` | 該玩家預備骰 / 64 |
| 24 | players / 8 |
| 25 | territory_count / 64 |
| 26 | `(max_steps - steps) / max_steps` |
| 27 | `(max_turns - turns) / max_turns` |

不存在的玩家槽三格均為零；已淘汰但存在的玩家，前兩格為 `[1, 0]`，預備骰仍取公開狀態的實際值。

編碼器只讀 `player_id, players, territory_count, owners, dice, stock, turn_order, adjacency, steps, turns, max_steps, max_turns, legal_actions`。不讀座標、形狀、顏色、累計戰績、seed、RNG、對手模型版本、既有 AI 評分或勝率。

`current_player` 並未成為數值特徵。正常 actor input 必須已在觀察者的決策邊界；合法候選由 Env 提供。encoder 驗證基本尺寸、ID、相鄰矩陣和候選格式，不替代遊戲引擎的完整合法性判定。

### 2.3 `batch_observations(observations, device="cpu") -> dict`

將一批原始 observation 編碼並補齊。B 是批次大小；N 是該批最大領土數；K 是該批最大候選數，最少為 1。

| Tensor | Shape | dtype | Padding |
|---|---|---|---|
| `nodes` | `[B, N, 9]` | float32 | 0 |
| `adjacency` | `[B, N, N]` | float32 | 0 |
| `node_mask` | `[B, N]` | bool | False |
| `context` | `[B, 28]` | float32 | 玩家空槽已於編碼時補零 |
| `pairs` | `[B, K, 2]` | int64 | `[-1, -1]` |
| `action_mask` | `[B, K]` | bool | False |
| `action_ids` | `[B, K]` | int64 | -1 |

結束回合和 padding 都可能有 `pairs=[-1,-1]`，必須以 `action_mask` 區分。Padding 不是合法動作。

終局或非當前玩家的 observation 可以有零個候選；它們可編碼供 value 計算，但不可抽樣動作。空 observation 批次會被拒絕。

## 3. 模型與玩家 API

位置：[model.py](../model.py)。

```python
model = GraphPolicy(hidden_size=128, layers=4)
output = model(batch_observations([observation]))

output["logits"]  # float32 [B, K]
output["value"]   # float32 [B]
model.architecture  # {"hidden_size": 128, "layers": 4}
```

每個真實候選各有一個 logit；padding 是 `-inf`。`action_ids` 只供呼叫端把候選索引映射回遊戲動作，模型不將其整數值當特徵。攻擊的來源與目標索引用來取對應領土表示，不作數值大小比較。

對合法候選做 softmax 得到機率；若全部候選均無效，只能取 value，不能建立動作抽樣。

`value` 是沒有 sigmoid／clamp 的線性標量。訓練目標是預期最終獎勵，但輸出暫時超過 0..1 並不違反介面；它不能直接宣稱為已校準的勝率。

```python
agent = NeuralAgent(model, greedy=False)
decision = agent.sample(observation)
# {
#     "action_id": int,      # 給 Env.step 的原生 ID
#     "action_index": int,   # 該觀察候選陣列中的位置
#     "log_prob": float,     # 當時 policy 對該動作的 log probability
#     "value": float,
# }

action = agent.act(observation)  # 只回傳 action_id
```

`greedy=False` 依模型分布抽樣，使用全局 CPU Torch RNG；訓練收集採此模式。`greedy=True` 選最高分候選，供評測或遊玩。Greedy 模式回傳的 log_prob 仍是該候選在模型分布下的值，不能把這種資料直接當成原本的隨機策略 PPO 收集結果。

`sample()` 不回傳模型版本。`policy_version` 和對手版本由收集器記錄在 metadata，不能加入網路 input。

## 4. `LearnerArena`：同一位玩家的時間軸

位置：[arena.py](../arena.py)。

```python
from dicewars import make_agent

arena = LearnerArena(
    game_config={
        "players": 3, "territories": 12, "map_style": "original",
        "max_turns": 2000, "max_steps": 30000,
    },
    learner_seat=0,
    opponents={1: make_agent("original", seed=456),
               2: make_agent("heuristic", seed=789)},
    seed=123,
    episode_id=7,
)
```

`game_config` 不得另含 seed；`opponents` 必須恰好包含所有非學習者座位，各物件提供 `act(observation) -> int`。Builtin 訓練由 Collector 為每個座位抽選 original／heuristic／random，使用引擎預設策略參數及獨立 RNG；self_play 則提供本場固定的 `NeuralAgent`。兩種模式都不會於學習者更新權重時更換這場對手。上例直接指定兩個內建對手，抽樣流程在 Collector 層。

建構時已建立 Env，並執行排在學習者之前的對手動作，直到學習者能行動、被淘汰或引擎結束。因此建構後要先查 `arena.done`，不能假設一定會有第一個學習者動作。

| 公開成員 | 契約 |
|---|---|
| `env` | 底層 DiceWarsEnv，供收集器／保存層使用，不直接交給模型 |
| `learner_seat` | 學習者絕對玩家 ID |
| `opponents` | 本場座位 → Agent 對應 |
| `episode_id` | 收集器分配的對局識別；同一收集器內不重複 |
| `done` | 引擎結束，或學習者已無領土 |
| `observation` | 學習者目前可決策的獨立 observation；done 時為 None |
| `engine_steps` | 引擎自開局起已執行的全部動作數，包含對手 |
| `outcome()` | 結果已確定時回傳下述 metadata；否則 ValueError |
| `step(action_id)` | 一個學習者動作加必要的對手動作，直到下一個學習者邊界 |

`step()` 的回傳：

```python
{
    "next_observation": {...},  # 玩家結束時為 None
    "reward": 0.0,              # 只有學習者獲勝時為 1.0
    "player_terminal": False,   # 這位學習者的結果是否已確定
    "episode_terminated": False,
    "episode_truncated": False,
    "engine_steps": 3,          # 這一次 step 執行的引擎動作數增量
    "info": {"learner_event": {...}, "outcome": None},
    "outcome": None,            # 玩家結束時為下述字典
}
```

`outcome()` 的回傳：

```python
{
    "episode_id": 7,
    "learner_seat": 0,
    "seed": 123,                # 紀錄 metadata，不是 policy input
    "outcome": "loss",         # "win" / "loss" / "truncated"
    "winner": None,             # 沿用引擎；早期淘汰不偽造全局勝者
    "engine_steps": 24,
    "terminated": False,
    "truncated": False,
    "opponents": {"1": {"kind": "original"}, "2": {"kind": "heuristic"}},
}
```

學習者被淘汰後立即停止此 arena，所以 `player_terminal=True` 並不代表 `episode_terminated=True`。若淘汰與正式上限在同一步發生，outcome 是已確定的 loss，並保留引擎的 truncated=True。

非法學習者動作由原 Env 在更動局面或消耗 RNG 前拒絕。對手實作自己拋錯屬程式錯誤；arena 不會回滾先前已接受的學習者動作。

## 5. 收集資料與 PPO API

每筆 buffer row 保存目前 observation、當時的完整合法候選、選擇及舊機率、舊 value、上述 arena transition。至少需要：

```text
episode_id, learner_seat,
observation, candidate_action_ids, action_id, action_index,
old_log_prob, old_value,
next_observation, reward, player_terminal,
episode_terminated, episode_truncated,
policy_version, opponents, opponent_versions
```

metadata 與 observation 分開保存。正式模型 input 仍通過固定 encoder 白名單；即使紀錄含 seed 或版本，也不會自動進模型。

Trainer 產生的 `opponents` 是以字串座位 ID 為 key 的名單，每個值為 `{"kind":"original"}`、`{"kind":"heuristic"}`、`{"kind":"random"}` 或 `{"kind":"neural","version":整數}`。對手種類在該局固定；outcome 也提供相同名單。`policy_version` 仍是學習者版本；相容欄位 `opponent_versions` 只列神經網路對手座位，builtin 模式為 `{}`，不能用它判斷沒有對手。

`training.arena.opponent_metadata(agent)` 是模組函式，產生上述種類描述。直接用 LearnerArena 傳入未設定 version 的 NeuralAgent 時，neural 的 version 可為 None；任意自訂 Agent 的 kind 為 `custom`，可對戰但不支援 checkpoint。內建種類採精確型別辨識，不將改寫過行為的子類別悄悄保存成原版策略。

位置：[ppo.py](../ppo.py)：

```python
advantages, value_targets = compute_gae(
    rewards, values, next_values, terminals, trajectory_ids,
    gae_lambda=0.99,
)

prepare_targets(model, records, gae_lambda=0.99, chunk_size=128)
metrics = update_policy(model, optimizer, records, config["ppo"])
```

- `compute_gae` 接受等長陣列；trajectory ID 必須可作字典 key。第一版 gamma 固定 1。
- `prepare_targets` 在權重尚未更新時，為非終止的下一個玩家局面計算舊 value，原地新增 `next_old_value, advantage, value_target, rollout_cut`。
- 同一 trajectory 的最後一筆若仍未結束，`rollout_cut=True`。切段的 delta 使用 next_old_value，但 GAE 不接下一批的 advantage。
- `update_policy` 會先建立上述目標，再做設定輪數的 PPO 更新；在更新時核對重新編碼的候選與保存清單完全一致。
- 模型與 optimizer 是傳入的既有物件，會被更新。records 也會補上訓練目標，不應假設函式完全無副作用。
- 只有一個候選的列不進 actor loss、entropy 或 advantage 正規化，但仍進 value loss。所有列均保留於紀錄。

回傳 metrics 包含 `policy_loss, value_loss, entropy, approx_kl, clip_fraction, grad_norm, optimizer_steps, kl_early_stop, samples, policy_samples, reward_sum, parameter_max_change`。它們是訓練診斷，不能取代獨立勝率評測。

### 5.1 `Collector`

位置：[collector.py](../collector.py)。

```python
collector = Collector(validated_config)
records, summary = collector.collect(
    model, history, policy_version=0, steps=4096,
)
saved_collector = collector.state_dict()
restored_collector = Collector.from_state_dict(validated_config, saved_collector)
```

`validated_config["opponents"]["mode"]` 決定對手建立方式：

- `builtin`：每局每個對手座位獨立按 `original_weight`、`heuristic_weight`、`random_weight` 正規化後抽一類，預設三者等機率。允許重複類型，各座位另抽獨立 RNG seed，整局固定類型與策略設定。Trainer 不建立神經網路 history 池。
- `self_play`：`history` 是模型快照列表，每筆 `{version: int, model: state_dict}`。每個對手以 `latest_opponent_probability` 選這批目前模型，否則從 history 均勻抽樣，空池使用目前模型。對手版本必須是非負整數並唯一識別該權重；同版本可共用凍結模型。池按 FIFO 保留最近 `pool_size` 個快照，初始隨機模型也會被輪替。

`steps` 是想收集的學習者 transition 筆數。回傳 summary 包含 `outcomes, learner_steps, engine_steps, wins, losses, truncated`。結果數不一定等於 samples，因為一場有多個決策，且可能在學習者行動前就結束。

Collector 保留尚未結束的 arena、下一個輪詢槽、全局遞增 episode ID、自己的 Python RNG 與累計步數。下一批模型更新後，既有 arena 的對手保持原類型／版本；新開場次才重新抽對手。保存格式為 2、可讀舊格式 1。神經網路對手的共用權重合併為 models 表；內建對手直接保存各自的類型、策略設定與 RNG，不占用神經網路 models 表。

還原神經網路對手時要求 `model_key == str(version)` 且該 key 存在於 models 表；內建對手依 kind 還原對應 Agent、RNG 及適用設定。現存 arena 的 episode ID 必須是互不重複的非負整數，`next_episode` 必須大於全部現存 ID。這些檢查防止載入錯誤對手，或讓兩場對局的 GAE 被同一識別誤串接。

### 5.2 `Trainer`

位置：[train.py](../train.py)。

```python
trainer = Trainer(partial_config)
metrics, records, outcomes = trainer.train_update()
payload = trainer.checkpoint()
save_checkpoint(path, payload)
continued = Trainer.resume(load_checkpoint(path))
```

Trainer 驗證完整設定、建立 CPU 模型及 Adam、設置 deterministic algorithms、初始化 Python/Torch RNG。`train_update()` 同步完成一批收集與 PPO 更新，再增加 update 序號；只有 self_play 按設定更新歷史對手池。命令列入口在兩模式均按 `snapshot_interval` 保存具編號 checkpoint。

`checkpoint()` 是訓練狀態 payload；格式版本由 `save_checkpoint()` 補入。`resume()` 需要完整的 optimizer、collector、history、RNG，並核對 `dicewars.py` 的 SHA-256、Python 版本（含修訂版）及 Torch 完整版本字串與保存值一致；不符合時拒絕續訓。推論載入不套用這項續訓版本門檻，仍須符合 encoder、模型架構及權重契約。

訓練入口將設定、manifest、metrics、玩家 outcome、可選壓縮 rollout 及 checkpoint 分開保存。命令列 `--updates` 表示本次新增幾次更新，續訓也相同；續訓沿用已保存設定及對手模式，不接受同時傳入 `--config`。原本的 self_play checkpoint 不會因新版預設是 builtin 而改模式；要改為 builtin 須新開 run，本版沒有 warm-start 選項。

## 6. 保存與還原

### 6.1 Arena 狀態

```python
state = arena.state_dict()
restored = LearnerArena.from_state_dict(state)
```

格式為 `dicewars-learner-arena`、version 2，可讀取只含神經網路對手的舊 version 1。內容包含 Env snapshot、learner_seat、episode_id，以及逐座位對手資料：

| 對手 kind | 保存資料 |
|---|---|
| `original`、`random` | `seat, kind, rng_state` |
| `heuristic` | `seat, kind, rng_state, heuristic_config` |
| `neural` | 座位、kind、架構、CPU 權重 tensor、greedy 與適用的 version |

內建 Agent 的 RNG 是該座位自己的 `random.Random`；還原設定與狀態後延續下一次抽樣。`state_dict()` 複製神經網路權重，後續改原模型不會回寫保存值。僅上述已知 Agent 支援保存；任意自訂 Agent 不假設可序列化。

還原直接讀 Env snapshot，不生成新地圖、不執行動作。建構神經網路時暫存並還原 Torch RNG，避免隨機初始化消耗收集器下一次抽樣的 RNG。全局 policy RNG 由整份訓練 checkpoint 保存一次，不是每個 arena 各存一份。

### 6.2 完整訓練 checkpoint

位置：[checkpoint.py](../checkpoint.py)：

```python
save_checkpoint(path, payload)
data = load_checkpoint(path)
```

格式為 `dicewars-training`，checkpoint version 2、encoder version 1，另記 training version。`save_checkpoint` 先寫 `.partial`、flush/fsync，然後原子替換目標檔。它是既有輸出目錄內的保存工具；建立新 run 的防覆蓋檢查由訓練入口負責。

內容只使用 tensors、字串、數字、布林、None、列表／tuple／字典，不直接序列化 Env、Agent 或 model 物件。載入明確使用 `torch.load(..., map_location="cpu", weights_only=True)`，檢查格式、encoder 版本、設定及更新序號。

舊 checkpoint version 1 仍可載入；若 config 缺 `opponents`，明確加入 `mode="self_play"` 再驗證，以維持舊訓練的對手語義。新版 version 2 必須包含明確的 opponents 設定，缺失即拒絕。升級不會重新抽既有對手、重置其 RNG，或將舊自我對弈改成混合內建 AI。

完整續訓還需要模型、Adam 狀態、對手池、所有 arena、收集器計數與排程位置，以及 Python/Torch RNG。僅有推論權重不等於可精確續訓。保存點是一次 PPO 更新完成後的批次邊界；也會在開跑前保存初始狀態。跨 Python／Torch 版本拒絕續訓；版本一致亦不額外承諾跨硬體或後端逐位元一致。

## 7. 設定驗證與執行範圍

`validate_config(partial_dict)` 深拷貝預設設定再套用已知欄位；未知欄位會被拒絕。`load_config(path=None)` 讀 JSON，None 使用預設。完整預設及範圍見 [config.py](../config.py)。

主要預設為 6 人／30 領土、GNN 128 維／4 層、16 個 arena、每批 4,096 學習者 transitions、PPO 4 epochs、minibatch 256。對手模式預設 builtin，三種內建 AI 權重均為 1。`num_envs=16` 表示單程序交錯執行 16 個獨立局面，不代表 16 個平行 worker；訓練入口使用 CPU。

模型 API 的 batch 工具有 device 參數，並不代表整個收集／更新／保存流程已支援 GPU 訓練。原本的遊戲仍只需要 Python 標準函式庫；PyTorch 是訓練資料夾的可選依賴。
