import * as THREE from "three";
import { RoomEnvironment } from "three/examples/jsm/environments/RoomEnvironment.js";
import { RoundedBoxGeometry } from "three/examples/jsm/geometries/RoundedBoxGeometry.js";
import { Reflector } from "three/examples/jsm/objects/Reflector.js";
import { GLTFLoader } from "three/examples/jsm/loaders/GLTFLoader.js";
import { DRACOLoader } from "three/examples/jsm/loaders/DRACOLoader.js";
import { ZONES } from "./exhibits";

const BLACK = 0x080808;
const PINK = 0xfb027b;
const LIME = 0xdfff00;
const WARM = 0xfff3e2;

const clamp01 = (x) => Math.min(1, Math.max(0, x));
const easeInOut = (x) => (x < 0.5 ? 4 * x * x * x : 1 - Math.pow(-2 * x + 2, 3) / 2);
const easeOut = (x) => 1 - Math.pow(1 - x, 3);
const UP = new THREE.Vector3(0, 1, 0);

function roundedRect(w, h, r, seg = 6) {
  const s = new THREE.Shape();
  const x = -w / 2;
  const y = -h / 2;
  s.moveTo(x + r, y);
  s.lineTo(x + w - r, y);
  s.quadraticCurveTo(x + w, y, x + w, y + r);
  s.lineTo(x + w, y + h - r);
  s.quadraticCurveTo(x + w, y + h, x + w - r, y + h);
  s.lineTo(x + r, y + h);
  s.quadraticCurveTo(x, y + h, x, y + h - r);
  s.lineTo(x, y + r);
  s.quadraticCurveTo(x, y, x + r, y);
  const g = new THREE.ShapeGeometry(s, seg);
  const pos = g.attributes.position;
  const uv = g.attributes.uv;
  for (let i = 0; i < pos.count; i++) uv.setXY(i, pos.getX(i) / w + 0.5, pos.getY(i) / h + 0.5);
  return g;
}

function canvasTex(w, h, draw) {
  const c = document.createElement("canvas");
  c.width = w;
  c.height = h;
  draw(c.getContext("2d"), w, h);
  const t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.SRGBColorSpace;
  t.anisotropy = 8;
  return t;
}

const radial = (stops) =>
  canvasTex(256, 256, (ctx) => {
    const g = ctx.createRadialGradient(128, 128, 0, 128, 128, 128);
    stops.forEach(([o, c]) => g.addColorStop(o, c));
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, 256, 256);
  });

