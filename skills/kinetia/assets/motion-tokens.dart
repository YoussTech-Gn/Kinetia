// Kinetia motion tokens (Flutter). Copy into the user's project.
// Values match assets/motion-tokens.css and motion-tokens.ts. tools/check_repo.mjs compares them.
// SpringDescription takes mass, stiffness and the damping coefficient (not zeta).
// withDampingRatio sets damping = ratio * 2 * sqrt(mass * stiffness).
// With mass 1, the stored damping is that coefficient. Pass the triple as written.

class MotionDurations {
  static const press = 90;
  static const fast = 150;
  static const base = 240;
  static const slow = 380;
  static const staggerStep = 30;
  static const staggerCap = 500;
}

class MotionEase {
  static const out = [0.23, 1, 0.32, 1];
  static const inOut = [0.77, 0, 0.175, 1];
  static const easeIn = [0.68, 0, 0.77, 0];
}

class MotionSpring {
  final int damping;
  final int stiffness;
  final int mass;
  const MotionSpring({required this.damping, required this.stiffness, required this.mass});
}

class MotionSprings {
  static const ui = MotionSpring(damping: 32, stiffness: 400, mass: 1);
  static const snappy = MotionSpring(damping: 40, stiffness: 400, mass: 1);
  static const expressive = MotionSpring(damping: 28, stiffness: 400, mass: 1);
}

int motionDir(bool isRtl) => isRtl ? -1 : 1;
