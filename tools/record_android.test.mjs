import test from "node:test";
import assert from "node:assert/strict";
import { chmodSync, existsSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join, delimiter } from "node:path";
import { spawnSync } from "node:child_process";
import { fileURLToPath } from "node:url";

const script = fileURLToPath(new URL("../skills/kinetia/scripts/record_android.sh", import.meta.url));

function findBash() {
  if (process.platform === "win32") {
    for (const candidate of [
      "C:\\Program Files\\Git\\bin\\bash.exe",
      "C:\\Program Files\\Git\\usr\\bin\\bash.exe",
    ]) {
      if (existsSync(candidate)) return candidate;
    }
  }
  const r = spawnSync("bash", ["--version"], { encoding: "utf8" });
  return r.status === 0 ? "bash" : null;
}

const BASH = findBash();

function runWithStubAdb(t, envOverrides) {
  const dir = mkdtempSync(join(tmpdir(), "kinetia-rec-android-"));
  t.after(() => rmSync(dir, { recursive: true, force: true }));
  const adbPath = join(dir, "adb");
  writeFileSync(
    adbPath,
    `#!/usr/bin/env bash
set -eu
if [ "$1" = "shell" ]; then
  shift
  case "$*" in
    "settings get global window_animation_scale") printf '%s\\r\\n' "$STUB_WIN" ;;
    "settings get global transition_animation_scale") printf '%s\\r\\n' "$STUB_TRANS" ;;
    "settings get global animator_duration_scale") printf '%s\\r\\n' "$STUB_ANIM" ;;
    "dumpsys display") printf '%s\\r\\n' "$STUB_DISPLAY" ;;
    rm*) exit 0 ;;
    screenrecord*) exit 0 ;;
    *) exit 0 ;;
  esac
elif [ "$1" = "pull" ]; then
  printf 'fake-mp4-bytes' > "$3"
fi
`,
    "utf8"
  );
  try { chmodSync(adbPath, 0o755); } catch {}
  const outMp4 = join(dir, "clip.mp4");
  const env = {
    ...process.env,
    PATH: `${dir}${delimiter}${process.env.PATH ?? ""}`,
    MSYS_NO_PATHCONV: "1",
    ...envOverrides,
  };
  const res = spawnSync(BASH, [script, outMp4, "976", "2266"], { encoding: "utf8", env });
  const sidePath = join(dir, "clip.events.json");
  const sidecar = existsSync(sidePath) ? JSON.parse(readFileSync(sidePath, "utf8")) : null;
  return { res, sidecar };
}

test("record_android.sh syntax check passes", { skip: !BASH }, () => {
  const r = spawnSync(BASH, ["-n", script], { encoding: "utf8" });
  assert.equal(r.status, 0, r.stderr);
});

test("record_android.sh warns on non-1.0 scales and logs scales + display_fps to events.json", { skip: !BASH }, (t) => {
  const { res, sidecar } = runWithStubAdb(t, {
    STUB_WIN: "0.5",
    STUB_TRANS: "0.5",
    STUB_ANIM: "0.5",
    STUB_DISPLAY: 'DisplayDeviceInfo{"Built-in Screen", modeId 2, renderFrameRate 120.00001, supportedModes [{fps=60.0}]}',
  });
  assert.equal(res.status, 0, res.stderr);
  assert.match(res.stderr, /WARNING: Android animation scale is not 1\.0 \(window=0\.5, transition=0\.5, animator=0\.5\)/);
  assert.deepEqual(sidecar.device, {
    window_animation_scale: "0.5",
    transition_animation_scale: "0.5",
    animator_duration_scale: "0.5",
    display_fps: "120.00001",
  });
});

test("record_android.sh stays silent on 1.0 scales and falls back to unknown display_fps when unparseable", { skip: !BASH }, (t) => {
  const { res, sidecar } = runWithStubAdb(t, {
    STUB_WIN: "1.0",
    STUB_TRANS: "1",
    STUB_ANIM: "1.00",
    STUB_DISPLAY: "OEM custom display output without standard fps token",
  });
  assert.equal(res.status, 0, res.stderr);
  assert.doesNotMatch(res.stderr, /WARNING:/);
  assert.deepEqual(sidecar.device, {
    window_animation_scale: "1.0",
    transition_animation_scale: "1",
    animator_duration_scale: "1.00",
    display_fps: "unknown",
  });
});
