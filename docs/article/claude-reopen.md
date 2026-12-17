---
title: Mac 重開機後，把 Claude Code 對話全部接回來
createtime: 202612171020
description: claude-reopen 會記住重開機前開著的 Claude Code 對話，開機後一次接回。介紹用法，以及怎麼判斷對話是被中斷還是自己關掉的。
---

同時開著好幾個 Claude Code 對話時，Mac 一重開機就全部不見。對話紀錄其實還在，可以用 `claude --resume` 接回，麻煩的是要想起來剛剛開了哪幾個、各在哪個資料夾。

所以我寫了一個小工具 [claude-reopen](https://github.com/khmer-chi/claude-reopen)，支援 macOS 內建的「終端機」。

## 用起來像這樣

```txt
$ claude-reopen
目前開著 0 個對話，剩餘記憶體 54%

重開機前開著的
  1. 網站改版                       my-website               12-16 15:13
  2. 修登入錯誤                     my-app                   12-16 15:13

輸入編號開啟（例如 1 3）；a＝全部；-2＝從清單移除第 2 個；直接按 Enter＝取消
> 1 2
```

第一個對話會開在目前的視窗，其他的各開一個新視窗，並且切到原本的資料夾。

## 安裝

需要 macOS、Claude Code，以及 Xcode Command Line Tools 內附的 Python 3：

```bash
git clone https://github.com/khmer-chi/claude-reopen.git
cd claude-reopen
./claude-reopen install
```

它會安裝一個每分鐘執行一次的背景程式，記下目前開著哪些對話。資料只放在自己的電腦。不想用了就執行 `claude-reopen uninstall`。

## 怎麼知道哪些是「被重開機中斷」的

記下開著的對話不難，難的是分辨**被中斷的**和**自己關掉的**。把早就結束的對話也列出來，清單很快就沒辦法看。

**用開機識別碼分辨有沒有重開機。** macOS 每次開機都會產生一組新的 ID：

```bash
sysctl -n kern.bootsessionuuid
```

每筆紀錄都存下當時的 ID。跟現在的不同，就是重開機之前的對話。比起用開機時間推算，這個方式不受調整時鐘影響。

**留 5 分鐘緩衝。** 關機時各個程式不是同時結束的，終端機可能比背景程式早關。如果要求「最後一次記錄時還開著」，這些對話會被誤認為是自己關掉的。所以在最後記錄時間的前 5 分鐘內消失的，都算被中斷。

**確認程式真的還在。** 只看程式編號（PID）不夠，因為編號會重複使用，舊的 PID 可能已經是別的程式。所以會連啟動時間一起比對。

**在同一個視窗換對話，不算中斷。** 用 `/clear` 或 `/resume` 換到另一個對話時，舊的是主動離開，要從清單拿掉。

## 兩個小細節

**先顯示剩餘記憶體。** 一次接回很多對話很吃記憶體，所以選擇之前會先看到還剩多少。

**中文對齊。** 中文字在終端機佔兩格，用一般的補空白方式，表格會歪掉。Python 可以用 `unicodedata.east_asian_width()` 查每個字佔幾格：

```python
import unicodedata

def width(text):
    return sum(2 if unicodedata.east_asian_width(c) in "WF" else 1 for c in text)
```

## 限制

- 它讀取的是 Claude Code 的內部檔案，Claude Code 改版後可能要跟著修。
- 只能接回對話。當時正在跑的指令、視窗位置都不會恢復。
- 啟動時另外加的參數不會帶回來。
- 只支援內建的「終端機」。用 iTerm2、Ghostty 或 tmux 的話，說明文件裡有列出其他人做的工具。

這還是早期版本，遇到問題歡迎到 [GitHub](https://github.com/khmer-chi/claude-reopen/issues) 回報。
