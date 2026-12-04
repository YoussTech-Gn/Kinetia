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

export default {
  plugins: [
    resolve("stylelint-high-performance-animation"),
    resolve("stylelint-plugin-logical-css"),
    resolve("@double-great/stylelint-a11y"),
    stylelint.createPlugin(ruleName, checkOrder),
  ],
  rules: {
    "declaration-property-value-disallowed-list": {
      "/^transition(?:-property)?$/i": ["/(?:^|[\\s,])all(?=$|[\\s,])/i"],
    },
    "declaration-block-no-shorthand-property-overrides": true,
    [ruleName]: true,
    "plugin/no-low-performance-animation-properties": [true, { ignore: "paint-properties" }],
    "logical-css/require-logical-properties": true,
    "a11y/media-prefers-reduced-motion": true,
  },
};
