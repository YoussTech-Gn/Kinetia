package kinetia.task

import androidx.compose.animation.AnimatedVisibility
import androidx.compose.animation.core.CubicBezierEasing
import androidx.compose.animation.core.tween
import androidx.compose.animation.fadeIn
import androidx.compose.animation.fadeOut
import androidx.compose.foundation.layout.Box
import androidx.compose.foundation.layout.sizeIn
import androidx.compose.material3.FloatingActionButton
import androidx.compose.material3.Text
import androidx.compose.runtime.Composable
import androidx.compose.ui.Modifier
import androidx.compose.ui.unit.dp
import kinetia.motion.MotionDurations
import kinetia.motion.MotionEase

private val EaseOut = MotionEase.out.map(Double::toFloat)
    .let { (x1, y1, x2, y2) -> CubicBezierEasing(x1, y1, x2, y2) }

@Composable
fun TaskFab(visible: Boolean, onClick: () -> Unit) {
    val fade = tween<Float>(MotionDurations.fast, easing = EaseOut)

    // The box keeps the button's space after it leaves, so nothing around it moves.
    Box(Modifier.sizeIn(minWidth = 56.dp, minHeight = 56.dp)) {
        AnimatedVisibility(visible = visible, enter = fadeIn(fade), exit = fadeOut(fade)) {
            FloatingActionButton(
                // The button is still composed while it fades out; ignore those taps.
                onClick = { if (visible) onClick() },
            ) {
                Text("+")
            }
        }
    }
}

@Composable
fun SettingsRow(title: String) {
    Text(title)
}
