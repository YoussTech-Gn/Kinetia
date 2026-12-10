// Install the pinned packages in ../scripts, or beside this file when copying it.
import { createRequire } from "node:module";
import { fileURLToPath, pathToFileURL } from "node:url";

const require = createRequire(import.meta.url);
const resolve = name => require.resolve(name, {
  paths: ["../scripts/", "./"].map(dir => fileURLToPath(new URL(dir, import.meta.url))),
});
const { default: stylelint } = await import(pathToFileURL(resolve("stylelint")));

// Stylelint 18.2.0's shorthand rule misses this reset-only longhand.
const ruleName = "kinetia/no-timeline-reset";
const message = stylelint.utils.ruleMessages(ruleName, {
  rejected: "Move animation-timeline after animation to preserve scroll progress",
});
const checkOrder = enabled => (root, result) => {
  if (!stylelint.utils.validateOptions(result, ruleName, { actual: enabled, possible: [true] })) return;
  root.walkDecls(/^animation$/i, node => {
    // Only compare sibling declarations in the same block and cascade priority.
    for (let prev = node.prev(); prev; prev = prev.prev()) {
      if (prev.type !== "decl" || prev.prop.toLowerCase() !== "animation-timeline") continue;
      if (!prev.important || node.important) {
        stylelint.utils.report({ ruleName, result, node, message: message.rejected });
      }
      break;
    }
  });
};
checkOrder.ruleName = ruleName;
checkOrder.messages = message;

