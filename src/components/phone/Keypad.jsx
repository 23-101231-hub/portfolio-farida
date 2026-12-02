import { useEffect, useState } from "react";
import { createPortal } from "react-dom";
import { playDial } from "./ringSound";
import "./Keypad.css";

// The keys of the phone menu. A key with a `path` opens that page; the others aren't linked yet.
export const KEYS = [
  { key: "1", label: "Home page", id: "home", path: "/home" },
  { key: "2", label: "About page", id: "about", path: "/about" },
  { key: "3", label: "All projects page", id: "projects", path: "/work" },
  { key: "4", label: "Services page", id: "services" },
  { key: "5", label: "Case studies page", id: "case-studies" },
  { key: "6", label: "Process page", id: "process" },
  { key: "7", label: "Skills page", id: "skills" },
  { key: "8", label: "Tools page", id: "tools" },
  { key: "9", label: "Contact page", id: "contact" },
  { key: "*", label: "", id: "star" },
  { key: "0", label: "Main menu", id: "menu" },
  { key: "#", label: "", id: "hash" },
];

const CLOSE_MS = 280;

export default function Keypad({ open, onClose, onSelect }) {
  const [mounted, setMounted] = useState(open);
  const [closing, setClosing] = useState(false);
  const [pressed, setPressed] = useState(null);

  // keep it on screen while the closing animation plays
  useEffect(() => {
    if (open) {
      setMounted(true);
      setClosing(false);
      return;
    }
    if (!mounted) return;
    setClosing(true);
    const t = setTimeout(() => setMounted(false), CLOSE_MS);
    return () => clearTimeout(t);
  }, [open, mounted]);

  const press = (item) => {
    playDial(item.key);
    setPressed(item.key);
    setTimeout(() => setPressed((k) => (k === item.key ? null : k)), 160);
    onSelect?.(item);
  };

  // keyboard: digits, * and # press keys, Escape closes; no page scrolling while open
  useEffect(() => {
    if (!open) return;
    const onKey = (e) => {
      if (e.key === "Escape") return onClose();
      const item = KEYS.find((k) => k.key === e.key);
      if (item) press(item);
    };
    window.addEventListener("keydown", onKey);
    const html = document.documentElement;
    const before = html.style.overflow;
    html.style.overflow = "hidden";
    return () => {
      window.removeEventListener("keydown", onKey);
      html.style.overflow = before;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [open]);

  if (!mounted) return null;

  return createPortal(
    <div
      className={`keypad ${closing ? "keypad--closing" : ""}`}
      onPointerDown={(e) => e.target === e.currentTarget && onClose()}
    >
      <div className="keypad__card" role="dialog" aria-modal="true" aria-label="Menu">
        <div className="keypad__grid">
          {KEYS.map((item, i) => (
            <button
              key={item.key}
              type="button"
              className={`keypad__key ${pressed === item.key ? "is-pressed" : ""}`}
              style={{ "--i": i }}
              onClick={() => press(item)}
              aria-label={item.label ? `${item.key}: ${item.label}` : item.key}
              autoFocus={i === 0}
            >
              <span className="keypad__num">{item.key}</span>
              {item.label && <span className="keypad__label">{item.label}</span>}
            </button>
          ))}
        </div>
      </div>
    </div>,
    document.body
  );
}
