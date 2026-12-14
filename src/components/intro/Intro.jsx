import { useEffect, useMemo, useRef, useState } from "react";
import PROJECTS from "./projects";
import "./Intro.css";

const ARC_DEG = 110;
const CAMERA = 1.8;
const SWAP_EVERY = 1100;
const OFF_TIME = 420;
const SECONDS_PER_SCREEN = 5;
const EXTRA = 2;
const ZOOM = [0, 0.4];
const OPEN = [0.32, 0.68];
const ENTER = [0.64, 0.95];
const ENTERED_AT = 0.97;
const ZOOM_DEPTH = 0.75;

const GRID_DESKTOP = { cols: 5, rows: 4 };
const GRID_MOBILE = { cols: 3, rows: 4 };
const SCREEN_RATIO = 1512 / 982;

function layoutFor(vw, vh) {
  const { cols, rows } = vw < 700 ? GRID_MOBILE : GRID_DESKTOP;
  const arc = ((vw < 700 ? 90 : ARC_DEG) * Math.PI) / 180;
  const half = arc / 2;
  const step = arc / cols;
  const fill = 0.88;
  const gapRatio = 0.12;

  let screenH = (vh * 0.69) / (rows + gapRatio * (rows - 1));
  let screenW = screenH * SCREEN_RATIO;
  let radius = screenW / fill / (2 * Math.tan(step / 2));
  const spread = (Math.sin(half) * CAMERA) / (CAMERA - 1 + Math.cos(half));
  const maxRadius = (vw * (vw < 700 ? 0.58 : 0.49)) / spread;
  if (radius > maxRadius) {
    radius = maxRadius;
    screenW = 2 * radius * Math.tan(step / 2) * fill;
    screenH = screenW / SCREEN_RATIO;
  }
  const gap = screenH * gapRatio;
  const colHeight = rows * screenH + (rows - 1) * gap;
  return { cols, rows, radius, step, half, colHeight, screenW, screenH, gap };
}

const clamp01 = (x) => Math.min(1, Math.max(0, x));
const ease = (x) => x * x * (3 - 2 * x);
const phase = (p, [a, b]) => ease(clamp01((p - a) / (b - a)));

const pick = (visible, current) => {
  const counts = PROJECTS.map(() => 0);
  visible.forEach((x) => counts[x.p]++);
  counts[current] = Infinity;
  const least = Math.min(...counts);
  const options = counts.flatMap((c, i) => (c === least ? [i] : []));
  return options[Math.floor(Math.random() * options.length)];
};

function Screen({ slot }) {
  const project = PROJECTS[slot.p];
  return (
    <div className="screen">
      <div
        key={slot.v}
        className={`screen__inner ${slot.on ? "is-on" : slot.v ? "is-off" : "is-idle"}`}
        style={{ "--d": `${slot.d}ms` }}
      >
        {project.image ? (
          <img src={project.image} alt={project.title} draggable="false" />
        ) : (
          <div className="screen__placeholder" style={{ "--h": project.hue }}>
            <span className="screen__nav" />
            <span className="screen__title">{project.title}</span>
            <span className="screen__btn" />
          </div>
        )}
      </div>
    </div>
  );
}

