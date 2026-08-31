#!/usr/bin/env bash
# 将 yachiyo 模型同步到 public/live2d/yachiyo
set -euo pipefail

SCRIPT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
SRC="$SCRIPT_DIR/yachiyo"
DST="$SCRIPT_DIR/public/live2d/yachiyo"

if [ ! -d "$SRC" ]; then
  echo "Error: $SRC not found" >&2
  exit 1
fi

rm -rf "$DST"
mkdir -p "$SCRIPT_DIR/public/live2d"
cp -r "$SRC" "$DST"
echo "Model copied to $DST"
