import { useEffect, useRef, useState } from "react";
import { Link } from "react-router-dom";
import * as THREE from "three";
import PROJECTS from "../intro/projects";
import limeMarks from "../../assets/lime.png";
import { ArrowUpRight } from "../navbar/Navbar";
import "./ProjectsOrbit.css";

// Section 2 — scroll story (drawn with WebGL / three.js, the words are HTML on top):
//  1. WHAT I DO, big: the words slide in with a glitch (the same move they leave with).
//     This is the only part that plays by itself. Then, with the scroll:
//  2. A strip of project screens swoops in, twisting, and wraps into a ring
//     that keeps rotating behind the words.
//  3. The words split apart with a glitch; the strip unwinds and flies off to the top-right.
//  4. The projects rise into a full-width grid, dimmed until hovered; more scrolling moves it up to its last row.
// Scrolling back plays 4, 3 and 2 in reverse.

const SERVICES = ["UX/UI", "Branding", "Photography", "Coding", "Illustrations", "Reels"];
const RATIO = 1512 / 982; // project screenshots

const WORDS_SECONDS = 1.1; // words slide in with the glitch, as soon as the page opens
const FOLLOW = 9; // how quickly the story follows the scroll (lower = softer)

// scroll timing (fractions of this section's scroll length)
const ENTER = [0.02, 0.32]; // strip swoops in -> ring
const EXIT = [0.38, 0.61]; // ring unwinds and flies away
const SPLIT = [0.35, 0.55]; // words split + glitch away
const GRID = [0.575, 0.84]; // projects pop into the grid (starts once the strip is out of sight, so the screen is never empty for long)
const HEAD = [0.8, 0.93]; // grid title + button
const DIM = 0.45; // opacity of a screen in the grid until it's hovered
const SPIN_SPEED = 0.12; // ring rotation, radians per second
const SCROLL_SPIN = 1.6; // extra rotation (radians) from scrolling through the ring part
const TILT = -0.16; // ring seen a little from above (radians)
const SEGMENTS = 24; // how smoothly each screen bends

const clamp01 = (x) => Math.min(1, Math.max(0, x));
const ease = (x) => x * x * (3 - 2 * x);
const phase = (p, [a, b]) => clamp01((p - a) / (b - a));

const VERT = /* glsl */ `
  varying vec2 vUv;
  varying float vFar;
  uniform float uDepth;
  void main() {
    vUv = uv;
    vFar = clamp(-position.z / uDepth, 0.0, 1.0);
    gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
  }
`;

const FRAG = /* glsl */ `
  uniform sampler2D map;
  uniform vec2 uRes;      // screen size in px (for pixelation + corners)
  uniform float uPixel;   // pixel block size, 1 = sharp
  uniform float uGlitch;  // 0..1 rgb split + sliced rows
  uniform float uAlpha;
  uniform float uTime;
  varying vec2 vUv;
  varying float vFar;

  float rnd(vec2 p) { return fract(sin(dot(p, vec2(12.9898, 78.233))) * 43758.5453); }

  void main() {
    vec2 uv = vUv;
    if (!gl_FrontFacing) uv.x = 1.0 - uv.x; // inside of the ring reads the right way round

    // rounded corners
    vec2 p = (vUv - 0.5) * uRes;
    vec2 q = abs(p) - (uRes * 0.5 - 12.0);
    float d = length(max(q, 0.0)) + min(max(q.x, q.y), 0.0) - 12.0;
    float corner = 1.0 - smoothstep(-1.0, 1.0, d);

    if (uPixel > 1.0) {
      vec2 cells = uRes / uPixel;
      uv = (floor(uv * cells) + 0.5) / cells;
    }
    float row = floor(uv.y * 18.0);
    uv.x += (rnd(vec2(row, floor(uTime * 24.0))) - 0.5) * 0.1 * uGlitch;

    float off = 0.014 * uGlitch;
    vec3 col = vec3(
      texture2D(map, uv + vec2(off, 0.0)).r,
      texture2D(map, uv).g,
      texture2D(map, uv - vec2(off, 0.0)).b
    );
    // pink / lime tint while glitching
    col = mix(col, col * vec3(1.0, 0.75, 0.95) + vec3(0.12, 0.0, 0.05), uGlitch * 0.5);

    float dim = vFar * 0.55 + (gl_FrontFacing ? 0.0 : 0.3);
    col = mix(col, vec3(0.067), clamp(dim, 0.0, 0.85));

    float a = uAlpha * corner;
    if (a < 0.01) discard;
    gl_FragColor = vec4(col, a);
  }
`;

