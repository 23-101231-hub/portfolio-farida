import { useEffect, useRef, useState } from "react";
import * as THREE from "three";
import PROJECTS from "../intro/projects";
import "./PortfolioRibbon.css";

// About page, section 2: a curved ribbon of projects that slides from right to left between two neon lines,
// with their reflection below (drawn with WebGL / three.js).

const SECONDS_PER_SCREEN = 4; // ribbon speed: seconds to slide one project over (higher = slower)
const RATIO = 1512 / 982; // project screenshots, so nothing gets cropped
const EDGE = 0.7; // ribbon height at the sides, as a fraction of the middle
const SEGMENTS = 24; // how smoothly each project bends
const LINE_SEGMENTS = 280;
const REFLECTION = 0.75; // how much of each project is reflected below it
const LIME = "#e4ff00";

const clamp01 = (x) => Math.min(1, Math.max(0, x));
const ease = (x) => x * x * (3 - 2 * x);

const ITEMS = PROJECTS.filter((p) => p.image);

// All in px. `u` is the distance along the ribbon, `x` the distance from the middle of the screen.
function layoutFor(vw, vh) {
  const h = Math.min(vh * 0.42, (vw * (vw < 700 ? 0.74 : 0.36)) / RATIO); // height in the middle
  const w = h * RATIO;
  const pitch = w + h * 0.045; // a project and the gap after it
  const cy = vh * 0.4; // ribbon centre, from the top
  const bulge = Math.max(vw * 0.3, w * 0.55);
  const scale = (x) => EDGE + (1 - EDGE) * Math.exp(-((x / bulge) ** 2));

  // x for each u: things get narrower where the ribbon gets lower
  const du = 2;
  const xs = [0];
  while (xs[xs.length - 1] < vw * 0.8) {
    const x = xs[xs.length - 1];
    xs.push(x + scale(x) * du);
  }
  const last = xs.length - 1;
  const xOf = (u) => {
    const k = Math.abs(u) / du;
    const i = Math.floor(k);
    const x = i >= last ? xs[last] + (k - last) * du * EDGE : xs[i] + (xs[i + 1] - xs[i]) * (k - i);
    return u < 0 ? -x : x;
  };
  return {
    vw,
    vh,
    h,
    w,
    pitch,
    cy,
    scale,
    xOf,
    reach: vw / 2 / EDGE + 2 * pitch, // how far along the ribbon is worth drawing
  };
}

const VERT = /* glsl */ `
  varying vec2 vUv;
  varying float vX;
  void main() {
    vUv = uv;
    vX = position.x;
    gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
  }
`;

// uReveal: the entrance, from the middle outwards
const REVEAL = /* glsl */ `
  uniform float uReveal;
  uniform float uHalf;
  varying float vX;
  float reveal() {
    float edge = uReveal * 1.3;
    return 1.0 - smoothstep(edge - 0.25, edge, abs(vX) / uHalf);
  }
`;

const PANEL_FRAG = /* glsl */ `
  ${REVEAL}
  varying vec2 vUv;
  uniform sampler2D map;
  void main() {
    float r = reveal();
    gl_FragColor = vec4(texture2D(map, vUv).rgb * r, r);
  }
`;

const BACK_FRAG = /* glsl */ `
  ${REVEAL}
  void main() {
    float r = reveal();
    gl_FragColor = vec4(vec3(0.012) * r, r);
  }
`;

// neon: a thin bright core with a soft halo
const LINE_FRAG = /* glsl */ `
  ${REVEAL}
  varying vec2 vUv;
  uniform vec3 uLime;
  void main() {
    float d = abs(vUv.y * 2.0 - 1.0);
    float core = 1.0 - smoothstep(0.04, 0.1, d);
    float halo = pow(1.0 - d, 3.0) * 0.14; // kept low, so the screens stand out
    vec3 lit = uLime * (core * 0.68 + halo) * reveal();
    gl_FragColor = vec4(lit, min(1.0, max(lit.r, max(lit.g, lit.b))));
  }
`;

