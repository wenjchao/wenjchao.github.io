# Dice Wars AI 對戰訓練 0.2.0

這是獨立的 **GNN + PPO 訓練程式**。模型從隨機權重開始；預設每局為每個對手座位獨立抽選原版 AI、策略 AI 或隨機 AI，三者各有 1/3 機率，整局固定。模型根據自己的決策與勝負學習，不拿對手動作作標籤，也不把對手的勝率門檻、攻擊評分或連通加分放進模型。另保留可選的 `self_play` 模式，與自己的模型版本對戰。

遊戲仍由上一層的 `dicewars.py` 執行。它不需要 PyTorch；訓練使用 `training/.venv`，不影響原本的遊戲安裝。第一版支援 CPU 單程序，多個遊戲環境交錯收集；尚未實作 GPU、跨程序訓練或訓練面板。

## 第一次試跑

目前這台電腦已建立 Python 3.12 訓練環境。從專案目錄執行：

```sh
cd /Users/wenj/Courses/wenjchao.github.io/dicewar
./training/train.sh --config training/configs/smoke.json --updates 3 --output training/runs/first-test
```

這是三人、12 領土、小模型、每批 128 次學習者決策的流程檢查。3 次更新後自動停止，得到 `training/runs/first-test/latest.pt`。**完成試跑表示資料、梯度與保存流程可用，不表示已學會好的策略。** 同名輸出目錄不覆寫；再次執行請換新名稱，或省略 `--output` 讓程式自動命名。

新電腦先執行 `./training/setup.sh`：有 uv 時使用 uv 建立 Python 3.12 環境，否則使用已安裝的 `python3.12`。沒有 uv 時，也可設定 `TRAINING_PYTHON` 指定 Python 3.12 路徑。首次安裝需要下載套件，之後訓練與遊玩都在本機。`requirements.txt` 固定直接依賴；`requirements-macos-arm64.lock.txt` 記錄本次 Mac 驗證的所有套件版本，其他作業系統未驗證。

## 訓練對手到底是誰

每局隨機挑一個學習座位，其餘座位在 `opponents.mode="builtin"` 下各自按權重抽選 `original`、`heuristic`、`random`。預設權重都是 1，因此等機率；**同局可以重複抽到同一種 AI，不要求三種都出現**。每個座位有獨立亂數狀態，使用遊戲的預設策略參數，整場不換類型。新局會重新抽選。

例如六人局可以抽到「原版、原版、隨機、策略、隨機」作為五位對手。模型只看公開棋盤，不會直接收到這個對手名單；名單寫進訓練紀錄，供分析與重現。Builtin 模式不建立神經網路對手池。

想做自我對弈時，在新實驗設定指定 `{"opponents":{"mode":"self_play"}}`。此模式每個對手有預設 50% 機率用開局時的最新凍結模型，另 50% 從歷史池均勻抽取。每 20 次更新加入一個快照，FIFO 保留最近 8 個；初始隨機模型也會被輪替。兩種模式都只在新局選對手，同局的對手不隨後續更新改變。

只收集指定學習座位的動作來更新參數。結束回合後自動讓其他玩家行動，直到同一位學習者下次決策或結果確定。每批收集時模型參數固定，收完才更新。未完成的遊戲保留到下一批；不把切批誤當作輸掉一局。

目標是正式步數／回合上限內的勝率：勝利 1，確定落敗或正式超時 0，gamma 固定 1。超時仍獨立標示 `truncated`，不偽造勝者。沒有佔地、殺骰或快速結束的額外獎勵。終局獎勵稀疏，這個基準不保證容易學會；需用獨立對戰衡量，不能只看 loss 下降。

## 正式設定與續訓

```sh
./training/train.sh --config training/configs/default.json --updates 100 --output training/runs/experiment-001
./training/train.sh --resume training/runs/experiment-001/latest.pt --updates 100 --output training/runs/experiment-002
```

正式預設為六人、30 領土、128 維四層 GNN、16 個交錯環境，每批 4096 次學習者決策。`--updates` 永遠表示**額外做幾次更新**，不等於遊戲場數或引擎步數。這是可比較的起始配置，不是已調出最佳表現的設定。100 次更新是有界的操作範例，並非保證足夠的訓練量。

設定接受完整或局部 JSON，缺少的欄位取預設，拼錯欄位會拒絕。`default.json` 與 `smoke.json` 都使用 builtin 混合對手；可用三種權重調整出場比例。細節見 [參數表](docs/PARAMETERS.md)。續訓沿用存檔設定，不可同時傳 `--config`。

**舊自我對弈 checkpoint 續訓仍然是自我對弈。** 新版不會因為預設改變而偷偷切換對手。格式 1 缺少 `opponents` 時明確補成 `mode="self_play"`，新版保存為格式 2。要開始混合內建 AI 的實驗，使用 `default.json` 或 `smoke.json` 建立新 run；目前沒有「載入舊權重但更改對手模式」的 warm-start 選項。

Ctrl+C 會停止；從最近完成更新的 `latest.pt` 續訓，尚未完成的批次會重做。完整 checkpoint 包含 Adam、對手模式、未結束對局、每個內建對手的類型／設定／RNG，以及環境與模型亂數狀態；self_play 另保存神經網路對手及歷史池。精確續訓的驗收範圍見 [VALIDATION](../docs/VALIDATION.md)。Python、Torch 版本或引擎 SHA 不同時拒絕續訓，仍可載入作推論。它不是只保存模型權重的重新開始。

