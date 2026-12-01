# source scripts/env.sh before rendering: keeps Remotion bundles out of the shared temp dir
export REMOTION_TMP=/tmp/remotion-tmp
export TMPDIR=$REMOTION_TMP TEMP=$REMOTION_TMP TMP=$REMOTION_TMP
mkdir -p "$REMOTION_TMP"
