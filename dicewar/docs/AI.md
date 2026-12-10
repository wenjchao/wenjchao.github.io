# 目前 AI 的演算法

版本 0.3.1。這份文件描述**實際執行的算法**，不是未來訓練計畫。內建 heuristic 是單步啟發式策略；沒有神經網路、搜尋樹、強化學習或可宣稱的最優性。新增的 destroyed_dice/lost_dice/gained_dice 提供給自訂控制器讀取，內建策略的評分不使用這三項累計值。

另有可選的 [GNN + PPO 訓練系統 0.2.0](../training/README.md)，作為 external 控制器使用，沒有更動這裡的三種內建 AI。新訓練預設為每局每個對手座位獨立抽選 original／heuristic／random，權重均為 1，整局固定，可重複類型；對手使用這份文件列出的遊戲預設策略參數及獨立 RNG。模型仍從隨機權重根據自己的決策與回報學習，沒有對手動作標籤、策略分數輸入或模仿損失。另保留可選 self_play 及獨立評測，尚無模型強度保證。模型的輸入與損失見 [訓練設計](../training/docs/DESIGN.md)。

本局可透過設定或 `POST /api/controllers` 在人類與不同 AI 間切換。每個座位持續保存自己的 RNG；交給人類／external 期間內建 Agent 不取亂數，換回內建 AI 延續同一狀態。更換演算法可能有不同的亂數消耗方式，因此不保證與始終使用同一 AI 的對局產生相同行為。既有內建 Agent 沒有需要額外移交的策略記憶；外部模型狀態由其程序管理，不納入本機存檔。換人本身不消耗規則 RNG，也不改既有三種 AI 的決策算法。

## RandomAgent

輸入 `observation['legal_actions']`，均勻抽一個動作。結束回合 action=0 也在候選中。因此有 M 個合法攻擊時，結束回合機率為 1/(M+1)。這是測試基準，不是「均勻選一個攻擊」。

沒有合法動作時拋 ValueError，呼叫方不應對非當前／已終局玩家呼叫 Agent。RNG 為每個 Agent 自己的 `random.Random`。

## HeuristicAgent：完整決策程序

設當前玩家為 p，來源 s、目標 t 的骰子數為 A、D。對每個合法攻擊：

1. 算出精確勝率 `q = P(sum(A dice) > sum(D dice))`。
2. 來源有 8 顆時使用 `full_stack_threshold`，否則使用 `attack_threshold`。q 小於門檻則丟棄；等於門檻仍保留。
3. 計算下列特徵與分數。
4. 返回合格候選中分數最高者。沒有合格候選時返回 0，結束回合。

```text
F = 目標 t 的目前己方相鄰領土數（包括來源 s）
E = 來源 s 的相鄰敵地數，其中排除 t，而且該敵地骰數 >= exposure_min_dice
K = 目標的主人是否只剩一塊領土（是=1，否=0）
S = 來源是否恰有 8 顆骰子（是=1，否=0）
U = 該 Agent RNG 抽出的均勻隨機數，0 <= U < 1

score = probability_weight * q
      + friendly_weight * F
      - exposure_penalty * E
      + elimination_bonus * K
      + full_stack_bonus * S
      + noise * U
```

預設完整公式：

```text
一般攻擊須 q >= 0.68；8 顆來源須 q >= 0.43。
score = 4*q + 0.15*F - 0.1*E + 0.8*K + 0.25*S + U[0, 0.2)
exposure_min_dice = 3
```

實作中的 `score > best_score` 是嚴格比較。分數相同時保留先遍歷者；遍歷次序是來源 ID 升序，接著已排序的相鄰目標 ID。即使最高分是負數，只要通過勝率門檻仍會攻擊，因為初始 best_score=-∞；**0 分不是停止門檻**。

noise=0 時輸出不受擾動數值影響，但每個通過門檻的候選仍消耗一次 Agent RNG 抽樣。這是目前的實作契約，變更時需注意 Agent 存檔重現。

## 精確勝率如何計算

不是靠 Monte Carlo，也不是比較平均點數。`win_probability(A,D)` 使用骰子總和的整數計數分布。

```text
C(0,0) = 1
C(n,s) = Σ(face=1..6) C(n-1,s-face)

q = [Σ(a) C(A,a) * Σ(d<a) C(D,d)] / 6^(A+D)
```

嚴格使用 d<a，所以同點數不算攻方勝。例：1 對 1 勝率為 15/36，8 對 1 為 1。分布計算是精確整數，最後轉成浮點機率。至多 8×8 種輸入由 LRU cache 保存。

