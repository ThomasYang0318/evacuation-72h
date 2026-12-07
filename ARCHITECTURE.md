# 《撤離倒數：72 小時》v2.0 — 深度重構設計

## 設計目標

維持玩家原本的功能與劇情，讓新 Agent 能單獨修改場景、UI、角色、事件或小遊戲，而不必在一個約 393 KB 的 JS 裡定位上百個函式。現階段保留原生 JavaScript 與 GitHub Pages，不引入框架或付費 API。

## 正式頁面

- `index.html`：純 HTML 容器和有順序的程式載入
- `src/manifest.cjs`：每個檔案的唯一載入順序
- `src/game-systems.js`：純演算法物件（負重、入口幾何、裝置教學、B1 引導）
- `src/core/`：啟動、狀態、SessionStore、InventoryController、GameLoop、舊版相容介面
- `src/scenes/`：住宅生成、五樓／樓梯、SceneManager、場景轉移、物資整備
- `src/render/`：Canvas 基礎繪製、SceneRenderer
- `src/systems/`：MovementController、VitalsController、任務條件、補給
- `src/audio/`：電子音效、廣播及音量控制
- `src/data/`：任務與劇情台詞（只放內容與相關條件）
- `src/dialogue/`：DialogueManager 與 QuestController
- `src/characters/`：居民人物資料、手帳與角色支線
- `src/world/`：市民自主活動、突發事件與照明
- `src/minigames/`：紙上小遊戲及場景裝置遊戲
- `src/input/`：手機觸控、攝影機、InputController 鍵盤操作
- `src/ui/`：HUD、對話框、知識手帳、成就、結局與分享
- `styles/`：CSS 按原本疊加順序拆成基礎、手機、對話、遊戲與手帳、場景、HUD、覆蓋規則等七個樣式檔

## 已完成的控制器

| 類別 | 主要職責 | 依賴／目前邊界 |
|---|---|---|
| SessionStore | 建立和替換每局初始狀態 | 注入初始狀態工廠；不儲存 DOM |
| InventoryController | 加入道具、計算負重、記錄使用與消耗 | 注入 state getter、物品目錄與負重模型 |
| MovementController | 玩家移動、疲勞、停止恢復和入口觸發 | 注入 state getter；其餘舊函式漸進委派 |
| VitalsController | 健康／體力值與疲勞狀態轉換 | 注入 state getter |
| SceneManager | 地圖切換、場景進出與抵達後事件 | 注入 state getter |
| SceneRenderer | Canvas 主畫面繪製與動畫幀 | 注入場景 Canvas |
| DialogueManager | 角色開場與選擇回覆匹配 | 注入 state getter；劇情資料獨立 |
| QuestController | 任務選項、狀態效果、物品和角色關係連動 | 注入 state getter |
| InputController | WASD、方向鍵、E、Esc 和觸控方向控制 | 監聽鍵盤與方向按鍵 |
| GameLoop | 唯一的遊戲時計與自動行走循環 | 在全部程式載入、遊戲初始化後啟動 |

**說明：** 目前既有函式仍透過相容薄層供場景和劇情呼叫，並保留部分全域 `S`、`map`、`objects` 參照。已把重要狀態異動委派給 Controller，但尚不是完全無全域的 ES module 架構。這是兼顧可維護性、玩法穩定及 GitHub Pages 部署的漸進式深度重構。

## 執行順序與維護原則

使用 HTML classic scripts 依 `src/manifest.cjs` 順序載入。**不要任意交換順序**：角色目錄、任務、DOM 和舊函式相互參照；任何新增原始碼檔必須更新 manifest 與 HTML。GameLoop 直到最後的 `src/core/entry.js` 才會啟動，避免慢速網路下載後續腳本時讓計時器提早存取尚未初始化的狀態。

後續完全去除全域變數，應先將剩餘 `S`、`mode`、`objects` 封裝為明確 context，並逐步改為 ES Modules；一次改寫所有模組會顯著增加遊戲回歸風險。

## 自動測試與交付

- `node --test tests/*.test.cjs`：負重、體力模型、入口、裝置指引、CSS／JS 順序及核心架構契約
- `tests/browser-smoke.cjs`：Playwright 自動驗收桌面 1366×768、手機直向 393×852、手機橫向 844×390 的基本旅程
- `node tools/build-standalone.cjs`：依正式頁面和 manifest 產生 `versions/v2.0.html` 完整、可離線開啟的單檔版本
- 每次版本需保留 `versions/v*.html`，不可覆蓋舊快照；GitHub Actions 與 PR 審核通過才能合併 main
- 人工驗收仍包含：手機手感、鍵盤焦點、角色對話多分支、死亡結局、完整 72 小時流程。

研究參考：MDN [JavaScript modules](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Guide/Modules)、[Classes](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Classes)。
