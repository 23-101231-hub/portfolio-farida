import { useEffect, useRef, useState } from "react";
import { useLocation } from "react-router-dom";
import "./PageTransition.css";

const CALM = typeof window !== "undefined" && window.matchMedia?.("(prefers-reduced-motion: reduce)").matches;
const T = CALM ? { cover: 180, hold: 120, reveal: 200 } : { cover: 450, hold: 120, reveal: 480 };

export function usePageTransition() {
  const location = useLocation();
  const [shown, setShown] = useState(location);
  const [phase, setPhase] = useState("idle");
  const [run, setRun] = useState({ key: 0 });
  const latest = useRef(location);
  const timers = useRef([]);
  const busy = useRef(false);

  latest.current = location;

  useEffect(() => {
    if (location.key === shown.key) return;
    if (location.pathname === shown.pathname || (shown.pathname === "/" && location.pathname === "/home")) {
      if (!busy.current) setShown(location);
      return;
    }
    if (busy.current) return;
    busy.current = true;
    setRun((r) => ({ key: r.key + 1 }));
    setPhase("cover");
    const at = (ms, fn) => timers.current.push(setTimeout(fn, ms));
    at(T.cover, () => {
      setShown(latest.current);
      setPhase("hold");
    });
    at(T.cover + T.hold, () => setPhase("reveal"));
    at(T.cover + T.hold + T.reveal, () => {
      busy.current = false;
      setPhase("idle");
    });
  }, [location, shown]);

  useEffect(() => () => timers.current.forEach(clearTimeout), []);

  useEffect(() => {
    const root = document.documentElement;
    root.classList.toggle("is-page-glitching", phase === "cover" && !CALM);
  }, [phase]);

  return { shown, phase, run };
}

function strips(count, seed) {
  let s = seed * 9301 + 49297;
  const rnd = () => ((s = (s * 9301 + 49297) % 233280) / 233280);
  return Array.from({ length: count }, (_, i) => ({
    i,
    delay: rnd() * 0.22,
    from: rnd() > 0.5 ? "left" : "right",
    jump: Math.round((rnd() - 0.5) * 18),
  }));
}

export default function PageTransition({ phase, run }) {
  const few = typeof window !== "undefined" && window.innerWidth < 761;
  const list = strips(few ? 7 : 12, run.key + 1);
  if (phase === "idle") return null;
  return (
    <div className={`pt pt--${phase} ${CALM ? "pt--calm" : ""}`} aria-hidden="true" key={run.key}>
      {!CALM &&
        list.map((st) => (
          <span
            key={st.i}
            className={`pt__strip pt__strip--${st.from}`}
            style={{ "--d": `${st.delay}s`, "--j": `${st.jump}vw`, top: `${(st.i * 100) / list.length}%`, height: `${100 / list.length + 0.2}%` }}
          />
        ))}
      <div className="pt__black" />
      <div className="pt__scan" />
    </div>
  );
}
