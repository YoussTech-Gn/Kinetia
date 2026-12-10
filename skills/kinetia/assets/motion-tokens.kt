// Kinetia motion tokens (Jetpack Compose). Copy into the user's project.
// Values match assets/motion-tokens.css and motion-tokens.ts. tools/check_repo.mjs compares them.
// Compose spring(dampingRatio, stiffness) has no mass. SpringSimulation uses
// naturalFrequency = sqrt(stiffness) and damping coefficient = 2 * naturalFrequency * dampingRatio,
// so mass is implicitly 1. Pass dampingRatio = zeta (the ratio column in references/tokens.md)
// and the stiffness column. Do not adopt Spring.StiffnessMedium (1500).

package kinetia.motion

object MotionDurations {
    const val press = 90
    const val fast = 150
    const val base = 240
    const val slow = 380
    const val staggerStep = 30
    const val staggerCap = 500
}

object MotionEase {
    val out = doubleArrayOf(0.23, 1.0, 0.32, 1.0)
    val inOut = doubleArrayOf(0.77, 0.0, 0.175, 1.0)
    val easeIn = doubleArrayOf(0.68, 0.0, 0.77, 0.0)
}

data class MotionSpring(val damping: Int, val stiffness: Int, val mass: Int)

object MotionSprings {
    val ui = MotionSpring(damping = 32, stiffness = 400, mass = 1)
    val snappy = MotionSpring(damping = 40, stiffness = 400, mass = 1)
    val expressive = MotionSpring(damping = 28, stiffness = 400, mass = 1)
}

fun motionDir(isRtl: Boolean): Int = if (isRtl) -1 else 1
