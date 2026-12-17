---
title: 16 GB 的 Mac 記憶體用光當機，我寫了一個小守門員
description: 記憶體耗盡讓 Mac 卡死後自動重開機。說明怎麼查原因，並用一個 launchd 腳本在快用完之前先跳出通知。
待確認: 當機經過是否願意公開（12 月 15 日、同時開的程式種類）
---

2026 年 12 月，我的 16 GB Mac 整台卡死，滑鼠不動，過一陣子自己重開機。

原因是記憶體用光。當時同時開著一個吃掉 6.8 GB 的 Python 程式、十幾個 AI 程式助理的對話、虛擬機、視訊會議軟體和 Chrome。

## 為什麼記憶體不夠會重開機

平常記憶體不足時，macOS 會壓縮資料，或把不常用的部分寫到硬碟（swap），只會變慢。但用量衝得太快時，系統連基本工作都做不完。負責監看系統的 watchdog 等不到回應，就會強制觸發 kernel panic 重開機。

重開機後如果看到「你的電腦因為發生問題而重新啟動」，可以到這個資料夾找報告：

```bash
ls -t /Library/Logs/DiagnosticReports/*.panic | head
```

內容出現 `watchdog timeout`，就是系統太久沒有回應。

## 用指令看還剩多少

```bash
memory_pressure -Q
```

```txt
System-wide memory free percentage: 49%
```

「活動監視器」的已使用記憶體常常看起來很滿，因為 macOS 會拿閒置的記憶體當快取，那是正常的。這個百分比比較適合判斷是不是真的快不夠了。

看誰用最多：

```bash
ps -axo rss=,comm= -m | head -5 | awk '{printf "%d MB  %s\n", $1/1024, $2}'
```

## 快用完之前先通知我

既然卡死之後什麼都不能做，就要在那之前知道。這個腳本在剩餘低於 15% 時留下紀錄，並跳出通知：

```bash
#!/bin/bash
LOW=15
LOG="$HOME/Library/Logs/memguard.log"

free=$(memory_pressure -Q | awk -F': ' '/free percentage/ {gsub("%","",$2); print $2}')
[ -z "$free" ] && exit 0
[ "$free" -ge "$LOW" ] && exit 0

{
  echo "===== $(date '+%F %T') 剩餘 ${free}%"
  ps -axo pid=,rss=,comm= -m | head -10
} >> "$LOG"

osascript -e "display notification \"剩餘 ${free}%\" with title \"記憶體警告\""
```

存成 `~/.local/bin/memguard.sh`，再執行 `chmod +x ~/.local/bin/memguard.sh`。

先記錄再通知，順序是故意的。就算下一秒當機，重開機後還是查得到當時是誰吃掉記憶體。

## 用 launchd 每 30 秒執行

存成 `~/Library/LaunchAgents/local.memguard.plist`，`你的帳號` 要換掉，這裡不能用 `~`：

```xml
<?xml version="1.0" encoding="UTF-8"?>
<!DOCTYPE plist PUBLIC "-//Apple//DTD PLIST 1.0//EN" "http://www.apple.com/DTDs/PropertyList-1.0.dtd">
<plist version="1.0">
<dict>
  <key>Label</key><string>local.memguard</string>
  <key>ProgramArguments</key>
  <array><string>/Users/你的帳號/.local/bin/memguard.sh</string></array>
  <key>StartInterval</key><integer>30</integer>
</dict>
</plist>
```

啟用：

```bash
launchctl bootstrap gui/$(id -u) ~/Library/LaunchAgents/local.memguard.plist
```

移除：

```bash
launchctl bootout gui/$(id -u)/local.memguard
```

## 要不要自動結束程式

我自己的版本多了一步：單一的 Python 或 Node 程式超過 6 GB 就自動結束。這兩種通常是我自己跑的腳本，砍掉可以重來。

**不要對所有程式都這樣做。** 自動關掉編輯器或瀏覽器，損失可能比當機還大。先只開通知，觀察一陣子再決定。

## 更根本的做法

守門員只是最後一道防線，真正有用的是別讓它有機會響：

- **限制同時執行的數量。** 批次工作排隊跑，開始前先檢查剩餘記憶體。
- **大檔案一次處理一個。** 用 Python 處理大圖時，用完就關閉，不要整批讀進來。
- **用完就關。** 虛擬機、視訊會議、開發伺服器，都是忘了關就一直佔著。
