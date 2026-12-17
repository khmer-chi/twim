---
title: Cloudflare Speed Brain 讓網站出現 503
createtime: 202505201506
description: VitePress 網站放在 Cloudflare 後面，用手機的 Arc 瀏覽器開會出現 503。關閉 Speed Brain 和 Early Hints 後恢復正常，這裡說明 503 的來源。
---

這個網站剛架好時，用手機的 Arc 瀏覽器瀏覽會出現 503。同一份網站換成沒有套用 Cloudflare 設定的網域就正常，所以問題不在 VitePress，而在 Cloudflare。

## 解法

到 Cloudflare 後台，**Speed → Settings → Content Optimization**，關閉這兩項：

- Speed Brain
- Early Hints

關掉之後就沒有再出現了。我當時是兩項一起關，沒有分開測試。

## 為什麼會有 503

後來查官方文件，線索在 Speed Brain。

Speed Brain 免費方案預設開啟。它會在回應裡加上 `Speculation-Rules` 標頭，請瀏覽器在你點連結之前先把下一頁抓好。這種預先抓取的請求會帶著 `sec-purpose: prefetch`。

重點是文件裡寫明：**預先抓取沒有成功時，Cloudflare 會回 503。** 其中一個條件是目標頁面要能被快取，而 Cloudflare 預設不快取 HTML，所以一般網站的預先抓取很容易拿到 503。

正常情況下瀏覽器會忽略這個失敗，真的點下去時再重新請求。我推測是當時的 Arc 手機版把這個 503 當成正式結果顯示出來，但沒有進一步驗證。

## 怎麼判斷是不是同一個問題

看到網站有 503，先打開開發者工具的 Network，檢查那個請求的標頭：

| 情況 | 代表什麼 |
| --- | --- |
| 有 `sec-purpose: prefetch`，頁面看起來正常 | 預先抓取失敗，是預期行為，可以不管 |
| 有 `sec-purpose: prefetch`，頁面壞掉 | 跟我遇到的類似，關掉 Speed Brain 試試 |
| 沒有這個標頭 | 真的是伺服器錯誤，去查主機或 Worker |

也可以用指令確認 Speed Brain 有沒有開，有看到 `speculation-rules` 就是開著：

```bash
curl -sI https://你的網域/ | grep -i speculation-rules
```

VitePress 本來就會預先載入畫面上看得到的站內連結，所以關掉 Speed Brain 對這種網站影響不大。

## 參考資料

- [Cloudflare 文件：Speed Brain](https://developers.cloudflare.com/speed/optimization/content/speed-brain/)
