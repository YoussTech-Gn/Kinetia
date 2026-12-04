// Fake network call: 600–1200 ms, fails about one time in three.
function save() {
  return new Promise((resolve, reject) => {
    setTimeout(() => (Math.random() < 1 / 3 ? reject(new Error("Network error")) : resolve()), 600 + Math.random() * 600);
  });
}

const form = document.getElementById("profile");
const status = document.getElementById("status");
const button = document.getElementById("save");

const SAVED_HOLD_MS = 2000; // how long "Saved" stays before the button returns to "Save"
const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)");
let resetTimer = 0;
let shake = null;

function setState(state) {
  button.dataset.state = state;
  // While saving, keep the button focusable (no `disabled`, which drops focus)
  // but announce it as unavailable.
  button.setAttribute("aria-disabled", String(state === "saving"));
  button.setAttribute("aria-busy", String(state === "saving"));
  for (const label of button.querySelectorAll(".label")) {
    label.setAttribute("aria-hidden", String(label.dataset.for !== state));
  }
}

// Failure nudge: a short horizontal shake. Symmetric, but still multiplied by
// the direction token. WAAPI so a new attempt can cancel it from wherever it is.
function nudge() {
  shake?.cancel();
  if (reduceMotion.matches) return; // the red colour and "Retry" label carry the meaning
  const dir = getComputedStyle(button).getPropertyValue("--motion-dir").trim() === "-1" ? -1 : 1;
  const x = (px) => `translateX(${px * dir}px)`;
  shake = button.animate(
    [{ transform: x(0) }, { transform: x(-4) }, { transform: x(4) }, { transform: x(-2) }, { transform: x(0) }],
    { duration: 240, easing: "cubic-bezier(0.23, 1, 0.32, 1)" } // --motion-duration-base, --motion-ease-out
  );
}

form.addEventListener("submit", async (event) => {
  event.preventDefault();
  // Double-click / double Enter guard: one request at a time.
  if (button.dataset.state === "saving") return;

  clearTimeout(resetTimer);
  shake?.cancel();
  setState("saving");
  status.textContent = "Saving…";

  try {
    await save();
    setState("saved");
    status.textContent = "Saved";
    resetTimer = setTimeout(() => setState("idle"), SAVED_HOLD_MS);
  } catch (e) {
    // Stay in "failed" until the user acts: an error must not disappear on its own.
    setState("failed");
    status.textContent = "Could not save. Try again.";
    nudge();
  }
});
