#!/usr/bin/env bash
# Clears old Remotion bundle folders between render batches. Only remotion-webpack-bundle-* under REMOTION_TMP.
T="${REMOTION_TMP:-/tmp/remotion-tmp}"
mkdir -p "$T"
n=$(find "$T" -maxdepth 1 -type d -name 'remotion-webpack-bundle-*' | wc -l)
find "$T" -maxdepth 1 -type d -name 'remotion-webpack-bundle-*' -exec rm -rf {} +
echo "cleared $n bundle folder(s) in $T"
