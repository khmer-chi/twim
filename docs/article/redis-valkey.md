---
title: Redis 改授權與 Valkey 分支：該用哪一個
createtime: 202505221751
description: Redis 在 2024 年改掉開源授權，社群分支出 Valkey；2025 年 Redis 8 又加回開源選項。整理事件經過和選擇方式。
---

Redis 是很多網站用來做快取的資料庫。2024 年它改了授權，社群因此分支出 Valkey；一年後 Redis 又加回開源授權。現在兩個都能用，到底差在哪？

## 發生了什麼事

| 時間 | 事件 |
| --- | --- |
| 2024 年 3 月 | Redis 宣布從 7.4 版起，把寬鬆的 BSD 授權換成 RSALv2 與 SSPLv1 雙授權。這兩種都不是 OSI 認可的開源授權 |
| 2024 年 3 月 | Linux 基金會宣布成立 Valkey，從 Redis 7.2.4 分支出來，維持 BSD 授權。支持的公司包括 AWS、Google Cloud 和 Oracle |
| 2025 年 5 月 | Redis 8 推出，增加 AGPLv3 這個選項。AGPLv3 是 OSI 認可的開源授權 |

## 誰對誰錯

Redis 公司的說法是，大型雲端業者拿開源的 Redis 賣託管服務，卻沒有相應的回饋，所以要限制。

另一邊的看法是，Redis 有很多程式碼是外部貢獻者寫的，其中也有雲端業者的工程師。大家當初是在 BSD 授權下貢獻，公司單方面改掉並不公平。

我第一次看到這個消息時，覺得單純是雲端業者占便宜，後來多看幾份資料，才發現沒有那麼簡單。

## 一般開發者會受影響嗎

多數人不會。自己架 Redis 當網站的快取，不論哪一種授權都可以。

要注意的是這兩種情況：

- **把 Redis 包成服務賣給別人**：RSALv2 和 SSPLv1 就是針對這種用途。
- **修改 Redis 原始碼，並透過網路提供服務**：AGPLv3 會要求公開修改的部分。有些公司也會直接禁止使用 AGPL 軟體，要先問過法務。

## 該用哪一個

| 情況 | 建議 |
| --- | --- |
| 現有的 Redis 跑得好好的 | 不用急著換 |
| 新專案，只用到字串、雜湊、清單等基本功能 | 兩個都可以。不想管授權就選 Valkey |
| 用 AWS 等雲端服務 | 看平台主推哪個，比較一下價格 |
| 需要 Redis 8 內建的 JSON、搜尋等功能 | 先確認 Valkey 有沒有對應的模組，沒有就用 Redis |
| 公司禁用 AGPL | Valkey |

Valkey 是從 7.2.4 分出來的，連線協定相同，原本的 Redis 用戶端套件通常可以直接連。但兩邊之後各自發展，新功能會越差越多。從 Redis 7.4 以後的版本換過去時，資料檔不一定相容，要先用測試環境試過。

想在本機試試看，改個映像檔名稱就好：

```bash
docker run --rm -p 6379:6379 valkey/valkey:8
```

## 參考資料

- [Redis 採用雙授權的公告](https://redis.io/blog/redis-adopts-dual-source-available-licensing/)
- [Linux 基金會成立 Valkey 的公告](https://www.linuxfoundation.org/press/linux-foundation-launches-open-source-valkey-community)
- [Redis 加入 AGPLv3 的公告](https://redis.io/blog/agplv3/)

> 2026 年 12 月更新：舊版把 Redis 拼錯，改授權的年份也寫錯了，已經重寫。這篇是我的整理，不是法律意見。
