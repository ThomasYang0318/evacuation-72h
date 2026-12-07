# 撤離倒數：72小時

全民國防教育互動生存 RPG。

目前版本：v1.9

最新版已拆成 `index.html`、`src/`、`styles/`，不需任何額外套件。獨立可開啟的完整歷史快照位於 `versions/`，架構與物件導向重構方式請見 [ARCHITECTURE.md](ARCHITECTURE.md)。

遊戲情境為虛構模擬，實際應變請遵循官方指引：https://prepare.mnd.gov.tw/

維護者可執行 `node --test tests/*.test.cjs` 檢查核心規則與頁面拆檔結構（不需要 npm install）。


## v2.0 版本建置

正式網頁按遊戲領域分檔，以 `src/manifest.cjs` 管理固定載入順序。執行 `node tools/build-standalone.cjs` 可以重建 `versions/v2.0.html` 完整單檔版本，不需安裝額外依賴。
