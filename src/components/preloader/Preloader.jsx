import { useEffect, useRef, useState } from "react";
import LOGO_LETTERS from "./logoPaths";
import "./Preloader.css";

// Timing (ms) — keep in sync with the CSS delays below.
const STAGGER = 450; // gap between letters starting to draw
const DRAW = 1100; // how long one letter takes to draw
const HOLD = 700; // pause on the finished logo
const EXIT = 900; // curtain slide-up duration

const DRAW_DONE = STAGGER * (LOGO_LETTERS.length - 1) + DRAW;

// onLeave: called when the curtain starts sliding up. onFinish: when it's gone.
export default function Preloader({ onLeave, onFinish }) {
  const [phase, setPhase] = useState("drawing"); // drawing -> leaving -> gone
  const cb = useRef({ onLeave, onFinish });
  cb.current = { onLeave, onFinish };

  useEffect(() => {
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const pageLoaded = new Promise((res) =>
      document.readyState === "complete" ? res() : window.addEventListener("load", res, { once: true })
    );
    const drawn = new Promise((res) => setTimeout(res, reduce ? 300 : DRAW_DONE + HOLD));

    let exitTimer;
    Promise.all([pageLoaded, drawn]).then(() => {
      setPhase("leaving");
      cb.current.onLeave?.();
      exitTimer = setTimeout(() => {
        setPhase("gone");
        cb.current.onFinish?.();
      }, reduce ? 0 : EXIT);
    });
    return () => clearTimeout(exitTimer);
  }, []);

  useEffect(() => {
    document.body.style.overflow = phase === "gone" ? "" : "hidden";
  }, [phase]);

  if (phase === "gone") return null;

  return (
    <div
      className={`preloader ${phase === "leaving" ? "preloader--leaving" : ""}`}
      style={{ "--stagger": `${STAGGER}ms`, "--draw": `${DRAW}ms`, "--exit": `${EXIT}ms` }}
      role="status"
      aria-label="Loading"
    >
      <svg className="preloader__logo" viewBox="0 0 572 286" aria-hidden="true">
        {LOGO_LETTERS.map(({ id, d }, i) => (
          <path key={id} d={d} pathLength="1" className="preloader__letter" style={{ "--i": i }} />
        ))}
      </svg>
    </div>
  );
}
