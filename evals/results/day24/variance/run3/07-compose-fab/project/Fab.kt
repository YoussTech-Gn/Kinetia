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

// Material 3 default FAB size.
private val FabSlot = 56.dp

private val FabFade = tween<Float>(
    durationMillis = MotionDurations.fast,
    easing = MotionEase.out.let { (x1, y1, x2, y2) ->
        CubicBezierEasing(x1.toFloat(), y1.toFloat(), x2.toFloat(), y2.toFloat())
    },
)

@Composable
fun TaskFab(visible: Boolean, onClick: () -> Unit) {
    // The slot outlives the button, so neighbors do not move when it leaves.
    Box(Modifier.size(FabSlot)) {
        AnimatedVisibility(
            visible = visible,
            enter = fadeIn(FabFade),
            exit = fadeOut(FabFade),
        ) {
            // The button stays composed until the fade ends; ignore taps meanwhile.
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
