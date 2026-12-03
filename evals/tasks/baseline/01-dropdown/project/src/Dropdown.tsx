import { useLayoutEffect, useRef, useState } from "react";

type Props = { label: string; items: string[] };

// Opens below the button, or above it when there is not enough room below.
// The menu scales out of the button edge it is attached to (see index.css).
export function Dropdown({ label, items }: Props) {
  const [open, setOpen] = useState(false);
  const [closing, setClosing] = useState(false); // stays mounted while the exit animation runs
  const [placement, setPlacement] = useState<"bottom" | "top">("bottom");
  const [originX, setOriginX] = useState(0);
  const buttonRef = useRef<HTMLButtonElement>(null);
  const menuRef = useRef<HTMLUListElement>(null);

  // Measure only when opening, so placement can't change mid-exit.
  // Runs before paint, so the first frame already has the right side and origin.
  useLayoutEffect(() => {
    if (!open || !buttonRef.current || !menuRef.current) return;
    setClosing(false);
    const button = buttonRef.current;
    const rect = button.getBoundingClientRect();
    setPlacement(window.innerHeight - rect.bottom < 180 ? "top" : "bottom");
    // The menu is aligned to the button's inline-start edge, so the button's
    // centre sits buttonWidth/2 from that edge. transform-origin is physical,
    // so mirror it in RTL.
    const menuWidth = menuRef.current.offsetWidth;
    const fromStart = Math.min(rect.width / 2, menuWidth);
    const rtl = getComputedStyle(button).direction === "rtl";
    setOriginX(rtl ? menuWidth - fromStart : fromStart);
  }, [open]);

  const toggle = () => {
    // Keep the menu mounted until its exit animation ends (onAnimationEnd).
    // Reduced motion swaps in a fade-only keyframe, so the event still fires.
    if (open) setClosing(true);
    setOpen((o) => !o);
  };

  return (
    <div className="relative inline-block">
      <button ref={buttonRef} className="rounded-md border px-4 py-2" aria-expanded={open} onClick={toggle}>
        {label}
      </button>
      {(open || closing) && (
        <ul
          ref={menuRef}
          role="menu"
          data-state={open ? "open" : "closed"}
          style={{ transformOrigin: `${originX}px ${placement === "bottom" ? "0" : "100%"}` }}
          onAnimationEnd={() => {
            if (!open) setClosing(false);
          }}
          className={`menu absolute start-0 z-10 w-48 rounded-md border bg-white shadow-lg ${placement === "bottom" ? "top-full mt-2" : "bottom-full mb-2"}`}
        >
          {items.map((item) => (
            <li key={item} role="menuitem" className="px-4 py-2 hover:bg-gray-100">{item}</li>
          ))}
        </ul>
      )}
    </div>
  );
}
