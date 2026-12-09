package kinetia.task

import androidx.compose.animation.AnimatedVisibility
import androidx.compose.animation.EnterTransition
import androidx.compose.animation.ExitTransition
import androidx.compose.animation.fadeIn
import androidx.compose.animation.fadeOut
import androidx.compose.material3.FloatingActionButton
import androidx.compose.material3.Text
import androidx.compose.runtime.Composable

@Composable
fun TaskFab(visible: Boolean, onClick: () -> Unit) {
    val reducedMotion = rememberReducedMotion()
    // AnimatedVisibility leaves the composition once the exit finishes, so the
    // button stops receiving taps. alpha(0f) would only hide the pixels.
    AnimatedVisibility(
        visible = visible,
        enter = if (reducedMotion) EnterTransition.None else fadeIn(),
        exit = if (reducedMotion) ExitTransition.None else fadeOut(),
    ) {
        FloatingActionButton(onClick = onClick) {
            Text("+")
        }
    }
}

// Spec SR-002: no animation, ever. Do not wrap this in animate* or AnimatedVisibility.
@Composable
fun SettingsRow(title: String) {
    Text(title)
}
