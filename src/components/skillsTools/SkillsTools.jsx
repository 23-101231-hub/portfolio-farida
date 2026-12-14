import { useEffect, useRef, useState } from "react";
import "./SkillsTools.css";

const TOOLS = [
  { id: "figma", name: "Figma", use: "UX/UI & prototypes", bg: "#1e1e1e" },
  { id: "ps", name: "Photoshop", use: "Photo editing & design", mark: "Ps", bg: "#001e36", fg: "#31a8ff" },
  { id: "ai", name: "Illustrator", use: "Logos & illustrations", mark: "Ai", bg: "#330000", fg: "#ff9a00" },
  { id: "ae", name: "After Effects", use: "Motion", mark: "Ae", bg: "#00005b", fg: "#9999ff" },
  { id: "pr", name: "Premiere", use: "Video editing", mark: "Pr", bg: "#00005b", fg: "#9999ff" },
  { id: "capcut", name: "CapCut", use: "Reels", bg: "#fff" },
  { id: "vscode", name: "VS Code", use: "Writing code", mark: "</>", bg: "#0065a9", fg: "#fff" },
  { id: "react", name: "React", use: "Building websites", bg: "#20232a" },
  { id: "blender", name: "Blender", use: "3D modelling", bg: "#1e1e1e" },
];

const GRAVITY = 2600;
const BOUNCE = 0.42;
const SPIN = 0.9;

function Icon({ tool }) {
  if (tool.id === "figma")
    return (
      <svg viewBox="0 0 38 57" className="tool__art tool__art--figma" aria-hidden="true">
        <path d="M19 28.5a9.5 9.5 0 1 1 19 0 9.5 9.5 0 0 1-19 0z" fill="#1abcfe" />
        <path d="M0 47.5A9.5 9.5 0 0 1 9.5 38H19v9.5a9.5 9.5 0 1 1-19 0z" fill="#0acf83" />
        <path d="M19 0v19h9.5a9.5 9.5 0 1 0 0-19H19z" fill="#ff7262" />
        <path d="M0 9.5A9.5 9.5 0 0 0 9.5 19H19V0H9.5A9.5 9.5 0 0 0 0 9.5z" fill="#f24e1e" />
        <path d="M0 28.5A9.5 9.5 0 0 0 9.5 38H19V19H9.5A9.5 9.5 0 0 0 0 28.5z" fill="#a259ff" />
      </svg>
    );
  if (tool.id === "react")
    return (
      <svg viewBox="-12 -11 24 22" className="tool__art" aria-hidden="true">
        <circle r="2" fill="#61dafb" />
        <g fill="none" stroke="#61dafb" strokeWidth="1">
          <ellipse rx="10" ry="4.2" />
          <ellipse rx="10" ry="4.2" transform="rotate(60)" />
          <ellipse rx="10" ry="4.2" transform="rotate(120)" />
        </g>
      </svg>
    );
  if (tool.id === "blender")
    return (
      <svg viewBox="0 0 48 40" className="tool__art" aria-hidden="true">
        <g fill="none" stroke="#f5792a" strokeWidth="4.2" strokeLinecap="round">
          <path d="M5 9h17M10 17h12M3 25l13-10" />
        </g>
        <circle cx="29" cy="22" r="12" fill="#f5792a" />
        <circle cx="29" cy="22" r="8" fill="#fff" />
        <circle cx="29" cy="22" r="5" fill="#265787" />
      </svg>
    );
  if (tool.id === "capcut")
    return (
      <svg viewBox="0 0 40 40" className="tool__art" aria-hidden="true">
        <path d="M8 13 20 20 32 13M8 27l12-7 12 7" fill="none" stroke="#111" strokeWidth="3.4" strokeLinejoin="round" />
        <rect x="6" y="9" width="28" height="22" rx="4" fill="none" stroke="#111" strokeWidth="3.4" />
      </svg>
    );
  return (
    <span className="tool__mark" style={{ color: tool.fg }}>
      {tool.mark}
    </span>
  );
}

