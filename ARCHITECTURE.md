# 撤離倒數：72 小時 — 架構與物件導向重構（v1.9）

## 現在的專案結構

```text
index.html                   頁面結構與載入順序
styles/game.css              UI、美術、HUD 與響應式樣式
src/game-systems.js          四個純邏輯領域物件
src/game.js                  遊戲主迴圈、場景、角色、劇情及事件
src/mobile-shell.js          手機直橫向版面、抽屜與操作選單
versions/v1.9.html           不依賴其他檔案的版本快照
versions/v1.8.html           前一版，可直接回退
README.md                    專案入門
CHANGELOG.md                 版本紀錄
ARCHITECTURE.md              此文件
```

## 物件分工（已實作）

| 物件 | 負責 | 不應負責 |
|---|---|---|
| `GameSystems.InventoryModel` | 背包負重、每秒體力成本、行走間距計算 | DOM 和 Canvas |
| `GameSystems.PassageZones` | 五樓三格寬樓梯口的碰撞與點擊判定 | 任務進度 |
| `GameSystems.ControlScheme` | 手機、桌面教學與快捷鍵說明 | 輸入事件監聽 |
| `GameSystems.Wayfinding` | B1 解除警報前後的指標規則 | 實際繪圖 |

`src/game.js` 目前仍有多項相依的舊程式，**尚未徹底 OOP 化**。只把純規則抽出，避免一次改壞不同章節的事件與結局。將原本內嵌的 CSS 和 JS 外部化，使維護者能直接找到版面與遊戲程式。

## 推薦的下一階段

1. 建立 `GameState` 和 `SceneManager`，整理階段切換與存檔。
2. 抽離 `MovementController`、`InventoryController`、`DialogueManager` 和 `IncidentManager`，以注入狀態與依賴降低耦合。
3. 將 Canvas／HUD 繪製抽成 `SceneRenderer`、`UIRenderer`，把 CSS 進一步分為 components、mobile、desktop。
4. 每拆完一個單元都執行手機、電腦、劇情與可達性回歸測試。
5. 等介面穩定後再改採 ES modules `import/export`。現階段使用原生 classic scripts 以保留舊全域相依與 `file://` 支援。

## 操作設計

- **手機：** 觸控地板移動、點物品拾取，開背包使用抽屜；沒有額外「前往大門」。
- **電腦：** WASD／方向鍵移動、E 拾取或互動；滑鼠可點地板、道具、NPC；對話用 Tab 與 Enter。
- 住宅出口：走到大門自動轉場。五樓：三格寬入口可直接進入樓梯，不需在單一圖示上按鍵。
- B1：警報未解除期間顯示等候；正式通知後才有前往東南集合點的地面導引與出口標示。

## 維護和驗收

最新版修改 `src/` 與 `styles/` 的檔案，每次發布務必建立獨立完整的 `versions/vX.Y.html` 快照並保留過去版本。驗收至少包含手機直立 393×852、手機橫向 844×390、桌面 1366×768 與 1920×1080，並從教學、整備、五樓、樓梯、B1、救濟站走到結局。

參考：[MDN JavaScript Modules](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Guide/Modules)；[MDN Using modules on the web](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Guide/Modules/Modules_on_the_web)。
