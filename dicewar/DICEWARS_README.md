# Dice Wars 本地版 0.3.1

`dicewars.py` 是唯一執行時必要檔案，使用 Python 3.9+ 標準函式庫。離線遊玩，不需帳號、外部資源或第三方套件。

## 啟動

macOS 可直接在 Finder 雙擊同資料夾的 `啟動Dicewar.command`，自動開啟瀏覽器。遊玩時保留終端機視窗，按 Ctrl+C 結束；關閉前請先在遊戲內存檔。

也可以在終端機執行：

```sh
python3 dicewars.py
```

Windows 可用 `py dicewars.py`。保持終端機開啟，Ctrl+C 關閉。若自動開啟失敗，使用終端機印出的本機網址。原先已啟動的舊程序不會自動載入新程式；請存檔後關閉並重新啟動。

選玩家數 → START → 預覽地圖 → YES 開始／NO 換圖。點來源領土，再點相鄰敵地攻擊，End turn 補充骰子並換人。完整玩法在畫面下方按鈕。

本版將遊戲區改回原版式白底、八色、立體骰子與下方玩家列；額外功能放在畫布外。這是獨立繪製，不是原版資產的逐像素複製。已驗證與未驗證項目見驗收紀錄。

遊戲區下方保留各玩家統計表，列出領土數、骰子數、消滅骰子數、被消滅骰子數、增加骰子數、最大連通數與預備骰。消滅數含攻擊及防守摧毀的敵方骰子，被消滅數計己方戰鬥損失；增加數只累計實際部署的增援，不含開局骰子。收到對局更新就立即更新數字，不等待動畫；回放時隨所選步數更新，舊對局存檔會從完整紀錄補算。預設戰鬥動畫縮短為 0.43 秒；可在「設定 / AI → 節奏與顯示」調整各段時間。

中途換人：**設定 / AI → 選擇各玩家的人類／AI → 套用選手到本局**。可換成原版 AI、策略 AI、隨機 AI 或外部 AI，也能交還人類。保留領土、骰子、回合、統計及存檔紀錄。AI 原本若暫停，換人後按「繼續 AI」才會自動行動；人類仍可操作。若此視窗限定只操作某位玩家，可在畫布下方改為操作所有人類玩家。

新版預設為 original 地圖樣式；設定中可選回 classic 或 island。圓角骰子、配色、14 像素堆疊間距及攻守先後擲入已按原碼調整，仍屬獨立繪製。玩家數與地圖選項在產生新地圖時套用，既有存檔保留原棋盤。

## 文件入口

| 文件 | 回答的問題 |
|---|---|
| [功能規格](docs/SPEC.md) | 要做什麼、規則、原版差異、怎樣才算完成？ |
| [架構](docs/ARCHITECTURE.md) | 哪些類別負責什麼，資料和控制怎麼流動？ |
| [完整參數表](docs/PARAMETERS.md) | 每個參數的預設、範圍、調法與生效時機？ |
| [AI 演算法](docs/AI.md) | 現在的 AI 如何算勝率、選擇動作，哪些事情沒做？ |
| [Python／HTTP API](docs/API.md) | 方法、欄位、型別、端點、錯誤、版本契約？ |
| [OpenAPI JSON](docs/openapi.json) | 給工具與客戶端使用的 HTTP 契約 |
| [驗收紀錄](docs/VALIDATION.md) | 真的測過什麼？還有哪些未確認？ |
| [版本差異](docs/CHANGELOG.md) | 升級後哪些行為改變、舊檔是否相容？ |
| [AI 訓練專區](training/README.md) | 如何從隨機權重訓練 GNN、評測、續訓及接入遊戲？ |

## 設定與 AI 接入

```sh
python3 dicewars.py --config examples/default.json
python3 dicewars.py --config examples/original.json
python3 dicewars.py --config examples/cautious.json --print-config
python3 dicewars.py --headless --players 4 --games 100 --workers 4 --seed 100 --output results.json
```

[default.json](examples/default.json) 列出全部公開 JSON 設定；[cautious.json](examples/cautious.json) 示範調整策略。CLI 明確旗標優先於設定檔。地圖／玩家參數在新局生效；AI 與顯示參數也能在畫面設定中即時調整。

「設定 / AI」可選 original（原版 AI）、heuristic（策略 AI）、random（隨機 AI）。原版 AI 依原網頁的篩選與隨機選擇；策略 AI 用精確勝率與加權評分。兩者都不是已訓練模型。把自己的控制器實作為 `act(observation) -> int`，即可使用同一個規則引擎。

```python
from dicewars import DiceWarsEnv, HeuristicAgent

env = DiceWarsEnv(players=4, seed=42)
agents = [HeuristicAgent(seed=100+p) for p in range(4)]
while not env.done:
    p = env.current_player
    result = env.step(agents[p].act(env.observe(p)), player_id=p)
```

[自我對戰範例](examples/self_play.py) 示範不同策略與逐玩家軌跡；[外部 AI 範例](examples/external_agent.py) 控制指定 external 玩家，也處理過期局面重試。兩者均不是模型訓練算法。

`training/` 另提供可選的 GNN + PPO 訓練系統 0.2.0，有獨立 Python 3.12 / PyTorch 環境、規格、API、參數與測試。模型從隨機權重開始，預設每局為每個對手座位獨立、等機率抽選原版／策略／隨機 AI，整局固定；只用模型自己的決策與勝負學習，不模仿對手動作。也可另開 `self_play` 實驗，與自身歷史版本對戰。保存的模型可透過 external 座位使用。入門見 [training/README.md](training/README.md)。遊戲本身仍不需要第三方套件。

訓練續訓保留存檔的對手模式；舊自我對弈 checkpoint 不會因新版預設改變而切換內建對手。要嘗試混合內建 AI，使用新版 default／smoke 設定建立新 run。

## 保存與多人

畫面提供存檔／讀檔／紀錄回看。關閉不會自動存檔。對局保存包含 RNG、配置和完整 action 紀錄；讀檔前驗證重現，還原後暫停內建 AI。

同機可設定多個 human，各視窗可選只操作某位玩家；external 等待自己的 Python 客戶端。只有輪到的玩家能操作。本版只綁定 loopback，沒有跨電腦服務或玩家身分驗證。

管理 State／snapshot 含可預測 RNG 的資訊，不要交給模型；正常模型只使用 `observe()` 或 HTTP observation 子物件。

## 維護驗證

```sh
python3 dicewars.py --self-test
python3 -m unittest discover -s tests -v
python3 dicewars.py --export-openapi docs/openapi.json
node tests/test_ui.cjs
```

最後一項僅為開發用前端邏輯檢查，需要 Node；遊玩不需要 Node。前端邏輯測試不能替代實際視覺驗收。

此資料夾位於網站儲存庫，但 GitHub Pages 不能執行 Python 後端。本地執行不需發布，這次沒有部署或推送。
