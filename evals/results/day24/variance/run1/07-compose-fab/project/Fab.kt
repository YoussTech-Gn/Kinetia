package kinetia.task

import androidx.compose.animation.AnimatedVisibility
import androidx.compose.animation.core.CubicBezierEasing
import androidx.compose.animation.core.tween
import androidx.compose.animation.fadeIn
import androidx.compose.animation.fadeOut
import androidx.compose.foundation.layout.Box
import androidx.compose.foundation.layout.size
import androidx.compose.material3.FloatingActionButton
import androidx.compose.material3.Text
import androidx.compose.runtime.Composable
import androidx.compose.ui.Modifier
import androidx.compose.ui.unit.dp
import kinetia.motion.MotionDurations
import kinetia.motion.MotionEase

private val FabFade = tween<Float>(
    durationMillis = MotionDurations.fast,
    easing = MotionEase.out.let { (x1, y1, x2, y2) ->
        CubicBezierEasing(x1.toFloat(), y1.toFloat(), x2.toFloat(), y2.toFloat())
    },
)

@Composable
fun TaskFab(visible: Boolean, onClick: () -> Unit) {
    // Holds the button's space after it leaves, so nothing around it shifts.
    Box(Modifier.size(56.dp)) {
        AnimatedVisibility(
            visible = visible,
            enter = fadeIn(FabFade),
            exit = fadeOut(FabFade),
        ) {
            // The button stays composed while it fades out; taps then must do nothing.
            FloatingActionButton(onClick = { if (visible) onClick() }) {
                Text("+")
            }
        }
    }
}

@Composable
fun SettingsRow(title: String) {
    Text(title)
}
