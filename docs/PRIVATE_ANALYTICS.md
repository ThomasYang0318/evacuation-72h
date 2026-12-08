# 私人遊玩統計（Umami）— 管理員設定

目前整合程式已完成，但**尚未啟用**。需要網站作者自行建立私人的 Umami 網站，取得公開的 `Website ID`；沒有這個 ID 時程式不會傳送網路統計事件。

## 1. 建立分析網站
1. 登入 [Umami Cloud](https://cloud.umami.is/)（Hobby 有免費方案；請以官方當前方案與事件配額為準）。
2. 進入 Websites → Add website。名稱可以填「撤離倒數 72 小時」；網域填 `thomasyang0318.github.io`。
3. 到 Websites → Edit → Tracking code，複製其中的 **Website ID**（UUID，形如 `xxxxxxxx-xxxx-xxxx-xxxx-xxxxxxxxxxxx`）。
4. 打開 `src/analytics/config.js`，將 `websiteId:''` 換為你自己的 UUID；不要寫入登入密碼或 API key。
5. 在 GitHub 建立 PR；待測試通過合併到 main。資料會從合併後開始累積，**不能回溯網站原本的訪問次數**。
6. 進入自己的 Umami 儀表板查看；**不要開啟 Share URL 或 Public Dashboard**，也不要把任何統計數字加進遊戲 HTML。

## 2. 可以看到什麼

| 指標 | 代表 | 注意 |
|---|---|---|
| Pageviews | 被載入的網頁次數 | 包含只打開首頁的人，不代表真的玩 |
| Visitors | Umami 估計的訪客數 | 使用去識別化技術推估，不能保證等於真人數 |
| Visits | 估計造訪工作階段 | 同一人可多次訪問 |
| `game_start` | 開始正式 60 秒整備的事件次數 | 一個人重玩可計多次 |
| `tutorial_complete` | 完成操作教學 | 與略過教學分開 |
| `evacuation_complete` | 走到住宅門口，完成整備撤離 | 以遊戲事件為準 |
| `chapter_enter` | 抵達五樓、樓梯、B1、救濟站、中庭 | 可以看哪一關流失 |
| `game_complete` | 遊戲真的出現結局 | 成功／失敗結局都會紀錄 |
| `game_restart` | 按重新開始 | 不等於新人數 |

自訂事件只傳 `version`、`device`、`chapter`、`late`、`completed`、`ending`（皆為遊戲類別）；不傳玩家姓名、電子信箱、背包內容、對話、選擇全文、個人身分 ID。Umami 在處理匿名工作階段時可能使用 IP 與 User-Agent 產生輪換識別值，且可能受阻擋追蹤工具影響；數值是估計而非精確身分識別。

## 3. 不顯示給遊戲玩家

本專案**沒有公開計數器、排行榜或管理員統計入口**。一般玩家在操作說明的「隱私與遊玩統計」可讀透明說明，並選擇停止蒐集，但看不到任何統計結果。只有你登入自己的 Umami 帳號可看到分析儀表板；請保持 Share URL 關閉。

- 僅在正式 `https://thomasyang0318.github.io/evacuation-72h/` 或其 `index.html` 啟用，GitHub Actions、localhost、歷史 `versions/` 皆不計入。
- 尊重 Do Not Track、Global Privacy Control 與使用者的匿名統計退出選擇；退出偏好只在瀏覽器本機保存布林值，不建立玩家帳號或追蹤 ID。
- 這是第三方匿名分析服務，不是「完全零資料」。建議保持說明與隱私退出途徑、定期檢查 Umami 保留政策。

官方文件：[新增網站](https://docs.umami.is/docs/add-a-website)／[安裝追蹤碼](https://docs.umami.is/docs/collect-data)／[事件追蹤](https://docs.umami.is/docs/track-events)／[儀表板分享設定](https://docs.umami.is/docs/enable-share-url)。
