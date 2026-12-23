# Testing kit for Christmas Day at Nan's
`bash setup.sh <repo>` puts it in /tmp/xm. Not part of the game.
- `crew.sh draw|nodraw REPO test.js LABEL args…` runs a page test in headless Chromium (TO= seconds, DEV=pc|quest|iphone; quest has the IWER headset emulator). Paths are relative to `thg/`.
- `chk.sh file.js…` checks the syntax of modules. Each test says what it does in its first lines.
