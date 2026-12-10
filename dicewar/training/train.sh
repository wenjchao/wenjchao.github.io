#!/bin/sh
set -eu
TRAINING_DIR=$(CDPATH= cd -- "$(dirname -- "$0")" && pwd)
if [ ! -x "$TRAINING_DIR/.venv/bin/python" ]; then
    printf '%s\n' '請先執行 training/setup.sh 建立訓練環境。' >&2
    exit 1
fi
cd "$TRAINING_DIR/.."
exec "$TRAINING_DIR/.venv/bin/python" -m training.train "$@"
