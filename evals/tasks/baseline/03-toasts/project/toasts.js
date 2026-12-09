const list = document.getElementById("toasts");

const STAGGER_MS = 60;   // gap between toasts in a batch: 12 files arrive in ~0.7s
const VISIBLE_MS = 4000; // time each toast stays fully shown
const EXIT_MS = 200;     // keep in sync with .toast--leaving in styles.css

// Earliest time the next toast may start entering. Keeps the sequence
// ordered even if Import is clicked again while a batch is still arriving.
let nextSlot = 0;

function showToast(text) {
  const li = document.createElement("li");
  li.className = "toast";
  li.textContent = text;

  const now = performance.now();
  const start = Math.max(now, nextSlot);
  nextSlot = start + STAGGER_MS;
  const delay = start - now;

  li.style.animationDelay = `${delay}ms`;
  list.append(li);

  setTimeout(() => hideToast(li), delay + VISIBLE_MS);
}

function hideToast(li) {
  // Pin the height so the exit can collapse it and the toasts below slide up.
  li.style.height = `${li.offsetHeight}px`;
  li.getBoundingClientRect(); // commit the pinned height before the transition
  li.classList.add("toast--leaving");
  setTimeout(() => li.remove(), EXIT_MS);
}

document.getElementById("import").addEventListener("click", () => {
  for (let i = 1; i <= 12; i++) showToast(`Imported file-${i}.csv`);
});
