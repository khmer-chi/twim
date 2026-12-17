---
title: pixi-vue：用 Vue 元件寫 PixiJS 畫面
createtime: 202507011518
description: 我做的開源套件 pixi-vue，讓你用 Vue 的 template 寫 PixiJS。說明安裝方式、Vue 自訂渲染器的原理，以及畫面縮放對不齊的解法。
---

PixiJS 是在瀏覽器裡畫 2D 遊戲畫面的函式庫。React 有官方的 `@pixi/react`，Vue 這邊我找到的 Vue3 Pixi 專案看起來已經沒有在維護，所以自己寫了一個：[@khmer-chi/pixi-vue](https://www.npmjs.com/package/@khmer-chi/pixi-vue)。

有了它，遊戲畫面可以用熟悉的 Vue 寫法，資料改變時畫面自動更新：

```vue
<script setup lang="ts">
import { ref } from "vue";
const score = ref("0");
</script>

<template>
  <PixiApplication
    :width="500"
    :height="500"
    :layout="{ justifyContent: 'center', alignItems: 'center' }"
  >
    <PixiLayoutText
      :text="score"
      :layout="{ width: 200, height: 100 }"
      :style="{ fill: '#fff000' }"
    />
  </PixiApplication>
</template>
```

## 安裝與設定

```bash
npm i @khmer-chi/pixi-vue
```

在 `vite.config.ts` 告訴 Vue，`Pixi` 開頭的標籤不是一般元件：

```ts
import { defineConfig } from "vite";
import vue from "@vitejs/plugin-vue";
import { isPixiVueElement } from "@khmer-chi/pixi-vue";

export default defineConfig({
  plugins: [
    vue({
      template: {
        compilerOptions: { isCustomElement: isPixiVueElement },
      },
    }),
  ],
});
```

然後在 `main.ts` 用 `createPixiApp` 取代 Vue 的 `createApp`：

```ts
import { createPixiApp } from "@khmer-chi/pixi-vue";
import App from "./App.vue";

createPixiApp(App, document.getElementById("app")!);
```

## 原理：Vue 不一定要畫在網頁上

Vue 3 把「計算哪裡要更新」和「實際更新畫面」分開。後面這一半可以自己換掉，入口是 `createRenderer`：

```ts
import { createRenderer } from "vue";

const { createApp } = createRenderer({
  createElement, // 建立節點
  insert, // 放進父節點
  patchProp, // 屬性改變
  remove, // 移除節點
  // ……
});
```

一般的 Vue 在 `createElement` 裡呼叫 `document.createElement`，pixi-vue 則是建立 PixiJS 的物件：

| Vue 要做的事 | 一般網頁 | pixi-vue |
| --- | --- | --- |
| 建立 | `document.createElement("div")` | `new Sprite()` |
| 放進去 | `insertBefore` | `container.addChild()` |
| 改屬性 | `setAttribute` | `sprite.x = 100` |
| 綁事件 | `addEventListener` | `sprite.on("click", …)` |

`ref`、`computed`、`v-if` 這些都由 Vue 處理，不用自己重寫。

## 踩到的坑：縮放後對不齊

遊戲畫面通常要固定比例，再依視窗大小縮放。排版用的是官方的 `@pixi/layout`，底層是 Yoga，能在 PixiJS 裡使用 flexbox。

對 `stage` 縮放後，調整視窗大小時畫面總是歪掉。我以為是 `@pixi/layout` 的問題，花了一個禮拜嘗試自己把 Yoga、PixiJS 和 Vue 接起來，最後沒有成功，又回來用它。

真正的解法只有一行，把縮放的基準點設在左上角：

```ts
application.stage.layout = {
  justifyContent: "center",
  alignItems: "center",
  transformOrigin: "left top",
};
```

那個禮拜也不算白費，至少讀過 Yoga 和 `@pixi/layout` 的程式碼，大致了解它們怎麼運作。

## 目前狀態

這是我個人的專案，2025 年 7 月之後沒有再發布新版。現在能用的有圖片、文字、繪圖、動畫等常用元件，還沒做的是：

- 把 `@pixi/ui` 的按鈕、捲軸等介面元件包進來
- 每個元件的範例文件和單元測試
- `v-for` 重新排序：節點目前只會加在最後面，順序改變時畫面的前後關係可能不對

想了解 Vue 自訂渲染器的話，[原始碼](https://github.com/khmer-chi/pixi-vue)不多，從 `src/useCreateApp.ts` 開始看就可以。要用在正式產品，請先評估上面這些限制。
