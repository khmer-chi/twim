---
title: 沒裝 @types/node，setTimeout 卻報型別錯誤：兇手在家目錄
createtime: 202505301514
description: 同一份程式碼只有一台電腦編譯失敗，專案裡也沒有安裝 @types/node。原因是 TypeScript 會一路往上層資料夾找型別套件。
---

同事遇到一個奇怪的 TypeScript 錯誤：同一份程式碼，其他人都能編譯，只有他的 MacBook 不行。報錯的地方是 `setTimeout` 的回傳型別。

先講結論：**他的家目錄裡有一個不該存在的 `node_modules`，裡面裝了 `@types/node`。** TypeScript 會往上層資料夾找型別套件，所以專案裡沒裝也會受影響。

## 錯誤長什麼樣子

瀏覽器專案常會這樣寫：

```ts
let timer: number = setTimeout(() => {}, 100);
```

瀏覽器的 `setTimeout` 回傳數字，這樣寫沒問題。但只要編譯時載入了 `@types/node`，就會變成 Node.js 的版本，回傳的是 `Timeout` 物件：

```txt
error TS2322: Type 'Timeout' is not assignable to type 'number'.
```

## 怎麼找到的

1. 我先在自己的電腦安裝 `@types/node`，出現一樣的錯誤；移除就正常。所以確定跟這個套件有關。
2. 到同事的電腦檢查，專案的 `node_modules` 裡卻**沒有** `@types/node`。
3. 回座位後想到，會不會是被上層資料夾影響？我在自己的專案往上一層執行 `npm install @types/node`，錯誤果然出現了。
4. 回到同事的電腦，一層一層 `cd ..`、`ls -al` 往上找，最後在家目錄看到 `node_modules`、`package.json` 和 `package-lock.json`。刪掉就正常了。

家目錄會有這些檔案，通常是某次忘了先切到專案資料夾，就直接執行 `npm install`。

## 為什麼會被上層影響

在 TypeScript 5 以前的預設行為裡，沒有設定 `types` 時，編譯器會自動載入所有看得到的 `@types/*` 套件，而且**不只看專案自己的**，還包括：

```txt
./node_modules/@types/
../node_modules/@types/
../../node_modules/@types/
……一直到根目錄
```

這是為了配合 Node.js 往上層找套件的規則，對 monorepo 很方便，但也代表專案外的東西會影響編譯結果。

## 下次怎麼更快找到

不用一層一層翻，直接問編譯器是從哪裡載入的：

```bash
npx tsc --noEmit --explainFiles | grep '@types/node'
```

路徑如果是 `../` 開頭，就是上層資料夾來的。

## 怎麼預防

**做法一：在 `tsconfig.json` 寫清楚要載入哪些型別。** 這是根本的解法，專案外有什麼都不會被自動載入：

```json
{
  "compilerOptions": {
    "types": []
  }
}
```

需要的再自己列，例如 `"types": ["vite/client"]`。

**做法二：不要把回傳型別寫死。** 這樣在瀏覽器和 Node.js 的型別下都能編譯：

```ts
let timer: ReturnType<typeof setTimeout> = setTimeout(() => {}, 100);
```

## 2026 年 12 月補充

我用同一個範例重新測試：TypeScript 5.8.3 會報錯，TypeScript 7.0.2 不會，因為新版不再自動載入所有 `@types`。升級之後不會再踩到這個坑，但反過來，真的需要 `@types/node` 的專案就要自己寫進 `types`。
