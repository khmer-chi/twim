---
title: Mac 的 crontab 執行 Node.js 一直失敗
createtime: 202506231719
description: 在終端機跑得好好的 Node.js 腳本，放進 crontab 就失敗。原因是 cron 的 PATH 只有 /usr/bin 和 /bin，這裡整理解法和除錯步驟。
---

在 Mac mini M4 上寫了一個 Node.js 腳本，手動執行沒問題，放進 crontab 就一直失敗。

原因是 **cron 不會載入你的 shell 設定**，`PATH` 只有 `/usr/bin:/bin`，找不到用 Homebrew 安裝的 `node`。

## 解法

在 crontab 最上面加兩行，讓環境跟終端機一致：

```bash
SHELL=/bin/zsh
PATH=/opt/homebrew/bin:/usr/local/bin:/usr/bin:/bin

*/10 * * * * cd /Users/me/my-project && node index.js >> /tmp/my-job.log 2>&1
```

`/opt/homebrew/bin` 是 Apple 晶片 Mac 的 Homebrew 路徑，Intel Mac 則是 `/usr/local/bin`。

如果 Node.js 是用 nvm、fnm 這類工具裝的，路徑又不一樣。先在終端機執行 `which node`，把查到的資料夾加進 `PATH`，或直接寫完整路徑。

## 怎麼確認是環境問題

cron 失敗時不會跳出任何訊息，要自己把線索留下來。

**第一步：把錯誤寫進檔案。** 在指令後面加上 `>> /tmp/my-job.log 2>&1`，`2>&1` 的意思是錯誤訊息也一起寫。看到 `command not found: node` 就是 PATH 的問題。

**第二步：看 cron 實際的環境。** 暫時加這一行，等一分鐘後打開檔案，和終端機的 `env` 比較：

```bash
* * * * * env > /tmp/cron-env.txt
```

**第三步：在終端機模擬。** 不用每次都等 cron 觸發：

```bash
env -i HOME="$HOME" PATH=/usr/bin:/bin /bin/sh -c 'node -v'
```

這裡會失敗，cron 就會失敗。

## 其他容易踩的地方

- **工作目錄**：cron 從家目錄開始執行，腳本裡的相對路徑會找不到檔案，所以前面要先 `cd`。
- **百分比符號**：`%` 在 crontab 裡有特殊意義，`date +%Y%m%d` 要寫成 `date +\%Y\%m\%d`。
- **隱私權限**：要讀「桌面」「文件」「下載項目」裡的檔案時，macOS 可能會擋下 cron。最簡單的做法是把專案放在別的資料夾。

## 要不要改用 launchd

macOS 自己的排程工具是 launchd。最大的差別是睡眠：到了時間但 Mac 在睡覺，cron 會直接跳過那一次；launchd 的 `StartCalendarInterval` 會在喚醒後補跑。

launchd 的設定檔比 crontab 囉唆很多。一直開著的機器用 crontab 就夠，筆電或一定不能漏跑的工作再考慮 launchd。`PATH` 的問題兩邊都有，launchd 要寫在 `EnvironmentVariables` 裡。
