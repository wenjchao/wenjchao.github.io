# 2026-09-17 流程驗證

[mixed-opponents-20260917.json](mixed-opponents-20260917.json) 是訓練 0.2.0 的混合內建對手驗證：記錄 3 批訓練加 1 批續訓、真實對手分配、77 項訓練測試，以及舊自我對戰 checkpoint 的精確延續。使用現在的 smoke 設定即可重新執行，請選新的輸出目錄。

下方 `results-20260917.json` 是 0.1.0 自我對戰的歷史紀錄。若在新版程式重新建立這些舊實驗，應在保存的 config 額外指定 `opponents.mode="self_play"`；直接載入舊 checkpoint 則會自動保留這個模式。

[results-20260917.json](results-20260917.json) 保存本次實際執行的完整設定、每批指標、已確定玩家結果、24 場獨立對戰與 checkpoint 雜湊。說明及測試清單見 [遊戲驗收紀錄](../../docs/VALIDATION.md)。

模型和逐決策壓縮資料位於本機 `training/runs/`，未加入版本控制；這份 JSON 不包含模型 tensor，也不能取代 checkpoint。複製專案到新電腦後，須依記錄重新訓練或另外帶走模型。

重現時使用 `commands` 清單及每個 `runs` 項目的 `config`，輸出改成新的目錄。六人尺寸驗證的輸入檔在 `training/runs/six-player-validation-input.json`；若未複製 runs，將 `runs["six-player-20260917"]["config"]` 寫成 JSON 即是完整等效設定。耗時受當下系統負載影響，不要求相同。

短試跑不提供模型實力結論。完整續訓的一致性另由 `test_training.py` 的實際分支比較測試驗證，不以此報告中幾個相同數字推論。
