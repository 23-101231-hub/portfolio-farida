import { useEffect, useRef } from "react";

// A photo made of particles: the mouse scatters them and drags them along with it,
// then they drift back to their places and the photo comes back together.
// Only the particles that moved are drawn as particles; everything else stays the sharp image.

const MAX_PARTICLES = 38000; // more = finer grain, but heavier
const RADIUS = 0.05; // mouse reach, as a fraction of the photo width (smaller = smaller circle)
const PUSH = 5; // how hard the mouse pushes particles away
const DRAG = 0.55; // how much particles follow the mouse's movement
const SPRING = 0.014; // how quickly they return home (higher = faster)
const FRICTION = 0.9; // 1 = slide forever, lower = stop sooner

export default function ParticlePhoto({ src, alt, className }) {
  const wrapRef = useRef(null);
  const imgRef = useRef(null);
  const canvasRef = useRef(null);

  useEffect(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const wrap = wrapRef.current;
    const img = imgRef.current;
    const canvas = canvasRef.current;
    const ctx = canvas.getContext("2d");

    let n = 0;
    let size = 3; // particle size in px
    let hx, hy, x, y, vx, vy, col, rnd; // particle data
    let W = 0;
    let H = 0;
    let dpr = 1;
    let raf = 0;
    let calm = 0;
    const mouse = { x: -1e4, y: -1e4, vx: 0, vy: 0, inside: false, last: null };

    // turn the image (at its on-screen size) into particles
    const build = () => {
      W = Math.round(img.clientWidth);
      H = Math.round(img.clientHeight);
      if (!W || !H) return;
      dpr = Math.min(window.devicePixelRatio || 1, 2);
      canvas.width = W * dpr;
      canvas.height = H * dpr;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      const off = document.createElement("canvas");
      off.width = W;
      off.height = H;
      const octx = off.getContext("2d", { willReadFrequently: true });
      octx.drawImage(img, 0, 0, W, H);
      const data = octx.getImageData(0, 0, W, H).data;

      size = Math.max(2, Math.ceil(Math.sqrt((W * H * 0.6) / MAX_PARTICLES)));
      const list = [];
      for (let py = 0; py < H; py += size) {
        for (let px = 0; px < W; px += size) {
          const i = (py * W + px) * 4;
          if (data[i + 3] < 120) continue; // skip the transparent background
          list.push(px, py, `rgb(${data[i]},${data[i + 1]},${data[i + 2]})`);
        }
      }
      n = list.length / 3;
      hx = new Float32Array(n);
      hy = new Float32Array(n);
      x = new Float32Array(n);
      y = new Float32Array(n);
      vx = new Float32Array(n);
      vy = new Float32Array(n);
      col = new Array(n);
      rnd = new Float32Array(n);
      for (let k = 0; k < n; k++) {
        hx[k] = x[k] = list[k * 3];
        hy[k] = y[k] = list[k * 3 + 1];
        col[k] = list[k * 3 + 2];
        rnd[k] = 0.55 + Math.random() * 0.9; // each particle reacts a bit differently
      }
    };

    const step = () => {
      const R = W * RADIUS;
      const R2 = R * R;
      let moving = 0;
      for (let k = 0; k < n; k++) {
        if (mouse.inside) {
          const dx = x[k] - mouse.x;
          const dy = y[k] - mouse.y;
          const d2 = dx * dx + dy * dy;
          if (d2 < R2) {
            const d = Math.sqrt(d2) || 1;
            const f = (1 - d / R) * rnd[k];
            vx[k] += (dx / d) * f * PUSH + mouse.vx * f * DRAG;
            vy[k] += (dy / d) * f * PUSH + mouse.vy * f * DRAG;
          }
        }
        vx[k] = (vx[k] + (hx[k] - x[k]) * SPRING * rnd[k]) * FRICTION;
        vy[k] = (vy[k] + (hy[k] - y[k]) * SPRING * rnd[k]) * FRICTION;
        x[k] += vx[k];
        y[k] += vy[k];
        moving += Math.abs(hx[k] - x[k]) + Math.abs(hy[k] - y[k]);
      }
      mouse.vx *= 0.5;
      mouse.vy *= 0.5;
      return moving / (n || 1);
    };

    // sharp image, with the moved particles cut out of their home spots and drawn where they are now
    const draw = () => {
      ctx.clearRect(0, 0, W, H);
      ctx.drawImage(img, 0, 0, W, H);
      const moved = [];
      for (let k = 0; k < n; k++) {
        if (Math.abs(x[k] - hx[k]) + Math.abs(y[k] - hy[k]) > 0.8) {
          ctx.clearRect(hx[k], hy[k], size, size);
          moved.push(k);
        }
      }
      for (const k of moved) {
        ctx.fillStyle = col[k];
        ctx.fillRect(x[k], y[k], size, size);
      }
    };

    const tick = () => {
      const moving = step();
      draw();
      calm = moving < 0.25 && !mouse.inside ? calm + 1 : 0;
      if (calm > 20) {
        // everything is home: back to the sharp image
        wrap.classList.remove("is-scattered");
        raf = 0;
        return;
      }
      raf = requestAnimationFrame(tick);
    };

    const wake = () => {
      if (!n) build();
      if (!n) return;
      wrap.classList.add("is-scattered");
      if (!raf) raf = requestAnimationFrame(tick);
    };

    const toLocal = (e) => {
      const r = canvas.getBoundingClientRect();
      return { x: ((e.clientX - r.left) / r.width) * W, y: ((e.clientY - r.top) / r.height) * H };
    };
    const onMove = (e) => {
      const p = toLocal(e);
      if (mouse.last) {
        mouse.vx = p.x - mouse.last.x;
        mouse.vy = p.y - mouse.last.y;
      }
      mouse.x = p.x;
      mouse.y = p.y;
      mouse.last = p;
      mouse.inside = true;
      wake();
    };
    const onLeave = () => {
      mouse.inside = false;
      mouse.last = null;
    };

    const ro = new ResizeObserver(() => {
      if (!img.complete) return;
      const w = Math.round(img.clientWidth);
      if (w && w !== W) {
        build();
        if (raf) draw();
      }
    });
    ro.observe(img);

    wrap.addEventListener("pointermove", onMove);
    wrap.addEventListener("pointerleave", onLeave);
    return () => {
      ro.disconnect();
      wrap.removeEventListener("pointermove", onMove);
      wrap.removeEventListener("pointerleave", onLeave);
      cancelAnimationFrame(raf);
    };
  }, [src]);

  return (
    <div ref={wrapRef} className={`particle-photo ${className || ""}`}>
      <img ref={imgRef} src={src} alt={alt} draggable="false" />
      <canvas ref={canvasRef} aria-hidden="true" />
    </div>
  );
}
