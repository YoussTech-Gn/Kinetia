// Fake network call: 600–1200 ms, fails about one time in three.
function save() {
  return new Promise((resolve, reject) => {
    setTimeout(() => (Math.random() < 1 / 3 ? reject(new Error("Network error")) : resolve()), 600 + Math.random() * 600);
  });
}

const form = document.getElementById("profile");
const status = document.getElementById("status");

form.addEventListener("submit", async (event) => {
  event.preventDefault();
  // A double-click or Enter while a request is running must not start a second one.
  if (saveButton.isSaving()) return;
  saveButton.set("saving");
  status.textContent = "Saving…";
  try {
    await save();
    saveButton.set("saved");
    status.textContent = "Saved";
  } catch (e) {
    saveButton.set("failed");
    status.textContent = "Could not save. Try again.";
  }
});

// Editing after a result means the old result no longer describes the form.
form.addEventListener("input", () => {
  if (!saveButton.isSaving()) saveButton.set("idle");
});
