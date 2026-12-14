import { useEffect, useRef, useState } from "react";

const clamp = (v) => Math.min(1, Math.max(0, v));

export default function Laptop({ src, poster, title }) {
  const section = useRef(null);
  const video = useRef(null);
  const bar = useRef(null);
  const [paused, setPaused] = useState(false);
  const pausedRef = useRef(false);
  pausedRef.current = paused;

  useEffect(() => {
    let raf = 0;
    const update = () => {
      raf = 0;
      const s = section.current;
      const v = video.current;
      if (!s) return;
      const r = s.getBoundingClientRect();
      const vh = window.innerHeight;
      const p = clamp(-r.top / Math.max(1, r.height - vh));
      const o = clamp(p / 0.55);
      s.style.setProperty("--o", o.toFixed(4));
      s.style.setProperty("--z", clamp((p - 0.45) / 0.55).toFixed(4));
      const visible = r.top < vh * 0.6 && r.bottom > vh * 0.4;
      if (v) {
        if (o > 0.85 && visible && !pausedRef.current) {
          if (v.paused) v.play().catch(() => {});
        } else if (!v.paused) {
          v.pause();
        }
      }
    };
    const onScroll = () => {
      if (!raf) raf = requestAnimationFrame(update);
    };
    update();
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onScroll);
    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onScroll);
    };
  }, [paused]);

  useEffect(() => {
    const v = video.current;
    if (!v) return undefined;
    const tick = () => {
      if (bar.current && v.duration) bar.current.style.transform = `scaleX(${v.currentTime / v.duration})`;
    };
    v.addEventListener("timeupdate", tick);
    return () => v.removeEventListener("timeupdate", tick);
  }, []);

  const toggle = () => {
    const v = video.current;
    if (!v) return;
    if (v.paused) {
      setPaused(false);
      v.play().catch(() => {});
    } else {
      setPaused(true);
      v.pause();
    }
  };

  const full = () => {
    const v = video.current;
    if (!v) return;
    if (v.requestFullscreen) v.requestFullscreen();
    else if (v.webkitEnterFullscreen) v.webkitEnterFullscreen();
  };

  return (
    <section ref={section} className="lap" aria-label={`${title}, screen recording`}>
      <div className="lap__stage">
        <div className="lap__device">
          <div className="lap__lid">
            <div className="lap__screen">
              <video ref={video} src={src} poster={poster} muted loop playsInline preload="metadata" onClick={toggle} />
              <span className={`lap__state ${paused ? "is-on" : ""}`} aria-hidden="true">
                Paused
              </span>
              <button type="button" className="lap__full" onClick={full} aria-label="Watch full screen">
                <svg viewBox="0 0 24 24" aria-hidden="true">
                  <path d="M4 9V4h5M20 9V4h-5M4 15v5h5M20 15v5h-5" />
                </svg>
              </button>
              <span className="lap__glare" aria-hidden="true" />
              <span className="lap__progress" aria-hidden="true">
                <span ref={bar} />
              </span>
            </div>
          </div>
          <div className="lap__base" aria-hidden="true">
            <span />
          </div>
        </div>

      </div>
    </section>
  );
}
