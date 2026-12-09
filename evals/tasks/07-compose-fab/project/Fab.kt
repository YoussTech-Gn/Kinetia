package kinetia.task

import androidx.compose.material3.FloatingActionButton
import androidx.compose.material3.Text
import androidx.compose.runtime.Composable
import androidx.compose.ui.Modifier
import androidx.compose.ui.draw.alpha

@Composable
fun TaskFab(visible: Boolean, onClick: () -> Unit) {
    FloatingActionButton(
        onClick = onClick,
        modifier = Modifier.alpha(if (visible) 1f else 0f),
    ) {
        Text("+")
    }
}

@Composable
fun SettingsRow(title: String) {
    Text(title)
}
