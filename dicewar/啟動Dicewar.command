#!/bin/bash
# 在 Finder 雙擊即可啟動；與 dicewars.py 放在同一個資料夾。

fail() {
  printf '%s\n' "$1" >&2
  if [ -t 0 ]; then
    read -r -p "按 Enter 關閉…" dicewar_reply
  fi
  exit 1
}

cd -- "$(dirname -- "$0")" || fail "無法開啟 Dicewar 資料夾。"

command -v python3 >/dev/null 2>&1 || fail "找不到 Python 3。請先從 https://www.python.org/downloads/macos/ 安裝 Python 3.9 以上版本。"
python3 -c 'import sys; sys.exit(0 if sys.version_info >= (3, 9) else 1)' || fail "Dicewar 需要 Python 3.9 以上版本，請更新 Python 後再啟動。"
[ -f dicewars.py ] || fail "找不到 dicewars.py。請把這個啟動檔放回 dicewar 資料夾。"

python3 dicewars.py "$@"
dicewar_exit_code=$?
if [ "$dicewar_exit_code" -ne 0 ] && [ "$dicewar_exit_code" -ne 130 ] && [ -t 0 ]; then
  read -r -p "啟動失敗，請查看上方訊息。按 Enter 關閉…" dicewar_reply
fi
exit "$dicewar_exit_code"
