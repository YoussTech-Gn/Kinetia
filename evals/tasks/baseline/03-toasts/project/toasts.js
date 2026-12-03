const list = document.getElementById("toasts");

const STAGGER_MS = 60;   // gap between arrivals: 12 toasts land in ~0.7s
const LIFETIME_MS = 4000; // visible time, counted from each toast's own arrival
const EXIT_MS = 200;      // slightly above the longest exit transition
const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)");

const queue = [];
let timer = null;

function showToast(text) {
  queue.push(text);
  if (timer === null) drain();
}

// Release one toast per tick; a lone toast appears immediately.
function drain() {
  const text = queue.shift();
  if (text === undefined) { timer = null; return; }
  mount(text);
  timer = setTimeout(drain, reduceMotion.matches ? 0 : STAGGER_MS);
}

function mount(text) {
  const li = document.createElement("li");
  li.className = "toast-wrap";
  const clip = document.createElement("div");
  clip.className = "toast-clip";
  const toast = document.createElement("div");
  toast.className = "toast";
  toast.textContent = text;
  clip.append(toast);
  li.append(clip);
  list.append(li);

  // Commit the start state, then flip to the end state so the transition runs.
  requestAnimationFrame(() => requestAnimationFrame(() => li.classList.add("is-in")));

  // Each toast leaves LIFETIME_MS after it arrived, so exits are staggered
  // in the same order as the entrances, with no extra bookkeeping.
  setTimeout(() => dismiss(li), LIFETIME_MS);
}

function dismiss(li) {
  li.classList.remove("is-in");
  li.classList.add("is-out");
  setTimeout(() => li.remove(), EXIT_MS);
}

document.getElementById("import").addEventListener("click", () => {
  for (let i = 1; i <= 12; i++) showToast(`Imported file-${i}.csv`);
});
