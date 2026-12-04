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

export default {
  plugins: [
    resolve("stylelint-high-performance-animation"),
    resolve("stylelint-plugin-logical-css"),
    resolve("@double-great/stylelint-a11y"),
    stylelint.createPlugin(ruleName, checkOrder),
    stylelint.createPlugin(reducedName, checkReduced),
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
  },
};