## 評測模型

```sh
training/.venv/bin/python -m training.evaluate training/runs/first-test/latest.pt --opponent random --games 60 --seed 1000000 --output training/runs/first-test/eval-random.json
training/.venv/bin/python -m training.evaluate training/runs/first-test/latest.pt --opponent original --games 60 --seed 2000000 --output training/runs/first-test/eval-original.json
```

`--opponent` 也可選 `heuristic`。預設隨機抽樣模型動作，`--greedy` 改成最大 logit；比較模型時須保持一致。預設沿用 checkpoint 的玩家、地圖與正式上限，可用 `--players`、`--territories`、`--max-steps`、`--max-turns` 明確覆寫。小地圖學到的能力不保證能轉移到六人局。

每場固定一位模型玩家，輪換座位；其餘玩家全用指定評測 AI。即使模型先被淘汰，仍跑完整場。報告分列勝、負、超時及各座位成績，勝率分母包含**全部場次**。相同參數／checkpoint／環境與策略種子可重現；這組評測不更新模型。`--torch-seed` 控制獨立策略抽樣，預設 2026。

比較 `initial.pt` 和 `latest.pt` 時使用相同評測設定與種子；再用未用於調參的種子檢查。Builtin 的訓練對手分布固定，但各局組合不同；self_play 的對手版本還會隨訓練改變。訓練亦會在學習者結果確定後提早回收該局，所以訓練勝場比例不能代替這套獨立完整對局評測。

## 在遊戲畫面中使用模型

先正常開啟遊戲，在「設定 / AI」把指定座位改成「外部 AI」，套用到本局並開始遊戲，再啟動客戶端：

```sh
training/.venv/bin/python -m training.play training/runs/first-test/latest.pt --url http://127.0.0.1:8765 --player 0
```

網址請使用遊戲啟動時顯示的實際網址。`--player 0` 是第一位玩家，`1` 是第二位，依此類推。原本的畫面會顯示模型的實際動作。此程序只控制指定的 external 座位；改成人類或開始新局時會停止，之後要使用模型需重新啟動客戶端。`--once` 只做一次決策／等待週期；`--drive-bots` 可在沒有瀏覽器推進時要求內建 AI 前進，仍尊重內建 AI 暫停狀態。外部模型的動作不受內建 AI 的暫停旗標限制。

## 檔案與資料

```text
training/
  SPEC.md                  行為與驗收契約
  configs/                 正式預設／小型試跑設定
  encoding.py              公開觀察 → 圖、玩家與合法候選 tensor
  model.py                 GNN、policy/value、NeuralAgent
  arena.py                 引擎 → 同一玩家的下一次決策
  collector.py             多環境、固定對手、玩家軌跡收集
  ppo.py                   GAE、masked PPO、更新指標
  train.py                 訓練生命週期、日誌與完整續訓
  checkpoint.py            版本化保存與 weights-only 載入
  evaluate.py              獨立完整對局評測
  play.py                  遊戲 HTTP 外部座位客戶端
  config.py                唯一預設值與參數驗證
  docs/                    API、設計理由、參數表
  tests/                   編碼／模型／環境／損失／續訓／HTTP 驗證
  validation/              本次實跑的輕量證據
  runs/                    模型與實驗輸出，忽略 git
  .venv/                   可選訓練依賴，忽略 git
```

每個 run 包含：

| 檔案 | 內容 |
|---|---|
| `config.json` / `manifest.json` | 完整設定、版本、引擎 SHA、目標與續訓來源 |
| `initial.pt` | 此次執行起點；續訓時是父 checkpoint 的狀態 |
| `latest.pt` | 最近完成更新的完整狀態，以暫存檔原子取代 |
| `model-NNNNNN.pt` | 到快照間隔時保留的完整狀態 |
| `metrics.jsonl` | 每批 loss、entropy、KL、clip fraction、梯度、實際參數改變、步數與耗時 |
| `episodes.jsonl` | 已確定的學習者結果、座位、環境種子、對手名單、引擎步數；可包含尚未全局終局的淘汰 |
| `rollouts/update-NNNNNN.jsonl.gz` | 決策前後觀察、全部合法候選、動作／舊機率／value、獎勵、邊界、學習者版本與對手名單、GAE 與 target |

可以關閉 `save_rollouts` 以減少磁碟使用，仍保留 metrics、episodes 與 checkpoint。環境種子／RNG 僅供實驗管理、存檔與重現，**不進入模型輸入**。資料詳細欄位及使用範例見 [API](docs/API.md)，網路、獎勵與損失推導見 [DESIGN](docs/DESIGN.md)。

## 維護與驗證

```sh
training/.venv/bin/python -m unittest discover -s training/tests -v
python3 dicewars.py --self-test
python3 -m unittest discover -s tests -v
```

驗證紀錄見 [VALIDATION](../docs/VALIDATION.md)。現階段的短試跑與小樣本對戰只驗證系統能工作；尚未完成長訓練、超參數比較、跨多個訓練種子的強度評估，亦未宣稱可擊敗原版 AI。
