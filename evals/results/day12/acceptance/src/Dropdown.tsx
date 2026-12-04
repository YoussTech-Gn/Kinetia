import { useRef, useState } from "react";

type Props = { label: string; items: string[] };

// Opens below the button, or above it when there is not enough room below.
// The menu stays mounted so its open/close transition can reverse mid-way (see .dropdown-menu in index.css).
export function Dropdown({ label, items }: Props) {
  const [open, setOpen] = useState(false);
  const [placement, setPlacement] = useState<"bottom" | "top">("bottom");
  const buttonRef = useRef<HTMLButtonElement>(null);
  const menuRef = useRef<HTMLUListElement>(null);

  function toggle() {
    if (!open && buttonRef.current) {
      // Decide the side before opening, in the same render, so the pivot is right from the first frame.
      // The closed menu keeps its layout size (visibility: hidden), so its real height can be measured.
      const rect = buttonRef.current.getBoundingClientRect();
      const needed = (menuRef.current?.offsetHeight ?? 172) + 8;
      setPlacement(window.innerHeight - rect.bottom < needed ? "top" : "bottom");
    }
    setOpen((o) => !o);
  }

  return (
    <div className="relative inline-block">
      <button ref={buttonRef} className="rounded-md border px-4 py-2" aria-expanded={open} onClick={toggle}>
        {label}
      </button>
      <ul
        ref={menuRef}
        role="menu"
        data-open={open || undefined}
        data-placement={placement}
        className={`dropdown-menu absolute start-0 z-10 w-48 rounded-md border bg-white shadow-lg ${placement === "bottom" ? "top-full mt-2" : "bottom-full mb-2"}`}
      >
        {items.map((item) => (
          <li key={item} role="menuitem" className="px-4 py-2 hover:bg-gray-100">{item}</li>
        ))}
      </ul>
    </div>
  );
}
