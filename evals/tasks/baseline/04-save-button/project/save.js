// Fake network call: 600–1200 ms, fails about one time in three.
function save() {
  return new Promise((resolve, reject) => {
    setTimeout(() => (Math.random() < 1 / 3 ? reject(new Error("Network error")) : resolve()), 600 + Math.random() * 600);
  });
}

const form = document.getElementById("profile");
const status = document.getElementById("status");
const button = document.getElementById("save");
const label = button.querySelector(".label");

const LABELS = { idle: "Save", saving: "Saving…", saved: "Saved", failed: "Try again" };
let busy = false;
let resetTimer;

function setState(state) {
  button.dataset.state = state;
  label.textContent = LABELS[state];
  // aria-disabled (not `disabled`) so keyboard focus isn't dropped mid-save
  button.setAttribute("aria-disabled", String(state === "saving"));
}

form.addEventListener("submit", async (event) => {
  event.preventDefault();
  if (busy) return; // swallows double-clicks / repeated Enter while a save is in flight
  busy = true;
  clearTimeout(resetTimer);
  status.textContent = "";
  setState("saving");
  try {
    await save();
    setState("saved");
    status.textContent = "Saved";
    resetTimer = setTimeout(() => setState("idle"), 2000);
  } catch (e) {
    setState("failed");
    status.textContent = "Could not save. Try again.";
    // stays in "failed" until the user retries; the label already says what to do
  } finally {
    busy = false;
  }
});

setState("idle");
