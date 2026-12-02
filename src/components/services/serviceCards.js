// Draws one card image per service (the carousel shows images, so the title is part of the picture).
// Each card: a background, a small illustration, the name in Bebas Neue and an arrow.
// To use a real photo instead, give the service a `photo` (an imported image) and it becomes the background.

const PINK = "#ff0a7a";
const LIME = "#e4ff00";
const W = 460; // card image size (2x the card on screen, so it stays sharp)
const H = 512;

export const SERVICES = [
  { id: "photography", title: "Photography", theme: "dark" },
  { id: "branding", title: "Branding", theme: "iridescent" },
  { id: "uxui", title: "UX/UI", theme: "pinkDark" },
  { id: "coding", title: "Coding", theme: "code" },
  { id: "illustrations", title: "Illustrations", theme: "lime" },
  { id: "reels", title: "Reels", theme: "pink" },
];

const THEMES = {
  dark: { text: "#fff", arrow: LIME },
  iridescent: { text: "#111", arrow: PINK },
  pinkDark: { text: "#fff", arrow: LIME },
  code: { text: "#fff", arrow: PINK },
  lime: { text: "#111", arrow: "#111" },
  pink: { text: "#fff", arrow: LIME },
};

const rr = (c, x, y, w, h, r) => {
  c.beginPath();
  c.roundRect(x, y, w, h, r);
};

// ---------- backgrounds + illustrations ----------

const ART = {
  dark(c) {
    const g = c.createLinearGradient(0, 0, 0, H);
    g.addColorStop(0, "#1b1b1f");
    g.addColorStop(1, "#060607");
    c.fillStyle = g;
    c.fillRect(0, 0, W, H);
    // camera
    c.save();
    c.translate(W / 2, 205);
    c.fillStyle = "#2a2a2e";
    rr(c, -150, -70, 300, 150, 22);
    c.fill();
    c.fillStyle = "#bfbfc4";
    rr(c, -150, -70, 300, 38, [22, 22, 0, 0]);
    c.fill();
    c.fillStyle = "#3a3a40";
    rr(c, -110, -102, 70, 34, 8);
    c.fill();
    c.fillStyle = "#d9d9de";
    rr(c, 70, -95, 50, 25, 6);
    c.fill();
    [
      [74, "#0b0b0d"],
      [62, "#c9c9cf"],
      [52, "#151518"],
      [34, "#2b3550"],
      [14, "#9fb3ff"],
    ].forEach(([r, col]) => {
      c.beginPath();
      c.arc(0, 8, r, 0, Math.PI * 2);
      c.fillStyle = col;
      c.fill();
    });
    c.beginPath();
    c.arc(-14, -6, 9, 0, Math.PI * 2);
    c.fillStyle = "rgba(255,255,255,.75)";
    c.fill();
    c.restore();
  },

  iridescent(c) {
    const g = c.createLinearGradient(0, 0, W, H);
    g.addColorStop(0, "#f4f0ff");
    g.addColorStop(0.5, "#ffe3f3");
    g.addColorStop(1, "#e2efff");
    c.fillStyle = g;
    c.fillRect(0, 0, W, H);
    // glossy blobs
    [
      [150, 150, 95, "#ff8fd0", "#b9a5ff"],
      [300, 120, 70, "#c7f3ff", "#ff9fe0"],
      [270, 260, 85, "#d7b8ff", "#ff7cc4"],
      [120, 290, 50, "#ffffff", "#ffb3e2"],
    ].forEach(([x, y, r, a, b]) => {
      const rg = c.createRadialGradient(x - r * 0.35, y - r * 0.35, r * 0.1, x, y, r);
      rg.addColorStop(0, "#ffffff");
      rg.addColorStop(0.35, a);
      rg.addColorStop(1, b);
      c.beginPath();
      c.arc(x, y, r, 0, Math.PI * 2);
      c.fillStyle = rg;
      c.fill();
    });
  },

  pinkDark(c) {
    const g = c.createLinearGradient(0, 0, W, H);
    g.addColorStop(0, "#2b0019");
    g.addColorStop(1, "#c4005d");
    c.fillStyle = g;
    c.fillRect(0, 0, W, H);
    // app screens
    c.fillStyle = "rgba(255,255,255,.12)";
    rr(c, 60, 50, 160, 270, 22);
    c.fill();
    rr(c, 240, 90, 160, 230, 22);
    c.fill();
    c.fillStyle = "rgba(255,255,255,.5)";
    rr(c, 80, 75, 120, 14, 7);
    c.fill();
    c.fillStyle = "rgba(255,255,255,.25)";
    [110, 140, 170, 200].forEach((y) => {
      rr(c, 80, y, 100 + (y % 40), 12, 6);
      c.fill();
    });
    c.fillStyle = PINK;
    rr(c, 80, 250, 120, 40, 20);
    c.fill();
    // toggles
    [130, 180, 230].forEach((y, i) => {
      c.fillStyle = i === 1 ? LIME : "rgba(255,255,255,.3)";
      rr(c, 300, y, 70, 32, 16);
      c.fill();
      c.beginPath();
      c.arc(i === 1 ? 354 : 316, y + 16, 12, 0, Math.PI * 2);
      c.fillStyle = "#fff";
      c.fill();
    });
  },

  code(c) {
    const g = c.createLinearGradient(0, 0, W, H);
    g.addColorStop(0, "#09090b");
    g.addColorStop(0.65, "#1a0011");
    g.addColorStop(1, "#7a0040");
    c.fillStyle = g;
    c.fillRect(0, 0, W, H);
    // code lines
    const cols = [PINK, LIME, "#8ab4ff", "rgba(255,255,255,.35)"];
    for (let i = 0; i < 7; i++) {
      c.fillStyle = cols[i % cols.length];
      rr(c, 50 + (i % 3) * 30, 50 + i * 26, 80 + ((i * 53) % 150), 10, 5);
      c.fill();
    }
    // </>
    c.save();
    c.shadowColor = PINK;
    c.shadowBlur = 30;
    c.font = '400 150px "Bebas Neue", sans-serif';
    c.fillStyle = PINK;
    c.textAlign = "center";
    c.fillText("</>", W / 2 + 40, 300);
    c.restore();
  },

  lime(c) {
    c.fillStyle = LIME;
    c.fillRect(0, 0, W, H);
    // asterisk
    c.save();
    c.translate(W / 2, 150);
    c.strokeStyle = "#111";
    c.lineWidth = 16;
    c.lineCap = "round";
    for (let i = 0; i < 4; i++) {
      c.rotate(Math.PI / 4);
      c.beginPath();
      c.moveTo(0, -70);
      c.lineTo(0, 70);
      c.stroke();
    }
    c.restore();
    // pink scribble
    c.strokeStyle = PINK;
    c.lineWidth = 12;
    c.lineCap = "round";
    c.lineJoin = "round";
    c.beginPath();
    c.moveTo(70, 300);
    c.bezierCurveTo(130, 230, 170, 340, 230, 280);
    c.bezierCurveTo(280, 230, 320, 330, 390, 260);
    c.stroke();
  },

  pink(c) {
    const g = c.createLinearGradient(0, 0, 0, H);
    g.addColorStop(0, "#ff2b8c");
    g.addColorStop(1, "#c70060");
    c.fillStyle = g;
    c.fillRect(0, 0, W, H);
    // film strip holes
    c.fillStyle = "rgba(0,0,0,.35)";
    for (let x = 22; x < W; x += 52) {
      rr(c, x, 18, 26, 20, 4);
      c.fill();
    }
    // play button
    c.beginPath();
    c.arc(W / 2, 190, 90, 0, Math.PI * 2);
    c.fillStyle = "rgba(255,255,255,.18)";
    c.fill();
    c.lineWidth = 6;
    c.strokeStyle = "#fff";
    c.stroke();
    c.beginPath();
    c.moveTo(W / 2 - 28, 145);
    c.lineTo(W / 2 + 46, 190);
    c.lineTo(W / 2 - 28, 235);
    c.closePath();
    c.fillStyle = "#fff";
    c.fill();
  },
};

