const list = document.getElementById("toasts");
const TOAST_LIFETIME = 4000;

// Read a motion token (in ms) from CSS so JS and CSS never disagree.
function token(name) {
  return parseFloat(getComputedStyle(document.documentElement).getPropertyValue(name)) || 0;
}

function createToast(text) {
  const li = document.createElement("li");
  li.className = "toast";
  const clip = document.createElement("div");
  clip.className = "toast-clip";
  const body = document.createElement("div");
  body.className = "toast-body";
  body.textContent = text;
  clip.append(body);
  li.append(clip);
  return li;
}

function dismissToast(li) {
  if (li.classList.contains("is-leaving")) return;
  li.classList.add("is-leaving");
  // Remove on a timer, not on transitionend (canceled transitions fire no end event).
  setTimeout(() => li.remove(), token("--motion-duration-base") + 50);
}

// Insert a whole batch in one DOM write, so the stack reflows once,
// and stagger only the visual entrance. The total stays within the stagger cap.
function showToasts(texts) {
  const n = texts.length;
  const duration = token("--motion-duration-base");
  const step = token("--motion-stagger-step");
  const cap = token("--motion-stagger-cap");
  const gap = n > 1 ? Math.min(step, Math.max(0, (cap - duration) / (n - 1))) : 0;

  const fragment = document.createDocumentFragment();
  texts.forEach((text, i) => {
    const li = createToast(text);
    const delay = Math.round(i * gap);
    li.style.setProperty("--enter-delay", `${delay}ms`);
    fragment.append(li);
    // Offset the lifetime by the same delay so the batch also leaves in order.
    setTimeout(() => dismissToast(li), TOAST_LIFETIME + delay);
  });
  list.append(fragment);
}

function showToast(text) {
  showToasts([text]);
}

document.getElementById("import").addEventListener("click", () => {
  const files = Array.from({ length: 12 }, (_, i) => `Imported file-${i + 1}.csv`);
  showToasts(files);
});
