#!/usr/bin/env bash
# Makes the one-file Windows program from an assembled app folder: tools/single.sh <app folder> <version> <out.exe>
set -euo pipefail
APP=$(cd "$1" && pwd); VER=$2; OUT=$3
HERE=$(cd "$(dirname "$0")" && pwd)
STAGE=$(mktemp -d)
mkdir -p "$STAGE/shell" "$STAGE/core"
cp -a "$APP/." "$STAGE/shell/"
mv "$STAGE/shell/resources/core" "$STAGE/core.tmp" && rmdir "$STAGE/core" && mv "$STAGE/core.tmp" "$STAGE/core"
mkdir -p "$STAGE/shell/resources/core"
# The program's own identity: Electron's and the bundled Node's versions; it changes only when they do.
EV=$(cat "$APP/version" 2>/dev/null || echo e)
NV=$(sha256sum "$APP/resources/runtime/node.exe" | cut -c1-10)
SHELL_ID="app-${EV}-${NV}"
ICON="$APP/resources/core/ui/icon.ico"; [ -f "$ICON" ] || ICON="$STAGE/core/ui/icon.ico"
makensis -V2 -DVERSION="$VER" -DSHELL="$SHELL_ID" -DSTAGE="$STAGE" -DOUT="$(realpath -m "$OUT")" -DICON="$ICON" "$HERE/launcher.nsi"
rm -rf "$STAGE"
echo "$OUT ($SHELL_ID)"