// ---------- text, arrow and glossy edge ----------

function drawTitle(c, title, color) {
  const words = title.toUpperCase().split(" ");
  let size = 88;
  c.font = `400 ${size}px "Bebas Neue", sans-serif`;
  while (c.measureText(words.join(" ")).width > W - 150 && size > 50) {
    size -= 2;
    c.font = `400 ${size}px "Bebas Neue", sans-serif`;
  }
  c.fillStyle = color;
  c.textBaseline = "alphabetic";
  c.textAlign = "left";
  c.fillText(words.join(" "), 36, H - 46);
}

function drawArrow(c, color) {
  c.save();
  c.translate(W - 78, H - 104);
  c.strokeStyle = color;
  c.lineWidth = 9;
  c.lineCap = "square";
  c.beginPath();
  c.moveTo(6, 50);
  c.lineTo(48, 8);
  c.moveTo(14, 8);
  c.lineTo(48, 8);
  c.lineTo(48, 42);
  c.stroke();
  c.restore();
}

function drawGloss(c) {
  const g = c.createLinearGradient(0, 0, 0, H * 0.45);
  g.addColorStop(0, "rgba(255,255,255,.22)");
  g.addColorStop(1, "rgba(255,255,255,0)");
  c.fillStyle = g;
  c.fillRect(0, 0, W, H * 0.45);
  c.lineWidth = 4;
  c.strokeStyle = "rgba(255,255,255,.35)";
  c.strokeRect(2, 2, W - 4, H - 4);
}

function drawPhoto(c, img) {
  const s = Math.max(W / img.naturalWidth, H / img.naturalHeight);
  const w = img.naturalWidth * s;
  const h = img.naturalHeight * s;
  c.drawImage(img, (W - w) / 2, (H - h) / 2, w, h);
  const g = c.createLinearGradient(0, H * 0.45, 0, H);
  g.addColorStop(0, "rgba(0,0,0,0)");
  g.addColorStop(1, "rgba(0,0,0,.75)");
  c.fillStyle = g;
  c.fillRect(0, 0, W, H);
}

const loadImage = (src) =>
  new Promise((resolve) => {
    const img = new Image();
    img.onload = () => resolve(img);
    img.onerror = () => resolve(null);
    img.src = src;
  });

// Returns the carousel items: [{ src, alt, title, id }]
export async function makeServiceCards(services = SERVICES) {
  await document.fonts.load('400 80px "Bebas Neue"').catch(() => {});
  return Promise.all(
    services.map(async (svc) => {
      const canvas = document.createElement("canvas");
      canvas.width = W;
      canvas.height = H;
      const c = canvas.getContext("2d");
      const theme = THEMES[svc.theme] || THEMES.dark;
      const photo = svc.photo ? await loadImage(svc.photo) : null;
      if (photo) drawPhoto(c, photo);
      else (ART[svc.theme] || ART.dark)(c);
      drawGloss(c);
      drawTitle(c, svc.title, photo ? "#fff" : theme.text);
      drawArrow(c, theme.arrow);
      return { id: svc.id, title: svc.title, alt: svc.title, src: canvas.toDataURL("image/png") };
    })
  );
}