// reflection: the project itself, mirrored, softly blurred and fading out
const GLOW_FRAG = /* glsl */ `
  ${REVEAL}
  varying vec2 vUv;
  uniform sampler2D map;
  void main() {
    // blurrier the further from the screen
    vec3 img = vec3(0.0);
    float spread = 0.15 + (1.0 - vUv.y);
    vec2 at = vec2(vUv.x, (1.0 - vUv.y) * ${REFLECTION});
    for (int i = -2; i <= 2; i++) {
      for (int j = -1; j <= 1; j++) {
        vec2 o = vec2(float(j) * 0.015, float(i) * 0.03) * spread;
        img += texture2D(map, clamp(at + o, 0.0, 1.0), 2.5).rgb;
      }
    }
    img /= 15.0;
    float sides = smoothstep(0.0, 0.06, vUv.x) * (1.0 - smoothstep(0.94, 1.0, vUv.x));
    float down = (1.0 - smoothstep(0.96, 1.0, vUv.y)) * pow(vUv.y, 1.6);
    vec3 lit = img * 0.55 * sides * down * reveal();
    gl_FragColor = vec4(lit, max(lit.r, max(lit.g, lit.b)));
  }
`;

// a strip of quads: 2 rows of vertices, moved by hand every frame
function stripGeometry(segments) {
  const g = new THREE.BufferGeometry();
  const n = segments + 1;
  const uv = new Float32Array(n * 4);
  const index = [];
  for (let i = 0; i < n; i++) {
    uv.set([i / segments, 1, i / segments, 0], i * 4);
    if (i < segments) {
      const a = i * 2;
      index.push(a, a + 1, a + 2, a + 2, a + 1, a + 3);
    }
  }
  g.setAttribute("position", new THREE.BufferAttribute(new Float32Array(n * 6), 3));
  g.setAttribute("uv", new THREE.BufferAttribute(uv, 2));
  g.setIndex(index);
  return g;
}

