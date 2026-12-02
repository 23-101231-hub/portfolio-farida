// An old-phone bell, generated in code (no audio file).
//
// Browsers only allow sound after the visitor clicks, taps or presses a key,
// so the sound turns on at the first click anywhere on the page.

let ctx = null;

export function enableSoundOnFirstClick() {
  const unlock = () => {
    const AudioCtx = window.AudioContext || window.webkitAudioContext;
    if (!AudioCtx) return;
    if (!ctx) ctx = new AudioCtx();
    ctx.resume();
    window.removeEventListener("pointerdown", unlock);
    window.removeEventListener("keydown", unlock);
  };
  window.addEventListener("pointerdown", unlock);
  window.addEventListener("keydown", unlock);
  return () => {
    window.removeEventListener("pointerdown", unlock);
    window.removeEventListener("keydown", unlock);
  };
}

export const soundReady = () => !!ctx && ctx.state === "running";

let current = null; // the ring that is playing now, so it can be cut off

export function stopRing() {
  if (!current || !ctx) return;
  const g = current;
  current = null;
  g.gain.cancelScheduledValues(ctx.currentTime);
  g.gain.setValueAtTime(g.gain.value, ctx.currentTime);
  g.gain.linearRampToValueAtTime(0, ctx.currentTime + 0.03);
  setTimeout(() => g.disconnect(), 60);
}

// One ring: a hammer hitting two small bells ~20 times a second.
export function playRing(seconds = 0.66, volume = 0.18) {
  if (!soundReady()) return;
  const ac = ctx; // local copy for the loop below
  const start = ac.currentTime + 0.01;
  const out = ac.createGain();
  out.gain.setValueAtTime(volume, start);
  out.gain.setValueAtTime(volume, start + seconds - 0.05);
  out.gain.linearRampToValueAtTime(0, start + seconds);
  out.connect(ac.destination);
  stopRing();
  current = out;

  const BELLS = [1180, 1420]; // the two bells, alternating
  const PARTIALS = [1, 2.76, 5.4]; // metallic (inharmonic) overtones
  const RATE = 22; // strikes per second

  for (let t = 0, n = 0; t < seconds; t += 1 / RATE, n++) {
    const base = BELLS[n % 2];
    PARTIALS.forEach((p, i) => {
      const osc = ac.createOscillator();
      const g = ac.createGain();
      osc.type = "sine";
      osc.frequency.value = base * p;
      const at = start + t;
      const level = 0.5 / (i + 1);
      g.gain.setValueAtTime(0, at);
      g.gain.linearRampToValueAtTime(level, at + 0.002);
      g.gain.exponentialRampToValueAtTime(0.0001, at + 0.12 / (i + 1));
      osc.connect(g).connect(out);
      osc.start(at);
      osc.stop(at + 0.15);
    });
  }
}

// Real phone keypad tones (DTMF): each key mixes one low and one high frequency.
const DTMF = {
  1: [697, 1209], 2: [697, 1336], 3: [697, 1477],
  4: [770, 1209], 5: [770, 1336], 6: [770, 1477],
  7: [852, 1209], 8: [852, 1336], 9: [852, 1477],
  "*": [941, 1209], 0: [941, 1336], "#": [941, 1477],
};

export function playDial(key, seconds = 0.15, volume = 0.12) {
  if (!soundReady() || !DTMF[key]) return;
  const start = ctx.currentTime + 0.005;
  const g = ctx.createGain();
  g.gain.setValueAtTime(0, start);
  g.gain.linearRampToValueAtTime(volume, start + 0.01);
  g.gain.setValueAtTime(volume, start + seconds - 0.03);
  g.gain.linearRampToValueAtTime(0, start + seconds);
  g.connect(ctx.destination);
  DTMF[key].forEach((f) => {
    const osc = ctx.createOscillator();
    osc.frequency.value = f;
    osc.connect(g);
    osc.start(start);
    osc.stop(start + seconds);
  });
}
