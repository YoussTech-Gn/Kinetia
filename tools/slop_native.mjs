// React Native / Reanimated checks for slop_check.mjs. Source text only; reuses the SL1 rule IDs.
const COMMENT_OR_STRING = /\/\/[^\n]*|\/\*[\s\S]*?\*\/|"(?:\\.|[^"\\\n])*"|'(?:\\.|[^'\\\n])*'|`(?:\\.|[^`\\])*`/g;
const SPRING_DAMPING_FLOOR = 10;

// Blank comments and strings but keep every offset, so matches map back to source lines.
const maskNonCode = (text) => text.replace(COMMENT_OR_STRING, (m) => m.replace(/[^\n]/g, " "));

function callArguments(code, open) {
  const args = [];
  let depth = 0;
  let start = open + 1;
  for (let i = open; i < code.length; i++) {
    if ("([{".includes(code[i])) depth++;
    else if (")]}".includes(code[i])) depth--;
    if (depth === 0 || (depth === 1 && code[i] === ",")) {
      args.push(code.slice(start, i).trim());
      start = i + 1;
      if (depth === 0) break;
    }
  }
  return args;
}

function allowsOvershoot(text, index) {
  const lineStart = text.lastIndexOf("\n", index) + 1;
  const previousStart = text.lastIndexOf("\n", lineStart - 2) + 1;
  const lineEnd = text.indexOf("\n", index);
  return /kinetia-allowed:\s*overshoot/.test(text.slice(previousStart, lineEnd === -1 ? text.length : lineEnd));
}

export function analyzeNative(text) {
  const code = maskNonCode(text);
  const hits = [];
  const hit = (ruleId, index, message) => hits.push({ ruleId, severity: "HIGH", index, message });

  // Reanimated repeats forever for any non-positive repetition count.
  for (const m of code.matchAll(/\bwithRepeat\s*\(/g)) {
    const reps = callArguments(code, m.index + m[0].length - 1)[1];
    if (reps !== undefined && /^(?:-\d+|0)$/.test(reps)) {
      hit("slop-infinite-pulse", m.index, `Infinite withRepeat (reps ${reps}); stop it when the state it reports ends.`);
    }
  }

  // Matched file-wide so that a shared spring config object is caught too.
  if (/\bwithSpring\b/.test(code)) {
    for (const m of code.matchAll(/\bdamping\s*:\s*(\d+(?:\.\d+)?)/g)) {
      if (Number(m[1]) < SPRING_DAMPING_FLOOR && !allowsOvershoot(text, m.index)) {
        hit("slop-bounce-utility", m.index, `Bouncy spring (damping ${m[1]} is under ${SPRING_DAMPING_FLOOR}) not named in Allowed.`);
      }
    }
  }

  const fromZero = [
    /\bscale[XY]?\s*:\s*0(?:\.0+)?(?=\s*[,}\n])/g,
    /\b\w*[sS]cale\w*\s*=\s*(?:useSharedValue|useRef\(\s*new Animated\.Value)\(\s*0(?:\.0+)?\s*\)/g,
  ];
  for (const pattern of fromZero) {
    for (const m of code.matchAll(pattern)) {
      hit("craft-scale-zero", m.index, "Avoid growing from scale 0; start near 0.95 with opacity 0.");
    }
  }

  return hits;
}
