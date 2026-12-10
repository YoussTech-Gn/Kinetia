#!/usr/bin/env bash
# Record one Android interaction. screenrecord and both taps share one adb shell.
# Host-side taps while screenrecord runs elsewhere can write an empty file.
# Logs Android animation scales and active display refresh rate into *.events.json.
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

clean_json_val() {
  printf '%s' "$1" | tr -d '\r\n"\\' | sed 's/^[[:space:]]*//;s/[[:space:]]*$//'
}

WIN_SCALE=$(clean_json_val "$(adb shell settings get global window_animation_scale 2>/dev/null || echo unknown)")
TRANS_SCALE=$(clean_json_val "$(adb shell settings get global transition_animation_scale 2>/dev/null || echo unknown)")
ANIM_SCALE=$(clean_json_val "$(adb shell settings get global animator_duration_scale 2>/dev/null || echo unknown)")
[ -n "$WIN_SCALE" ] || WIN_SCALE="unknown"
[ -n "$TRANS_SCALE" ] || TRANS_SCALE="unknown"
[ -n "$ANIM_SCALE" ] || ANIM_SCALE="unknown"

DISPLAY_RAW=$(adb shell dumpsys display 2>/dev/null | tr -d '\r' || true)
DISPLAY_FPS=$(printf '%s\n' "$DISPLAY_RAW" | sed -nE 's/.*renderFrameRate[= ]+([0-9]+(\.[0-9]+)?).*/\1/p' | head -n 1)
if [ -z "$DISPLAY_FPS" ]; then
  DISPLAY_FPS=$(printf '%s\n' "$DISPLAY_RAW" | sed -nE 's/.*fps=([0-9]+(\.[0-9]+)?).*/\1/p' | head -n 1)
fi
DISPLAY_FPS=$(clean_json_val "$DISPLAY_FPS")
[ -n "$DISPLAY_FPS" ] || DISPLAY_FPS="unknown"

is_scale_one() {
  case "$1" in
    1|1.0|1.00) return 0 ;;
    *) return 1 ;;
  esac
}
if ! is_scale_one "$WIN_SCALE" || ! is_scale_one "$TRANS_SCALE" || ! is_scale_one "$ANIM_SCALE"; then
  echo "WARNING: Android animation scale is not 1.0 (window=$WIN_SCALE, transition=$TRANS_SCALE, animator=$ANIM_SCALE); measured durations may be scaled." >&2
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
cat > "$SIDE" <<EOF
{
  "clock": "video_ms",
  "offset": { "status": "UNVERIFIED", "note": "Scheduled from sleeps inside the device shell, not measured against frame 0." },
  "device": {
    "window_animation_scale": "$WIN_SCALE",
    "transition_animation_scale": "$TRANS_SCALE",
    "animator_duration_scale": "$ANIM_SCALE",
    "display_fps": "$DISPLAY_FPS"
  },
  "events": [
    { "name": "trigger", "t": 400 },
    { "name": "interrupt", "t": 480 }
  ]
}
EOF
echo "$OUT"
