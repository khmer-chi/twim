# 草稿與自動發文

這裡的文章不會出現在網站上（網站只讀 `docs/`），但 **repo 是公開的**，別放不能公開的內容。

每週二、五早上 10 點，這台 Mac 的 launchd 會自動發布編號最小的一篇：加上發布時間、搬到 `docs/`、建置通過才 push，再從本機部署。關機錯過的，下次登入會補發一篇。

不發文的日子也會檢查：GitHub 上有還沒上線的內容，就補部署。

## 新增草稿

檔名是 `編號.分類.網址.md`，例如 `14.bug.some-problem.md`。分類只有 `article`（文章）和 `bug`（踩坑紀錄）。

```md
---
title: 標題
description: 一句摘要，會顯示在首頁和搜尋結果
---
```

不用寫 `createtime`。還沒寫完的加一行 `待確認: …`，輪到它時會停下來通知，不會發布。站內連結只能連到已經發布的文章，否則建置會失敗。

編號照文字順序排，所以 `011` 會排在 `01` 和 `02` 中間。農家樂每週精選用這個方式插在每週五：`00`、`011`、`021`…。中間抽掉或多插一篇，後面的就會錯開到週二。

想調整順序就改編號，想抽掉就刪除或改成其他檔名，然後 push。排程讀的是 GitHub 上的版本。

## 指令

排程使用獨立的 clone：`~/.local/share/twim-publish`，下面的指令要在那裡執行。

```bash
node scripts/publish-next.mjs --now        # 立刻發下一篇
node scripts/publish-next.mjs --dry-run    # 測試，不發布
node scripts/publish-next.mjs --check-all  # 檢查所有草稿能不能建置
tail ~/Library/Logs/twim-publish.log       # 看紀錄
```

安裝：`scripts/install-schedule.sh`，移除方式寫在檔案開頭。發文日寫在 `scripts/publish-next.mjs` 的 `WEEKDAYS`。