// `start`: allowed to play; it then begins when the section comes into view.
export default function PortfolioRibbon({ start = true }) {
  const [seen, setSeen] = useState(false); // the section has come into view
  const started = start && seen;
  const stageRef = useRef(null);
  const canvasRef = useRef(null);

  useEffect(() => {
    const io = new IntersectionObserver(([e]) => e.isIntersecting && setSeen(true), {
      rootMargin: "0px 0px -40% 0px",
    });
    io.observe(stageRef.current);
    return () => io.disconnect();
  }, []);

  useEffect(() => {
    if (!started) return;
    const stage = stageRef.current;
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

    const renderer = new THREE.WebGLRenderer({ canvas: canvasRef.current, alpha: true, antialias: true });
    const scene = new THREE.Scene();
    const camera = new THREE.OrthographicCamera(-1, 1, 1, -1, -10, 10);
    const loader = new THREE.TextureLoader();
    const trash = [];
    const keep = (x) => {
      trash.push(x);
      return x;
    };
    const load = (src) => {
      const t = keep(loader.load(src));
      t.anisotropy = renderer.capabilities.getMaxAnisotropy();
      return t;
    };

    const shared = { uReveal: { value: 0 }, uHalf: { value: 1 } };
    const lineShared = { uLime: { value: new THREE.Color().setStyle(LIME, THREE.LinearSRGBColorSpace) } };
    const normal = {
      blending: THREE.CustomBlending,
      blendSrc: THREE.OneFactor,
      blendDst: THREE.OneMinusSrcAlphaFactor,
    };
    // light: added on top of whatever is behind
    // (alpha follows the brightness: the browser would cut light brighter than its alpha)
    const light = {
      blending: THREE.CustomBlending,
      blendSrc: THREE.OneFactor,
      blendDst: THREE.OneFactor,
      blendSrcAlpha: THREE.OneFactor,
      blendDstAlpha: THREE.OneMinusSrcAlphaFactor,
    };

    const addStrip = (segments, fragmentShader, uniforms, blend, order) => {
      const geometry = keep(stripGeometry(segments));
      const material = keep(
        new THREE.ShaderMaterial({
          vertexShader: VERT,
          fragmentShader,
          uniforms: { ...shared, ...uniforms },
          transparent: true,
          depthTest: false,
          depthWrite: false,
          side: THREE.DoubleSide,
          ...blend,
        })
      );
      const mesh = new THREE.Mesh(geometry, material);
      mesh.frustumCulled = false;
      mesh.renderOrder = order;
      scene.add(mesh);
      return mesh;
    };

    // the ribbon's backing and neon lines
    const back = addStrip(LINE_SEGMENTS, BACK_FRAG, {}, normal, 1);
    const top = addStrip(LINE_SEGMENTS, LINE_FRAG, lineShared, light, 3);
    const bottom = addStrip(LINE_SEGMENTS, LINE_FRAG, lineShared, light, 3);
    const panels = ITEMS.map((p) => {
      const map = { value: load(p.image) };
      return {
        glow: addStrip(SEGMENTS, GLOW_FRAG, { map }, light, 0),
        screen: addStrip(SEGMENTS, PANEL_FRAG, { map }, normal, 2),
      };
    });

    let L;
    const resize = () => {
      L = layoutFor(stage.clientWidth, stage.clientHeight);
      renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
      renderer.setSize(L.vw, L.vh, false);
      camera.left = -L.vw / 2;
      camera.right = L.vw / 2;
      camera.top = L.vh / 2;
      camera.bottom = -L.vh / 2;
      camera.updateProjectionMatrix();
      shared.uHalf.value = L.vw / 2;
    };
    resize();
    window.addEventListener("resize", resize);

    // Bend a strip from u0 to u1. `edges(s, out)` gives its top and bottom, in px from the
    // ribbon's centre (s: ribbon height there, 0-1).
    const out = [0, 0];
    const bend = (mesh, u0, u1, midY, edges) => {
      const { position } = mesh.geometry.attributes;
      const n = position.count / 2;
      for (let i = 0; i < n; i++) {
        const u = u0 + ((u1 - u0) * i) / (n - 1);
        const x = L.xOf(u);
        edges(L.scale(x), out);
        position.setXYZ(i * 2, x, midY + out[0], 0);
        position.setXYZ(i * 2 + 1, x, midY + out[1], 0);
      }
      position.needsUpdate = true;
    };

    const draw = (moved) => {
      const { h, w, pitch, reach } = L;
      const track = pitch * ITEMS.length;
      const midY = L.vh / 2 - L.cy;
      const line = h * 0.55; // neon lines: distance from the centre
      const halo = Math.max(16, h * 0.1);

      const strip = (mesh, edges) => bend(mesh, -reach, reach, midY, edges);
      strip(back, (s, o) => {
        o[0] = line * s;
        o[1] = -line * s;
      });
      strip(top, (s, o) => {
        o[0] = line * s + halo;
        o[1] = line * s - halo;
      });
      strip(bottom, (s, o) => {
        o[0] = -line * s + halo;
        o[1] = -line * s - halo;
      });

      panels.forEach(({ glow, screen }, i) => {
        let u = i * pitch - moved;
        u = ((((u + track / 2) % track) + track) % track) - track / 2; // wrap around
        const visible = Math.abs(u) < reach;
        screen.visible = visible;
        glow.visible = visible;
        if (!visible) return;
        bend(screen, u - w / 2, u + w / 2, midY, (s, o) => {
          o[0] = (h / 2) * s;
          o[1] = (-h / 2) * s;
        });
        bend(glow, u - w * 0.54, u + w * 0.54, midY, (s, o) => {
          o[0] = -line * s;
          o[1] = -line * s - h * REFLECTION * s;
        });
      });

      renderer.render(scene, camera);
    };

    let raf;
    let t0 = null;
    let before = null;
    let moved = 0;

    const frame = (now) => {
      raf = requestAnimationFrame(frame);
      if (t0 === null) t0 = before = now;
      const dt = Math.min(0.1, (now - before) / 1000);
      before = now;

      const r = stage.getBoundingClientRect();
      if (r.bottom < 0 || r.top > window.innerHeight) return; // out of view: nothing to draw
      // right to left
      if (!reduce) moved += (L.pitch / SECONDS_PER_SCREEN) * dt;
      shared.uReveal.value = reduce ? 1 : ease(clamp01((now - t0) / 1800));
      draw(moved);
    };
    raf = requestAnimationFrame(frame);

    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener("resize", resize);
      trash.forEach((x) => x.dispose());
      renderer.dispose();
    };
  }, [started]);

  return (
    <section
      ref={stageRef}
      className="ribbon"
      aria-label="My projects"
    >
      <canvas ref={canvasRef} className="ribbon__canvas" aria-hidden="true" />

      {/* project names for screen readers (the projects themselves are drawn on the canvas) */}
      <ul className="ribbon__sr">
        {ITEMS.map((p) => (
          <li key={p.title}>{p.title}</li>
        ))}
      </ul>
    </section>
  );
}
