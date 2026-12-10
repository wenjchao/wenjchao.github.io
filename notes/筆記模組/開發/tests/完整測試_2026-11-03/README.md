# 完整測試（2026-11-03，R127）

`測試報告.md`：測試 agent 的報告——跑了什麼、10 個 bug（B1–B10）的重現步驟／根因／修法、結果總表。B1–B9 已在 1.3.66 修掉（規格書 R127）；B10 未修。

`腳本/`：Playwright 腳本（playwright-core 1.62.1；Chromium 與 WebKit 都跑過）。
- `lib.cjs`：共用工具。頂端的 `S`（暫存資料夾）、`T`（測試資料夾）、`PORT`（8840）要改成你的環境；測試站用 `python3 serve.py <測試資料夾> --port 8840 --no-open`，測試資料夾放最新的 `notes/index.html`。
- `t_list.cjs ABC both`：R126 清單矩陣（61 情境 × 三種位置 × 緊湊／鬆散）；`t_user.cjs`：使用者的 Biomaterial 情境；`t_gap`、`t_extract`、`t_inline`、`t_create`、`t_textarea`、`t_misc`、`t_edge`：各功能；`summarize.cjs out/x.json`：摘要結果。`BROWSER=webkit` 換引擎。
- `matrix_主會話.cjs`：主會話自己的 23 例清單來回矩陣（對 8832 示範站）。

修完 B1–B9 後重跑：Chromium 全套只剩測試腳本本身的三個過期預期（已更正：退出清單後尾段併入子清單、換種類後 Tab 的尾段編號、圖片項選不到），功能全過；WebKit 清單類同。
