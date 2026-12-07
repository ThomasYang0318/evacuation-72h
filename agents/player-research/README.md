# 不同興趣玩家研究面板

## 如何使用

### GitHub Custom Agents
在支援 GitHub Copilot Custom Agents 的環境，選取 **玩家研究統籌**。統籌依 `panel.json` 召集「劇情、遊戲性、美術、合理性、新手、無障礙、國防教育」七種偏好的角色，並採用 `.github/agents/player-*.agent.md` 對應的提示詞。

**目前 repository 已提供 Agent 設定，但不代表七個 LLM 已由 GitHub Actions 自動執行。** 如需真正由七個不同 AI Agent 評述主觀意見，需在可執行 Copilot／Codex Agents 的環境啟動；若要真人意見，需實際招募與訪談。

### 無需付費 LLM API 的自動化測試
GitHub Actions 的 **Player Panel — separate desktop and mobile research** 流程，在每次主程式變更、手動執行及每週一臺灣時間 09:00 執行。每個模擬角色都獨立建立下列瀏覽器環境：

- Desktop：1366×768，鍵盤與滑鼠
- Mobile Portrait：393×852，觸控
- Mobile Landscape：844×390，觸控橫向

共 7×3＝21 個獨立情境。每組依序產出開場、教學、五樓、B1、救濟站、結局的截圖；部分關卡使用狀態直接設定以加速測試，必須在報告中標為 **scripted scenario setup**，不可當成真人完整通關。

### 如何查看與交接
1. 前往 GitHub Actions 的 Player Panel workflow，開最新 run。
2. 在 **Artifacts** 下載 `player-panel-evidence`，內含 `report.md`、`report.json`、`screenshots/`。
3. 統籌將畫面與角色評語對照；可重現、證據充分的 P0–P2 問題由 CI 自動去重建立 GitHub Issues；另有跨裝置研究總控台 Issue。
4. 劇情／UX／美術／遊戲系統／國防內容 Agent 依各自責任修復，回報 PR。
5. QA／統籌必須用同一裝置、相同重現步驟確認修復後，才能關閉。

### 資料倫理與限制
這是以**興趣為條件的合成玩家角色**。自動測試可報告「操作成功、場景切換、溢出、按鈕尺寸、JavaScript 錯誤」，不可代替人的喜好或理解；未經獨立評審完成的 **美感、劇情沉浸、合理性、教育性評分一律保留 null**。若無新的自動錯誤，只能說「未偵測到可重現技術問題」，不能說「七類玩家都滿意」。

詳細見 [PROTOCOL.md](PROTOCOL.md)。
