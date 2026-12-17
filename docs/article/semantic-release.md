---
title: semantic-release：用 git commit 自動決定版本號
createtime: 202506131946
description: semantic-release 會依照 commit 訊息自動升版並發布到 npm。整理對應規則、GitHub Actions 設定，以及 feat! 不會發版等實測結果。
---

把專案打包成 npm 套件之後，每次發布都要想版本號、改 `package.json`、打 tag。semantic-release 會讀 commit 訊息，把這些事全部做完。我的 [pixi-vue](/article/release-open-source-pixi-vue) 就是用它發布的。

## 版本號的意思

版本號遵循語意化版本（SemVer），格式是 `主版本.次版本.修訂版本`：

| 變動位置 | 什麼時候用 | 例子 |
| --- | --- | --- |
| 主版本 MAJOR | 不相容的改動 | 1.2.1 → 2.0.0 |
| 次版本 MINOR | 新增功能，舊的用法不受影響 | 1.2.1 → 1.3.0 |
| 修訂版本 PATCH | 修正錯誤 | 1.2.1 → 1.2.2 |

前面的數字增加時，後面的要歸零。

## commit 怎麼寫

```txt
<type>(<scope>): <description>
```

`scope` 可以省略，用來表示影響範圍，例如 `feat(api): 新增查詢條件`。

我用預設設定實際跑過一次分析，結果如下：

| commit | 結果 |
| --- | --- |
| `feat: …` | 次版本 |
| `fix: …` | 修訂版本 |
| `perf: …` | 修訂版本 |
| 內文有 `BREAKING CHANGE: …` | 主版本 |
| `docs:`、`chore:`、`refactor:`、`test:`、`style:` | 不發布 |
| `feat!: …` | **不發布** |
| `fix:少了空格` | **不發布** |
| 沒有照格式寫 | 不發布 |

## 兩個容易踩的坑

**`feat!:` 不會發版。** 很多教學說加驚嘆號代表重大更新，但 semantic-release 預設用的是 Angular 規則，不認得這個寫法，整個 commit 會被忽略。要嘛改寫 `BREAKING CHANGE:`：

```txt
feat: 改用新的設定格式

BREAKING CHANGE: 不再支援舊的 config.json
```

要嘛安裝 `conventional-changelog-conventionalcommits` 並指定規則，`feat!:` 就會升主版本：

```js
module.exports = {
  branches: ["main"],
  plugins: [
    ["@semantic-release/commit-analyzer", { preset: "conventionalcommits" }],
    ["@semantic-release/release-notes-generator", { preset: "conventionalcommits" }],
    "@semantic-release/npm",
    "@semantic-release/github",
  ],
};
```

**冒號後面一定要空格。** `fix:修正錯誤` 看起來沒問題，但不會被辨識，也不會報錯，只會發現版本怎麼沒動。

## 最小設定

pixi-vue 的 `release.config.cjs` 只有這樣，其他都用預設值：

```js
module.exports = {
  branches: ["main", { name: "next", prerelease: true }],
};
```

推到 `main` 發布正式版，推到 `next` 發布 `2.0.0-next.1` 這種測試版。

GitHub Actions 的重點部分：

```yaml
permissions:
  contents: write
  issues: write
  pull-requests: write

steps:
  - uses: actions/checkout@v4
    with:
      fetch-depth: 0
  - uses: actions/setup-node@v4
  - run: npm ci
  - run: npm run build
  - run: npx semantic-release
    env:
      GITHUB_TOKEN: ${{ secrets.GITHUB_TOKEN }}
      NPM_TOKEN: ${{ secrets.NPM_TOKEN }}
```

`package.json` 裡的版本號不用管，真正的版本以 git tag 為準。我的就一直寫著 `0.0.0-development`。

## 先試跑再上線

```bash
npx semantic-release --dry-run
```

它會告訴你下一版是幾號、為什麼，但不會真的發布。發布到 npm 的版本號不能重複使用，第一次設定時值得先跑一次。

## 適合用在哪裡

適合會發布給別人用的套件。如果是自己的網站或 App，沒有人在意版本號，為了它規定每個人怎麼寫 commit 就不太划算。
