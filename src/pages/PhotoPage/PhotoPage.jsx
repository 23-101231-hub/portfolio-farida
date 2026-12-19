import { useCallback, useEffect, useState } from "react";
import { Link, useParams } from "react-router-dom";
import Navbar from "../../components/navbar/Navbar";
import ProjectPage from "../ProjectPage/ProjectPage";
import useWork from "../../utils/useWork";
import "./PhotoPage.css";

const pad3 = (n) => String(n).padStart(3, "0");

let audio = null;
function shutterSound() {
  const AC = window.AudioContext || window.webkitAudioContext;
  if (!AC) return;
  audio = audio || new AC();
  if (audio.state === "suspended") audio.resume();
  const now = audio.currentTime;

  const noise = audio.createBuffer(1, Math.floor(audio.sampleRate * 0.06), audio.sampleRate);
  const data = noise.getChannelData(0);
  for (let k = 0; k < data.length; k++) data[k] = (Math.random() * 2 - 1) * (1 - k / data.length) ** 2;

  const click = (at, freq, gain) => {
    const src = audio.createBufferSource();
    src.buffer = noise;
    const band = audio.createBiquadFilter();
    band.type = "bandpass";
    band.frequency.value = freq;
    band.Q.value = 0.9;
    const g = audio.createGain();
    g.gain.setValueAtTime(gain, now + at);
    g.gain.exponentialRampToValueAtTime(0.001, now + at + 0.06);
    src.connect(band).connect(g).connect(audio.destination);
    src.start(now + at);
  };
  click(0, 2600, 0.9);
  click(0.085, 3400, 0.6);

  const thump = audio.createOscillator();
  const tg = audio.createGain();
  thump.frequency.setValueAtTime(140, now);
  thump.frequency.exponentialRampToValueAtTime(60, now + 0.05);
  tg.gain.setValueAtTime(0.35, now);
  tg.gain.exponentialRampToValueAtTime(0.001, now + 0.07);
  thump.connect(tg).connect(audio.destination);
  thump.start(now);
  thump.stop(now + 0.08);
}

export function WorkItem({ play }) {
  const { slug } = useParams();
  const p = useWork().find(slug);
  return p && p.category === "Photography" ? <PhotoPage play={play} /> : <ProjectPage play={play} />;
}

export default function PhotoPage({ play = true }) {
  const { slug } = useParams();
  const PHOTOS = useWork().visible.filter((p) => p.category === "Photography");
  const start = Math.max(0, PHOTOS.findIndex((p) => p.slug === slug));
  const [i, setI] = useState(start);
  const [flash, setFlash] = useState(0);
  const n = PHOTOS.length;
  const photo = PHOTOS[i];

  const go = useCallback((d) => setI((v) => (v + d + n) % n), [n]);

  const shownSlug = photo && photo.slug;
  useEffect(() => {
    if (shownSlug) window.history.replaceState(window.history.state, "", `/work/${shownSlug}`);
  }, [shownSlug]);

  useEffect(() => {
    const onKey = (e) => {
      if (e.key === "ArrowLeft") go(-1);
      if (e.key === "ArrowRight") go(1);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [go]);

  const offset = (k) => {
    let d = k - i;
    if (d > n / 2) d -= n;
    if (d < -n / 2) d += n;
    return d;
  };

  return (
    <div className={`photo-page ${play ? "is-playing" : ""}`}>
      <Navbar play={play} />
      <main className="ph">
        <h1 className="sr-only">Photography: {photo.title}</h1>

        <p className="ph-label" key={photo.slug}>
          {photo.title}
        </p>

        <div className="ph-stage">
          {PHOTOS.map((p, k) => {
            const d = offset(k);
            if (d === 0) return null;
            return (
              <button
                key={p.slug}
                type="button"
                className="ph-print"
                style={{
                  "--ph-x": `${Math.sign(d) * (22 + 10 * Math.min(2, Math.abs(d)))}vw`,
                  "--ph-r": `${(d % 2 ? -1 : 1) * 2}deg`,
                  zIndex: 2 - Math.abs(d),
                }}
                onClick={() => go(d)}
                aria-label={`Show ${p.title}`}
              >
                <img src={p.image} alt="" />
              </button>
            );
          })}

          <div className="ph-cam">
            <div className="ph-screen">
              {PHOTOS.map((p, k) => (
                <img key={p.slug} src={p.image} alt={k === i ? p.title : ""} className={k === i ? "is-on" : ""} />
              ))}
              <span className="ph-play" aria-hidden="true">▶</span>
              <span className="ph-count" aria-live="polite">
                {pad3(i + 1)}-{pad3(n)}
              </span>
              <span key={flash} className={`ph-flash ${flash ? "is-go" : ""}`} aria-hidden="true" />
            </div>

            <div className="ph-pad">
              <div className="ph-dial">
                <button type="button" className="ph-dial__arrow ph-dial__arrow--l" onClick={() => go(-1)} aria-label="Previous photo">
                  ◀
                </button>
                <button type="button" className="ph-dial__ok" onClick={() => {
                    shutterSound();
                    setFlash((f) => f + 1);
                  }} aria-label="Take the shot">
                  OK
                </button>
                <button type="button" className="ph-dial__arrow ph-dial__arrow--r" onClick={() => go(1)} aria-label="Next photo">
                  ▶
                </button>
              </div>
              <Link to="/work?type=photography" className="ph-back" aria-label="Back to photography">
                <span aria-hidden="true">✕</span>
              </Link>
            </div>

            <span className="ph-brand">FOFA</span>
          </div>
        </div>
      </main>
    </div>
  );
}
