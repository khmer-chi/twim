---
title: 為什麼叫台灣即時通
createtime: 202505201506
page: true
description: taiwan.im 這個網域的由來、網站寫些什麼，以及這裡的文章怎麼寫出來的。
---

IM 是即時通訊（Instant Messaging）的縮寫。當時查網域，發現 `taiwan.im` 剛好沒有人註冊，就買下來了。

所以先說清楚：**這裡現在是個人技術網誌，不是聊天軟體**，跟以前的「即時通」軟體也沒有關係。

## 長期目標

網域叫這個名字，當然還是想做一個台灣人自己的即時通訊軟體。這是長期目標，目前沒有可以下載的東西。

## 現在寫什麼

- **遊戲開發**：PixiJS、碰撞檢測、桌遊工具
- **前端與工具**：TypeScript、Vue、VitePress、自動發布
- **Mac 開發環境**：排程、儲存空間、終端機工具
- **踩坑紀錄**：花了半天才找到原因的問題，寫下來讓下一個人省時間

## 文章怎麼寫

內容以我自己做過、遇過的事情為主。程式碼會盡量實際執行過，沒有驗證的推測會直接寫出來。

部分文章使用 AI 協助整理和檢查。如果有錯，歡迎寫信到 chi@taiwan.im，我會修正並註明。

## 網站怎麼做的

用 [VitePress](https://vitepress.dev/) 產生靜態網頁，放在 Cloudflare Pages，推到 GitHub 就會自動更新。原始碼在 [khmer-chi/twim](https://github.com/khmer-chi/twim)。