`win_probability` 是規則六面骰下的工具，不接受自訂骰面分布。公開呼叫時 A、D 應為 1–8 的整數。

## 分數與實際策略的差別

- F 只是目前友軍鄰地的個數，**沒有**計算攻下之後最大的連通領土群增加多少。
- E 只考慮來源的相鄰敵軍，不模擬下一位玩家，也不估計其反擊勝率。
- K 鼓勵消滅只剩一塊領土的敵人，但不把淘汰回報精確換算為長期價值。
- 滿編來源門檻較低，鼓勵騰出增援空間；這不代表該進攻在全局最優。
- 沒有跨步規劃、領先者外交、對手模型、回合順序折扣、探索學習或價值函數。
- noise 僅打散部分相近選擇，不是 epsilon-greedy，也不是訓練探索率。

## OriginalAgent：原版 AI

畫面選「原版 AI」，JSON／CLI 控制器值為 `original`；Python 使用 `OriginalAgent(seed=None)`。此控制器不讀取 heuristic 區塊的權重，也沒有訓練模型。

依 [原版 game.js 的 com_thinking](https://www.gamedesign.jp/games/dicewars/game.js) 移植：

1. 計算各玩家領土上的骰子總數（不含預備骰），玩家槽補齊 8 個。
2. 保留原版的 dice_jun 計算：按固定總量兩兩比較，交換排名標籤；這不是標準排序，沒有改成另一套排名。
3. 掃描持有全場超過 40% 骰子的玩家。若有兩位超過，與原碼相同，取最後掃描到的玩家作為 top。
4. 只考慮合法鄰接攻擊；若有 top，禁止其他玩家彼此進攻。
5. 不攻擊骰數比來源多的目標。同骰數時，自己或對手的排名標籤為 0 即可保留，否則只有 uniform×10>1 時保留。即使排名條件成立，也照原碼消耗這次亂數。
6. 按來源、目標 ID 排序的候選列表中，以 floor(uniform×候選數) 隨機選一個；沒有候選才結束回合。

一般出手規則、同骰判斷、40% 篩選與亂數呼叫順序均保留；原網頁與 Python 的亂數來源不同，不能把相同 seed 解讀成同一場原網頁對局。原版 JavaScript 的 72 組測例使用同一條 uniform 數列，動作及消耗數都與本版一致；離線測例見 `tests/original_reference_cases.json`，包含來源網址與 SHA-256。

`heuristic` 繼續使用前面的勝率與加權評分，不會因加入 original 而更動。它沒有 40% 規則，兩者沒有已證實的強弱排序。畫面預設仍是人類搭配 heuristic；`examples/original.json` 提供人類對原版 AI 的設定。

## 調整方式

```python
from dicewars import HeuristicAgent, HeuristicConfig

agent = HeuristicAgent(seed=10, config=HeuristicConfig(
    attack_threshold=0.8,
    full_stack_threshold=0.55,
    noise=0.0,
))
```

也可把同名欄位放在 JSON 的 `heuristic` 區塊，或透過畫面設定及 `POST /api/config` 更新。全部預設／範圍見 [PARAMETERS.md](PARAMETERS.md)。

## AI 控制器契約

```python
class MyAgent:
    def act(self, observation: dict) -> int:
        # 根據 features、adjacency、stock、turn_order 等資料推論。
        # 輸出必須通過 action_mask；將 NumPy/張量整數轉為 int。
        return selected_action
```

模型不能直接寫入 Env 的 owners/dice；不能從 UI 的完整管理 State 或 snapshot 取得 RNG／seed 後預測未來。訓練時只把 observe() 的公開資料交給政策。

## 獎勵與多玩家軌跡

Env 預設只提供終局勝負獎勵：勝者 +1，其他玩家 -1，其餘為 0。P>2 時不是零和。回報陣列按絕對玩家 ID 排列，而不是只回報剛剛行動者。

中途被淘汰不會再次行動，但其終局獎勵在整場結束才出現。訓練器必須自行管理每個玩家軌跡及淘汰後的回傳。每一步可能仍輪到同一玩家；不要把「每步換對手」寫進訓練假設。

`RewardAdapter` 可替換獎勵，不改變勝負或合法動作。回呼應為純函式，返回 P 個有限數值。回呼在規則步驟之後執行；回呼報錯**不會回滾已發生的步驟**，訓練前應測試回呼。它不會保存到快照裡。

## 評估要求

固定測試種子組、輪換模型陣營與起手順序、記錄設定／程式／Python 版本，分別報勝場、截斷場及步數。可用隨機 AI 與目前 heuristic 作為基準。快速跑完 100 場只代表系統能完成對局，不能證明策略強或模型已學會遊戲。
