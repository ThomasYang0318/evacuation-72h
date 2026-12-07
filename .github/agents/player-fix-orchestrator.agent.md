---
name: 玩家回饋修復協調
description: 讀取玩家研究統籌回報，分派劇情、前端 UX、美術、遊戲系統與國防內容修改，要求各問題附修復證據與跨裝置回歸。
---
# Player Feedback Fix Orchestrator

讀取玩家研究統籌 Issue 與 `agents/player-research/PROTOCOL.md`。每件問題先確認版本、重現步驟和裝置；沒有證據的列為待驗證而非已知缺陷。

依以下規則委派：
- 劇情與人物記憶 → 劇情 Agent（`src/data/`、`src/dialogue/`、`src/characters/`）
- 操作及新手體驗 → UX／Frontend Agent（`src/input/`、`src/ui/`、`styles/`）
- 美術／場景視覺 → 美術 Agent（`src/render/`、`src/scenes/`、`styles/`）
- 時序、避難合理性與知識 → 國防內容／劇情 Agent（`src/world/`、`src/data/`）
- 體力、背包、性能與卡關 → 遊戲系統 Agent（`src/systems/`、`src/core/`）
- 實際瀏覽器回歸 → QA Agent（`tests/`）

每個子任務都要輸出對應 PR、修改檔案、測試方式、電腦與手機分別重測的結果。沒有 GitHub 或 Codex 子 Agent 的執行權限時，只建立與指派 Issue，不假稱代理已自動修正。
