---
title: 農家樂柵欄怎麼判斷圈地？用程式計算牧場
createtime: 202506181554
description: 桌遊農家樂（Agricola）的牧場容量怎麼算，以及如何用程式判斷柵欄有沒有圍起來。附可以直接點擊操作的互動展示。
---

桌遊農家樂（Agricola）裡，柵欄要圍成封閉的牧場才能養動物。人眼一看就知道有沒有圍好，換成程式要怎麼判斷？我用 pixi.js 寫了一個可以直接點的版面，做成 npm 套件。

<script setup>
const fenceArray=[
  "1-2-H", "0-0-H", "1-0-H",
  "0-0-V", "2-0-H", "3-0-V",
  "3-1-V", "2-2-H", "0-2-H",
  "0-1-V", "0-2-V", "0-3-H",
  "1-3-H", "2-3-H", "3-2-V",
];
</script>

## 直接試試看

點格子之間的線可以放上或拿掉柵欄，下面會顯示目前的圈地：

<BoardGameAgricolaFence :fenceArray />

預設的例子用 15 根柵欄圍出兩塊牧場，一塊 6 格、一塊 3 格。拿掉任何一根外圍的柵欄，就不算圍好了。

## 牧場規則

- 農場是 5 × 3，共 15 格；每位玩家最多 15 根柵欄。
- 牧場要完全被柵欄圍住，農場邊緣也要放柵欄，不能拿版圖邊界當圍牆。
- 一塊牧場只能養一種動物，每格可以放 2 隻。
- 牧場裡每有一個馬廄，整塊牧場的容量就變成 2 倍。

所以一塊 3 格、有 1 個馬廄的牧場可以放 3 × 2 × 2 = 12 隻。上面的展示沒有計算馬廄，只算格子數 × 2。

## 用字串表示柵欄

每根柵欄都用 `x-y-方向` 表示，`H` 是橫的，`V` 是直的：

- `0-0-H`：格子 (0, 0) 上面那根
- `0-0-V`：格子 (0, 0) 左邊那根

格子 (x, y) 的四邊就是 `x-y-H`、`x-(y+1)-H`、`x-y-V`、`(x+1)-y-V`。相鄰的格子會共用同一根柵欄，放進 `Set` 就不會重複計算。

## 我的套件怎麼判斷

1. **檢查端點**：圍好的柵欄，每個端點至少連著兩根。只要有一個端點只連一根，就有缺口，直接結束。
2. **掃描每一列和每一行**：把同一條線上的柵欄排序，相鄰兩根之間的格子算成同一組。
3. **反過來驗證**：用找到的格子推算應該有哪些柵欄，數量和實際的不同，就不是正確的圈地。
4. **合併**：有共同格子的組別合在一起，就是一塊一塊的牧場。

## 如果重寫，我會用填滿

現在回頭看，有更簡單的做法，就是小畫家的油漆桶：從一格開始往四個方向擴散，遇到柵欄就停。如果擴散到農場外面，代表有缺口；沒有跑出去，就是一塊牧場。

```js
const W = 5;
const H = 3;

function getPastures(fences) {
  const seen = new Set();
  const pastures = [];

  for (let x = 0; x < W; x++) {
    for (let y = 0; y < H; y++) {
      if (seen.has(`${x}-${y}`)) continue;

      const cells = [];
      const stack = [[x, y]];
      let closed = true;
      seen.add(`${x}-${y}`);

      while (stack.length) {
        const [cx, cy] = stack.pop();
        cells.push(`${cx}-${cy}`);

        const sides = [
          [cx, cy - 1, `${cx}-${cy}-H`],
          [cx, cy + 1, `${cx}-${cy + 1}-H`],
          [cx - 1, cy, `${cx}-${cy}-V`],
          [cx + 1, cy, `${cx + 1}-${cy}-V`],
        ];

        for (const [nx, ny, fence] of sides) {
          if (fences.has(fence)) continue;
          if (nx < 0 || ny < 0 || nx >= W || ny >= H) {
            closed = false; // 跑到農場外面，有缺口
            continue;
          }
          if (seen.has(`${nx}-${ny}`)) continue;
          seen.add(`${nx}-${ny}`);
          stack.push([nx, ny]);
        }
      }

      if (closed) pastures.push(cells);
    }
  }
  return pastures;
}
```

用上面展示的 15 根柵欄測試，同樣得到 6 格和 3 格兩塊牧場。而且每塊牧場各自判斷：其中一塊有缺口，另一塊還是算數。我的套件則是只要有一處沒圍好，就整個當作沒有圈地。

不過它不會檢查多餘的柵欄，例如牧場中間插了一根沒有隔開任何東西的。要完全符合規則，還是得加上第一步的端點檢查。

## 安裝

```bash
npm install board-game-agricola-fence
```

```js
import { renderBoard } from "board-game-agricola-fence";

const { fenceKeySet, watch } = renderBoard(document.getElementById("root"));

fenceKeySet.add("0-0-H");

watch((fences, pastures) => {
  console.log(fences, pastures);
});
```

原始碼在 [GitHub](https://github.com/khmer-chi/board-game-agricola-fence)，MIT 授權。

做這個也是為了練習：用 Vite 打包函式庫、用 [semantic-release](/article/semantic-release) 自動發布，以及在 Vue 網站裡使用 React 寫的元件。現在這個頁面就是 VitePress（Vue），裡面的版面則是 pixi-react 畫的。
