const list = document.getElementById("toasts");
const VISIBLE_MS = 4000;
const queued = [];

// Toasts requested in the same tick form one batch, so CSS can stagger them.
function showToast(text) {
  queued.push(text);
  if (queued.length === 1) queueMicrotask(flushBatch);
}

function flushBatch() {
  const texts = queued.splice(0);
  const slots = texts.map((text, i) => createSlot(text, i, Math.max(texts.length - 1, 1)));
  list.append(...slots);
  slots.forEach((slot) => setTimeout(() => dismiss(slot), VISIBLE_MS));
}

function createSlot(text, index, span) {
  const slot = document.createElement("li");
  slot.className = "toast-slot";
  slot.style.setProperty("--i", index);
  slot.style.setProperty("--span", span);
  const clip = document.createElement("div");
  clip.className = "toast-clip";
  const toast = document.createElement("div");
  toast.className = "toast";
  toast.textContent = text;
  clip.append(toast);
  slot.append(clip);
  return slot;
}

// Remove once the exit animations finish. If none run (unsupported CSS), removal is immediate.
function dismiss(slot) {
  slot.dataset.state = "leaving";
  const running = slot.getAnimations({ subtree: true }).map((a) => a.finished);
  Promise.allSettled(running).then(() => slot.remove());
}

document.getElementById("import").addEventListener("click", () => {
  for (let i = 1; i <= 12; i++) showToast(`Imported file-${i}.csv`);
});
