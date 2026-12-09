package kinetia.task

import androidx.compose.animation.AnimatedVisibility
import androidx.compose.animation.core.CubicBezierEasing
import androidx.compose.animation.core.tween
import androidx.compose.animation.fadeIn
import androidx.compose.animation.fadeOut
import androidx.compose.material3.FloatingActionButton
import androidx.compose.material3.Text
import androidx.compose.runtime.Composable
import kinetia.motion.MotionDurations
import kinetia.motion.MotionEase

// Fade only: no travel, so reduced motion needs no separate path.
// AnimatedVisibility removes the button from composition after the exit,
// so a hidden button cannot be tapped or focused (alpha 0 kept it live).
private val fabFadeSpec = tween<Float>(
    durationMillis = MotionDurations.fast,
    easing = CubicBezierEasing(
        MotionEase.out[0].toFloat(), MotionEase.out[1].toFloat(),
        MotionEase.out[2].toFloat(), MotionEase.out[3].toFloat(),
    ),
)

@Composable
fun TaskFab(visible: Boolean, onClick: () -> Unit) {
    AnimatedVisibility(
        visible = visible,
        enter = fadeIn(fabFadeSpec),
        exit = fadeOut(fabFadeSpec),
    ) {
        FloatingActionButton(onClick = onClick) {
            Text("+")
        }
    }
}

@Composable
fun SettingsRow(title: String) {
    Text(title)
}
