#!/bin/zsh
# 安裝自動發文排程（macOS launchd）。重複執行沒關係。
#   移除：launchctl bootout gui/$(id -u)/local.twim-publish; rm ~/Library/LaunchAgents/local.twim-publish.plist
set -eu
export PATH="/opt/homebrew/bin:/usr/bin:/bin"
LABEL=local.twim-publish
CLONE="$HOME/.local/share/twim-publish"
PLIST="$HOME/Library/LaunchAgents/$LABEL.plist"
LOG="$HOME/Library/Logs/twim-publish.log"

[[ -d $CLONE/.git ]] || git clone -q https://github.com/khmer-chi/twim.git "$CLONE"
touch "$CLONE/.publish-clone"
grep -qx .publish-clone "$CLONE/.git/info/exclude" || echo .publish-clone >> "$CLONE/.git/info/exclude"
git -C "$CLONE" pull -q --ff-only

# 每天 10:00 和登入時執行；要不要發由腳本判斷，所以關機錯過也會補上
cat > "$PLIST" <<PLIST_END
<?xml version="1.0" encoding="UTF-8"?>
<!DOCTYPE plist PUBLIC "-//Apple//DTD PLIST 1.0//EN" "http://www.apple.com/DTDs/PropertyList-1.0.dtd">
<plist version="1.0">
<dict>
  <key>Label</key><string>$LABEL</string>
  <key>ProgramArguments</key>
  <array>
    <string>/opt/homebrew/bin/node</string>
    <string>$CLONE/scripts/publish-next.mjs</string>
  </array>
  <key>EnvironmentVariables</key>
  <dict>
    <key>PATH</key><string>/opt/homebrew/bin:/usr/bin:/bin</string>
    <key>LANG</key><string>en_US.UTF-8</string>
  </dict>
  <key>RunAtLoad</key><true/>
  <key>StartCalendarInterval</key>
  <dict>
    <key>Hour</key><integer>10</integer>
    <key>Minute</key><integer>0</integer>
  </dict>
  <key>StandardOutPath</key><string>$LOG</string>
  <key>StandardErrorPath</key><string>$LOG</string>
</dict>
</plist>
PLIST_END
plutil -lint -s "$PLIST"
launchctl bootout "gui/$(id -u)/$LABEL" 2>/dev/null || true
sleep 1
launchctl bootstrap "gui/$(id -u)" "$PLIST"
echo "已安裝 $LABEL，紀錄在 $LOG"
