const list = document.getElementById("toasts");

function showToast(text) {
  const li = document.createElement("li");
  li.className = "toast";
  li.textContent = text;
  list.append(li);
  setTimeout(() => li.remove(), 4000);
}

document.getElementById("import").addEventListener("click", () => {
  for (let i = 1; i <= 12; i++) showToast(`Imported file-${i}.csv`);
});
