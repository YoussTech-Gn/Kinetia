// Owns the Save button's visual state only. It knows nothing about networking.
// States: idle | saving | saved | failed (mirrored in data-state, styled in styles.css).
const LABELS = {
  idle: "Save",
  saving: "Saving…",
  saved: "Saved",
  failed: "Failed – retry",
};
const RESET_AFTER_MS = { saved: 2000, failed: 3500 };

function createSaveButton(button) {
  let resetTimer;

  function setState(state) {
    clearTimeout(resetTimer);
    button.dataset.state = state;
    button.textContent = LABELS[state];
    // aria-disabled (not disabled) keeps keyboard focus on the button while saving.
    button.setAttribute("aria-disabled", String(state === "saving"));
    if (RESET_AFTER_MS[state]) {
      resetTimer = setTimeout(() => setState("idle"), RESET_AFTER_MS[state]);
    }
  }

  setState("idle");
  return {
    setState,
    isSaving: () => button.dataset.state === "saving",
  };
}
