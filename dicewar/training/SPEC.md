# 訓練系統 0.2.0：實作契約

日期：2026-09-17。此資料夾是可選的 PyTorch 訓練系統；不改 dicewars.py 的規則、預設 AI 或單檔執行能力。第一版只承諾可執行、可重現、可保存的訓練基準，不承諾模型已經比原版 AI 強。

## 目標與資料邊界

- 模型從隨機權重開始，預設 `opponents.mode="builtin"`。每個新局的每個對手座位獨立按 original／heuristic／random 三種權重抽選，預設 1:1:1，允許同類重複，整局固定。內建 AI 沿用遊戲預設策略參數，每個座位有獨立 `random.Random`。對手動作不當示範或標籤；PPO 只學習模型自己的決策與回報。
- 可另開實驗選擇 `mode="self_play"`，使用模型自己的凍結版本／歷史版本作對手。兩模式都不把對手類型、版本、既有策略分數或私有 RNG 提供給神經網路。
- 目標是指定正式 max_steps/max_turns 上限內獲勝的機率。勝利 reward=1，確定落敗、淘汰或正式超時 reward=0；正式超時仍記 truncated，不偽造勝者。gamma 固定 1，不另外偏好快速獲勝。
- observation encoder 使用 owners、dice、adjacency、stock、turn_order、players、territory_count、steps/turns 和其上限、合法動作。不得使用 seed、RNG、幾何、既有策略分數、累計戰績或對手模型版本作為神經網路輸入。
- 相對玩家 0 是觀察者，其餘按 turn_order 循環排列，包含淘汰者。補齊最多 8 位。領土 9 維 = owner one-hot 8 維 + dice/8。玩家槽 3 維 = 存在、存活、stock/64。全局 4 維 = P/8、N/64、剩餘 steps/max_steps、剩餘 turns/max_turns。
- 候選為全部合法 action（0 在首位），對每個候選輸出 logit；不能按勝率篩選。原始 action ID 只作映射，不能作為數值特徵。

## 模型與收集

- 可調寬度及層數的 GNN，預設 128 維、4 層；殘差與 LayerNorm、鄰居訊息彙整、全圖平均 pooling。共享 encoder 配攻擊／end-turn／value 三個頭；無 dropout 或 BatchNorm。value 為線性輸出。
- 每場一位學習者，座位輪換／隨機；其餘座位的內建 AI 類型或模型版本在整場固定。只有學習者自己的選擇進入 PPO buffer。
- LearnerArena.step 從一次學習者動作前進到同一位玩家下次可決策，或其結果已確定。玩家淘汰可提前結束該玩家軌跡，不等於引擎整場 terminated。
- 收集端使用多個獨立環境交錯執行，第一版是單程序 CPU，不能宣稱已實現跨程序平行或 GPU 加速。
- 收集每批時模型凍結；批次切段停在玩家決策邊界，bootstrap 舊 value，保留局面跨更新。正式上限則 reward=0 且不 bootstrap。GAE 不跨玩家、對局或收集切段。
- Builtin 模式不生成神經網路對手池。Self_play 模式的池起初放入隨機初始化模型，之後依 FIFO 保留最近 pool_size 個快照；每個對手分別以 latest_opponent_probability 選當前凍結版本，否則從池均勻抽，池為空時用當前版本。初始版本也會被輪替。
- `self_play.num_envs` 與 `snapshot_interval` 在兩模式均有效；`latest_opponent_probability`、`pool_size` 只影響 self_play。snapshot_interval 在 builtin 只控制具編號 checkpoint 的保存，不建立模型對手池。
- Rollout 與 outcome 記錄 `opponents`，按座位保存 `{kind}`，神經網路對手另有 `version`。舊 `opponent_versions` 欄位只含神經網路座位；builtin 時為空。這些是管理資料，不是 observation 特徵。

## 損失與保存

- gamma=1；delta = reward + (1-player_terminal)*next_old_value - old_value。
- 同一環境及對局內反向計算 GAE(lambda)；每批末尾不接下一批 advantage。value target = unnormalized advantage + old_value。
- PPO clipped policy loss + value_coefficient*MSE - entropy_coefficient*entropy；actor 及 advantage 正規化排除只有一個合法候選的列，value 使用所有列。
- 記錄 loss、KL、entropy、clip fraction、梯度／參數改變、學習者與總引擎步數、已確定玩家結果及超時；短試跑不能當成學會遊戲。
- Checkpoint 包含模型、Adam、訓練設定與對手模式、收集器（所有環境、座位、對手類型／設定／RNG 或神經網路權重、episode 序號）、Python 與 Torch RNG、更新序號；self_play 另保存歷史池。保存於完成更新的批次邊界。續訓核對 Python/Torch 完整版本與引擎 SHA，版本不同會拒絕，推論載入不受此限制；不保證跨硬體位元相同。
- 新訓練 checkpoint 格式為 2。格式 1 缺少 opponents 設定時明確補成 self_play，以保持舊續訓語義；既有對手 RNG 與模型版本必須保留。`--resume` 不接受同時指定新設定，也不能默默換對手模式。新 builtin 訓練須新開 run，本版不提供 warm-start 旗標。
- Torch 載入使用 weights_only=True，資料限定 tensor／基本型別，不自訂物件反序列化。輸出目錄防覆蓋；續訓另建新輸出目錄並明確記錄父 checkpoint。

## 驗收

有意義的驗證包括：無資訊洩漏、相對玩家及領土重編號一致、候選 padding、合法抽樣與 log-prob 重算、同玩家 next-observation、淘汰／正式超時／rollout 邊界、GAE 手算例、有限 loss 與實際參數更新、完整 checkpoint 精確續訓、獨立評測／外部 AI HTTP 接入。正式評測使用不同地圖種子並輪換座位；checkpoint、資料、設定與驗收紀錄分開保存。
