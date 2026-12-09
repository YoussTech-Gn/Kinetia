import { useLayoutEffect, useRef, useState } from "react";

type Props = { label: string; items: string[] };

// Opens below the button, or above it when there is not enough room below.
export function Dropdown({ label, items }: Props) {
  const [open, setOpen] = useState(false);
  const [placement, setPlacement] = useState<"bottom" | "top">("bottom");
  const buttonRef = useRef<HTMLButtonElement>(null);

  useLayoutEffect(() => {
    if (!open || !buttonRef.current) return;
    const rect = buttonRef.current.getBoundingClientRect();
    setPlacement(window.innerHeight - rect.bottom < 180 ? "top" : "bottom");
  }, [open]);

  return (
    <div className="relative inline-block">
      <button ref={buttonRef} className="rounded-md border px-4 py-2" aria-expanded={open} onClick={() => setOpen((o) => !o)}>
        {label}
      </button>
      {/* Always mounted so the exit can play; CSS in index.css hides it when closed. */}
      <ul
        role="menu"
        data-open={open}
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
