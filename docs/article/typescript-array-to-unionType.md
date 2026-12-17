---
title: TypeScript 陣列轉聯合型別：只維護一份清單
createtime: 202505291924
description: 用 as const 和 typeof 從陣列產生 union type，不用同一份清單寫兩次。說明每一步的原理，以及 includes 報錯等常見問題。
---

同一份選項，常常要寫兩次：執行時要用的陣列，和型別檢查要用的聯合型別（union type）。

```ts
const sizes = ["small", "medium", "large"];
type Size = "small" | "medium" | "large";
```

之後要加 `xlarge`，很容易只改到其中一個。改成從陣列產生型別，就只要維護一份：

```ts
const sizes = ["small", "medium", "large"] as const;
type Size = (typeof sizes)[number];
// "small" | "medium" | "large"
```

## 拆開來看

**`as const`**：沒有它，TypeScript 會把陣列推論成 `string[]`，因為陣列之後可能被塞進別的字串。加上之後變成唯讀的 `readonly ["small", "medium", "large"]`，每個值都保留下來。

**`typeof sizes`**：把「值」轉成「型別」。這裡的 `typeof` 是 TypeScript 在型別位置的用法，跟執行時的 `typeof x === "string"` 不一樣。

**`[number]`**：取出「用任何數字當索引會拿到的型別」，也就是所有元素的聯合。

## 忘記 as const 會怎樣

不會報錯，這才是麻煩的地方：

```ts
const sizes = ["small", "medium", "large"];
type Size = (typeof sizes)[number]; // string

const size: Size = "隨便打都可以"; // 沒有錯誤
```

`Size` 變成 `string`，型別檢查等於沒作用。把滑鼠移到型別上確認一下最保險。

## 搭配 includes 會報錯

用這個陣列檢查使用者輸入時，會遇到：

```ts
declare const input: string;
sizes.includes(input);
// 錯誤：string 不能指定給 "small" | "medium" | "large"
```

因為唯讀陣列的 `includes` 只接受清單裡的型別。包成一個型別守衛（type guard）就能解決，而且檢查之後 TypeScript 會知道它是 `Size`：

```ts
function isSize(value: string): value is Size {
  return (sizes as readonly string[]).includes(value);
}

if (isSize(input)) {
  // 這裡的 input 是 Size
}
```

網址參數、`localStorage`、API 回傳的資料都適合用這個方式檢查。

## 每個選項還有其他資料

如果每個選項都要有顯示文字，用 `Record<Size, string>`。之後新增選項卻忘了補文字，編譯就會失敗：

```ts
const label: Record<Size, string> = {
  small: "小",
  medium: "中",
  large: "大",
};
```

或者反過來，以物件為準，用 `keyof typeof` 取出型別：

```ts
const label = { small: "小", medium: "中", large: "大" } as const;
type Size = keyof typeof label;
```

需要固定順序、要跑迴圈時用陣列；每個選項都有附帶資料時用物件。

## 為什麼不用 enum

`enum` 也能做到，但它會產生額外的執行程式碼，而且 Node.js 直接執行 `.ts` 檔時，預設只會移除型別，不支援 `enum`。陣列加 `as const` 就是普通的 JavaScript，沒有這個問題。
