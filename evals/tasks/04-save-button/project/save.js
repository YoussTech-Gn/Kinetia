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
  try {
    await save();
    status.textContent = "Saved";
  } catch (e) {
    status.textContent = "Could not save. Try again.";
  }
});
