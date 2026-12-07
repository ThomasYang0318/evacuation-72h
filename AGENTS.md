# Agent coding guide — 撤離倒數：72 小時

## 先看
閱讀 `ARCHITECTURE.md`、`src/manifest.cjs`、`CHANGELOG.md` 和任務對應系統的檔案。**不要**再把所有程式塞回 `index.html` 或恢復 `src/game.js`。

## 各 Agent 責任
- **主 Agent／整合 Agent**：確認需求與版本、檢查其他 Agent 修改是否衝突、維護 manifest、CI、歷史版和合併流程。
- **場景／美術 Agent**：`src/scenes/`、`src/render/`、`styles/scenes-and-tutorial.css`；確認碰撞網格與畫面標記一致。
- **UX／前端 Agent**：`src/input/`、`src/ui/`、`styles/`；**手機與電腦分開測**，且教學必須教授各自實際操作方式。
- **劇情 Agent**：`src/data/quest-catalog.js`、`src/data/dialogues.js`、`src/dialogue/`、`src/characters/`；角色初見、道具持有、前置條件、選項後果需互相一致。
- **遊戲系統 Agent**：`src/systems/`、`src/core/services.js`；狀態與背包從 Controller 操作，避免散落的隱性副作用。
- **測試 Agent**：`tests/`、`.github/workflows/check.yml`；每次修改補 Node 和 Playwright 回歸，重現步驟註記到對應 Issue。

## 資料與相容
- 現在還使用原生 **classic scripts**。`src/manifest.cjs` 與 `index.html` 的載入順序必須相同；不要單獨把某檔改為 ESM，造成既有跨檔全域函式消失。
- 優先改成封裝且接受 state getter 的 Controller，避免直接握住上一局 `S` 的引用。
- 保留主線可不跟 NPC 對話、玩家體力歸零仍可慢行、自動撤離和多結局。
- 歷史版本 `versions/v*.html` 不可覆蓋。版本完成後執行 `node tools/build-standalone.cjs` 建立新快照。
- 功能單元測試：`node --test tests/*.test.cjs`；外觀與操作用 GitHub Actions 的 Playwright，不以靜態程式檢查取代實際瀏覽器測試。

## 玩家研究統籌（新增）
- **玩家研究統籌 Agent**：`.github/agents/player-research-coordinator.agent.md`；召集七種喜好不同的玩家評審，每種都分桌面、手機直向、手機橫向提供報告，最後轉成 Issues 交給功能 Agent。
- **玩家評審群**：`.github/agents/player-*.agent.md`；劇情、遊戲性、美術、合理性、新手、無障礙與國防教育，每一份需附操作步驟、截圖或程式證據。不得用人工評分欄位填入自動化通過數量。
- **修復協調 Agent**：`.github/agents/player-fix-orchestrator.agent.md`；把已確認問題指派給對應的劇情、UX、美術、遊戲系統、內容或 QA Agent，並在手機和電腦分別回歸通過後結案。
- 新增問題請參照 `agents/player-research/PROTOCOL.md`，以 GitHub Issues 紀錄；測試工作流程可由 `.github/workflows/player-panel.yml` 操作。
