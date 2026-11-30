#!/usr/bin/env sh
set -eu

grep -rl '(Basic)' --exclude-dir=node_modules --exclude-dir=.next --exclude-dir=.git . |
  while IFS= read -r file; do
    if command -v sed >/dev/null 2>&1; then
      sed -i 's/ (Basic)//g; s/(Basic)//g' "$file"
    fi
  done
