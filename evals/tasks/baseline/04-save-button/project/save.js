// Fake network call: 600–1200 ms, fails about one time in three.
function save() {
  return new Promise((resolve, reject) => {
    setTimeout(() => (Math.random() < 1 / 3 ? reject(new Error("Network error")) : resolve()), 600 + Math.random() * 600);
  });
}

const form = document.getElementById("profile");
const status = document.getElementById("status");

const saveButton = createSaveButton(document.getElementById("save"));

form.addEventListener("submit", async (event) => {
  event.preventDefault();
  if (saveButton.isSaving()) return; // double-click or Enter while a save is in flight
  saveButton.setState("saving");
  status.textContent = "Saving…";
  try {
    await save();
    saveButton.setState("saved");
    status.textContent = "Saved";
  } catch (e) {
    saveButton.setState("failed");
    status.textContent = "Could not save. Try again.";
  }
});
