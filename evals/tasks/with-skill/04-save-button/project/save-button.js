// Owns the button's visual state only: idle | saving | saved | failed.
// It knows nothing about the network; save.js decides when each state applies.
const saveButton = (() => {
  const button = document.getElementById("save");
  const SAVED_VISIBLE_MS = 1800;
  let resetTimer;

  function set(state) {
    clearTimeout(resetTimer);
    button.dataset.state = state;
    // aria-disabled, not disabled: focus stays on the button while it works.
    button.setAttribute("aria-disabled", String(state === "saving"));
    button.setAttribute("aria-busy", String(state === "saving"));
    if (state === "saved") resetTimer = setTimeout(() => set("idle"), SAVED_VISIBLE_MS);
  }

  return { set, isSaving: () => button.dataset.state === "saving" };
})();
