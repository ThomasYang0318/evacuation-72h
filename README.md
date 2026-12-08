# 撤離倒數：72小時

全民國防教育互動生存 RPG。

目前版本：v2.2

最新網頁由 `index.html` 載入 `src/`、`styles/` 的獨立模組，不需遊戲框架；歷史完整可執行快照位於 `versions/`，物件導向架構與模組規範請見 [ARCHITECTURE.md](ARCHITECTURE.md)。

遊戲情境為虛構模擬，實際應變請遵循官方指引：https://prepare.mnd.gov.tw/

維護者可執行 `node --test tests/*.test.cjs` 檢查核心規則與頁面拆檔結構（不需要 npm install）。


## 最新版本建置

正式網頁按遊戲領域分檔，以 `src/manifest.cjs` 管理固定載入順序。執行 `node tools/build-standalone.cjs` 可以重建 `versions/v2.2.html` 完整單檔版本，不需安裝額外依賴。


### 開發與測試

- **直接遊玩**：GitHub Pages 網頁；開發時可在本機以任何靜態 HTTP server 服務 `index.html`。
- **規則測試**：`node --test tests/*.test.cjs`，使用 Node 內建 test runner。
- **完整版本**：`node tools/build-standalone.cjs` 可重新生成 `versions/v2.2.html`，不需 npm 安裝。
- **裝置驗收**：GitHub Actions 透過 Playwright 分開測桌面、手機直向／橫向及核心劇情。
- **協作改版**：修改 `src/` 新增檔案時須同步更新 `src/manifest.cjs`、`index.html` 和版本快照，且不刪除舊版。

## 多興趣玩家研究統籌 Agent

已建立 [玩家研究面板](agents/player-research/README.md) 與 `.github/agents/` 下的七種評審角色、統籌及修復協調 Agent。使用 [Player Panel GitHub Actions](.github/workflows/player-panel.yml) 產生**電腦、手機直向、手機橫向各自獨立**的模擬測試與截圖；確定的問題會交由對應領域 Agent，主觀意見仍需真正的 Agent／人工評審補齊。

## v2.1 操作改善與私人統計

電腦對話框改進焦點循環／關閉後返回位置；操作說明依手機／電腦分流。v2.2 已填入作者提供的 Umami Website ID，正式 GitHub Pages 網址可開始記錄匿名造訪和遊戲事件；遊戲內不顯示公開人數。詳見 [私人統計使用說明](docs/PRIVATE_ANALYTICS.md)。
