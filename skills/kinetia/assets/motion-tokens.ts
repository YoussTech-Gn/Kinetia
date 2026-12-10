// Kinetia motion tokens (React Native / Expo, Reanimated 4). Copy into the user's project.
// Values follow Provenia SKILL.md section C2; contract: docs/CONTRACT.md in the Kinetia repository.
// Parity: every number here must equal assets/motion-tokens.css (checked by tools/check_repo.mjs).
import { I18nManager } from 'react-native';
import { cubicBezier } from 'react-native-reanimated';

// Read once at load: React Native requires an app restart when the layout direction changes.
// Valid only when the app lets the OS mirror the layout (I18nManager.forceRTL / allowRTL).
export const motionDir = I18nManager.isRTL ? -1 : 1;

// Apps that switch language at runtime and mirror the layout themselves keep I18nManager.isRTL
// false. Pass the app's own flag instead (for example from its language store): motionDirFor(isRTL).
export const motionDirFor = (isRTL: boolean): 1 | -1 => (isRTL ? -1 : 1);

export const motionDurations = {
  press: 90, fast: 150, base: 240, slow: 380,
  staggerStep: 30, staggerCap: 500,
} as const;

export const motionEase = {
  out: cubicBezier(0.23, 1, 0.32, 1),       // CSS transition descriptor. Use Easing.bezier for withTiming.
  easeIn: cubicBezier(0.68, 0, 0.77, 0),    // Exits only; derived point mirror of out.
  inOut: cubicBezier(0.77, 0, 0.175, 1),
};

// ζ = damping / (2√(stiffness × mass)); do not mix with duration/dampingRatio (they override these).
export const motionSprings = {
  ui:         { damping: 32, stiffness: 400, mass: 1 }, // ζ 0.80, overshoot 1.5%
  snappy:     { damping: 40, stiffness: 400, mass: 1 }, // ζ 1.00, no overshoot
  expressive: { damping: 28, stiffness: 400, mass: 1 }, // ζ 0.70, overshoot 4.6%
} as const;
