// Kinetia motion tokens (Jetpack Compose). Values match the shared token set in references/tokens.md.
// Compose spring(dampingRatio, stiffness) has no mass: pass dampingRatio = zeta and the stiffness column.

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
}

fun motionDir(isRtl: Boolean): Int = if (isRtl) -1 else 1