export function createExhibition({ canvas, phone, onHover, onZone, onSelect, onReady, onModel }) {
  const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, powerPreference: "high-performance" });
  renderer.setPixelRatio(Math.min(window.devicePixelRatio, phone ? 1.5 : 1.5));
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  renderer.toneMapping = THREE.NeutralToneMapping;
  renderer.toneMappingExposure = 1;

  const scene = new THREE.Scene();
  scene.background = new THREE.Color(BLACK);
  scene.fog = new THREE.Fog(BLACK, 20, 48);
  const pmrem = new THREE.PMREMGenerator(renderer);
  const envRT = pmrem.fromScene(new RoomEnvironment(), 0.04);
  scene.environment = envRT.texture;
  scene.environmentIntensity = 0.5;

  const camera = new THREE.PerspectiveCamera(42, 1, 0.1, 140);
  const loader = new THREE.TextureLoader();
  const maxAniso = renderer.capabilities.getMaxAnisotropy();
  const disposables = [];
  const keep = (x) => {
    disposables.push(x);
    return x;
  };

  const M = {
    device: keep(new THREE.MeshStandardMaterial({ color: 0x1b1b1f, metalness: 0.75, roughness: 0.25 })),
    bezel: keep(new THREE.MeshStandardMaterial({ color: 0x0c0c0d, metalness: 0.4, roughness: 0.35 })),
    strap: keep(new THREE.MeshStandardMaterial({ color: 0x232323, roughness: 0.85, side: THREE.DoubleSide })),
    velvet: keep(new THREE.MeshStandardMaterial({ color: 0x2a0a18, roughness: 1 })),
    white: keep(new THREE.MeshStandardMaterial({ color: 0xe9e6df, roughness: 0.75 })),
    frame: keep(new THREE.MeshStandardMaterial({ color: 0xf2efe8, roughness: 0.55 })),
    wall: keep(new THREE.MeshStandardMaterial({ color: 0x121212, roughness: 0.92, side: THREE.DoubleSide })),
    stone: keep(new THREE.MeshStandardMaterial({ color: 0x1c1c1c, roughness: 0.8 })),
    pink: keep(new THREE.MeshStandardMaterial({ color: PINK, roughness: 0.55, emissive: PINK, emissiveIntensity: 0.08 })),
    lime: keep(new THREE.MeshStandardMaterial({ color: LIME, roughness: 0.55, emissive: LIME, emissiveIntensity: 0.06 })),
    limeGlow: keep(new THREE.MeshBasicMaterial({ color: LIME, toneMapped: false })),
    pinkGlow: keep(new THREE.MeshBasicMaterial({ color: PINK, toneMapped: false })),
    paper: keep(new THREE.MeshBasicMaterial({ color: 0xf6f3ec, toneMapped: false })),
    cable: keep(new THREE.LineBasicMaterial({ color: 0x8a8a8a, transparent: true, opacity: 0.5 })),
    pool: keep(
      new THREE.MeshBasicMaterial({
        map: keep(radial([[0, "rgba(255,243,226,0.55)"], [0.45, "rgba(255,243,226,0.16)"], [1, "rgba(255,243,226,0)"]])),
        transparent: true,
        depthWrite: false,
        blending: THREE.AdditiveBlending,
        toneMapped: false,
      })
    ),
    shadow: keep(
      new THREE.MeshBasicMaterial({
        map: keep(radial([[0, "rgba(0,0,0,0.85)"], [0.5, "rgba(0,0,0,0.45)"], [1, "rgba(0,0,0,0)"]])),
        transparent: true,
        depthWrite: false,
      })
    ),
  };

  const fades = [];
  function fit(tex, mesh, planeAspect, mode, align) {
    const a = tex.image.videoWidth ? tex.image.videoWidth / tex.image.videoHeight : tex.image.width / tex.image.height;
    tex.repeat.set(1, 1);
    tex.offset.set(0, 0);
    if (mode === "contain") {
      if (a > planeAspect) mesh.scale.y = planeAspect / a;
      else mesh.scale.x = a / planeAspect;
      return;
    }
    if (a > planeAspect) {
      tex.repeat.x = planeAspect / a;
      tex.offset.x = (1 - tex.repeat.x) / 2;
    } else {
      tex.repeat.y = a / planeAspect;
      tex.offset.y = align === "top" ? 1 - tex.repeat.y : (1 - tex.repeat.y) / 2;
    }
  }
  function load(src, cb) {
    loader.load(src, (tex) => {
      tex.colorSpace = THREE.SRGBColorSpace;
      tex.anisotropy = maxAniso;
      keep(tex);
      cb(tex);
    });
  }
  function picture(w, h, src, { r = 0.015, mode = "cover", align = "top", geo } = {}) {
    const mat = keep(new THREE.MeshBasicMaterial({ color: 0x000000, toneMapped: false }));
    const mesh = new THREE.Mesh(geo || keep(roundedRect(w, h, r)), mat);
    mesh.userData.aspect = w / h;
    mesh.userData.fit = [mode, align];
    if (src) {
      load(src, (tex) => {
        fit(tex, mesh, w / h, mode, align);
        mat.map = tex;
        mat.needsUpdate = true;
        fades.push(mat);
      });
    }
    return mesh;
  }
  function swapPicture(mesh, src) {
    load(src, (tex) => {
      const [mode, align] = mesh.userData.fit;
      mesh.scale.set(1, 1, 1);
      fit(tex, mesh, mesh.userData.aspect, mode, align);
      mesh.material.map = tex;
      mesh.material.needsUpdate = true;
    });
  }

  const planeGeo = keep(new THREE.PlaneGeometry(1, 1));
  const unitBox = keep(new THREE.BoxGeometry(1, 1, 1));

  function typeTex(text, { w = 1024, h = 512, font = "Anton", size = 380, fill, stroke, lineW = 10, bg, rotate = false } = {}) {
    return keep(
      canvasTex(w, h, (ctx) => {
        if (bg) {
          ctx.fillStyle = bg;
          ctx.fillRect(0, 0, w, h);
        }
        ctx.save();
        if (rotate) {
          ctx.translate(w / 2, h / 2);
          ctx.rotate(-Math.PI / 2);
          ctx.translate(-h / 2, -w / 2);
        }
        const W = rotate ? h : w;
        const H = rotate ? w : h;
        ctx.font = `${size}px "${font}", Impact, sans-serif`;
        ctx.textAlign = "center";
        ctx.textBaseline = "middle";
        if (fill) {
          ctx.fillStyle = fill;
          ctx.fillText(text, W / 2, H / 2 + size * 0.04);
        }
        if (stroke) {
          ctx.lineWidth = lineW;
          ctx.strokeStyle = stroke;
          ctx.strokeText(text, W / 2, H / 2 + size * 0.04);
        }
        ctx.restore();
      })
    );
  }

  let haloTex = null;
  function glowPlate(w, h) {
    if (!haloTex) {
      const c = document.createElement("canvas");
      c.width = c.height = 256;
      const ctx = c.getContext("2d");
      ctx.shadowColor = "#dfff00";
      ctx.shadowBlur = 36;
      ctx.fillStyle = "#dfff00";
      ctx.fillRect(60, 60, 136, 136);
      haloTex = keep(new THREE.CanvasTexture(c));
      haloTex.colorSpace = THREE.SRGBColorSpace;
    }
    const m = new THREE.Mesh(
      planeGeo,
      keep(new THREE.MeshBasicMaterial({ map: haloTex, toneMapped: false, transparent: true, opacity: 0, depthWrite: false, blending: THREE.AdditiveBlending }))
    );
    m.scale.set(w * 1.35, h * 1.35, 1);
    m.visible = false;
    m.raycast = () => {};
    return m;
  }

  function deskMonitor(item, w, drop) {
    const h = w / 1.54;
    const inner = new THREE.Group();
    const body = new THREE.Mesh(keep(new RoundedBoxGeometry(w + 0.1, h + 0.1, 0.07, 3, 0.03)), M.bezel);
    body.position.z = -0.036;
    const pic = picture(w, h, item.src, { r: 0.008 });
    pic.position.z = 0.001;
    const neckH = drop - h * 0.2;
    const neck = new THREE.Mesh(unitBox, M.metal);
    neck.scale.set(Math.max(0.08, w * 0.06), neckH, 0.05);
    neck.position.set(0, -drop + neckH / 2, -0.11);
    const foot = new THREE.Mesh(keep(new RoundedBoxGeometry(w * 0.34, 0.03, 0.32, 2, 0.012)), M.metal);
    foot.position.set(0, -drop + 0.015, -0.1);
    const glow = glowPlate(w + 0.3, h + 0.3);
    glow.position.z = -0.08;
    inner.add(glow, neck, foot, body, pic);
    return { inner, hit: pic, face: { w: w + 0.1, h: h + 0.1, z: 0 }, pic, glow, hover: "glow" };
  }

  function laptop(item, w) {
    const h = w / 1.54;
    const D = h * 0.95;
    const tilt = -0.26;
    const inner = new THREE.Group();
    const base = new THREE.Mesh(keep(new RoundedBoxGeometry(w + 0.12, 0.035, D, 2, 0.012)), M.device);
    base.position.y = 0.0175;
    const deck = new THREE.Mesh(planeGeo, M.key);
    deck.rotation.x = -Math.PI / 2;
    deck.scale.set(w * 0.84, D * 0.46, 1);
    deck.position.set(0, 0.036, -D * 0.1);
    const lid = new THREE.Group();
    lid.position.set(0, 0.035, -D / 2);
    lid.rotation.x = tilt;
    const LH = h + 0.12;
    const lidBody = new THREE.Mesh(keep(new RoundedBoxGeometry(w + 0.12, LH, 0.024, 2, 0.01)), M.device);
    lidBody.position.set(0, LH / 2, -0.012);
    const pic = picture(w, h, item.src, { r: 0.006 });
    pic.position.set(0, LH / 2, 0.001);
    const glow = glowPlate(w + 0.32, LH + 0.2);
    glow.position.set(0, LH / 2, -0.04);
    lid.add(glow, lidBody, pic);
    inner.add(base, deck, lid);
    return {
      inner,
      hit: pic,
      pic,
      glow,
      hover: "glow",
      face: { w: w + 0.12, h: LH, z: 0 },
      faceCenter: new THREE.Vector3(0, 0.035 + Math.cos(tilt) * (LH / 2), -D / 2 + Math.sin(tilt) * (LH / 2)),
      anchor: new THREE.Vector3(-(w + 0.12) / 2, 0.0, D / 2 + 0.08),
    };
  }

  function phoneDevice(item, k = 1) {
    const w = 1.12 * k;
    const h = 2.38 * k;
    const inner = new THREE.Group();
    const body = new THREE.Mesh(keep(new RoundedBoxGeometry(w, h, 0.12 * k, 5, 0.17 * k)), M.device);
    const pic = picture(w - 0.09 * k, h - 0.09 * k, item.src, { r: 0.13 * k, align: "top" });
    pic.position.z = 0.062 * k;
    const island = new THREE.Mesh(keep(roundedRect(0.3 * k, 0.085 * k, 0.042 * k)), keep(new THREE.MeshBasicMaterial({ color: 0x000000 })));
    island.position.set(0, h / 2 - 0.13 * k, 0.064 * k);
    const glow = glowPlate(w + 0.22, h + 0.22, 0.24 * k);
    glow.position.z = -0.08 * k;
    inner.add(glow, body, pic, island);
    return { inner, hit: pic, face: { w, h, z: 0.06 * k }, pic, glow };
  }

  function watchOnStand(item) {
    const inner = new THREE.Group();
    const R0 = 0.6;
    const cy = R0;
    const pillow = new THREE.Mesh(keep(new THREE.CylinderGeometry(R0, R0, 1.0, 48)), M.velvet);
    pillow.rotation.z = Math.PI / 2;
    pillow.position.y = cy;
    const zc = R0 - 0.02;
    const caseW = 0.86;
    const caseH = 1.04;
    const body = new THREE.Mesh(keep(new RoundedBoxGeometry(caseW, caseH, 0.26, 5, 0.22)), M.device);
    body.position.set(0, cy, zc);
    const crown = new THREE.Mesh(keep(new THREE.CylinderGeometry(0.065, 0.065, 0.1, 24)), M.device);
    crown.rotation.z = Math.PI / 2;
    crown.position.set(caseW / 2 + 0.03, cy + 0.2, zc);
    const crownRing = new THREE.Mesh(keep(new THREE.TorusGeometry(0.065, 0.012, 8, 24)), M.lime);
    crownRing.rotation.y = Math.PI / 2;
    crownRing.position.set(caseW / 2 + 0.081, cy + 0.2, zc);
    const button = new THREE.Mesh(keep(new RoundedBoxGeometry(0.04, 0.2, 0.08, 2, 0.015)), M.device);
    button.position.set(caseW / 2 + 0.005, cy - 0.15, zc);
    const glass = new THREE.Mesh(keep(roundedRect(caseW - 0.1, caseH - 0.1, 0.17)), keep(new THREE.MeshBasicMaterial({ color: 0x000000 })));
    glass.position.set(0, cy, zc + 0.131);
    const pic = picture(caseW - 0.16, caseH - 0.16, item.srcs[0], { r: 0.13, mode: "contain" });
    pic.position.set(0, cy, zc + 0.133);
    const Rs = R0 + 0.012;
    const a0 = Math.asin(Math.min(0.95, (caseH / 2 - 0.08) / Rs));
    const pts = [new THREE.Vector2(caseH / 2 - 0.12, zc - 0.06)];
    for (let i = 0; i <= 40; i++) {
      const a = a0 + (i / 40) * (Math.PI * 2 - 2 * a0);
      pts.push(new THREE.Vector2(Math.sin(a) * Rs, Math.cos(a) * Rs));
    }
    pts.push(new THREE.Vector2(-(caseH / 2 - 0.12), zc - 0.06));
    const strap = new THREE.Mesh(keep(ribbon(pts, 0.62, 0.05)), M.strap);
    strap.position.y = cy;
    inner.add(pillow, strap, body, crown, crownRing, button, glass, pic);
    return {
      inner,
      hit: pic,
      face: { w: caseW, h: caseH * 1.25, z: zc + 0.13 },
      faceCenter: new THREE.Vector3(0, cy, zc + 0.13),
      anchor: new THREE.Vector3(-0.5, -0.05, 0.72),
      pic,
      cycle: item.srcs,
    };
  }
  function ribbon(pts, w, t) {
    const pos = [];
    const idx = [];
    const n = pts.length;
    const nrm = pts.map((p, i) => {
      const a = pts[Math.max(0, i - 1)];
      const b = pts[Math.min(n - 1, i + 1)];
      const dy = b.x - a.x;
      const dz = b.y - a.y;
      const l = Math.hypot(dy, dz) || 1;
      return [-dz / l, dy / l];
    });
    pts.forEach((p, i) => {
      const [ny, nz] = nrm[i];
      for (const s of [t / 2, -t / 2]) for (const x of [-w / 2, w / 2]) pos.push(x, p.x + ny * s, p.y + nz * s);
    });
    const quad = (a, b, c, d) => idx.push(a, b, c, a, c, d);
    for (let i = 0; i < n - 1; i++) {
      const o = i * 4;
      const q = o + 4;
      quad(o, o + 1, q + 1, q);
      quad(o + 2, q + 2, q + 3, o + 3);
      quad(o, q, q + 2, o + 2);
      quad(o + 1, o + 3, q + 3, q + 1);
    }
    const geo = new THREE.BufferGeometry();
    geo.setAttribute("position", new THREE.Float32BufferAttribute(pos, 3));
    geo.setIndex(idx);
    geo.computeVertexNormals();
    return geo;
  }

  function tvDevice(item, w) {
    const h = w / (16 / 9);
    const inner = new THREE.Group();
    const body = new THREE.Mesh(keep(new RoundedBoxGeometry(w + 0.1, h + 0.1, 0.07, 3, 0.03)), M.bezel);
    body.position.z = -0.037;
    const pic = picture(w, h, item.srcs[2], { r: 0.008, align: "center" });
    const glow = glowPlate(w + 0.34, h + 0.34);
    glow.position.z = -0.08;
    inner.add(glow, body, pic);
    const order = [2, 3, 1].map((i) => item.srcs[i]);
    return { inner, hit: pic, face: { w: w + 0.1, h: h + 0.1, z: 0 }, pic, glow, hover: "glow", cycle: order };
  }

  function framed(item, w, aspect, { border = 0.06, mat = 0.12, frameMat = M.frame, src, hover } = {}) {
    const h = w / aspect;
    const inner = new THREE.Group();
    const fw = w + mat * 2 + border * 2;
    const fh = h + mat * 2 + border * 2;
    const box = new THREE.Mesh(keep(new THREE.BoxGeometry(fw, fh, 0.09)), frameMat);
    box.position.z = -0.045;
    const paper = new THREE.Mesh(planeGeo, M.paper);
    paper.scale.set(w + mat * 2, h + mat * 2, 1);
    paper.position.z = 0.002;
    const pic = picture(w, h, src || item.src, { r: 0.001, align: "center" });
    pic.position.z = 0.004;
    const glow = glowPlate(fw + 0.26, fh + 0.26, 0.04);
    glow.position.z = -0.1;
    inner.add(glow, box, paper, pic);
    return { inner, hit: pic, face: { w: fw, h: fh, z: 0 }, pic, glow, hover };
  }

  const V3 = THREE.Vector3;
  const items = [];
  const hits = [];
  const blockers = [];

  const MODELS = ZONES.find((z) => z.key === "3d").items;
  const draco = new DRACOLoader();
  draco.setDecoderPath("/draco/");
  const gltf = new GLTFLoader();
  gltf.setDRACOLoader(draco);
  const showcase = { spin: new THREE.Group(), cache: {}, index: -1, yaw: 0, dragAt: -1e9, dragX: null };
  function loadModel(i) {
    if (!showcase.cache[i]) {
      showcase.cache[i] = gltf.loadAsync(MODELS[i].file).then((res) => {
        const obj = res.scene;
        obj.traverse((o) => {
          if (!o.isMesh) return;
          [].concat(o.material).forEach((mt) => {
            if (!mt.transmission) return;
            const tinted = Math.min(mt.color.r, mt.color.g, mt.color.b) < 0.75;
            mt.transmission = 0;
            mt.transparent = true;
            mt.opacity = tinted ? 0.78 : 0.2;
            mt.depthWrite = tinted;
            mt.roughness = Math.min(mt.roughness, 0.08);
            mt.metalness = 0;
            mt.envMapIntensity = 3;
            o.renderOrder = tinted ? 1 : 2;
          });
        });
        const box3 = new THREE.Box3().setFromObject(obj);
        const size = box3.getSize(new V3());
        obj.scale.multiplyScalar(Math.min(MODELS[i].size / Math.max(size.x, size.y, size.z), 3.4 / Math.max(size.x, size.z)));
        box3.setFromObject(obj);
        const c = box3.getCenter(new V3());
        obj.position.set(obj.position.x - c.x, obj.position.y - box3.min.y, obj.position.z - c.z);
        const holder = new THREE.Group();
        holder.add(obj);
        return holder;
      });
    }
    return showcase.cache[i];
  }
  function showModel(i) {
    showcase.index = i;
    onModel && onModel({ index: i, loading: true });
    loadModel(i).then(
      (holder) => {
        if (showcase.index !== i) return;
        showcase.spin.clear();
        showcase.spin.add(holder);
        onModel && onModel({ index: i, loading: false });
      },
      () => showcase.index === i && onModel && onModel({ index: i, loading: false, error: true })
    );
  }
  const lights = [];
  const T = 0.25;
  const DOOR_W = 2.3;
  const DOOR_H = 3.1;
  const PASSAGE = 1.0;
  const GAP = 2 * T + PASSAGE;

  Object.assign(M, {
    ceil: keep(new THREE.MeshStandardMaterial({ color: 0x0c0c0c, roughness: 0.95 })),
    dark: keep(new THREE.MeshStandardMaterial({ color: 0x151515, roughness: 0.9 })),
    warm: keep(new THREE.MeshStandardMaterial({ color: 0x1c1714, roughness: 0.9 })),
    slat: keep(new THREE.MeshStandardMaterial({ color: 0x2b211a, roughness: 0.7 })),
    charcoal: keep(new THREE.MeshStandardMaterial({ color: 0x262422, roughness: 0.92 })),
    whiteWall: keep(new THREE.MeshStandardMaterial({ color: 0xf1eee8, roughness: 0.9, emissive: 0xf1eee8, emissiveIntensity: 0.5 })),
    black: keep(new THREE.MeshStandardMaterial({ color: 0x0b0b0b, roughness: 0.45, metalness: 0.25 })),
    leather: keep(new THREE.MeshStandardMaterial({ color: 0x121212, roughness: 0.5 })),
    sofa: keep(new THREE.MeshStandardMaterial({ color: PINK, roughness: 0.95, emissive: PINK, emissiveIntensity: 0.06 })),
    leaf: keep(new THREE.MeshStandardMaterial({ color: 0x24401f, roughness: 0.8 })),
    metal: keep(new THREE.MeshStandardMaterial({ color: 0x9a9a9a, metalness: 0.9, roughness: 0.3 })),
    key: keep(new THREE.MeshStandardMaterial({ color: 0x2a2a2a, roughness: 0.6 })),
    deskTop: keep(new THREE.MeshStandardMaterial({ color: 0xeeebe4, roughness: 0.6 })),
    warmGlow: keep(new THREE.MeshBasicMaterial({ color: 0xffe2b8, toneMapped: false })),
  });

  function box(g, w, h, d, mat, x, y, z, ry = 0, solid = true) {
    const m = new THREE.Mesh(unitBox, mat);
    m.scale.set(w, h, d);
    m.position.set(x, y, z);
    m.rotation.y = ry;
    g.add(m);
    if (solid) blockers.push(m);
    return m;
  }
  const noHit = (o) => {
    o.raycast = () => {};
    return o;
  };

  function sign(g, text, { x, y, z, ry = 0, color = "#dfff00", height = 0.5, font = "Anton" }) {
    const pad = 40;
    const size = 200;
    const probe = document.createElement("canvas").getContext("2d");
    probe.font = `${size}px "${font}", Impact, sans-serif`;
    const tw = Math.ceil(probe.measureText(text).width) + pad * 2;
    const th = size + pad * 2;
    const tex = keep(
      canvasTex(tw, th, (ctx) => {
        ctx.font = `${size}px "${font}", Impact, sans-serif`;
        ctx.textAlign = "center";
        ctx.textBaseline = "middle";
        ctx.shadowColor = color;
        ctx.shadowBlur = 26;
        ctx.fillStyle = color;
        ctx.fillText(text, tw / 2, th / 2 + size * 0.04);
        ctx.shadowBlur = 0;
        ctx.fillText(text, tw / 2, th / 2 + size * 0.04);
      })
    );
    const m = noHit(new THREE.Mesh(planeGeo, keep(new THREE.MeshBasicMaterial({ map: tex, transparent: true, depthWrite: false, toneMapped: false }))));
    const k = height / (size / th);
    m.scale.set((tw / th) * k, k, 1);
    m.position.set(x, y, z);
    m.rotation.y = ry;
    g.add(m);
    return m;
  }

  function spot(g, from, to, intensity = 90, angle = 0.5, color = WARM, dist = 16) {
    const l = new THREE.SpotLight(color, intensity, dist, angle, 0.8, 1.6);
    l.position.copy(g.localToWorld(new V3(...from)));
    l.target.position.copy(g.localToWorld(new V3(...to)));
    scene.add(l, l.target);
    lights.push(l);
    return l;
  }
  function lamp(g, at, color, intensity, dist) {
    const l = new THREE.PointLight(color, intensity, dist, 1.8);
    l.position.copy(g.localToWorld(new V3(...at)));
    scene.add(l);
    lights.push(l);
    return l;
  }

  function place(zone, parent, item, built, { pos, rotY = 0, rotX = 0, bob = 0, hang = null, spin = 0 }) {
    const root = new THREE.Group();
    root.position.set(...pos);
    root.rotation.set(rotX, rotY, 0);
    root.add(built.inner);
    if (hang) {
      const pts = [];
      hang.xs.forEach((x) => pts.push(new V3(x, hang.from, 0), new V3(x, hang.top - pos[1], 0)));
      root.add(noHit(new THREE.LineSegments(keep(new THREE.BufferGeometry().setFromPoints(pts)), M.cable)));
    }
    parent.add(root);
    built.hit.userData.exhibit = item.id;
    hits.push(built.hit);
    const e = {
      item,
      zone,
      room: ROOM_OF_ZONE[zone],
      root,
      inner: built.inner,
      hit: built.hit,
      pic: built.pic,
      face: built.face,
      faceCenter: built.faceCenter,
      glow: built.glow,
      hover: built.hover || "push",
      baseY: pos[1],
      baseRy: rotY,
      bob,
      spin,
      seed: Math.random() * 10,
      h: 0,
      cycle: built.cycle,
      cycleAt: 0,
      cycleI: 0,
      anchor: built.anchor || new V3(-built.face.w / 2, -built.face.h / 2 - 0.12, built.face.z),
    };
    root.userData.e = e;
    items.push(e);
    return e;
  }

  function doorLocal(r, side, at) {
    if (side === "front") return { p: new V3(at, 0, r.d / 2), n: new V3(0, 0, 1) };
    if (side === "back") return { p: new V3(at, 0, -r.d / 2), n: new V3(0, 0, -1) };
    if (side === "left") return { p: new V3(-r.w / 2, 0, at), n: new V3(-1, 0, 0) };
    return { p: new V3(r.w / 2, 0, at), n: new V3(1, 0, 0) };
  }
  function shell(r) {
    const { g, w, d, h } = r;
    const doors = [];
    if (r.entry !== null) doors.push({ side: "front", at: r.entry });
    if (r.exit) doors.push(r.exit);
    ["front", "back", "left", "right"].forEach((side) => {
      const mat = (r.walls && r.walls[side]) || r.wall;
      const along = side === "front" || side === "back" ? w : d;
      const ext = side === "front" || side === "back" ? T : 0;
      const holes = doors.filter((o) => o.side === side).map((o) => o.at).sort((a, b) => a - b);
      const put = (a0, a1, y0, y1) => {
        const len = a1 - a0;
        if (len <= 0.01) return;
        const c = (a0 + a1) / 2;
        const hh = y1 - y0;
        const yc = (y0 + y1) / 2;
        if (side === "front") box(g, len, hh, T, mat, c, yc, d / 2 + T / 2);
        if (side === "back") box(g, len, hh, T, mat, c, yc, -d / 2 - T / 2);
        if (side === "left") box(g, T, hh, len, mat, -w / 2 - T / 2, yc, c);
        if (side === "right") box(g, T, hh, len, mat, w / 2 + T / 2, yc, c);
      };
      let from = -along / 2 - ext;
      holes.forEach((at) => {
        put(from, at - DOOR_W / 2, 0, h);
        put(at - DOOR_W / 2, at + DOOR_W / 2, DOOR_H, h);
        from = at + DOOR_W / 2;
      });
      put(from, along / 2 + ext, 0, h);
    });
    const c = noHit(new THREE.Mesh(planeGeo, r.ceil || M.ceil));
    c.rotation.x = Math.PI / 2;
    c.scale.set(w + 2 * T, d + 2 * T, 1);
    c.position.y = h;
    g.add(c);
    if (r.exit) {
      const { p, n } = doorLocal(r, r.exit.side, r.exit.at);
      const fr = new THREE.Group();
      fr.position.copy(p).addScaledVector(n, -0.01);
      fr.rotation.y = Math.atan2(-n.x, -n.z);
      const mat = r.trim || M.limeGlow;
      box(fr, 0.09, DOOR_H, 0.03, mat, -DOOR_W / 2 - 0.045, DOOR_H / 2, 0, 0, false);
      box(fr, 0.09, DOOR_H, 0.03, mat, DOOR_W / 2 + 0.045, DOOR_H / 2, 0, 0, false);
      box(fr, DOOR_W + 0.18, 0.09, 0.03, mat, 0, DOOR_H + 0.045, 0, 0, false);
      g.add(fr);
      r.exitFrame = fr;
    }
  }

  function desk(g, x, z, ry, { w = 3.6, d = 1.15, top = 0.86, legMat = M.leather } = {}) {
    const k = new THREE.Group();
    k.position.set(x, 0, z);
    k.rotation.y = ry;
    box(k, w, 0.06, d, M.deskTop, 0, top - 0.03, 0);
    [-1, 1].forEach((s) => box(k, 0.07, top - 0.06, d - 0.12, legMat, s * (w / 2 - 0.2), (top - 0.06) / 2, 0));
    box(k, w - 0.4, 0.05, 0.05, legMat, 0, 0.18, -d / 2 + 0.12, 0, false);
    g.add(k);
    return k;
  }
  function plant(g, x, z, s = 1) {
    const p = new THREE.Group();
    p.position.set(x, 0, z);
    p.scale.setScalar(s);
    const pot = new THREE.Mesh(keep(new THREE.CylinderGeometry(0.32, 0.26, 0.6, 24)), M.black);
    pot.position.y = 0.3;
    p.add(pot);
    blockers.push(pot);
    const leafGeo = keep(new THREE.ConeGeometry(0.16, 1.3, 6));
    for (let i = 0; i < 9; i++) {
      const a = (i / 9) * Math.PI * 2;
      const l = noHit(new THREE.Mesh(leafGeo, M.leaf));
      l.position.set(Math.sin(a) * 0.12, 1.15 + (i % 3) * 0.12, Math.cos(a) * 0.12);
      l.rotation.set(Math.cos(a) * 0.5, 0, -Math.sin(a) * 0.5);
      p.add(l);
    }
    g.add(p);
  }
  function floorText(g, text, x, z, size, rotZ = 0, color = "rgba(251,2,123,0.9)") {
    const tex = typeTex(text, { w: 1024, h: 768, size: 640, stroke: color, lineW: 9 });
    const m = noHit(new THREE.Mesh(planeGeo, keep(new THREE.MeshBasicMaterial({ map: tex, transparent: true, depthWrite: false, toneMapped: false }))));
    m.rotation.set(-Math.PI / 2, 0, rotZ);
    m.position.set(x, 0.014, z);
    m.scale.set(size, size * 0.75, 1);
    m.renderOrder = 2;
    g.add(m);
  }
  function decal(g, mat, x, z, sx, sz = sx, y = 0.012) {
    const m = noHit(new THREE.Mesh(planeGeo, mat));
    m.rotation.x = -Math.PI / 2;
    m.position.set(x, y, z);
    m.scale.set(sx, sz, 1);
    m.renderOrder = 1;
    g.add(m);
    return m;
  }

  const PLAN = [
    { key: "web", w: 13, d: 12, h: 5.2, entry: null, exit: { side: "right", at: 3.4 }, wall: M.dark },
    { key: "tv", w: 10, d: 10, h: 4.2, entry: 2.4, exit: { side: "left", at: -1.4 }, wall: M.warm, trim: M.pinkGlow },
    { key: "apps", w: 14, d: 12, h: 7, entry: 0, exit: { side: "right", at: 3.4 }, wall: M.dark },
    { key: "watch", w: 14, d: 9, h: 4.8, entry: 0, exit: { side: "back", at: 6.0 }, wall: M.dark },
    { key: "brand", w: 12, d: 11, h: 5.5, entry: 0, exit: { side: "left", at: 2.2 }, wall: M.whiteWall, ceil: M.whiteWall, trim: M.pinkGlow },
    { key: "photo", w: 15, d: 9, h: 5, entry: -4.6, exit: { side: "right", at: 1.4 }, wall: M.charcoal },
    { key: "3d", w: 13, d: 12, h: 6, entry: -2.6, exit: null, wall: M.dark },
  ];
  const ROOM_OF_ZONE = ZONES.map((z) => {
    const i = PLAN.findIndex((r) => r.key === z.key);
    return i < 0 ? PLAN.length - 1 : i;
  });

  PLAN.forEach((r, i) => {
    const g = new THREE.Group();
    r.g = g;
    r.path = [];
    if (i > 0) {
      const prev = PLAN[i - 1];
      const ex = doorLocal(prev, prev.exit.side, prev.exit.at);
      const P = prev.g.localToWorld(ex.p.clone());
      const n = ex.n.clone().applyAxisAngle(UP, prev.g.rotation.y);
      const yaw = Math.atan2(-n.x, -n.z);
      const Q = P.clone().addScaledVector(n, GAP);
      g.position.copy(Q).sub(new V3(r.entry, 0, r.d / 2).applyAxisAngle(UP, yaw));
      g.rotation.y = yaw;
      const ps = new THREE.Group();
      ps.position.copy(P).addScaledVector(n, GAP / 2);
      ps.rotation.y = Math.atan2(n.x, n.z);
      box(ps, T, DOOR_H + 0.3, GAP, M.black, -DOOR_W / 2 - T / 2, (DOOR_H + 0.3) / 2, 0);
      box(ps, T, DOOR_H + 0.3, GAP, M.black, DOOR_W / 2 + T / 2, (DOOR_H + 0.3) / 2, 0);
      box(ps, DOOR_W + 2 * T, 0.3, GAP, M.black, 0, DOOR_H + 0.15, 0);
      const strip = noHit(new THREE.Mesh(planeGeo, M.limeGlow));
      strip.rotation.x = -Math.PI / 2;
      strip.scale.set(DOOR_W, 0.08, 1);
      strip.position.y = 0.016;
      ps.add(strip);
      scene.add(ps);
      r.passage = { P, n, Q };
    }
    scene.add(g);
    g.updateMatrixWorld(true);
    shell(r);
  });

  const hold = (r, zone, cam, target, ph) => r.path.push({ cam: new V3(...cam), target: new V3(...target), ph: ph && new V3(...ph), hold: true, zone });
  const R = Object.fromEntries(PLAN.map((r) => [r.key, r]));
  const Z = Object.fromEntries(ZONES.map((z, i) => [z.key, i]));
  const zoneItems = (key) => ZONES[Z[key]].items;

  PLAN.forEach((r, i) => {
    if (!r.exit) return;
    const next = ZONES[Z[PLAN[i + 1].key]];
    const { p, n } = doorLocal(r, r.exit.side, r.exit.at);
    const at = p.clone().addScaledVector(n, -0.03);
    sign(r.g, `${String(i + 2).padStart(2, "0")}  ${next.title.toUpperCase()}  →`, {
      x: at.x,
      y: DOOR_H + 0.55,
      z: at.z,
      ry: Math.atan2(-n.x, -n.z),
      color: r.key === "brand" ? "#fb027b" : "#dfff00",
      height: 0.42,
    });
  });

  {
    const r = R.web;
    const g = r.g;
    const zi = Z.web;
    const [burger, apex, sauce, mclaren, khaliji, andaleeb, ascc, castle] = zoneItems("web");
    const main = desk(g, 0.7, -3.4, 0, { w: 4.4, d: 1.3 });
    place(zi, main, burger, deskMonitor(burger, 2.75, 1.22), { pos: [0, 0.86 + 1.22, -0.28] });
    place(zi, main, apex, laptop(apex, 0.95), { pos: [-1.7, 0.86, 0.12], rotY: 0.3 });
    place(zi, main, sauce, laptop(sauce, 0.95), { pos: [1.7, 0.86, 0.12], rotY: -0.3 });
    const left = desk(g, -4.3, -0.7, 0.62, { w: 4.0 });
    place(zi, left, mclaren, deskMonitor(mclaren, 1.5, 0.66), { pos: [-0.85, 0.86 + 0.66, -0.25], rotY: 0.08 });
    place(zi, left, khaliji, deskMonitor(khaliji, 1.5, 0.66), { pos: [0.85, 0.86 + 0.66, -0.25], rotY: -0.08 });
    const right = desk(g, 4.4, -0.4, -0.62, { w: 4.0 });
    place(zi, right, andaleeb, deskMonitor(andaleeb, 1.5, 0.66), { pos: [-0.5, 0.86 + 0.66, -0.25], rotY: 0.08 });
    place(zi, right, ascc, deskMonitor(ascc, 1.5, 0.66), { pos: [1.1, 0.86 + 0.66, -0.25], rotY: -0.08 });
    place(zi, right, castle, laptop(castle, 0.8), { pos: [-1.55, 0.86, 0.18], rotY: 0.25 });
    plant(g, -5.7, -5.2, 1.2);
    plant(g, 5.7, -5.2, 1.05);
    [-2.2, 2.2].forEach((x) => box(g, 0.12, 0.05, 7, M.limeGlow, x + 0.7, r.h - 0.03, -1.2, 0, false));
    floorText(g, "01", -3.8, 3.8, 3.4, 0.16);
    const BLUSH = 0xffd6e8;
    const blushPool = M.pool.clone();
    blushPool.color = new THREE.Color(BLUSH);
    blushPool.opacity = 0.45;
    decal(g, keep(blushPool), 0.7, -2.6, 6, 4);
    spot(g, [0.7, 5, 0.5], [0.7, 1.4, -3.6], 100, 0.55);
    spot(g, [-2.5, 5, 1.5], [-4.3, 1.0, -0.7], 60, 0.5);
    spot(g, [2.5, 5, 1.8], [4.4, 1.0, -0.4], 60, 0.5);
    hold(r, zi, [0.1, 1.95, 3.5], [0.45, 1.7, -3.4], [0.7, 1.8, -3.4]);
    hold(r, zi, [0.7, 1.85, 0.7], [0.7, 1.85, -3.6]);
    hold(r, zi, [-1.9, 1.95, 2.6], [-4.4, 1.3, -0.8]);
    hold(r, zi, [2.1, 1.95, 2.9], [4.5, 1.3, -0.5]);
  }

  {
    const r = R.tv;
    const g = r.g;
    const zi = Z.tv;
    const [tv] = zoneItems("tv");
    for (let i = 0; i < 19; i++) box(g, 0.07, r.h, 0.05, M.slat, -4.5 + i * 0.5, r.h / 2, -r.d / 2 + 0.03, 0, false);
    place(zi, g, tv, tvDevice(tv, 3.4), { pos: [0, 2.0, -r.d / 2 + 0.12] });
    box(g, 3.6, 0.42, 0.48, M.black, 0, 0.42, -r.d / 2 + 0.3);
    const led = noHit(new THREE.Mesh(planeGeo, M.limeGlow));
    led.rotation.x = Math.PI / 2;
    led.scale.set(3.4, 0.04, 1);
    led.position.set(0, 0.2, -r.d / 2 + 0.5);
    g.add(led);
    decal(g, keep(new THREE.MeshBasicMaterial({ map: M.pool.map, color: LIME, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, toneMapped: false })), 0, -r.d / 2 + 0.9, 4.6, 1.6);
    const rugTex = keep(
      canvasTex(1024, 768, (ctx, W, H) => {
        ctx.fillStyle = "#0e0e0e";
        ctx.fillRect(0, 0, W, H);
        ctx.strokeStyle = "#dfff00";
        ctx.lineWidth = 14;
        ctx.strokeRect(40, 40, W - 80, H - 80);
        ctx.lineWidth = 5;
        ctx.strokeRect(80, 80, W - 160, H - 160);
      })
    );
    decal(g, keep(new THREE.MeshStandardMaterial({ map: rugTex, roughness: 1 })), 0, -1.0, 5.4, 4.0, 0.01);
    box(g, 1.8, 0.07, 0.9, M.deskTop, 0, 0.42, -1.4);
    box(g, 1.3, 0.38, 0.5, M.black, 0, 0.19, -1.4);
    const sofa = new THREE.Group();
    sofa.position.set(0, 0, 1.0);
    g.add(sofa);
    const rb = (w, h, d, x, y, z, mat = M.sofa) => {
      const m = new THREE.Mesh(keep(new RoundedBoxGeometry(w, h, d, 3, 0.07)), mat);
      m.position.set(x, y, z);
      sofa.add(m);
      blockers.push(m);
      return m;
    };
    rb(3.4, 0.4, 1.1, 0, 0.24, 0);
    rb(3.4, 0.62, 0.28, 0, 0.72, 0.42);
    rb(0.3, 0.62, 1.1, -1.7, 0.36, 0);
    rb(0.3, 0.62, 1.1, 1.7, 0.36, 0);
    rb(1.55, 0.16, 0.82, -0.79, 0.52, -0.1);
    rb(1.55, 0.16, 0.82, 0.79, 0.52, -0.1);
    const pillow = rb(0.5, 0.44, 0.15, -1.15, 0.78, 0.18, M.lime);
    pillow.rotation.set(-0.2, 0.25, 0.12);
    const arc = new THREE.QuadraticBezierCurve3(new V3(2.5, 0.05, 1.6), new V3(2.6, 2.9, 1.4), new V3(1.3, 2.35, 0.7));
    g.add(noHit(new THREE.Mesh(keep(new THREE.TubeGeometry(arc, 40, 0.025, 8)), M.metal)));
    const shade = noHit(new THREE.Mesh(keep(new THREE.SphereGeometry(0.24, 24, 12, 0, Math.PI * 2, 0, Math.PI / 2)), M.black));
    shade.position.set(1.3, 2.35, 0.7);
    g.add(shade);
    const bulb = noHit(new THREE.Mesh(keep(new THREE.CircleGeometry(0.2, 24)), M.warmGlow));
    bulb.rotation.x = Math.PI / 2;
    bulb.position.set(1.3, 2.34, 0.7);
    g.add(bulb);
    box(g, 0.5, 0.06, 0.5, M.black, 2.5, 0.03, 1.6);
    lamp(g, [1.3, 2.1, 0.7], 0xffd9a8, 5, 6);
    plant(g, -4.2, -4.1, 1.1);
    plant(g, 4.2, -4.1, 0.9);
    const st = new THREE.Mesh(keep(new THREE.CylinderGeometry(0.32, 0.32, 0.55, 24)), M.black);
    st.position.set(-2.3, 0.275, 1.0);
    g.add(st);
    blockers.push(st);
    lamp(g, [0, 1.9, -3.8], 0x8f7bff, 4, 7);
    spot(g, [0, 4.1, 1.5], [0, 1.6, -4.9], 70, 0.45);
    spot(g, [0, 4.1, 2.5], [0, 0.3, 0.8], 40, 0.6);
    floorText(g, "02", 3.3, 3.4, 2.6, -0.1, "rgba(223,255,0,0.8)");
    hold(r, zi, [0.5, 2.25, 4.4], [0, 1.25, -4.6], [0, 1.6, -4.6]);
    hold(r, zi, [0, 1.75, 0.2], [0, 1.95, -5]);
  }

  {
    const r = R.apps;
    const g = r.g;
    const zi = Z.apps;
    const [p1, p2, p3] = zoneItems("apps");
    for (let i = 0; i < 9; i++) box(g, 0.05, r.h - 0.8, 0.03, M.limeGlow, -6 + i * 1.5, r.h / 2, -r.d / 2 + 0.02, 0, false);
    const ringGeo = keep(new THREE.TorusGeometry(0.95, 0.025, 8, 96));
    const P = [
      [p1, [-3.8, 2.6, -2.2], 0.3],
      [p2, [0, 2.9, -3.4], 0],
      [p3, [3.8, 2.6, -2.2], -0.3],
    ];
    P.forEach(([it, pos, ry]) => {
      place(zi, g, it, phoneDevice(it, 1.12), { pos, rotY: ry, bob: 0.08, spin: 0.2 });
      const ring = noHit(new THREE.Mesh(ringGeo, M.limeGlow));
      ring.rotation.x = Math.PI / 2;
      ring.position.set(pos[0], 0.03, pos[2]);
      g.add(ring);
      decal(g, M.pool, pos[0], pos[2], 2.6, 2.6, 0.02);
      spot(g, [pos[0], r.h - 0.2, pos[2] + 2.5], [pos[0], pos[1], pos[2]], 80, 0.32);
    });
    floorText(g, "03", -4.6, 3.6, 3.2, 0.12);
    hold(r, zi, [0, 2.1, 5.6], [0, 2.55, -2.6]);
    hold(r, zi, [-2.2, 2.4, 2.9], [-3.8, 2.5, -2.2]);
    hold(r, zi, [0, 2.6, 1.9], [0, 2.8, -3.4]);
  }

  {
    const r = R.watch;
    const g = r.g;
    const zi = Z.watch;
    const [watch] = zoneItems("watch");
    const top = 1.15;
    const ped = new THREE.Mesh(keep(new RoundedBoxGeometry(1.25, top, 1.25, 3, 0.04)), M.black);
    ped.position.set(0, top / 2, -1.2);
    g.add(ped);
    blockers.push(ped);
    box(g, 1.27, 0.025, 1.27, M.limeGlow, 0, top - 0.06, -1.2, 0, false);
    const ring = noHit(new THREE.Mesh(keep(new THREE.TorusGeometry(1.05, 0.025, 8, 96)), M.limeGlow));
    ring.rotation.x = Math.PI / 2;
    ring.position.set(0, 0.03, -1.2);
    g.add(ring);
    decal(g, M.pool, 0, -1.2, 3.4, 3.4, 0.02);
    place(zi, g, watch, watchOnStand(watch), { pos: [0, top, -1.2] });
    sign(g, "SMART WATCH", { x: -r.w / 2 + 0.03, y: 3.3, z: -1.2, ry: Math.PI / 2, color: "#fb027b", height: 0.8 });
    floorText(g, "04", -3.2, 2.6, 2.4, 0.12, "rgba(223,255,0,0.8)");
    spot(g, [0, 4.5, 1.4], [0, 1.75, -1.2], 130, 0.3, 0xffffff);
    spot(g, [-2.2, 4.2, 0.4], [0, 1.4, -1.2], 40, 0.45);
    lamp(g, [0, 2.6, -3.6], PINK, 8, 6);
    hold(r, zi, [0, 1.95, 3.0], [0, 1.65, -1.2], [0, 1.7, -1.2]);
    hold(r, zi, [0, 1.85, 1.7], [0, 1.75, -0.7]);
  }

  {
    const r = R.brand;
    const g = r.g;
    const zi = Z.brand;
    const [poster, mug, green, pinkCards] = zoneItems("brand");
    place(zi, g, poster, framed(poster, 3.6, 1530 / 1000, { border: 0.06, mat: 0.14, frameMat: M.black }), { pos: [-1.4, 2.85, -r.d / 2 + 0.14] });
    box(g, 1.4, 1.05, 1.4, M.pink, 3.2, 0.525, -2.6);
    place(zi, g, mug, framed(mug, 1.45, 2000 / 1099, { border: 0.04, mat: 0.08, frameMat: M.black }), { pos: [3.2, 1.05 + 0.5, -2.75], rotX: -0.1, rotY: -0.25 });
    box(g, 3.2, 0.9, 1.1, M.pink, -1.3, 0.45, -0.1);
    place(zi, g, green, framed(green, 1.25, 4 / 3, { border: 0.03, mat: 0.06, frameMat: M.black }), { pos: [-2.05, 1.24, -0.1], rotX: -0.95 });
    place(zi, g, pinkCards, framed(pinkCards, 1.25, 4 / 3, { border: 0.03, mat: 0.06, frameMat: M.black }), { pos: [-0.55, 1.24, -0.1], rotX: -0.95 });
    sign(g, "BRANDING", { x: r.w / 2 - 0.03, y: 3.6, z: -1.8, ry: -Math.PI / 2, color: "#fb027b", height: 1.3 });
    floorText(g, "05", 3.4, 3.2, 2.8, -0.12);
    spot(g, [-1.4, 5.3, 0.5], [-1.4, 2.6, -5.4], 110, 0.5);
    spot(g, [3.2, 5.3, -0.4], [3.2, 1.3, -2.7], 80, 0.35);
    spot(g, [-1.3, 5.3, 1.8], [-1.3, 1.0, -0.1], 70, 0.45);
    hold(r, zi, [0.2, 1.8, 4.3], [0.2, 2.0, -3.2]);
    hold(r, zi, [0.2, 2.05, 3.3], [-0.2, 1.4, -1.7]);
  }

  {
    const r = R.photo;
    const g = r.g;
    const zi = Z.photo;
    const XS = [-5.1, -1.7, 1.7, 5.1];
    zoneItems("photo").forEach((it, i) => {
      const x = XS[i];
      place(zi, g, it, framed(it, 2.4, 1.5, { border: 0.05, mat: 0.2, frameMat: M.black, hover: "glow" }), { pos: [x, 2.3, -r.d / 2 + 0.14] });
      box(g, 0.9, 0.05, 0.12, M.metal, x, 2.3 + 0.8 + 0.25 + 0.3, -r.d / 2 + 0.12, 0, false);
      spot(g, [x, r.h - 0.1, -1.4], [x, 2.3, -r.d / 2], 75, 0.3);
    });
    box(g, 3.4, 0.12, 0.75, M.leather, 0, 0.46, 0.6);
    [-1.4, 1.4].forEach((x) => box(g, 0.08, 0.4, 0.6, M.lime, x, 0.2, 0.6, 0, false));
    floorText(g, "06", 5.2, 2.6, 2.6, -0.1, "rgba(223,255,0,0.8)");
    hold(r, zi, [-3.3, 1.7, 3.0], [-3.4, 2.2, -4.5], [-3.4, 2.25, -4.5]);
    hold(r, zi, [3.3, 1.7, 3.0], [3.4, 2.2, -4.5], [3.4, 2.25, -4.5]);
  }

  {
    const r = R["3d"];
    const g = r.g;
    const zi = Z["3d"];
    const st = new THREE.Group();
    st.position.set(0, 0, -1.6);
    g.add(st);
    const stage = new THREE.Mesh(keep(new THREE.CylinderGeometry(4.2, 4.3, 0.4, 96)), M.stone);
    stage.position.y = 0.2;
    st.add(stage);
    const ringM = noHit(new THREE.Mesh(keep(new THREE.TorusGeometry(4.22, 0.03, 8, 128)), M.limeGlow));
    ringM.rotation.x = Math.PI / 2;
    ringM.position.y = 0.41;
    st.add(ringM);
    const table = new THREE.Mesh(keep(new THREE.CylinderGeometry(1.9, 1.95, 0.16, 96)), M.black);
    table.position.y = 0.48;
    st.add(table);
    blockers.push(table);
    const tableRing = noHit(new THREE.Mesh(keep(new THREE.TorusGeometry(1.96, 0.025, 8, 128)), M.limeGlow));
    tableRing.rotation.x = Math.PI / 2;
    tableRing.position.y = 0.5;
    st.add(tableRing);
    showcase.spin.position.set(0, 0.56, 0);
    st.add(showcase.spin);
    spot(g, [3.4, 5.6, 3.2], [0, 1.4, -1.6], 150, 0.42, 0xffffff);
    spot(g, [-3.6, 4.8, 2.4], [0, 1.2, -1.6], 70, 0.5);
    lamp(g, [0, 3.4, -4.4], PINK, 14, 7);
    decal(g, M.pool, 0, -3.1, 8, 6, 0.42);
    [
      [r.w, 0.06, 0.02, 0, -r.d / 2 + 0.01, 0],
      [0.02, 0.06, r.d, -r.w / 2 + 0.01, 0, 0],
      [0.02, 0.06, r.d, r.w / 2 - 0.01, 0, 0],
    ].forEach(([w, h, d, x, z]) => box(g, w, h, d, M.limeGlow, x, 0.55, z, 0, false));
    const tot = box(g, 0.72, 5.2, 0.72, M.pink, -5.3, 2.6, 1.2, 0.3);
    const word = noHit(new THREE.Mesh(planeGeo, keep(new THREE.MeshBasicMaterial({ map: typeTex("3D", { w: 256, h: 2048, size: 200, fill: "#080808", rotate: true }), transparent: true, toneMapped: false }))));
    word.scale.set(0.86, 0.94, 1);
    word.position.z = 0.501;
    tot.add(word);
    floorText(g, "07", -3.8, 4.4, 2.8, 0.12, "rgba(223,255,0,0.85)");
    spot(g, [0, 5.8, 3.5], [0, 2, -3.2], 170, 0.6);

    const ze = Z.exit;
    const door = new THREE.Group();
    const frame = box(door, 3.2, 4.6, 0.3, M.stone, 0, 0, -0.15, 0, false);
    frame.position.y = 0;
    const lime = new THREE.Mesh(planeGeo, keep(new THREE.MeshBasicMaterial({ color: LIME, toneMapped: false })));
    lime.scale.set(2.4, 4.0, 1);
    lime.position.set(0, -0.3, 0.01);
    const dark = noHit(new THREE.Mesh(planeGeo, keep(new THREE.MeshBasicMaterial({ color: 0x080808 }))));
    dark.scale.set(2.0, 3.6, 1);
    dark.position.set(0, -0.5, 0.02);
    const exitWord = noHit(
      new THREE.Mesh(planeGeo, keep(new THREE.MeshBasicMaterial({ map: typeTex("EXIT →", { w: 1024, h: 320, size: 250, fill: "#080808", bg: "#dfff00" }), toneMapped: false })))
    );
    exitWord.scale.set(3.2, 1.0, 1);
    exitWord.position.set(0, 3.0, 0.02);
    door.add(lime, dark, exitWord);
    place(ze, g, ZONES[ze].items[0], { inner: door, hit: lime, face: { w: 3.2, h: 6, z: 0 }, hover: "glow" }, { pos: [r.w / 2 - 0.02, 2.3, 2.6], rotY: -Math.PI / 2 });
    decal(g, keep(new THREE.MeshBasicMaterial({ map: M.pool.map, color: LIME, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, toneMapped: false })), r.w / 2 - 1.4, 2.6, 4, 5);
    hold(r, zi, [0.1, 2.5, 5.0], [0, 1.55, -1.6]);
    hold(r, ze, [-2.6, 2.1, 3.6], [r.w / 2, 2.7, 2.6]);
  }

  const WP = [];
  PLAN.forEach((r, i) => {
    if (i > 0) {
      const { P, n, Q } = r.passage;
      const prev = PLAN[i - 1];
      const lastHold = prev.g.localToWorld(prev.path[prev.path.length - 1].cam.clone());
      const firstHold = r.g.localToWorld(r.path[0].cam.clone());
      const back = Math.min(1.6, Math.max(0.3, -lastHold.clone().sub(P).dot(n) * 0.5));
      const into = Math.min(1.6, Math.max(0.3, firstHold.clone().sub(Q).dot(n) * 0.5));
      WP.push({ cam: P.clone().addScaledVector(n, -back).setY(1.75), hold: false, room: i - 1 });
      WP.push({ cam: P.clone().addScaledVector(n, GAP / 2).setY(1.75), hold: false, room: i - 1, door: true });
      WP.push({ cam: Q.clone().addScaledVector(n, into).setY(1.75), hold: false, room: i });
    }
    r.path.forEach((w) => {
      WP.push({
        cam: r.g.localToWorld(w.cam.clone()),
        target: w.hold ? r.g.localToWorld((phone && w.ph ? w.ph : w.target).clone()) : null,
        hold: w.hold,
        zone: w.zone,
        room: i,
      });
    });
  });
  const HOLD_IDX = WP.map((w, i) => (w.hold ? i : -1)).filter((i) => i >= 0);
  const N = HOLD_IDX.length;
  const camCurve = new THREE.CatmullRomCurve3(WP.map((w) => w.cam), false, "centripetal", 0.5);
  const DIV = 4000;
  const LENS = camCurve.getLengths(DIV);
  const TOTAL_LEN = LENS[DIV];
  const U = WP.map((w, k) => LENS[Math.round((k / (WP.length - 1)) * DIV)] / TOTAL_LEN);
  const THROUGH = HOLD_IDX.slice(0, -1).map((a, i) => WP[HOLD_IDX[i + 1]].room !== WP[a].room);
  const SILL = HOLD_IDX.slice(0, -1).map((a, i) => {
    const k = WP.findIndex((w, j) => j > a && j < HOLD_IDX[i + 1] && w.door);
    return k < 0 ? null : U[k];
  });

  const first = WP[HOLD_IDX[0]];
  const entry = {
    cam: first.cam.clone().add(new V3(0.2, 1.3, 1.2)),
    target: first.target.clone().add(new V3(0, 0.5, 0)),
  };

  const bounds = new THREE.Box3();
  PLAN.forEach((r) => bounds.expandByPoint(r.g.position));
  const mid = bounds.getCenter(new V3());
  const size = bounds.getSize(new V3());
  const span2 = Math.max(size.x, size.z) + 40;
  const floorMat = keep(new THREE.MeshStandardMaterial({ color: 0x0b0b0b, roughness: 0.62, metalness: 0, transparent: !phone, opacity: phone ? 1 : 0.84 }));
  const floor = noHit(new THREE.Mesh(keep(new THREE.PlaneGeometry(span2, span2)), floorMat));
  floor.rotation.x = -Math.PI / 2;
  floor.position.set(mid.x, 0, mid.z);
  scene.add(floor);
  let mirror = null;
  if (!phone) {
    mirror = noHit(new Reflector(keep(new THREE.PlaneGeometry(span2, span2)), { textureWidth: 512, textureHeight: 512, color: 0x8a8a8a }));
    mirror.rotation.x = -Math.PI / 2;
    mirror.position.set(mid.x, -0.003, mid.z);
    scene.add(mirror);
  }

  const hemi = new THREE.HemisphereLight(0xffffff, 0x111111, 0.35);
  scene.add(hemi);
  const FOCUS_LAYER = 2;
  [...lights, hemi].forEach((l) => l.layers.enable(FOCUS_LAYER));
  const veilScene = new THREE.Scene();
  const veilCam = new THREE.OrthographicCamera(-1, 1, 1, -1, 0, 1);
  const veilMat = keep(new THREE.MeshBasicMaterial({ color: BLACK, transparent: true, opacity: 0, depthTest: false, depthWrite: false }));
  veilScene.add(new THREE.Mesh(keep(new THREE.PlaneGeometry(2, 2)), veilMat));
  const setLayer = (root, on) => root.traverse((o) => (on ? o.layers.enable(FOCUS_LAYER) : o.layers.disable(FOCUS_LAYER)));

  let progress = 0;
  let smooth = 0;
  let vfov = 42;
  let aspect = 1;
  const pointer = new THREE.Vector2(0, 0);
  const look = new THREE.Vector2(0, 0);
  let pointerIn = false;
  let pointerDirty = false;
  let hovered = null;
  let zoneNow = -1;
  let labels = {};
  const t0 = performance.now();
  let introDone = false;
  const shown = PLAN.map(() => true);
  const focus = { e: null, from: 0, to: 0, at: 0, pos: new V3(), target: new V3() };
  const raycaster = new THREE.Raycaster();
  const pickables = [...hits, ...blockers];

  const tmpA = new V3();
  const tmpB = new V3();
  const camPos = new V3();
  const camTgt = new V3();
  const right = new V3();
  const smoothstep = (x, a, b) => {
    const t = clamp01((x - a) / (b - a));
    return t * t * (3 - 2 * t);
  };

  const W = { zone: 0, roomA: 0, roomB: 0 };
  const dirA = new V3();
  const dirB = new V3();
  const dirF = new V3(0, 0, -1);
  function walk(p) {
    const x = p * (N - 1);
    const i = Math.min(N - 2, Math.floor(x));
    const f = x - i;
    const a = HOLD_IDX[i];
    const b = HOLD_IDX[i + 1];
    const door = THROUGH[i];
    const g = easeInOut(clamp01((f - 0.12) / 0.76));
    const hT = easeInOut(clamp01((f - 0.1) / 0.5));
    const u = U[a] + (U[b] - U[a]) * g;
    camCurve.getPointAt(Math.min(1, u), camPos);
    if (door) {
      dirA.copy(WP[a].target).sub(camPos).normalize();
      dirB.copy(WP[b].target).sub(camPos).normalize();
      dirF.copy(PLAN[WP[b].room].passage.n);
      const k1 = smoothstep(g, 0.0, 0.3);
      const k2 = smoothstep(g, 0.42, 0.72);
      tmpB.copy(dirA).lerp(dirF, k1).normalize().lerp(dirB, k2).normalize();
      const dist = THREE.MathUtils.lerp(WP[a].target.distanceTo(camPos), WP[b].target.distanceTo(camPos), k2);
      camTgt.copy(camPos).addScaledVector(tmpB, Math.max(2, dist));
    } else {
      camTgt.lerpVectors(WP[a].target, WP[b].target, hT);
    }
    W.zone = (door ? u >= SILL[i] : hT > 0.5) ? WP[b].zone : WP[a].zone;
    W.roomA = WP[a].room;
    W.roomB = WP[b].room;
  }

  function focusPose(e) {
    e.root.updateMatrixWorld(true);
    const center = e.root.localToWorld((e.faceCenter || new V3(0, 0, e.face.z)).clone());
    const n = new V3(0, 0, 1).applyQuaternion(e.root.getWorldQuaternion(new THREE.Quaternion()));
    n.y = Math.max(n.y, 0);
    n.normalize();
    const tanV = Math.tan(THREE.MathUtils.degToRad(vfov / 2));
    const panel = phone ? 1 : 0.62;
    const dh = (e.face.h * (phone ? 2.05 : 1.5)) / (2 * tanV);
    const dw = (e.face.w * 1.12) / (2 * tanV * aspect * panel);
    let d = Math.max(dh, dw, 1.1);
    const img = e.pic && e.pic.material.map && e.pic.material.map.image;
    if (img && img.width && !e.item.full) {
      const maxW = img.width * 1.3;
      d = Math.max(d, (e.face.w * canvas.clientWidth) / (2 * tanV * aspect * maxW));
    }
    const camAt = center.clone().addScaledVector(n, d);
    camAt.y = Math.max(camAt.y, 0.9);
    focus.pos.copy(camAt);
    focus.target.copy(center);
    if (!phone) {
      right.crossVectors(n.clone().negate(), UP).normalize();
      const visibleW = 2 * tanV * d * aspect;
      focus.target.addScaledVector(right, visibleW * 0.19);
      focus.pos.addScaledVector(right, visibleW * 0.19);
    }
    focus.target.y += e.face.h * 0.06;
    focus.pos.y += e.face.h * 0.06;
    if (phone) focus.target.y -= e.face.h * 0.3;
    if (phone) focus.pos.y -= e.face.h * 0.3;
  }

  function setFocus(id) {
    const e = id ? items.find((x) => x.item.id === id) : null;
    const now = performance.now();
    const cur = focusBlend(now);
    if (e) {
      if (focus.e && focus.e !== e) setLayer(focus.e.root, false);
      setLayer(e.root, true);
      focusPose(e);
      focus.e = e;
      focus.from = cur;
      focus.to = 1;
      focus.at = now;
      if (e.item.full && e.pic && !e.hiRes) {
        e.hiRes = true;
        swapPicture(e.pic, e.item.full);
      }
    } else {
      focus.from = cur;
      focus.to = 0;
      focus.at = now;
    }
  }
  function focusBlend(now) {
    const k = clamp01((now - focus.at) / 1300);
    return focus.from + (focus.to - focus.from) * easeInOut(k);
  }

  function resize() {
    const w = canvas.clientWidth;
    const h = canvas.clientHeight;
    if (!w || !h) return;
    renderer.setSize(w, h, false);
    aspect = w / h;
    const hf = THREE.MathUtils.degToRad(aspect < 1 ? 70 : 64);
    vfov = THREE.MathUtils.radToDeg(2 * Math.atan(Math.tan(hf / 2) / aspect));
    vfov = Math.min(Math.max(vfov, 36), 80);
    camera.fov = vfov;
    camera.aspect = aspect;
    camera.updateProjectionMatrix();
    if (mirror) mirror.getRenderTarget().setSize(Math.round(w * 0.4), Math.round(h * 0.4));
    if (focus.e) focusPose(focus.e);
  }

  const ndc = new V3();
  function updateLabels(fb) {
    const Wd = canvas.clientWidth;
    const Hh = canvas.clientHeight;
    for (const e of items) {
      const el = labels[e.item.id];
      if (!el) continue;
      tmpA.copy(e.anchor);
      e.root.localToWorld(tmpA);
      const d = tmpA.distanceTo(camera.position);
      ndc.copy(tmpA).project(camera);
      const near = phone ? 9 : 11;
      const underCaption = ndc.x < -0.3 && ndc.y < -0.42;
      const vis =
        e.zone === W.zone && !underCaption && fb < 0.05 && ndc.z < 1 && Math.abs(ndc.x) < 0.98 && ndc.y > -0.92 && ndc.y < 0.9 && d < near && e.item.kind !== "exit";
      if (vis) {
        const x = (ndc.x * 0.5 + 0.5) * Wd;
        const y = (-ndc.y * 0.5 + 0.5) * Hh;
        el.style.transform = `translate3d(${x.toFixed(1)}px, ${y.toFixed(1)}px, 0)`;
        el.style.opacity = clamp01((near - d) / 2.5).toFixed(2);
      }
      if (vis !== e.labelVis) {
        e.labelVis = vis;
        el.toggleAttribute("data-in", vis);
        if (!vis) el.style.opacity = "0";
      }
    }
  }

  function pick() {
    raycaster.setFromCamera(pointer, camera);
    const hit = raycaster.intersectObjects(pickables, false)[0];
    if (!hit || hit.distance > 22 || !hit.object.userData.exhibit) return null;
    const e = items.find((x) => x.hit === hit.object);
    return e && shown[e.room] ? e : null;
  }

  let raf = 0;
  let running = false;
  let last = performance.now();
  function frame(now) {
    raf = 0;
    const dt = Math.min(0.05, (now - last) / 1000);
    last = now;
    const time = now / 1000;

    for (let i = fades.length - 1; i >= 0; i--) {
      const c = fades[i].color;
      c.r = c.g = c.b = Math.min(1, c.r + dt * 1.6);
      if (c.r >= 1) fades.splice(i, 1);
    }

    const before = smooth;
    const step = (progress - smooth) * (1 - Math.exp(-dt * 1.7));
    const maxStep = dt * (0.55 / (N - 1));
    smooth += Math.max(-maxStep, Math.min(maxStep, step));
    if (Math.abs(smooth - before) > 1e-5) pointerDirty = true;
    walk(smooth);
    if (phone) {
      tmpA.copy(camPos).sub(camTgt).setY(0).multiplyScalar(0.05);
      camPos.add(tmpA);
    }

    for (let i = 0; i < PLAN.length; i++) {
      const on = i === W.roomA || i === W.roomB || i === W.roomB + 1;
      if (on !== shown[i]) {
        shown[i] = on;
        PLAN[i].g.visible = on;
      }
    }

    const intro = easeOut(clamp01((now - t0 - 250) / 2600));
    if (intro < 1) {
      camPos.lerp(entry.cam, 1 - intro);
      camTgt.lerp(entry.target, 1 - intro);
      renderer.toneMappingExposure = 0.25 + 0.75 * intro;
    } else if (!introDone) {
      introDone = true;
      renderer.toneMappingExposure = 1;
    }

    const fb = focusBlend(now);
    const lk = pointerIn ? 1 - fb * 0.8 : 0;
    if (!hovered) {
      const lx = look.x;
      const ly = look.y;
      look.x += (pointer.x * lk - look.x) * (1 - Math.exp(-dt * 3));
      look.y += (pointer.y * lk - look.y) * (1 - Math.exp(-dt * 3));
      if (Math.abs(look.x - lx) + Math.abs(look.y - ly) > 0.0004) pointerDirty = true;
    }
    right.subVectors(camTgt, camPos).cross(UP).normalize();
    camPos.addScaledVector(right, look.x * 0.25).add(tmpB.set(0, look.y * 0.12, 0));
    camTgt.addScaledVector(right, look.x * 0.8).add(tmpB.set(0, look.y * 0.35, 0));

    if (fb > 0 && focus.e) {
      camPos.lerp(focus.pos, fb);
      camTgt.lerp(focus.target, fb);
    }
    camera.position.copy(camPos);
    camera.lookAt(camTgt);

    for (const e of items) {
      if (!shown[e.room]) continue;
      const held = focus.to === 1 && focus.e === e;
      const target = hovered === e && focus.to === 0 ? 1 : 0;
      e.h += (target - e.h) * (1 - Math.exp(-dt * 3.2));
      e.root.position.y = e.baseY + Math.sin(time * 0.7 + e.seed) * e.bob;
      if (e.spin) {
        e.phase = (e.phase || 0) + (held ? 0 : dt * 0.45);
        e.root.rotation.y = e.baseRy + Math.sin(e.phase + e.seed) * e.spin;
      }
      if (e.glow) {
        e.glow.visible = e.h > 0.01;
        e.glow.material.opacity = e.h * 0.55;
      }
      if (e.hover === "push") {
        e.inner.position.z = e.h * 0.08;
        const s = 1 + e.h * 0.012;
        e.inner.scale.set(s, s, s);
      }
      if (e.cycle && !held && time - e.cycleAt > 3.6) {
        e.cycleAt = time;
        e.cycleI = (e.cycleI + 1) % e.cycle.length;
        swapPicture(e.pic, e.cycle[e.cycleI]);
      }
    }

    if (pointerDirty && pointerIn) {
      pointerDirty = false;
      const e = pick();
      if (e !== hovered) {
        hovered = e;
        canvas.style.cursor = e ? "pointer" : "";
        onHover && onHover(e ? e.item.id : null);
      }
    }

    if (W.zone !== zoneNow) {
      zoneNow = W.zone;
      onZone && onZone(W.zone);
    }
    if (showcase.index < 0 && W.zone >= Z["3d"] - 1) showModel(0);
    if (now - showcase.dragAt > 2500) showcase.yaw += dt * 0.35;
    showcase.spin.rotation.y = showcase.yaw;
    updateLabels(fb);
    renderer.render(scene, camera);
    if (fb > 0.01 && focus.e) {
      veilMat.opacity = 0.88 * fb;
      renderer.autoClear = false;
      renderer.render(veilScene, veilCam);
      renderer.clearDepth();
      camera.layers.set(FOCUS_LAYER);
      renderer.render(scene, camera);
      camera.layers.set(0);
      renderer.autoClear = true;
    }
    if (running) raf = requestAnimationFrame(frame);
  }

  let downAt = null;
  const onMove = (e) => {
    if (downAt && W.zone === Z["3d"] && showcase.dragX !== null) {
      showcase.yaw += (e.clientX - showcase.dragX) * 0.009;
      showcase.dragX = e.clientX;
      showcase.dragAt = performance.now();
    }
    const r = canvas.getBoundingClientRect();
    pointer.set(((e.clientX - r.left) / r.width) * 2 - 1, -((e.clientY - r.top) / r.height) * 2 + 1);
    pointerIn = e.pointerType === "mouse";
    pointerDirty = true;
  };
  const onDown = (e) => {
    downAt = [e.clientX, e.clientY];
    showcase.dragX = e.clientX;
    onMove(e);
  };
  const onUp = (e) => {
    if (!downAt) return;
    const moved = Math.hypot(e.clientX - downAt[0], e.clientY - downAt[1]);
    downAt = null;
    showcase.dragX = null;
    if (moved > 8) return;
    onMove(e);
    const ex = pick();
    onSelect && onSelect(ex ? ex.item : null);
  };
  const onLeave = () => {
    pointerIn = false;
    if (hovered) {
      hovered = null;
      canvas.style.cursor = "";
      onHover && onHover(null);
    }
  };
  canvas.addEventListener("pointermove", onMove);
  canvas.addEventListener("pointerdown", onDown);
  canvas.addEventListener("pointerup", onUp);
  canvas.addEventListener("pointerleave", onLeave);
  window.addEventListener("resize", resize);
  resize();

  function start() {
    if (running) return;
    running = true;
    last = performance.now();
    raf = requestAnimationFrame(frame);
  }
  function stop() {
    running = false;
    cancelAnimationFrame(raf);
  }

  onReady && onReady();

  return {
    start,
    stop,
    setProgress(p) {
      progress = clamp01(p);
    },
    setLabels(map) {
      labels = map;
    },
    focus: setFocus,
    stopCount: N,
    setModel: showModel,
    dispose() {
      stop();
      canvas.removeEventListener("pointermove", onMove);
      canvas.removeEventListener("pointerdown", onDown);
      canvas.removeEventListener("pointerup", onUp);
      canvas.removeEventListener("pointerleave", onLeave);
      window.removeEventListener("resize", resize);
      disposables.forEach((d) => d.dispose && d.dispose());
      Object.values(showcase.cache).forEach((p) =>
        p
          .then((h) =>
            h.traverse((o) => {
              if (!o.isMesh) return;
              o.geometry.dispose();
              [].concat(o.material).forEach((mt) => {
                Object.values(mt).forEach((v) => v && v.isTexture && v.dispose());
                mt.dispose();
              });
            })
          )
          .catch(() => {})
      );
      draco.dispose();
      lights.forEach((l) => l.dispose && l.dispose());
      if (mirror) {
        mirror.getRenderTarget().dispose();
        mirror.material.dispose();
      }
      envRT.dispose();
      pmrem.dispose();
      renderer.dispose();
    },
  };
}
