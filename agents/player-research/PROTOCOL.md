# Player Research Panel — 測試與交接規範

## 目的與限制
「玩家研究統籌 Agent」彙整七種**合成玩家角色**的回饋。角色設定模擬興趣差異，並非實際抽樣招募的人類；Playwright 所能測到的只包含可重現互動與布局數據，**不能自動斷言人物感情、美術品質或真實防災正確性**。

## 三條彼此獨立的測試線
| Device ID | 環境 | 主要檢查 |
|---|---|---|
| `desktop` | 1366×768，鍵盤與滑鼠 | WASD、E、Tab、點地板、側欄、HUD 與文字 |
| `mobile-portrait` | 393×852，觸控 | 點地板、抽屜、直立佈局、小地圖、對話與按鈕 |
| `mobile-landscape` | 844×390，觸控 | 左右分欄、控制欄捲動、橫屏場景、HUD 避讓與回饋 |

每個角色對三個裝置各有一個獨立 `caseId`；當同個缺陷三邊都有，統籌只能把 issue 合併，**不能合併測試證據**。

## 玩家輪次與問卷
階段 1：開場與教學；階段 2：60 秒整備、背包與體力；階段 3：五樓樓梯、斷電、B1；階段 4：救濟站、居民與可選支線；階段 5：中庭、結局、教育知識。每段記錄「能否完成」「在哪裡卡住」「我以為會發生什麼」「結果」「我想改什麼」。

由各 persona 的四個關注問題導出意見。評分採 0–5：0 無法玩、1 嚴重阻礙、2 很不順、3 普通、4 順暢、5 非常順暢。未親眼觀察的審美、沉浸度或理解度必填 `null`，不得拿通過測試的數量冒充人類喜好分數。

## 問題編號與發送
`PLAYER-<device>-<persona>-<slug>`，欄位：`severity`、`confidence`、`stage`、`repro`、`expected`、`actual`、`screenshot`、`source`、`ownerAgent`、`acceptance`。每次報告輸出 JSON、Markdown、裝置截圖。統籌根據根本原因分派成 GitHub Issue；P0／P1 先修，P2 排到下一版，P3 聚合改善。

## 回覆與修復閉環
`New → Triaged → Assigned → In PR → Retest desktop/mobile → Verified → Closed`。
修復 Agent 在 Issue 回填：改了哪幾個檔案、PR、測試、各裝置重現前後對照；統籌只在相同裝置驗證通過後關閉。新問題會保留完整歷史，不隨版本覆蓋。

## 執行方式
- `node tools/player-panel.cjs`：執行獨立 Playwright 模擬（需先有 `playwright` 與 Chromium），輸出 `player-panel-artifacts/`。
- `node tools/publish-player-panel.cjs`：GitHub Actions 通過後同步有證據的 P0–P2 發現至 GitHub Issues；無變動不重複留言。
- `.github/workflows/player-panel.yml`：手動、主分支變更、每週一 09:00 台北時間和 PR 觸發。PR 不寫入 Issues。
- **真正的個別 AI 評審**：使用 `.github/agents/` 中的 Custom Agent 檔案；若 GitHub Copilot 的雲端代理未啟用，這些是可執行時載入的設定，而非正在自動呼叫的 LLM。
