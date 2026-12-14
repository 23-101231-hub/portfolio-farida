import { useEffect, useRef, useState } from "react";
import { Link } from "react-router-dom";
import "./WorkRoll.css";

const STEP = 0.6;
const SPEED = 6.5;
const TILT = 119;
const NEAR = 0.795;
const FAR = 1.674;
const DEPTH = 2.73;
const VERTICAL = "(max-width: 760px)";
const SHOWN = 3.2;
const HOVER_SCALE = 1.08;
const PHONE_GAP = 1.6;

const clamp = (x, a, b) => Math.min(b, Math.max(a, x));
const mix = (a, b, t) => a + (b - a) * t;

function place(d) {
  const pair = Math.floor(Math.abs(d) / 2);
  const rest = Math.abs(d) - pair * 2;
  const x = pair * FAR + (rest < 1 ? mix(0, NEAR, rest) : mix(NEAR, FAR, rest - 1));
  const turn = pair * 360 + (rest < 1 ? mix(0, TILT, rest) : mix(TILT, 360, rest - 1));
  const side = Math.sign(d);
  return { x: side * x, turn: side * turn };
}

export default function WorkRoll({ items, play = true, children }) {
  const ITEMS = items;
  const N = ITEMS.length;
  const sectionRef = useRef(null);
  const stageRef = useRef(null);
  const cardRefs = useRef([]);
  const hovered = useRef(-1);
  const [active, setActive] = useState(0);
  const [layers, setLayers] = useState([0]);

  useEffect(() => {
    setLayers((l) => (l[l.length - 1] === active ? l : [...l.filter((i) => i !== active), active].slice(-3)));
  }, [active]);

  useEffect(() => {
    if (!play) return;
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    let raf;
    let before = null;
    let at = null;
    const scales = Array.from({ length: N }, () => 1);
    const vertical = window.matchMedia(VERTICAL);

    const frame = (now) => {
      raf = requestAnimationFrame(frame);
      const dt = before === null ? 0 : Math.min(0.05, (now - before) / 1000);
      before = now;

      const section = sectionRef.current;
      const stage = stageRef.current;
      if (!section || !stage) return;
      const r = section.getBoundingClientRect();
      const s = stage.getBoundingClientRect();
      if (r.bottom < 0) return;
      const perProject = (r.height - s.height) / Math.max(1, N - 1);
      const target = clamp(Math.round(-r.top / perProject), 0, N - 1);
      const current = target;
      setActive(current);

      if (at === null) at = reduce ? target : target - 1.6;
      at = reduce ? target : at + (target - at) * (1 - Math.exp(-dt * SPEED));

      if (!cardRefs.current[0]) return;
      const column = vertical.matches;
      const first = cardRefs.current[0];
      const size = column ? first.offsetHeight : first.offsetWidth;
      const gap = first.classList.contains("work-roll__card--phone") ? PHONE_GAP : 1;
      cardRefs.current.forEach((el, i) => {
        if (!el) return;
        const d = i - at;
        const alpha = column
          ? clamp((1.7 + d) / 0.6, 0, 1) * (d < 4.2 ? 1 : 0)
          : clamp((SHOWN - Math.abs(d)) / 0.6, 0, 1);
        const shown = alpha > 0;
        el.style.visibility = shown ? "visible" : "hidden";
        if (!shown) return;
        const { x, turn } = place(d);
        const move = (x * size * gap).toFixed(2);
        const depth = (DEPTH * size).toFixed(1);
        const goal = hovered.current === i ? HOVER_SCALE : 1;
        scales[i] = reduce ? goal : scales[i] + (goal - scales[i]) * (1 - Math.exp(-dt * 12));
        el.style.transform = column
          ? `translateY(${move}px) perspective(${depth}px) rotateX(${(-turn).toFixed(2)}deg) scale(${scales[i].toFixed(4)})`
          : `translateX(${move}px) perspective(${depth}px) rotateY(${turn.toFixed(2)}deg) scale(${scales[i].toFixed(4)})`;
        el.classList.toggle("is-current", i === current);
        el.classList.toggle("is-hovered", hovered.current === i);
        el.style.opacity = alpha.toFixed(3);
      });
    };
    raf = requestAnimationFrame(frame);
    return () => cancelAnimationFrame(raf);
  }, [play, N]);

  return (
    <section
      ref={sectionRef}
      className={`work-roll ${play ? "is-playing" : ""}`}
      style={{ "--scroll": `${Math.max(0, N - 1) * STEP * 100}vh` }}
      aria-label="My work"
    >
      <div ref={stageRef} className="work-roll__stage">
        <div className="work-roll__bg" aria-hidden="true">
          {layers.map((i) =>
            ITEMS[i] ? <img key={i} src={ITEMS[i].image} alt="" /> : null
          )}
        </div>

        <ul className="work-roll__row">
          {ITEMS.map((p, i) => (
            <li
              key={p.title}
              ref={(el) => {
                cardRefs.current[i] = el;
              }}
              className={`work-roll__card ${p.device === "phone" ? "work-roll__card--phone" : ""}`}
              onPointerEnter={(e) => e.pointerType === "mouse" && (hovered.current = i)}
              onPointerLeave={() => hovered.current === i && (hovered.current = -1)}
            >
              <Link to={`/work/${p.slug}`} className="work-roll__link" aria-label={`Open ${p.title}`}>
                {p.device === "phone" && p.gallery?.[0] ? (
                  <span className="work-roll__phone">
                    <img src={p.gallery[0]} alt={p.title} draggable="false" />
                  </span>
                ) : (
                  <img src={p.image} alt={p.title} draggable="false" />
                )}
              </Link>
            </li>
          ))}
        </ul>

        {children}
      </div>
    </section>
  );
}
