import { useEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { Button } from "./Button";

export function Dropdown({
  items,
  label = "Menu",
  placement = "down",
  align = "end",
}: {
  items: { label: string; onClick: () => void; danger?: boolean }[];
  label?: string;
  placement?: "up" | "down" | "left" | "right";
  align?: "start" | "end";
}) {
  const [open, setOpen] = useState(false);
  const [position, setPosition] = useState({ top: 0, left: 0 });
  const trigger = useRef<HTMLButtonElement>(null);
  const menu = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!open) return;
    const place = () => {
      const r = trigger.current!.getBoundingClientRect();
      const width = 190,
        height = menu.current?.offsetHeight ?? items.length * 44;
      let top = placement === "up" ? r.top - height : r.bottom;
      let left = align === "end" ? r.right - width : r.left;
      if (placement === "left") {
        left = r.left - width;
        top = r.top;
      }
      if (placement === "right") {
        left = r.right;
        top = r.top;
      }
      if (top + height > window.innerHeight) top = r.top - height;
      setPosition({
        top: Math.max(8, top),
        left: Math.max(8, Math.min(left, window.innerWidth - width - 8)),
      });
    };
    place();
    menu.current?.querySelector("button")?.focus();
    const outside = (e: PointerEvent) => {
      if (
        !menu.current?.contains(e.target as Node) &&
        !trigger.current?.contains(e.target as Node)
      )
        setOpen(false);
    };
    document.addEventListener("pointerdown", outside);
    window.addEventListener("resize", place);
    window.addEventListener("scroll", place, true);
    return () => {
      document.removeEventListener("pointerdown", outside);
      window.removeEventListener("resize", place);
      window.removeEventListener("scroll", place, true);
    };
  }, [open, items, placement, align]);

  return (
    <>
      <button
        ref={trigger}
        className="sph-btn sph-btn-outline"
        aria-haspopup="menu"
        aria-expanded={open}
        onClick={() => setOpen(!open)}
        onKeyDown={(e) => {
          if (e.key === "ArrowDown") {
            e.preventDefault();
            setOpen(true);
          }
        }}
      >
        {label} ?
      </button>
      {open &&
        createPortal(
          <div
            ref={menu}
            className="ui-menu"
            role="menu"
            style={{ position: "fixed", ...position }}
            onKeyDown={(e) => {
              const buttons = Array.from(
                menu.current!.querySelectorAll("button"),
              );
              const index = buttons.indexOf(
                document.activeElement as HTMLButtonElement,
              );
              if (e.key === "Escape" || e.key === "Tab") {
                setOpen(false);
                if (e.key === "Escape") trigger.current?.focus();
              }
              if (e.key === "ArrowDown" || e.key === "ArrowUp") {
                e.preventDefault();
                buttons[
                  (index + (e.key === "ArrowDown" ? 1 : -1) + buttons.length) %
                    buttons.length
                ]?.focus();
              }
            }}
          >
            {items.map((item) => (
              <Button
                key={item.label}
                role="menuitem"
                variant={item.danger ? "danger" : "ghost"}
                onClick={() => {
                  setOpen(false);
                  item.onClick();
                  trigger.current?.focus();
                }}
              >
                {item.label}
              </Button>
            ))}
          </div>,
          document.body,
        )}
    </>
  );
}
