import { useEffect, useRef, useState } from "react";
import PROJECTS from "../intro/projects";
import "./WorkRoll.css";

// The work page: a column of project screens. Every bit of scroll rolls the column to the next one:
// the current screen faces us, the ones before and after are tipped over, and the background becomes
// a blurred copy of the current project.

const ITEMS = PROJECTS.filter((p) => p.image);
const STEP = 0.6; // scroll length of one project, in screen heights (higher = slower)
const SPEED = 6.5; // how fast the column rolls to the next project
const TILT = 119; // degrees a screen is tipped over, one place away from the middle
const NEAR = 0.795; // distance to the tipped screen, in screen heights of a card...
const FAR = 1.674; // ...and to the one after it, which faces us again
const DEPTH = 2.73; // strength of the perspective, in card heights (higher = weaker)

const clamp = (x, a, b) => Math.min(b, Math.max(a, x));
const mix = (a, b, t) => a + (b - a) * t;

// Where a screen is when it's `d` places below the middle: the same shape repeats every two places
// (facing us, tipped over), so the screens keep rolling the same way.
function place(d) {
  const pair = Math.floor(Math.abs(d) / 2);
  const rest = Math.abs(d) - pair * 2;
  const y = pair * FAR + (rest < 1 ? mix(0, NEAR, rest) : mix(NEAR, FAR, rest - 1));
  const turn = pair * 360 + (rest < 1 ? mix(0, TILT, rest) : mix(TILT, 360, rest - 1));
  const side = Math.sign(d);
  return { y: side * y, turn: -side * turn };
}

// `play`: wait for the preloader before rolling in.
export default function WorkRoll({ play = true }) {
  const sectionRef = useRef(null);
  const stageRef = useRef(null);
  const cardRefs = useRef([]);
  const [active, setActive] = useState(0);
  const [layers, setLayers] = useState([0]); // backgrounds: the last one fades in over the others

  useEffect(() => {
    setLayers((l) => (l[l.length - 1] === active ? l : [...l.filter((i) => i !== active), active].slice(-3)));
  }, [active]);

  useEffect(() => {
    if (!play) return;
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const section = sectionRef.current;
    const stage = stageRef.current;
    let raf;
    let before = null;
    let at = null; // where the column is now, in projects

    const frame = (now) => {
      raf = requestAnimationFrame(frame);
      const dt = before === null ? 0 : Math.min(0.05, (now - before) / 1000);
      before = now;

      const r = section.getBoundingClientRect();
      const s = stage.getBoundingClientRect();
      if (r.bottom < 0) return; // out of view: nothing to do
      const perProject = (r.height - s.height) / (ITEMS.length - 1);
      const target = clamp(Math.round(-r.top / perProject), 0, ITEMS.length - 1);
      setActive(target);

      if (at === null) at = reduce ? target : target - 1.6; // rolls in from below
      at = reduce ? target : at + (target - at) * (1 - Math.exp(-dt * SPEED));

      if (!cardRefs.current[0]) return; // leaving the page: the cards are already gone
      const h = cardRefs.current[0].offsetHeight;
      cardRefs.current.forEach((el, i) => {
        const d = i - at;
        // fades out on the way up, before the nav
        const alpha = clamp((1.7 + d) / 0.6, 0, 1);
        const shown = alpha > 0 && d < 4.2;
        el.style.visibility = shown ? "visible" : "hidden";
        if (!shown) return;
        const { y, turn } = place(d);
        el.style.transform = `translateY(${(y * h).toFixed(2)}px) perspective(${(DEPTH * h).toFixed(1)}px) rotateX(${turn.toFixed(2)}deg)`;
        el.style.opacity = alpha.toFixed(3);
      });
    };
    raf = requestAnimationFrame(frame);
    return () => cancelAnimationFrame(raf);
  }, [play]);

  return (
    // The tall outer section gives the scroll room; the stage inside stays pinned to the screen.
    <section
      ref={sectionRef}
      className={`work-roll ${play ? "is-playing" : ""}`}
      style={{ "--scroll": `${(ITEMS.length - 1) * STEP * 100}vh` }}
      aria-label="My work"
    >
      <div ref={stageRef} className="work-roll__stage">
        <div className="work-roll__bg" aria-hidden="true">
          {layers.map((i) => (
            <img key={i} src={ITEMS[i].image} alt="" />
          ))}
        </div>

        <ul className="work-roll__column">
          {ITEMS.map((p, i) => (
            <li
              key={p.title}
              ref={(el) => {
                cardRefs.current[i] = el;
              }}
              className="work-roll__card"
            >
              <img src={p.image} alt={p.title} />
            </li>
          ))}
        </ul>

        <h1 className="work-roll__title" aria-label="Click to explore">
          <span className="work-roll__word work-roll__word--left">
            <span>Click</span>
          </span>
          <span className="work-roll__word work-roll__word--right">
            <span>Explore</span>
          </span>
        </h1>
      </div>
    </section>
  );
}
