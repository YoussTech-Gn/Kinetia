#!/usr/bin/env bash
# Record one Android interaction. screenrecord and both taps share one adb shell.
# Host-side taps while screenrecord runs elsewhere can write an empty file.
# This script does not install adb.

set -eu
if ! command -v adb >/dev/null 2>&1; then
  echo "adb was not found. Install platform-tools and connect a device. This script does not install it."
  exit 2
fi
OUT=${1:?usage: record_android.sh OUT.mp4 X Y}
X=${2:?tap x}
Y=${3:?tap y}
if ! [[ "$X" =~ ^[0-9]+$ && "$Y" =~ ^[0-9]+$ ]]; then
  echo "X and Y must be integer pixels."
  exit 3
fi
REMOTE=/sdcard/kinetia-record.mp4
adb shell "screenrecord --time-limit 8 $REMOTE >/dev/null 2>&1 & pid=\$!; sleep 0.4; input tap $X $Y; sleep 0.08; input tap $X $Y; sleep 1.2; wait \$pid"
adb pull "$REMOTE" "$OUT"
adb shell rm -f "$REMOTE"
if [ ! -s "$OUT" ]; then
  echo "The recording is empty. The taps and screenrecord must stay in one adb shell session."
  exit 3
fi
SIDE="${OUT%.*}.events.json"
cat > "$SIDE" <<'EOF'
{
  "clock": "video_ms",
  "offset": { "status": "UNVERIFIED", "note": "Scheduled from sleeps inside the device shell, not measured against frame 0." },
  "events": [
    { "name": "trigger", "t": 400 },
    { "name": "interrupt", "t": 480 }
  ]
}
EOF
echo "$OUT"