export default function SkillsTools() {
  const sectionRef = useRef(null);
  const boxRef = useRef(null);
  const tileRefs = useRef([]);
  const labelRef = useRef(null);
  const labelIndex = useRef(-1);
  const api = useRef({});
  const [inView, setInView] = useState(false);
  const [label, setLabelState] = useState(-1);
  const lastLabel = useRef(0);
  if (label >= 0) lastLabel.current = label;
  const setLabel = (i) => {
    if (i >= 0) labelIndex.current = i;
    setLabelState(i);
  };

  useEffect(() => {
    const io = new IntersectionObserver(([e]) => e.isIntersecting && setInView(true), { threshold: 0.25 });
    io.observe(sectionRef.current);
    return () => io.disconnect();
  }, []);

  useEffect(() => {
    if (!inView) return;
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const box = boxRef.current;
    let W = box.clientWidth;
    let H = box.clientHeight;
    let size = tileRefs.current[0].offsetWidth;
    let r = size / 2;

    const bodies = TOOLS.map((_, i) => ({
      x: r + ((i + 0.5) / TOOLS.length) * (W - 2 * r) + (Math.random() - 0.5) * r,
      y: -size * (1.2 + i * 0.9),
      vx: (Math.random() - 0.5) * 200,
      vy: 0,
      a: (Math.random() - 0.5) * 0.8,
      va: 0,
    }));
    if (reduce) {
      bodies.forEach((b, i) => {
        b.x = r + ((i + 0.5) / TOOLS.length) * (W - 2 * r);
        b.y = H - r;
        b.a = 0;
      });
    }

    let held = -1;
    let grab = { dx: 0, dy: 0, px: 0, py: 0, t: 0, vx: 0, vy: 0 };

    const toBox = (e) => {
      const rect = box.getBoundingClientRect();
      return { x: e.clientX - rect.left, y: e.clientY - rect.top };
    };
    const onDown = (i) => (e) => {
      e.preventDefault();
      const p = toBox(e);
      held = i;
      grab = { dx: bodies[i].x - p.x, dy: bodies[i].y - p.y, px: p.x, py: p.y, t: performance.now(), vx: 0, vy: 0 };
      e.currentTarget.setPointerCapture(e.pointerId);
      e.currentTarget.classList.add("is-held");
      setLabel(i);
    };
    const onMove = (e) => {
      if (held < 0) return;
      const p = toBox(e);
      const now = performance.now();
      const dt = Math.max(1, now - grab.t) / 1000;
      grab.vx = grab.vx * 0.6 + ((p.x - grab.px) / dt) * 0.4;
      grab.vy = grab.vy * 0.6 + ((p.y - grab.py) / dt) * 0.4;
      grab.px = p.x;
      grab.py = p.y;
      grab.t = now;
    };
    const onUp = (e) => {
      if (held < 0) return;
      const b = bodies[held];
      const cap = 3000;
      b.vx = Math.max(-cap, Math.min(cap, grab.vx));
      b.vy = Math.max(-cap, Math.min(cap, grab.vy));
      e.currentTarget.classList.remove("is-held");
      held = -1;
      setLabel(-1);
    };
    const handlers = tileRefs.current.map((el, i) => {
      const down = onDown(i);
      el.addEventListener("pointerdown", down);
      el.addEventListener("pointermove", onMove);
      el.addEventListener("pointerup", onUp);
      el.addEventListener("pointercancel", onUp);
      return { el, down };
    });

    api.current.shake = () => {
      bodies.forEach((b) => {
        b.vy = -(1400 + Math.random() * 900);
        b.vx += (Math.random() - 0.5) * 1400;
        b.va += (Math.random() - 0.5) * 14;
      });
    };

    const onResize = () => {
      W = box.clientWidth;
      H = box.clientHeight;
      size = tileRefs.current[0].offsetWidth;
      r = size / 2;
    };
    window.addEventListener("resize", onResize);

    let visible = true;
    const io = new IntersectionObserver(([e]) => (visible = e.isIntersecting));
    io.observe(box);

    let raf;
    let before = null;
    const step = (dt) => {
      bodies.forEach((b, i) => {
        if (i === held) {
          b.x = Math.max(r, Math.min(W - r, grab.px + grab.dx));
          b.y = Math.max(r, Math.min(H - r, grab.py + grab.dy));
          b.vx = b.vy = 0;
          b.va *= 0.9;
          b.a += b.va * dt;
          return;
        }
        b.vy += GRAVITY * dt;
        b.x += b.vx * dt;
        b.y += b.vy * dt;
        b.a += b.va * dt;
        b.va *= 1 - 1.5 * dt;
        if (b.y > H - r) {
          b.y = H - r;
          if (b.vy > 0) b.vy = Math.abs(b.vy) > 60 ? -b.vy * BOUNCE : 0;
          b.vx *= 1 - 5 * dt;
          b.va = (b.vx / r) * SPIN;
        }
        if (b.x < r) {
          b.x = r;
          b.vx = Math.abs(b.vx) * BOUNCE;
        } else if (b.x > W - r) {
          b.x = W - r;
          b.vx = -Math.abs(b.vx) * BOUNCE;
        }
      });

      for (let it = 0; it < 3; it++) {
        for (let i = 0; i < bodies.length; i++) {
          for (let j = i + 1; j < bodies.length; j++) {
            const A = bodies[i];
            const B = bodies[j];
            const dx = B.x - A.x;
            const dy = B.y - A.y;
            const d = Math.hypot(dx, dy) || 0.01;
            const min = 2 * r * 0.96;
            if (d >= min) continue;
            const nx = dx / d;
            const ny = dy / d;
            const push = min - d;
            const wa = i === held ? 0 : j === held ? 1 : 0.5;
            const wb = 1 - wa;
            A.x -= nx * push * wa;
            A.y -= ny * push * wa;
            B.x += nx * push * wb;
            B.y += ny * push * wb;
            const rel = (B.vx - A.vx) * nx + (B.vy - A.vy) * ny;
            if (rel < 0) {
              const imp = -(1 + BOUNCE) * rel;
              A.vx -= imp * nx * wa;
              A.vy -= imp * ny * wa;
              B.vx += imp * nx * wb;
              B.vy += imp * ny * wb;
              A.va -= (imp * nx * wa) / (r * 6);
              B.va += (imp * nx * wb) / (r * 6);
            }
          }
        }
      }
    };

    const frame = (now) => {
      raf = requestAnimationFrame(frame);
      const dt = before === null ? 0 : Math.min(0.033, (now - before) / 1000);
      before = now;
      if (!visible || !tileRefs.current[0]) return;
      if (!reduce) {
        step(dt / 2);
        step(dt / 2);
      }
      bodies.forEach((b, i) => {
        tileRefs.current[i].style.transform = `translate(${(b.x - r).toFixed(1)}px, ${(b.y - r).toFixed(1)}px) rotate(${b.a.toFixed(3)}rad)`;
      });
      const li = labelIndex.current;
      if (li >= 0 && labelRef.current) {
        const b = bodies[li];
        labelRef.current.style.left = `${b.x.toFixed(1)}px`;
        labelRef.current.style.top = `${(b.y - r * 1.12).toFixed(1)}px`;
      }
    };
    raf = requestAnimationFrame(frame);

    return () => {
      cancelAnimationFrame(raf);
      io.disconnect();
      window.removeEventListener("resize", onResize);
      handlers.forEach(({ el, down }) => {
        el.removeEventListener("pointerdown", down);
        el.removeEventListener("pointermove", onMove);
        el.removeEventListener("pointerup", onUp);
        el.removeEventListener("pointercancel", onUp);
      });
    };
  }, [inView]);

  return (
    <section ref={sectionRef} className={`skills-tools ${inView ? "is-in" : ""}`} aria-labelledby="tools-title">
      <div className="skills-tools__head">
        <div>
          <h2 id="tools-title" className="skills-tools__title">
            <span className="skills-tools__word">
              <span>My</span>
            </span>{" "}
            <span className="skills-tools__word skills-tools__word--lime" style={{ "--i": 1 }}>
              <span>Toolbox</span>
            </span>
          </h2>
          <p className="skills-tools__sub">The apps I play with every day. Go on, grab one.</p>
        </div>
        <button type="button" className="skills-tools__shake" onClick={() => api.current.shake?.()}>
          Shake it
        </button>
      </div>

      <div ref={boxRef} className="skills-tools__box">
        {TOOLS.map((t, i) => (
          <div
            key={t.id}
            ref={(el) => {
              tileRefs.current[i] = el;
            }}
            className={`tool ${label === i ? "is-labelled" : ""}`}
            style={{ "--bg": t.bg }}
            onPointerEnter={(e) => e.pointerType === "mouse" && setLabel(i)}
            onPointerLeave={(e) => e.pointerType === "mouse" && !e.currentTarget.classList.contains("is-held") && setLabel(-1)}
            role="img"
            aria-label={`${t.name}: ${t.use}`}
          >
            <span className="tool__face">
              <Icon tool={t} />
            </span>
          </div>
        ))}
        <span ref={labelRef} className={`tool__label ${label >= 0 ? "is-shown" : ""}`} aria-hidden="true">
          <b>{TOOLS[lastLabel.current].name}</b>
          {TOOLS[lastLabel.current].use}
        </span>
        <p className="skills-tools__hint" aria-hidden="true">
          drag · throw · shake
        </p>
      </div>
    </section>
  );
}
