# 私人遊玩統計：Umami Cloud（v2.2）

**狀態：已設定 Website ID，程式可在正式網站啟用匿名統計。** 你提供的是可公開的網站追蹤識別碼，不是登入密碼或 API 金鑰。追蹤器只會在正式 GitHub Pages 網址載入，遊戲畫面不會顯示計數器。

## 查看私人數據
1. 在 <https://cloud.umami.is/> 使用建立此 Website ID 的帳號登入，選擇「撤離倒數：72 小時」的網站。
2. 使用 **Overview / Realtime** 查看 Pageviews、Visitors、Visits；使用 **Events** 查看自訂事件。只有有 Umami 權限的帳號能看到私人儀表板。
3. **不要開啟 Share URL 或 Public Dashboard**，也不要在 README、遊戲網頁或 PR 附上私人報表連結。
4. 驗證時可用未封鎖分析的瀏覽器開啟 <https://thomasyang0318.github.io/evacuation-72h/>。在 Umami 查看 Pageviews，再真正完成教學並進入正式整備，應出現 `game_start`。進入新場景及看見結局後應出現對應事件。
5. 若數據沒有出現，先確認 GitHub Pages 已更新到 v2.2、網域設定為 `thomasyang0318.github.io`，並在瀏覽器 Network 檢查 `https://cloud.umami.is/script.js` 是否成功載入。廣告阻擋或瀏覽器隱私設定可能讓數字偏低。

## 各數據代表什麼

| 私人儀表板指標 | 說明 |
|---|---|
| **Visitors** | Umami 去識別化估計的訪客數，不等於精確、可識別的人頭數 |
| **Visits** | 預估造訪工作階段；同一人多次訪問可計多次 |
| **Pageviews** | 有多少次載入遊戲網頁，不代表每次真的開始 |
| `game_start` | 開始正式 60 秒整備的事件；重玩會重複計數 |
| `tutorial_complete` | 完成八步遊戲操作教學 |
| `evacuation_complete` | 成功走到住宅大門轉入下一階段 |
| `chapter_enter` | 抵達五樓、樓梯、B1、救濟站、中庭的章節事件 |
| `game_complete` | 出現遊戲結局，包含成功、死亡及需要醫療照護等 |
| `game_restart` | 玩家選擇重新開始 |

統計事件僅傳送 `version`、`device`、`chapter`、`late`、`completed`、`ending` 等遊戲分類資訊；不會傳送姓名、電子信箱、對話原文、背包內容、玩家決策全文或自建的永久個人 ID。Umami 仍可能處理 IP 與瀏覽器技術資訊以產生匿名統計，因此它是**隱私導向分析**，不等於完全零資料處理。

## 公開遊戲與退出選擇
- **公開頁面不顯示任何遊玩人數、排行榜或統計管理介面。** 玩家在「操作說明 → 隱私與遊玩統計」可以閱讀告知，選擇停止匿名統計；本機只儲存 `evac72.stats.optout` 偏好值。
- 追蹤尊重 Do Not Track 與 Global Privacy Control。開啟退出選擇的瀏覽器不會主動載入 Umami script。
- 只有正式 `https://thomasyang0318.github.io/evacuation-72h/` 和 `/evacuation-72h/index.html` 計入；`localhost`、GitHub Actions、其他網域與 `versions/` 歷史快照不計入。
- 不會自動回溯 v2.2 啟用之前的訪客數。真實統計應以 Umami 私人儀表板是否收到事件為準，而非單看 GitHub Commit。

官方文件：[收集網頁訪問](https://docs.umami.is/docs/collect-data)、[JavaScript 事件](https://docs.umami.is/docs/tracker-functions)、[追蹤配置](https://docs.umami.is/docs/tracker-configuration)。
