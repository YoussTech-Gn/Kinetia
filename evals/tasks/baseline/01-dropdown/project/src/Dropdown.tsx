import { useLayoutEffect, useRef, useState } from "react";

type Props = { label: string; items: string[] };

// Opens below the button, or above it when there is not enough room below.
export function Dropdown({ label, items }: Props) {
  // "closing" keeps the menu mounted until its exit animation ends.
  const [phase, setPhase] = useState<"closed" | "open" | "closing">("closed");
  const [placement, setPlacement] = useState<"bottom" | "top">("bottom");
  const buttonRef = useRef<HTMLButtonElement>(null);

  useLayoutEffect(() => {
    if (phase !== "open" || !buttonRef.current) return;
    const rect = buttonRef.current.getBoundingClientRect();
    setPlacement(window.innerHeight - rect.bottom < 180 ? "top" : "bottom");
  }, [phase]);

  return (
    <div className="relative inline-block">
      <button
        ref={buttonRef}
        className="rounded-md border px-4 py-2"
        aria-expanded={phase === "open"}
        onClick={() => setPhase((p) => (p === "open" ? "closing" : "open"))}
      >
        {label}
      </button>
      {phase !== "closed" && (
        <ul
          role="menu"
          data-state={phase}
          onAnimationEnd={(e) => {
            if (e.target === e.currentTarget && phase === "closing") setPhase("closed");
          }}
          // Origin sits on the button side and the start edge (left in LTR, right in RTL).
          className={`dropdown-menu absolute start-0 z-10 w-48 rounded-md border bg-white shadow-lg ${
            placement === "bottom"
              ? "top-full mt-2 origin-top-left rtl:origin-top-right"
              : "bottom-full mb-2 origin-bottom-left rtl:origin-bottom-right"
          }`}
        >
          {items.map((item) => (
            <li key={item} role="menuitem" className="px-4 py-2 hover:bg-gray-100">{item}</li>
          ))}
        </ul>
      )}
    </div>
  );
}