function layoutFor(vw, vh) {
  const n = PROJECTS.length;
  const mobile = vw < 700;
  const W = mobile ? vw * 0.66 : Math.min(vw * 0.3, vh * 0.42 * RATIO);
  const H = W / RATIO;
  const gap = W * 0.035;
  const L = n * (W + gap); // whole strip length
  const R = L / (2 * Math.PI);

  const cols = mobile ? 3 : 4;
  const rows = Math.ceil(n / cols);
  const headH = mobile ? 96 : vh * 0.23;
  const cellGap = mobile ? 8 : vw * 0.012;
  const availH = vh - headH - vh * 0.06;
  const side = vw * (mobile ? 0.06 : 0.07); // space left and right of the grid
  const cellW = (vw - 2 * side - (cols - 1) * cellGap) / cols;
  const cellH = cellW / RATIO;
  const gridW = cols * cellW + (cols - 1) * cellGap;
  const gridH = rows * cellH + (rows - 1) * cellGap;
  const gridTop = headH + Math.max(0, availH - gridH) / 2;
  const pan = Math.max(0, Math.ceil(gridH - availH)); // how far the grid runs below the screen
  return { n, vw, vh, W, H, gap, L, R, cols, cellW, cellH, cellGap, gridW, gridTop, headH, pan };
}

