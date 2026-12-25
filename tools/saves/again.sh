#!/bin/sh
# again.sh OUT.json   after check.sh: saves every planet that was looked at, loads the page again with that save and compares once more: now nothing at all may differ (but for what grows, ages and is earned)
OUT=$(realpath -m "$1"); cd "$(dirname "$0")/../.."; R="sh tools/items/r.sh"
$R eval "GOTO('nhome');save();flush();saveProfile();1" >/dev/null; $R dump "$OUT"; exec sh tools/saves/check.sh "$OUT"