export default function Intro({ start = true, onEntered }) {
  const [seen, setSeen] = useState(false);
  const started = start && seen;
  const onEnteredRef = useRef(onEntered);
  onEnteredRef.current = onEntered;
  const enteredRef = useRef(false);
  const [size, setSize] = useState(() => ({ w: window.innerWidth, h: window.innerHeight }));
  const L = useMemo(() => layoutFor(size.w, size.h), [size]);
  const perRow = L.cols + EXTRA;
  const total = L.rows * perRow;

  const [slots, setSlots] = useState(() =>
    Array.from({ length: 64 }, (_, i) => ({ p: i % PROJECTS.length, on: false, v: 0, d: 0 }))
  );
  const sceneRef = useRef(null);
  const slotRefs = useRef([]);
  const angles = useRef([]);
  const stageRef = useRef(null);
  const scrollRef = useRef(null);
  const dollyRef = useRef(null);

  useEffect(() => {
    const onResize = () => setSize({ w: stageRef.current.clientWidth, h: stageRef.current.clientHeight });
    onResize();
    window.addEventListener("resize", onResize);
    return () => window.removeEventListener("resize", onResize);
  }, []);

  useEffect(() => {
    const io = new IntersectionObserver(([e]) => e.isIntersecting && setSeen(true), {
      rootMargin: "0px 0px -40% 0px",
    });
    io.observe(scrollRef.current);
    return () => io.disconnect();
  }, []);

  useEffect(() => {
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const track = perRow * L.step;
    const speed = L.step / SECONDS_PER_SCREEN;
    const push = L.half + L.step;
    let raf;
    let t0 = null;
    let smooth = 0;

    const place = (elapsed, open) => {
      for (let r = 0; r < L.rows; r++) {
        const dir = r % 2 === 0 ? 1 : -1;
        for (let c = 0; c < perRow; c++) {
          const k = r * perRow + c;
          const el = slotRefs.current[k];
          if (!el) continue;
          let a = -track / 2 + L.step * (c + 0.5) + dir * speed * elapsed;
          a = ((((a + track / 2) % track) + track) % track) - track / 2;
          angles.current[k] = open > 0.02 ? 99 : a;
          a += Math.sign(a) * open * push;
          const fade = clamp01((L.half + L.step * 0.3 - Math.abs(a)) / (L.step * 0.8));
          el.style.transform = `rotateY(${a}rad) translateZ(${-L.radius}px)`;
          el.style.opacity = fade;
          el.style.visibility = fade === 0 ? "hidden" : "visible";
        }
      }
    };

    const progress = () => {
      const el = scrollRef.current;
      if (!el) return 0;
      const r = el.getBoundingClientRect();
      const s = stageRef.current.getBoundingClientRect();
      return clamp01((s.top - r.top) / (r.height - s.height));
    };

    const frame = (now) => {
      if (!stageRef.current) return;
      if (t0 === null) t0 = now;
      const target = progress();
      smooth = reduce ? target : smooth + (target - smooth) * 0.12;
      const zoom = phase(smooth, ZOOM);
      const open = phase(smooth, OPEN);
      const enter = phase(smooth, ENTER);

      place(reduce ? 0 : (now - t0) / 1000, open);
      if (dollyRef.current) dollyRef.current.style.transform = `translateZ(${zoom * ZOOM_DEPTH * L.radius}px)`;
      const st = stageRef.current.style;
      st.setProperty("--zoom", zoom.toFixed(4));
      st.setProperty("--open", open.toFixed(4));
      st.setProperty("--enter", enter.toFixed(4));
      if (enter >= ENTERED_AT && !enteredRef.current) {
        enteredRef.current = true;
        onEnteredRef.current?.();
      }
      raf = requestAnimationFrame(frame);
    };

    place(0, 0);
    if (!started) return;
    raf = requestAnimationFrame(frame);
    return () => cancelAnimationFrame(raf);
  }, [L, perRow, started]);

  useEffect(() => {
    if (!started) return;
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    setSlots((s) => s.map((x) => ({ ...x, on: true, d: reduce ? 0 : 300 + Math.random() * 2200 })));
    if (reduce) return;

    const onWall = (k) => Math.abs(angles.current[k] ?? 99) < L.half - L.step * 0.3;
    const timers = [];
    const swap = () => {
      const candidates = Array.from({ length: total }, (_, k) => k).filter(onWall);
      if (!candidates.length) return;
      const i = candidates[Math.floor(Math.random() * candidates.length)];
      setSlots((s) => s.map((x, j) => (j === i ? { ...x, on: false, v: x.v + 1, d: 0 } : x)));
      timers.push(
        setTimeout(() => {
          setSlots((s) => {
            const visible = s.filter((_, k) => k < total && onWall(k));
            return s.map((x, j) => (j === i ? { ...x, on: true, p: pick(visible, x.p), v: x.v + 1 } : x));
          });
        }, OFF_TIME)
      );
    };
    const loop = setTimeout(function tick() {
      swap();
      if (Math.random() < 0.35) timers.push(setTimeout(swap, 250));
      timers.push(setTimeout(tick, SWAP_EVERY));
    }, 3200);
    timers.push(loop);
    return () => timers.forEach(clearTimeout);
  }, [started, total, L]);

  useEffect(() => {
    const el = sceneRef.current;
    const onMove = (e) => {
      const x = e.clientX / window.innerWidth - 0.5;
      const y = e.clientY / window.innerHeight - 0.5;
      el.style.setProperty("--look-x", `${(-x * 6).toFixed(2)}deg`);
      el.style.setProperty("--look-y", `${(y * 3).toFixed(2)}deg`);
    };
    window.addEventListener("pointermove", onMove);
    return () => window.removeEventListener("pointermove", onMove);
  }, []);

  const top = -L.colHeight / 2;

  const screens = [];
  for (let r = 0; r < L.rows; r++) {
    for (let c = 0; c < perRow; c++) {
      const k = r * perRow + c;
      screens.push(
        <div
          key={k}
          ref={(el) => (slotRefs.current[k] = el)}
          className={`intro__slot ${r === L.rows - 1 ? "intro__slot--bottom" : ""}`}
          style={{
            width: L.screenW,
            height: L.screenH,
            marginLeft: -L.screenW / 2,
            top: top + r * (L.screenH + L.gap),
            "--reflect-gap": `${L.gap}px`,
          }}
        >
          <Screen slot={slots[k]} />
        </div>
      );
    }
  }

  return (
    <section ref={scrollRef} className="intro-scroll" aria-label="My projects">
      <div ref={stageRef} className={`intro ${started ? "intro--started" : ""}`}>
        <div className="intro__inside" />
        <div className="intro__portal" />

        <div ref={sceneRef} className="intro__scene" style={{ perspective: L.radius * CAMERA }}>
          <div className="intro__rig">
            <div ref={dollyRef} className="intro__dolly">
              <div
                className="intro__wall"
                style={{ transform: `translateZ(${L.radius}px) rotateX(var(--look-y)) rotateY(var(--look-x))` }}
              >
                {screens}
              </div>
            </div>
          </div>
        </div>
        <div className="intro__hint" aria-hidden="true"><span>Scroll</span></div>
      </div>
    </section>
  );
}
