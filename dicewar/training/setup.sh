#!/bin/sh
set -eu
TRAINING_DIR=$(CDPATH= cd -- "$(dirname -- "$0")" && pwd)
if command -v uv >/dev/null 2>&1; then
    if [ ! -x "$TRAINING_DIR/.venv/bin/python" ]; then
        uv venv --python 3.12 "$TRAINING_DIR/.venv"
    fi
    "$TRAINING_DIR/.venv/bin/python" -c 'import sys; assert sys.version_info[:2] == (3, 12), "Training requires Python 3.12"'
    uv pip install --python "$TRAINING_DIR/.venv/bin/python" -r "$TRAINING_DIR/requirements.txt"
else
    TRAINING_PYTHON=${TRAINING_PYTHON:-python3.12}
    if [ ! -x "$TRAINING_DIR/.venv/bin/python" ]; then
        "$TRAINING_PYTHON" -c 'import sys; assert sys.version_info[:2] == (3, 12), "Install Python 3.12 or uv first"'
        "$TRAINING_PYTHON" -m venv "$TRAINING_DIR/.venv"
    fi
    "$TRAINING_DIR/.venv/bin/python" -c 'import sys; assert sys.version_info[:2] == (3, 12), "Training requires Python 3.12"'
    "$TRAINING_DIR/.venv/bin/python" -m pip install -r "$TRAINING_DIR/requirements.txt"
fi
printf '%s\n' '訓練環境已準備好。請依 training/README.md 執行試跑。'
