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

private val easeOut = MotionEase.out.let {
    CubicBezierEasing(it[0].toFloat(), it[1].toFloat(), it[2].toFloat(), it[3].toFloat())
}
private val fabFade = tween<Float>(durationMillis = MotionDurations.fast, easing = easeOut)

@Composable
fun TaskFab(visible: Boolean, onClick: () -> Unit) {
    // AnimatedVisibility removes the button from composition once the exit ends,
    // so a hidden FAB has no hit target and no accessibility node.
    AnimatedVisibility(
        visible = visible,
        enter = fadeIn(fabFade),
        exit = fadeOut(fabFade),
    ) {
        FloatingActionButton(onClick = onClick) {
            Text("+")
        }
    }
}

// Deliberately not animated: see Spec Record "settings-row".
@Composable
fun SettingsRow(title: String) {
    Text(title)
}
