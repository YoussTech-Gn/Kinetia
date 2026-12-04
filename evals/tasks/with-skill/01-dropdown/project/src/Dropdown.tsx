import { useRef, useState } from "react";

type Props = { label: string; items: string[] };

// Opens below the button, or above it when there is not enough room below.
// The menu stays mounted so it can animate out; `.dropdown-menu` in index.css
// scales it from the button's edge (top or bottom, inline-start corner).
export function Dropdown({ label, items }: Props) {
  const [open, setOpen] = useState(false);
  const [placement, setPlacement] = useState<"bottom" | "top">("bottom");
  const buttonRef = useRef<HTMLButtonElement>(null);

  function toggle() {
    // Measure before opening so the pivot is correct on the very first frame.
    // Placement is kept while closing, so the menu shrinks back to the same edge.
    if (!open && buttonRef.current) {
      const rect = buttonRef.current.getBoundingClientRect();
      setPlacement(window.innerHeight - rect.bottom < 180 ? "top" : "bottom");
    }
    setOpen((o) => !o);
  }

  return (
    <div className="relative inline-block">
      <button ref={buttonRef} className="rounded-md border px-4 py-2" aria-expanded={open} onClick={toggle}>
        {label}
      </button>
      <ul
        role="menu"
        data-state={open ? "open" : "closed"}
        data-placement={placement}
        aria-hidden={!open}
        inert={!open}
        className={`dropdown-menu absolute start-0 z-10 w-48 rounded-md border bg-white shadow-lg ${placement === "bottom" ? "top-full mt-2" : "bottom-full mb-2"}`}
      >
        {items.map((item) => (
          <li key={item} role="menuitem" className="px-4 py-2 hover:bg-gray-100">{item}</li>
        ))}
      </ul>
    </div>
  );
}