// `play`: wait for the preloader before the title and the screens animate in (it is the first thing on the home page).
export default function ProjectsOrbit({ play = true }) {
  const scrollRef = useRef(null);
  const stageRef = useRef(null);
  const canvasRef = useRef(null);
  const playRef = useRef(play);
  playRef.current = play;
  const [inView, setInView] = useState(false);
  const [box, setBox] = useState({ gridW: 0, headH: 0, pan: 0 });

  // title animation when the section arrives
  useEffect(() => {
    const io = new IntersectionObserver(([e]) => e.isIntersecting && setInView(true), { threshold: 0.15 });
    io.observe(scrollRef.current);
    return () => io.disconnect();
  }, []);

  useEffect(() => {
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const stage = stageRef.current;
    const canvas = canvasRef.current;
    const renderer = new THREE.WebGLRenderer({ canvas, alpha: true, antialias: true });
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
    renderer.outputColorSpace = THREE.LinearSRGBColorSpace; // show the images exactly as they are
    renderer.setClearColor(0x000000, 0);

    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(35, 1, 10, 20000);
    const loader = new THREE.TextureLoader();
    const maxAniso = renderer.capabilities.getMaxAnisotropy();
    // random reveal order in the grid, evenly spaced from 0 to 1
    const order = new Array(PROJECTS.length);
    PROJECTS.map((_, i) => [Math.random(), i])
      .sort((a, b) => a[0] - b[0])
      .forEach(([, i], rank) => {
        order[i] = rank / (PROJECTS.length - 1);
      });

    const cards = PROJECTS.map((p) => {
      const geo = new THREE.PlaneGeometry(1, 1, SEGMENTS, 1);
      const tex = loader.load(p.image, (t) => renderer.initTexture(t)); // upload now, not in the middle of scrolling
      // sharp at any angle/size: full mipmaps + max anisotropic filtering
      tex.minFilter = THREE.LinearMipmapLinearFilter;
      tex.magFilter = THREE.LinearFilter;
      tex.generateMipmaps = true;
      tex.anisotropy = maxAniso;
      const mat = new THREE.ShaderMaterial({
        vertexShader: VERT,
        fragmentShader: FRAG,
        transparent: true,
        side: THREE.DoubleSide,
        uniforms: {
          map: { value: tex },
          uRes: { value: new THREE.Vector2(1, 1) },
          uPixel: { value: 1 },
          uGlitch: { value: 0 },
          uAlpha: { value: 0 },
          uTime: { value: 0 },
          uDepth: { value: 1 },
        },
      });
      const mesh = new THREE.Mesh(geo, mat);
      mesh.frustumCulled = false;
      scene.add(mesh);
      return { mesh, geo, mat, tex, uv: geo.attributes.uv.array.slice(), hover: 0 };
    });

    let L = null;
    const resize = () => {
      const w = stage.clientWidth;
      const h = stage.clientHeight;
      L = layoutFor(w, h);
      renderer.setSize(w, h, false);
      camera.aspect = w / h;
      // 1 world unit = 1 css px on the z = 0 plane
      camera.position.set(0, 0, h / 2 / Math.tan((camera.fov * Math.PI) / 360));
      camera.updateProjectionMatrix();
      setBox({ gridW: L.gridW, headH: L.headH, pan: L.pan });
    };
    resize();
    window.addEventListener("resize", resize);

    // mouse position, to light up the hovered screen (touch screens have no hover: never dimmed there)
    const dims = window.matchMedia("(hover: hover)").matches;
    let mouse = null;
    const onMove = (e) => {
      mouse = { x: e.clientX, y: e.clientY };
    };
    const onLeave = () => {
      mouse = null;
    };
    stage.addEventListener("pointermove", onMove);
    stage.addEventListener("pointerleave", onLeave);

    // ---- where a point of the strip is, in each state (s = distance along the strip, v = 0..1 across) ----
    const out = new THREE.Vector3();
    const ringPt = (s, v, turn) => {
      const a = (s / L.L) * Math.PI * 2 + turn;
      const x = L.R * Math.sin(a);
      const z = L.R * Math.cos(a) - L.R;
      const y = (v - 0.5) * L.H;
      // tilt: seen a little from above
      return out.set(x, y * Math.cos(TILT) - z * Math.sin(TILT), y * Math.sin(TILT) + z * Math.cos(TILT));
    };
    // twisting ribbon coming in low from the left
    const inPt = (q, v) => {
      const { vw, vh, H } = L;
      const cx = q;
      const cy = -vh * 0.22 + vh * 0.2 * Math.sin(q / (vw * 0.3));
      const cz = -260 + 240 * Math.sin(q / (vw * 0.45) + 1.2);
      const tw = 0.5 + 0.9 * Math.sin(q / (vw * 0.55));
      const k = (v - 0.5) * H;
      return out.set(cx, cy + k * Math.cos(tw), cz + k * Math.sin(tw));
    };
    // ribbon leaving up to the top right
    const exitPt = (q, v) => {
      const { vw, vh, H } = L;
      const cx = q * 0.92;
      const cy = q * 0.42 + vh * 0.06 * Math.sin(q / (vw * 0.25));
      const cz = -320 - 160 * Math.sin(q / (vw * 0.4));
      const tw = -0.6 + 0.8 * Math.sin(q / (vw * 0.5));
      const k = (v - 0.5) * H;
      return out.set(cx, cy + k * Math.cos(tw), cz + k * Math.sin(tw));
    };

    let raf = 0;
    let running = false;
    let last = 0;
    let spin = 0;
    let smooth = 0;
    let wordsIn = 0; // 0..1: how far the words have slid in
    const tmpA = new THREE.Vector3();
    const tmpB = new THREE.Vector3();

    const frame = (now) => {
      raf = 0;
      const el = scrollRef.current;
      if (!el || !running) return;
      const dt = last ? Math.min((now - last) / 1000, 0.05) : 0;
      last = now;

      const r = el.getBoundingClientRect();
      // pinned from when the section reaches the bottom of the nav until its end
      const stageH = stage.clientHeight;
      const navH = window.innerHeight - stageH;
      const scrolled = navH - r.top;
      const story = r.height - stageH - L.pan; // the last bit of the scroll moves the grid up
      const target = clamp01(scrolled / story);
      const pan = Math.min(L.pan, Math.max(0, scrolled - story));
      // (dt = 0: the section just came on screen, so start from where the scroll is)
      smooth = reduce || !dt ? target : smooth + (target - smooth) * (1 - Math.exp(-dt * FOLLOW));
      const p = smooth;

      if (playRef.current) wordsIn = reduce ? 1 : Math.min(1, wordsIn + dt / WORDS_SECONDS);
      const te = phase(p, ENTER);
      const tx = phase(p, EXIT);
      const tg = phase(p, GRID);
      if (!reduce) spin += dt * SPIN_SPEED;
      const turn = spin + ease(phase(p, [0, EXIT[0]])) * SCROLL_SPIN;
      const { W, H, gap, vw, vh, cols, cellW, cellH, cellGap, gridTop } = L;
      const inSlide = ease(te) * (L.L + vw * 0.7);
      const outSlide = ease(tx) * (L.L + vw * 1.3);

      const box = mouse && stage.getBoundingClientRect();
      const mx = mouse ? mouse.x - box.left - vw / 2 : Infinity;
      const my = mouse ? vh / 2 - (mouse.y - box.top) : Infinity;

      cards.forEach((c, i) => {
        const start = i * (W + gap);
        const f = start / L.L; // 0 = first screen of the strip
        const pos = c.geo.attributes.position.array;
        const gi = ease(clamp01((tg - order[i] * 0.55) / 0.45)); // grid reveal for this card
        let alpha = 1;
        const pixel = 1; // no pixelation: screens stay clean
        const glitch = 0;

        if (tg > 0) {
          // ---- grid ----
          const col = i % cols;
          const row = Math.floor(i / cols);
          const gx = (col - (cols - 1) / 2) * (cellW + cellGap);
          const gy = vh / 2 - (gridTop + row * (cellH + cellGap) + cellH / 2) + pan;
          for (let k = 0; k < c.uv.length / 2; k++) {
            const u = c.uv[k * 2];
            const v = c.uv[k * 2 + 1];
            // clean reveal: rises a little and grows into place
            const sc = 0.92 + 0.08 * gi;
            pos[k * 3] = gx + (u - 0.5) * cellW * sc;
            pos[k * 3 + 1] = gy - (1 - gi) * 40 + (v - 0.5) * cellH * sc;
            pos[k * 3 + 2] = 0;
          }
          const hovered = Math.abs(mx - gx) <= cellW / 2 && Math.abs(my - gy) <= cellH / 2;
          c.hover += ((hovered ? 1 : 0) - c.hover) * Math.min(1, dt * 10);
          alpha = gi * (dims ? DIM + (1 - DIM) * c.hover : 1);
          c.mat.uniforms.uRes.value.set(cellW, cellH);
        } else {
          // ---- strip: swoop in -> ring -> fly out ----
          const mIn = ease(clamp01((te - (1 - f) * 0.5) / 0.5)); // the front of the strip settles first
          const mOut = ease(clamp01((tx - (1 - f) * 0.45) / 0.55)); // ...and leaves first
          for (let k = 0; k < c.uv.length / 2; k++) {
            const u = c.uv[k * 2];
            const v = c.uv[k * 2 + 1];
            const s = start + u * W;
            ringPt(s, v, turn);
            tmpA.copy(out);
            inPt(s - L.L - vw * 0.7 + inSlide, v);
            tmpA.lerpVectors(out, tmpA, mIn);
            if (mOut > 0) {
              exitPt(s - L.L * 0.5 + outSlide, v);
              tmpB.copy(out);
              tmpA.lerp(tmpB, mOut);
            }
            pos[k * 3] = tmpA.x;
            pos[k * 3 + 1] = tmpA.y;
            pos[k * 3 + 2] = tmpA.z;
          }
          alpha = clamp01(te * 6);
          if (tg > 0) alpha = 0; // the strip is gone once the grid starts
          c.mat.uniforms.uRes.value.set(W, H);
        }
        c.geo.attributes.position.needsUpdate = true;
        c.mat.uniforms.uAlpha.value = alpha;
        c.mat.uniforms.uPixel.value = pixel;
        c.mat.uniforms.uGlitch.value = glitch;
        c.mat.uniforms.uTime.value = now / 1000;
        c.mat.uniforms.uDepth.value = L.R * 2;
        c.mesh.visible = alpha > 0.001;
      });
      renderer.render(scene, camera);

      // words + labels (CSS uses these)
      const split = Math.max(ease(phase(p, SPLIT)), 1 - ease(wordsIn));
      const gl = split > 0.02 && split < 0.98 ? Math.sin(Math.PI * split) : 0;
      stage.style.setProperty("--split", split.toFixed(4));
      stage.style.setProperty("--head", ease(phase(p, HEAD)).toFixed(4));
      stage.style.setProperty("--pan-y", `${pan}px`);
      stage.style.setProperty("--glitch", gl.toFixed(3));
      stage.style.setProperty("--jx", `${((Math.random() - 0.5) * 30 * gl).toFixed(1)}px`);
      stage.classList.toggle("is-glitching", gl > 0.1);

      raf = requestAnimationFrame(frame);
    };

    // only animate while the section is on screen
    const vis = new IntersectionObserver(([e]) => {
      running = e.isIntersecting;
      last = 0;
      if (running && !raf) raf = requestAnimationFrame(frame);
    });
    vis.observe(scrollRef.current);

    return () => {
      vis.disconnect();
      cancelAnimationFrame(raf);
      window.removeEventListener("resize", resize);
      stage.removeEventListener("pointermove", onMove);
      stage.removeEventListener("pointerleave", onLeave);
      cards.forEach((c) => {
        c.geo.dispose();
        c.mat.dispose();
        c.tex.dispose();
      });
      renderer.dispose();
    };
  }, []);

  return (
    <section
      ref={scrollRef}
      className={`orbit-scroll ${inView && play ? "is-in" : ""}`}
      style={{ "--pan": `${box.pan}px` }}
      id="services"
      aria-label="What I do"
    >
      <div ref={stageRef} className="orbit" style={{ "--grid-w": `${box.gridW}px`, "--head-h": `${box.headH}px` }}>
        <canvas ref={canvasRef} className="orbit__canvas" aria-hidden="true" />

        {/* the words, in front of the rotating screens */}
        <h2 className="orbit__title">
          <span className="orbit__line orbit__line--a">
            <img className="orbit__marks" src={limeMarks} alt="" />
            <span className="orbit__word" data-text="WHAT I">
              WHAT I
            </span>
          </span>
          <span className="orbit__line orbit__line--b">
            <span className="orbit__word orbit__word--lime" data-text="DO">
              DO
            </span>
            <svg className="orbit__star" viewBox="0 0 100 100" aria-hidden="true">
              <path pathLength="1" d="M50 6 L60 40 L94 40 L66 60 L78 94 L50 72 L22 94 L34 60 L6 40 L40 40 Z" />
            </svg>
          </span>
        </h2>

        <p className="orbit__sub">Turning ideas into visual experiences</p>
        <ul className="orbit__chips" aria-label="Services">
          {SERVICES.map((s, i) => (
            <li key={s} style={{ "--i": i }}>
              {s}
            </li>
          ))}
        </ul>

        {/* grid title + button, once the projects settle */}
        <div className="orbit__head">
          <h3 className="orbit__head-title">
            Selected <span>Work</span>
          </h3>
          <Link className="orbit__see" to="/work">
            All projects <ArrowUpRight className="orbit__see-arrow" />
          </Link>
        </div>

        {/* project names for screen readers (the screens themselves are drawn on the canvas) */}
        <ul className="orbit__sr">
          {PROJECTS.map((p, i) => (
            <li key={i}>{p.title}</li>
          ))}
        </ul>
      </div>
    </section>
  );
}
