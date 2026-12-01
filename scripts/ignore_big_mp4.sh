#!/usr/bin/env bash
# Appends every .mp4 over 100 MB (outside node_modules and .git) to .gitignore, once each.
cd "$(dirname "$0")/.." || exit 1
find . -name '*.mp4' -size +100M -not -path './node_modules/*' -not -path './.git/*' | sed 's|^\./||' | while read -r f; do
  grep -qxF "/$f" .gitignore || echo "/$f" >> .gitignore
done
