import { useEffect, useRef, useState } from "react";
import { Link } from "react-router-dom";

export const pad = (n) => String(n).padStart(2, "0");

export function useReveal(root, key) {
  useEffect(() => {
    const els = root.current ? root.current.querySelectorAll("[data-reveal]") : [];
    const io = new IntersectionObserver(
      (entries) =>
        entries.forEach((e) => {
          if (e.isIntersecting) {
            e.target.classList.add("is-in");
            io.unobserve(e.target);
          }
        }),
      { threshold: 0.15, rootMargin: "0px 0px -8% 0px" }
    );
    els.forEach((el) => io.observe(el));
    return () => io.disconnect();
  }, [root, key]);
}

export function ScrollWords({ text, className = "" }) {
  const ref = useRef(null);
  useEffect(() => {
    let raf = 0;
    const update = () => {
      raf = 0;
      const el = ref.current;
      if (!el) return;
      const r = el.getBoundingClientRect();
      const vh = window.innerHeight;
      const p = Math.min(1, Math.max(0, (vh * 0.88 - r.top) / (r.height + vh * 0.4)));
      el.style.setProperty("--p", p.toFixed(3));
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
  }, []);

  const words = text.split(" ");
  return (
    <p ref={ref} className={`scroll-words ${className}`} style={{ "--n": words.length }}>
      {words.map((w, i) => (
        <span key={i} style={{ "--w": (i / words.length).toFixed(3) }}>
          {w}{" "}
        </span>
      ))}
    </p>
  );
}

export function Heading({ n, title, sub }) {
  return (
    <header className="pp-head" data-reveal>
      <span className="pp-head__n" aria-hidden="true">{pad(n)}</span>
      <h2 className="pp-head__title">{title}</h2>
      {sub && <p className="pp-head__sub">{sub}</p>}
      <span className="pp-head__line" aria-hidden="true" />
    </header>
  );
}

export function DeviceGallery({ project }) {
  const images = project.gallery || [project.full || project.image];
  const device = project.gallery ? project.device || "render" : "site";
  return (
    <div className={`project-gallery project-gallery--${device}`}>
      {images.map((src, i) => (
        <figure key={src} className="project-gallery__item" style={{ "--i": i }} data-reveal>
          {device === "site" && (
            <span className="project-gallery__bar" aria-hidden="true">
              <i />
              <i />
              <i />
            </span>
          )}
          <img src={src} alt={`${project.title}, ${pad(i + 1)}`} loading="lazy" />
        </figure>
      ))}
    </div>
  );
}

export function Palette({ colors }) {
  const [copied, setCopied] = useState(-1);
  useEffect(() => {
    if (copied < 0) return undefined;
    const t = setTimeout(() => setCopied(-1), 1300);
    return () => clearTimeout(t);
  }, [copied]);

  const copy = (hex, i) => {
    if (navigator.clipboard) navigator.clipboard.writeText(hex).catch(() => {});
    setCopied(i);
  };

  return (
    <div className="pp-palette" data-reveal>
      {colors.map((hex, i) => (
        <button
          key={hex}
          type="button"
          className="pp-palette__swatch"
          style={{ "--c": hex, "--i": i }}
          onClick={() => copy(hex, i)}
          aria-label={`Copy ${hex}`}
        >
          <span className="pp-palette__hex">{copied === i ? "Copied!" : hex}</span>
        </button>
      ))}
    </div>
  );
}

export function TiltCard({ project, index }) {
  const ref = useRef(null);
  const move = (e) => {
    const el = ref.current;
    if (!el) return;
    const r = el.getBoundingClientRect();
    const x = (e.clientX - r.left) / r.width - 0.5;
    const y = (e.clientY - r.top) / r.height - 0.5;
    el.style.setProperty("--ry", `${(x * 10).toFixed(2)}deg`);
    el.style.setProperty("--rx", `${(-y * 10).toFixed(2)}deg`);
    el.style.setProperty("--mx", `${((x + 0.5) * 100).toFixed(1)}%`);
    el.style.setProperty("--my", `${((y + 0.5) * 100).toFixed(1)}%`);
  };
  const leave = () => {
    const el = ref.current;
    if (!el) return;
    el.style.setProperty("--rx", "0deg");
    el.style.setProperty("--ry", "0deg");
  };
  return (
    <Link
      ref={ref}
      to={`/work/${project.slug}`}
      className="pp-card"
      style={{ "--i": index }}
      onMouseMove={move}
      onMouseLeave={leave}
      data-reveal
    >
      <span className="pp-card__img">
        <img src={project.image} alt="" loading="lazy" />
      </span>
      <span className="pp-card__row">
        <span className="pp-card__title">{project.title}</span>
        <span className="pp-card__type">{project.group || [].concat(project.category)[0]}</span>
      </span>
    </Link>
  );
}

export function Ribbons({ words }) {
  const line = (
    <span className="pp-ribbons__run">
      {Array.from({ length: 4 }, (_, k) =>
        words.map((w, i) => (
          <span key={`${k}-${i}`}>
            {w}
            <i aria-hidden="true">/</i>
          </span>
        ))
      )}
    </span>
  );
  return (
    <div className="pp-ribbons" aria-hidden="true">
      <div className="pp-ribbons__band pp-ribbons__band--pink">
        <div className="pp-ribbons__track pp-ribbons__track--rev">
          {line}
          {line}
        </div>
      </div>
      <div className="pp-ribbons__band pp-ribbons__band--lime">
        <div className="pp-ribbons__track">
          {line}
          {line}
        </div>
      </div>
    </div>
  );
}
