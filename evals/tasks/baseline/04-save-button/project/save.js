// Fake network call: 600–1200 ms, fails about one time in three.
function save() {
  return new Promise((resolve, reject) => {
    setTimeout(() => (Math.random() < 1 / 3 ? reject(new Error("Network error")) : resolve()), 600 + Math.random() * 600);
  });
}

const form = document.getElementById("profile");
const status = document.getElementById("status");
const button = document.getElementById("save");

const LABELS = { idle: "Save", saving: "Saving…", saved: "Saved", failed: "Try again" };
const RESET_AFTER_MS = 2000;
let resetTimer;

// CSS reads data-state to animate; the label text is set here so screen readers get it too.
function setState(state) {
  button.dataset.state = state;
  button.textContent = LABELS[state];
  button.setAttribute("aria-disabled", state === "saving");
}

function showResult(state, message) {
  setState(state);
  status.textContent = message;
  resetTimer = setTimeout(() => setState("idle"), RESET_AFTER_MS);
}

form.addEventListener("submit", async (event) => {
  event.preventDefault();
  // Ignore double-clicks and Enter while a save is in flight.
  if (button.dataset.state === "saving") return;
  clearTimeout(resetTimer);
  status.textContent = "";
  setState("saving");
  try {
    await save();
    showResult("saved", "Saved");
  } catch (e) {
    showResult("failed", "Could not save. Try again.");
  }
});
