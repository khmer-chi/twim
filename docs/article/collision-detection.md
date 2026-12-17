---
title: 2D 碰撞檢測：從向量投影到分離軸定理（SAT）
createtime: 202506041900
description: 用 JavaScript 實作分離軸定理，判斷兩個凸多邊形有沒有碰撞，並算出要推開多少距離。附可以直接執行的程式碼。
---

兩個矩形都沒有旋轉時，碰撞檢測很簡單，比較上下左右就好。但只要物件會旋轉，或形狀是三角形，就要用分離軸定理（Separating Axis Theorem，SAT）。

這篇從需要的向量運算開始，最後寫出一個能用的 `collide()`。

## 先講最簡單的 AABB

AABB 是沒有旋轉的矩形。兩個軸都有重疊，就是碰到了：

```js
function aabb(a, b) {
  return (
    a.x < b.x + b.width &&
    a.x + a.width > b.x &&
    a.y < b.y + b.height &&
    a.y + a.height > b.y
  );
}
```

SAT 其實是同一個想法的延伸：AABB 只檢查 x、y 兩個軸，SAT 檢查更多方向的軸。

## 分離軸定理在說什麼

> 兩個凸多邊形如果沒有碰到，一定找得到一條直線把它們隔開。

想像拿手電筒從某個方向照，兩個形狀在牆上各有一段影子。只要**有一個方向**的影子沒有重疊，兩個形狀就沒有碰到；**所有方向**都重疊，才是真的碰到。

方向有無限多個，但對凸多邊形來說，只要檢查每條邊的法向量（跟邊垂直的方向）就夠了。

## 需要的向量工具

```js
class Vec {
  constructor(x, y) {
    this.x = x;
    this.y = y;
  }
  sub(v) {
    return new Vec(this.x - v.x, this.y - v.y);
  }
  mul(n) {
    return new Vec(this.x * n, this.y * n);
  }
  // 內積
  dot(v) {
    return this.x * v.x + this.y * v.y;
  }
  // 長度
  len() {
    return Math.hypot(this.x, this.y);
  }
  // 單位向量：方向一樣，長度是 1
  unit() {
    return this.mul(1 / this.len());
  }
  // 法向量：轉 90 度
  normal() {
    return new Vec(-this.y, this.x);
  }
}
```

最重要的是**內積**。一個點和單位向量做內積，得到的就是它在那個方向上的影子位置。

## 把形狀投影到一個軸

每個頂點都投影過去，最小值到最大值就是影子的範圍：

```js
function project(points, axis) {
  const values = points.map((p) => p.dot(axis));
  return [Math.min(...values), Math.max(...values)];
}
```

## 完整的碰撞檢測

```js
function collide(a, b) {
  let depth = Infinity;
  let axis = null;

  for (const shape of [a, b]) {
    for (let i = 0; i < shape.length; i++) {
      const edge = shape[(i + 1) % shape.length].sub(shape[i]);
      const n = edge.normal().unit();

      const [minA, maxA] = project(a, n);
      const [minB, maxB] = project(b, n);
      const overlap = Math.min(maxA, maxB) - Math.max(minA, minB);

      // 找到一個沒有重疊的方向，就確定沒碰到
      if (overlap <= 0) return null;

      // 記住重疊最少的方向
      if (overlap < depth) {
        depth = overlap;
        axis = n;
      }
    }
  }

  return { depth, axis };
}
```

頂點要依序繞一圈排列，順時針或逆時針都可以。

## 試試看

```js
const box = (x, y, s) => [
  new Vec(x, y),
  new Vec(x + s, y),
  new Vec(x + s, y + s),
  new Vec(x, y + s),
];
const triangle = [new Vec(0, 0), new Vec(4, 0), new Vec(0, 4)];

collide(box(0, 0, 2), box(1, 0, 2)); // { depth: 1, ... } 碰到
collide(box(0, 0, 2), box(3, 0, 2)); // null 沒碰到
collide(triangle, box(2.5, 2.5, 2)); // null 沒碰到
```

第三個例子最能看出差別。三角形的外框是 0 到 4，方塊從 2.5 開始，用 AABB 判斷會說碰到了；但方塊其實在三角形斜邊的外側，SAT 才會給出正確答案。

## 碰到之後要推開多少

`collide()` 回傳的 `axis` 是重疊最少的方向，`depth` 是重疊的量。沿著這個方向移動這段距離，就是把兩個物件分開的最短路徑。

要注意 `axis` 可能指向任一邊，推開之前先用兩個形狀的中心點確認方向，不然會越推越進去。

## 限制與效能

- **只適用凸多邊形。** 凹進去的形狀要先切成幾個凸多邊形。
- **圓形要另外處理**：圓沒有邊，要多檢查「圓心到最近頂點」的方向。
- **能少開根號就少開。** 只想知道有沒有碰到、不需要 `depth` 時，`unit()` 可以省略，影子會等比例放大，但有沒有重疊不會變。
- **先用 AABB 篩選。** 物件多的時候，先用便宜的 AABB 排除離很遠的，剩下的再跑 SAT。

## 參考資料

- [遊戲碰撞偵測（davidhsu666）](https://davidhsu666.com/archives/gamecollisiondetection/)

> 2026 年 12 月更新：舊版的程式碼有錯字，也不能直接執行，已經全部重寫並測試過。
