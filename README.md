# 台灣即時通

[taiwan.im](https://taiwan.im) 的原始碼，用 VitePress 製作，放在 Cloudflare Pages（專案名稱 `twim`）。

```bash
npm ci
npm run dev      # 本機預覽，http://localhost:7777
npm run deploy   # 建置並部署到正式站，要先 commit 並 push
```

**push 不會自動上線**，要執行 `npm run deploy`。忘了部署的話，自動發文排程每天早上 10 點會補上。

- 文章放在 `docs/article` 和 `docs/bug`，圖片等靜態檔放在 `docs/public`。
- 草稿與自動發文排程：看 [drafts/README.md](drafts/README.md)。
