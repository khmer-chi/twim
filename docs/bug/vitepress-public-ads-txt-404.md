---
title: VitePress 的 ads.txt 一直 404：public 放錯位置
createtime: 202612171000
description: public/ads.txt 明明在專案裡，網站上卻是 404。原因是設定了 srcDir 之後，public 也要跟著搬。順便整理建置失敗、網站地圖多轉址一次的解法。
---

這個網站放了一年多沒更新，重新整理時才發現 `https://taiwan.im/ads.txt` 是 404。但專案裡明明有 `public/ads.txt`，而且從 2025 年 5 月就在了。

## 原因：public 要放在 srcDir 裡面

我的設定把文章放在 `docs` 資料夾：

```ts
export default defineConfig({
  srcDir: "./docs",
});
```

VitePress 的 `public` 資料夾是相對於 **`srcDir`**，不是專案根目錄。所以它找的是 `docs/public`，根目錄的 `public` 完全沒有被讀取，也不會有任何警告。

```txt
專案/
├─ .vitepress/
├─ public/ads.txt        ← 沒有作用
└─ docs/
   ├─ public/ads.txt     ← 要放這裡
   └─ index.md
```

搬過去就好了：

```bash
git mv public docs/public
npm run build
ls .vitepress/dist/ads.txt
```

最後一行很重要。**建置成功不代表檔案有出現**，直接看 `dist` 裡有沒有最準。

## 為什麼這麼久沒發現

同一個資料夾裡還有 `robots.txt`，而 `https://taiwan.im/robots.txt` 一直是正常的，所以看起來 `public` 有作用。

其實那是 Cloudflare 自動產生的。Cloudflare 可以代管 `robots.txt`，網站本身沒有也會回應。仔細看內容，跟我寫的完全不一樣。

所以檢查靜態檔案時，不能只看狀態碼是不是 200，內容也要比對。

## 順便修好的另外三個問題

### 一年後重新建置，直接失敗

程式碼一個字都沒改，重新安裝套件後卻建置失敗：

```txt
Error: Minified React error #527
```

[錯誤代碼 527](https://react.dev/errors/527) 的意思是 `react` 和 `react-dom` 版本不一致。網站裡有一個用 React 寫的元件，打包時已經把 `react-dom` 19.1.0 包在裡面，`react` 卻是另外安裝的。當初裝到的剛好是同一版，現在最新版是 19.3.1，就對不上了。

根本原因是**沒有提交 lockfile**，每次部署都會裝到當下最新的版本。解法是用 `overrides` 固定版本，並把 `package-lock.json` 加進 git：

```json
{
  "overrides": {
    "my-board-game-agricola-fence": {
      "react": "19.1.0",
      "react-dom": "19.1.0"
    }
  }
}
```

### 本機成功，Cloudflare 卻失敗

修好之後推上去，Cloudflare Pages 還是失敗。差別在 Node.js 版本：我的電腦是新版，Cloudflare 照著 `.nvmrc` 用 22.9.0，而 UnoCSS 用到的套件需要 22.12 以上。

改用同一個版本在本機建置，就重現了錯誤。更新 `.nvmrc` 後正常。遇到「我的電腦可以」的時候，先比對 Node.js 版本。

### 網站地圖的網址會多轉址一次

VitePress 預設產生的網址帶 `.html`，但 Cloudflare Pages 會把它轉址到沒有 `.html` 的版本。網站地圖裡每個網址都要多轉一次。

打開 `cleanUrls` 就會一致：

```ts
export default defineConfig({
  cleanUrls: true,
  sitemap: { hostname: "https://taiwan.im" },
});
```

如果自己的程式碼裡有寫死 `.html` 的連結，也要一起改。

## 上線後的檢查清單

部署完用這幾行確認，比打開首頁看一眼可靠：

```bash
curl -s  https://你的網域/ads.txt
curl -s  https://你的網域/robots.txt
curl -s  https://你的網域/sitemap.xml | head -c 500
curl -sI https://你的網域/不存在的頁面 | head -1   # 應該是 404
```
