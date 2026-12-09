import { useRef, useState } from "react";

type Props = { label: string; items: string[] };
type Placement = "bottom" | "top";

// The menu grows from the button edge it touches, on the side of the button
// where the text starts (left in LTR, right in RTL).
const PLACEMENT_CLASSES: Record<Placement, string> = {
  bottom: "top-full mt-2 origin-top-left rtl:origin-top-right",
  top: "bottom-full mb-2 origin-bottom-left rtl:origin-bottom-right",
};

// Opens below the button, or above it when there is not enough room below.
export function Dropdown({ label, items }: Props) {
  const [open, setOpen] = useState(false);
  // Stays in the DOM after `open` turns false, until the exit animation ends.
  const [mounted, setMounted] = useState(false);
  const [placement, setPlacement] = useState<Placement>("bottom");
  const buttonRef = useRef<HTMLButtonElement>(null);

  function toggle() {
    if (open) {
      setOpen(false);
      return;
    }
    // Decided before opening so the first frame already has the right origin.
    // It is kept while closing, so the menu never jumps sides mid-animation.
    if (buttonRef.current) {
      const rect = buttonRef.current.getBoundingClientRect();
      setPlacement(window.innerHeight - rect.bottom < 180 ? "top" : "bottom");
    }
    setMounted(true);
    setOpen(true);
  }

  // Reduced motion swaps the scale for a plain fade; it still fires animationend.
  const motion = open
    ? "animate-menu-in motion-reduce:animate-menu-fade-in"
    : "animate-menu-out motion-reduce:animate-menu-fade-out";

  return (
    <div className="relative inline-block">
      <button ref={buttonRef} className="rounded-md border px-4 py-2" aria-expanded={open} onClick={toggle}>
        {label}
      </button>
      {mounted && (
        <ul
          role="menu"
          onAnimationEnd={(e) => {
            if (e.target === e.currentTarget && !open) setMounted(false);
          }}
          className={`absolute start-0 z-10 w-48 rounded-md border bg-white shadow-lg ${PLACEMENT_CLASSES[placement]} ${motion} ${open ? "" : "pointer-events-none"}`}
        >
          {items.map((item) => (
            <li key={item} role="menuitem" className="px-4 py-2 hover:bg-gray-100">{item}</li>
          ))}
        </ul>
      )}
    </div>
  );
}
