---
title: Mac 硬碟滿了：把開發工具搬到外接硬碟
description: 228 GB 的系統碟被 Android SDK、Gradle、Xcode 塞滿。用符號連結把它們搬到外接硬碟，工具的設定完全不用改。
待確認: 搬移後的速度感受、外接硬碟型號、釋出多少空間（有數字的話補上會更好）
---

我的 Mac 系統碟只有 228 GB。某天要安裝 iOS 模擬器時失敗，才發現空間已經用完。

開發工具是主要原因：Android SDK、模擬器、Gradle 快取、Flutter、Xcode 的建置檔案，每個都是好幾 GB 起跳，而且預設都放在家目錄。

刪掉快取只能撐一陣子，之後還是會長回來。所以我買了外接硬碟，把它們整個搬過去。

## 先找出誰最佔空間

```bash
du -sh ~/Library/Android ~/.gradle ~/.android ~/.pub-cache \
  ~/Library/Developer/Xcode/DerivedData 2>/dev/null | sort -h
```

也可以直接看家目錄裡最大的資料夾，這個會跑比較久：

```bash
du -d 2 -h ~ 2>/dev/null | sort -h | tail -20
```

## 做法：搬走，再留一個符號連結

符號連結（symlink）像是捷徑，但程式看不出差別。工具照樣讀取 `~/.gradle`，實際上檔案在外接硬碟。

以 `.gradle` 為例，先把 Android Studio 等相關程式關掉：

```bash
DEST=/Volumes/MyDisk/MacOffload
mkdir -p "$DEST"

# 1. 複製
rsync -a ~/.gradle/ "$DEST/.gradle/"

# 2. 原本的先改名，不要急著刪
mv ~/.gradle ~/.gradle.bak

# 3. 建立連結
ln -s "$DEST/.gradle" ~/.gradle
```

實際建置一次專案，確定正常後再刪掉 `~/.gradle.bak`。

我在外接硬碟上維持和家目錄一樣的資料夾結構，例如 `~/Library/Android` 放在 `MacOffload/Library/Android`。日後要找或要搬回來，一看就知道原本在哪。

## Xcode 用設定，不用連結

DerivedData 可以直接在 Xcode 改位置：**Settings → Locations → Derived Data**，選 Custom 再指定外接硬碟上的資料夾。有官方設定的就用官方設定，比較不會在改版後出問題。

## 我搬了什麼、留下什麼

| 項目 | 搬嗎 | 原因 |
| --- | --- | --- |
| Android SDK、模擬器 | 搬 | 很大，要用時才需要 |
| `.gradle`、`.pub-cache` | 搬 | 快取，壞了可以重新下載 |
| Flutter SDK | 搬 | 同上 |
| Docker 虛擬機的磁碟（Colima） | 搬 | 一個檔案就很大 |
| 開機就要執行的服務 | **不搬** | 開機時外接硬碟可能還沒掛載 |
| 常用 App 的資料 | **不搬** | 硬碟沒接上時，App 可能會以為資料不見而重建 |

## 幾個要注意的地方

**硬碟格式要用 APFS。** 出廠是 exFAT 的硬碟不支援符號連結和執行權限，開發工具會出現奇怪的錯誤。到「磁碟工具程式」重新格式化，裡面的資料會全部清空。

**硬碟沒接上時，錯誤訊息會誤導人。** 工具不會說「硬碟沒接」，而是說找不到 SDK 之類的。遇到怪問題先看一下硬碟有沒有掛載：

```bash
ls /Volumes
```

**不要直接拔。** 先退出硬碟。建置到一半斷線，快取很容易壞掉。

**Time Machine 預設不會備份外接硬碟。** 快取不備份沒關係，但專案放在上面的話，記得推到 git 遠端。

## 讓路徑短一點

`/Volumes/MyDisk` 打起來有點長。macOS 可以用 `/etc/synthetic.conf` 在根目錄建立連結：

```txt
MyDisk	Volumes/MyDisk
```

中間**必須是 Tab**，不能用空格，而且第二段開頭沒有斜線。重新開機後，`/MyDisk` 就會指向外接硬碟。

這個檔案會影響開機，改之前先備份，寫完再檢查一次。
