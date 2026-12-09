const list = document.getElementById("toasts");

const STAGGER_MS = 60;
const VISIBLE_MS = 4000;

// `order` is the toast's position in its batch; it sets both the
// entrance delay and how much later it leaves, so the batch exits in sequence too.
function showToast(text, order = 0) {
  const delay = order * STAGGER_MS;
  const li = document.createElement("li");
  li.className = "toast";
  li.style.setProperty("--delay", `${delay}ms`);
  li.textContent = text;
  list.append(li);

  setTimeout(() => {
    li.classList.add("is-leaving");
    li.addEventListener("animationend", () => li.remove(), { once: true });
  }, VISIBLE_MS + delay);
}

document.getElementById("import").addEventListener("click", () => {
  for (let i = 1; i <= 12; i++) showToast(`Imported file-${i}.csv`, i - 1);
});