// Reduced motion, Kinetia's way (tokens.md): travel is multiplied by --motion-travel, which one
// global @media block sets to 0. @double-great/stylelint-a11y's rule wants a media block per
// animated selector and rejected that pattern (day 11, D-20). This rule accepts a selector when
// its animation is covered by any of:
//   - it sits inside @media (prefers-reduced-motion: ...) or the same selector appears in one,
//   - its transitions touch no movement property (opacity and colour may stay),
//   - every movement value it sets is identity or multiplied by var(--motion-travel).
// Keyframe animations still need a reduced-motion block, as before.
const reducedName = "kinetia/reduced-motion";
const reducedMessage = stylelint.utils.ruleMessages(reducedName, {
  rejected: selector => `Expected ${selector} to reduce motion: multiply travel by var(--motion-travel) or add a prefers-reduced-motion block`,
});
const MOVEMENT = /^(?:transform|translate|scale|rotate|inset(?:-.*)?|top|right|bottom|left|margin(?:-.*)?|offset-.*)$/i;
const IDENTITY = /^(?:none|0|0px|0%|1|0 0|0px 0px|0% 0%|1 1|0deg|initial|unset)$/i;
const inReducedMedia = node => {
  for (let p = node.parent; p; p = p.parent)
    if (p.type === "atrule" && /media/i.test(p.name) && /prefers-reduced-motion/i.test(p.params)) return true;
  return false;
};
const transitioned = rule => {
  const props = new Set();
  rule.walkDecls(/^transition(?:-property)?$/i, decl => {
    if (decl.parent !== rule) return;
    for (const part of decl.value.split(","))
      props.add(decl.prop.toLowerCase() === "transition-property" ? part.trim().toLowerCase() : part.trim().split(/\s+/)[0].toLowerCase());
  });
  return props;
};
const checkReduced = enabled => (root, result) => {
  if (!stylelint.utils.validateOptions(result, reducedName, { actual: enabled, possible: [true] })) return;
  const covered = new Set();
  root.walkRules(rule => { if (inReducedMedia(rule)) for (const s of rule.selectors) covered.add(s.trim()); });
  root.walkRules(rule => {
    if (inReducedMedia(rule) || rule.parent?.type === "atrule" && /starting-style|keyframes/i.test(rule.parent.name)) return;
    if (rule.selectors.every(s => covered.has(s.trim()))) return;
    const own = rule.nodes.filter(n => n.type === "decl");
    const animates = own.some(d => /^animation(?:-name)?$/i.test(d.prop) && !/^none$/i.test(d.value.trim()));
    const props = transitioned(rule);
    const moves = [...props].some(p => p === "all" || MOVEMENT.test(p));
    if (!animates && !moves) return;
    const movementDecls = own.filter(d => MOVEMENT.test(d.prop));
    const scaled = movementDecls.every(d => IDENTITY.test(d.value.trim()) || /var\(\s*--motion-travel/.test(d.value));
    if (!animates && scaled) return;
    stylelint.utils.report({ ruleName: reducedName, result, node: rule, message: reducedMessage.rejected(rule.selector) });
  });
};
checkReduced.ruleName = reducedName;
checkReduced.messages = reducedMessage;

// Slop warnings (K57). Severity stays warning until the thresholds are measured beyond the fixture.
const pulseName = "kinetia/infinite-pulse";
const pulseMessage = stylelint.utils.ruleMessages(pulseName, {
  rejected: "Infinite scale or opacity animation reads as a pulse",
});
const hoverName = "kinetia/hover-scale";
const hoverMessage = stylelint.utils.ruleMessages(hoverName, {
  rejected: (n) => `${n} :hover rules scale the element; that is hover-scale spam`,
});
const bounceName = "kinetia/bouncy-utility";
const bounceMessage = stylelint.utils.ruleMessages(bounceName, {
  rejected: "Overshooting easing on a utility control; add /* kinetia-allowed: overshoot */ only when Allowed names it",
});
const keyframePulses = new Set();
const collectPulses = root => {
  keyframePulses.clear();
  root.walkAtRules(/keyframes$/i, at => {
    let hit = false;
    at.walkDecls(/^(?:opacity|scale|transform)$/i, decl => {
      if (/^opacity$/i.test(decl.prop) || /^scale$/i.test(decl.prop) || /scale\s*\(/i.test(decl.value)) hit = true;
    });
    if (hit) keyframePulses.add(at.params.trim().replace(/^["']|["']$/g, ""));
  });
};
const animationBits = value => {
  let name = "";
  let infinite = false;
  for (const raw of value.split(",")) {
    const parts = raw.trim().split(/\s+/);
    if (parts.some(p => /^infinite$/i.test(p))) infinite = true;
    const ident = parts.find(p => /^[A-Za-z_][\w-]*$/.test(p) && !/^(?:infinite|alternate|alternate-reverse|forwards|backwards|both|none|paused|running|linear|ease|ease-in|ease-out|ease-in-out|normal|reverse|step-start|step-end)$/i.test(p));
    if (ident) name = ident;
  }
  return { name, infinite };
};
const allowedOvershoot = rule => rule.nodes?.some(n => n.type === "comment" && /kinetia-allowed:\s*overshoot/.test(n.text));
const overshoots = value => {
  for (const m of value.matchAll(/cubic-bezier\(\s*([-+.\d]+)\s*,\s*([-+.\d]+)\s*,\s*([-+.\d]+)\s*,\s*([-+.\d]+)\s*\)/gi)) {
    const y1 = Number(m[2]);
    const y2 = Number(m[4]);
    if (y1 < 0 || y1 > 1 || y2 < 0 || y2 > 1) return true;
  }
  for (const m of value.matchAll(/linear\(\s*([^)]*)\)/gi)) {
    for (const part of m[1].split(",")) {
      const t = part.trim();
      const num = t.match(/^([-+]?\d*\.?\d+)/);
      if (!num) continue;
      const rest = t.slice(num[0].length).trim();
      if (rest.startsWith("%") || /^(?:m?s)\b/i.test(rest)) continue;
      const v = Number(num[1]);
      if (v < 0 || v > 1) return true;
    }
  }
  return false;
};
const checkPulse = enabled => (root, result) => {
  if (!stylelint.utils.validateOptions(result, pulseName, { actual: enabled, possible: [true] })) return;
  collectPulses(root);
  root.walkRules(rule => {
    let name = "";
    let infinite = false;
    rule.walkDecls(/^(?:animation|animation-name|animation-iteration-count)$/i, decl => {
      if (decl.parent !== rule) return;
      const prop = decl.prop.toLowerCase();
      if (prop === "animation-name") name = decl.value.split(",")[0].trim();
      if (prop === "animation-iteration-count" && /infinite/i.test(decl.value)) infinite = true;
      if (prop === "animation") {
        const bits = animationBits(decl.value);
        if (bits.name) name = bits.name;
        if (bits.infinite) infinite = true;
      }
    });
    if (infinite && keyframePulses.has(name)) {
      stylelint.utils.report({ ruleName: pulseName, result, node: rule, message: pulseMessage.rejected });
    }
  });
};
checkPulse.ruleName = pulseName;
checkPulse.messages = pulseMessage;
const checkHover = enabled => (root, result) => {
  if (!stylelint.utils.validateOptions(result, hoverName, { actual: enabled, possible: [true] })) return;
  const hits = [];
  root.walkRules(rule => {
    if (!/:hover\b/i.test(rule.selector)) return;
    const scaled = rule.nodes?.some(n => n.type === "decl" && /^(?:transform|scale)$/i.test(n.prop)
      && (/scale\s*\(/i.test(n.value) || (/^scale$/i.test(n.prop) && !/^(?:1|100%|none)$/i.test(n.value.trim()))));
    if (scaled) hits.push(rule);
  });
  if (hits.length < 3) return;
  for (const rule of hits) {
    stylelint.utils.report({ ruleName: hoverName, result, node: rule, message: hoverMessage.rejected(hits.length) });
  }
};
checkHover.ruleName = hoverName;
checkHover.messages = hoverMessage;
const checkBounce = enabled => (root, result) => {
  if (!stylelint.utils.validateOptions(result, bounceName, { actual: enabled, possible: [true] })) return;
  root.walkDecls(/^(?:transition|transition-timing-function|animation|animation-timing-function)$/i, decl => {
    if (!overshoots(decl.value)) return;
    if (decl.parent?.type === "rule" && allowedOvershoot(decl.parent)) return;
    stylelint.utils.report({ ruleName: bounceName, result, node: decl, message: bounceMessage.rejected });
  });
};
checkBounce.ruleName = bounceName;
checkBounce.messages = bounceMessage;

// Craft warnings (references/craft.md).
const scaleZeroName = "kinetia/no-scale-zero";
const scaleZeroMessage = stylelint.utils.ruleMessages(scaleZeroName, {
  rejected: "Avoid growing from scale(0); start near scale(0.95) with opacity: 0 (see references/craft.md)",
});
const checkScaleZero = enabled => (root, result) => {
  if (!stylelint.utils.validateOptions(result, scaleZeroName, { actual: enabled, possible: [true] })) return;
  root.walkDecls(/^(?:transform|scale)$/i, decl => {
    const prop = decl.prop.toLowerCase();
    const hit = prop === "scale"
      ? /^0(?:\.0+)?(?:\s+0(?:\.0+)?)*$/i.test(decl.value.trim())
      : /\bscale\(\s*0(?:\.0+)?(?:\s*,\s*0(?:\.0+)?)?\s*\)|\bscale3d\(\s*0(?:\.0+)?\s*,\s*0(?:\.0+)?\s*,/i.test(decl.value);
    if (hit) stylelint.utils.report({ ruleName: scaleZeroName, result, node: decl, message: scaleZeroMessage.rejected });
  });
};
checkScaleZero.ruleName = scaleZeroName;
checkScaleZero.messages = scaleZeroMessage;

const hoverMediaName = "kinetia/hover-needs-media";
const hoverMediaMessage = stylelint.utils.ruleMessages(hoverMediaName, {
  rejected: selector => `Wrap ${selector} in @media (hover: hover) to avoid sticky hover on touch screens (see references/craft.md)`,
});
const inHoverMedia = node => {
  for (let p = node.parent; p; p = p.parent)
    if (p.type === "atrule" && /^media$/i.test(p.name) && /\(\s*hover\s*:\s*hover\s*\)/i.test(p.params)) return true;
  return false;
};
const checkHoverMedia = enabled => (root, result) => {
  if (!stylelint.utils.validateOptions(result, hoverMediaName, { actual: enabled, possible: [true] })) return;
  root.walkRules(rule => {
    if (!/:hover\b/i.test(rule.selector) || inHoverMedia(rule)) return;
    stylelint.utils.report({ ruleName: hoverMediaName, result, node: rule, message: hoverMediaMessage.rejected(rule.selector) });
  });
};
checkHoverMedia.ruleName = hoverMediaName;
checkHoverMedia.messages = hoverMediaMessage;

export default {
  plugins: [
    resolve("stylelint-high-performance-animation"),
    resolve("stylelint-plugin-logical-css"),
    resolve("@double-great/stylelint-a11y"),
    stylelint.createPlugin(ruleName, checkOrder),
    stylelint.createPlugin(reducedName, checkReduced),
    stylelint.createPlugin(pulseName, checkPulse),
    stylelint.createPlugin(hoverName, checkHover),
    stylelint.createPlugin(bounceName, checkBounce),
    stylelint.createPlugin(scaleZeroName, checkScaleZero),
    stylelint.createPlugin(hoverMediaName, checkHoverMedia),
  ],
  rules: {
    "declaration-property-value-disallowed-list": {
      "/^transition(?:-property)?$/i": ["/(?:^|[\\s,])all(?=$|[\\s,])/i"],
    },
    "declaration-block-no-shorthand-property-overrides": true,
    [ruleName]: true,
    "plugin/no-low-performance-animation-properties": [true, { ignore: "paint-properties" }],
    "logical-css/require-logical-properties": true,
    [reducedName]: true,
    [pulseName]: [true, { severity: "warning" }],
    [hoverName]: [true, { severity: "warning" }],
    [bounceName]: [true, { severity: "warning" }],
    [scaleZeroName]: [true, { severity: "warning" }],
    [hoverMediaName]: [true, { severity: "warning" }],
  },
};
