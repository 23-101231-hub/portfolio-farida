import { useCallback, useEffect, useRef, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import Navbar from "../../components/navbar/Navbar";
import Footer from "../../components/footer/Footer";
import { ZONES, TOTAL, HOLDS, ZONE_START } from "./exhibits";
import "./GalleryPage.css";

const pad = (n) => String(n).padStart(2, "0");
const ROOMS = ZONES.filter((z) => z.key !== "exit");
const MODEL_ZONE = ZONES.findIndex((z) => z.key === "3d");
const MODELS = ZONES[MODEL_ZONE].items;

function canUse3D() {
  try {
    const c = document.createElement("canvas");
    return !!(c.getContext("webgl2") || c.getContext("webgl"));
  } catch {
    return false;
  }
}

export default function GalleryPage({ play = true }) {
  const [still] = useState(
    () => window.matchMedia("(prefers-reduced-motion: reduce)").matches || !canUse3D()
  );
  return (
    <div className={`gallery-page ${play ? "is-playing" : ""}`}>
      <Navbar play={play} />
      <main>
        {still ? <StillGallery /> : <Exhibition />}
        <section className="gx-exit">
          <Link to="/contact" className="gx-exit__sign">
            <span className="gx-exit__run" aria-hidden="true">
              <svg viewBox="0 0 40 40">
                <circle cx="25" cy="6" r="4" />
                <path d="M23 12 L16 22 L22 26 L18 36 M16 22 L8 22 M21 15 L30 20 M22 26 L30 32" />
              </svg>
            </span>
            <span className="gx-exit__word">Exit</span>
            <span className="gx-exit__arrow" aria-hidden="true">→</span>
          </Link>
          <p className="gx-exit__line">
            Exit through the <Link to="/contact">contact page</Link>.
          </p>
        </section>
      </main>
      <Footer />
    </div>
  );
}

function Exhibition() {
  const navigate = useNavigate();
  const section = useRef(null);
  const canvas = useRef(null);
  const api = useRef(null);
  const labelEls = useRef({});
  const [zone, setZone] = useState(0);
  const [atStart, setAtStart] = useState(true);
  const [hover, setHover] = useState(null);
  const [open, setOpen] = useState(null);
  const [phone] = useState(() => window.matchMedia("(max-width: 760px)").matches);
  const [model, setModel] = useState({ index: 0, loading: true });
  const goModel = (i) => {
    setModel({ index: i, loading: true });
    api.current && api.current.setModel(i);
  };

  const onSelect = useCallback(
    (item) => {
      if (item && item.kind === "exit") navigate(item.to);
      else setOpen(item);
    },
    [navigate]
  );

  useEffect(() => {
    let alive = true;
    let ex = null;
    let io = null;
    let seen = false;
    const sec = section.current;
    const onScroll = () => {
      if (!ex) return;
      const r = sec.getBoundingClientRect();
      const p = -r.top / Math.max(1, r.height - window.innerHeight);
      ex.setProgress(p);
      setAtStart(p < 0.025);
    };
    const onVis = () => (document.hidden || !seen ? ex && ex.stop() : ex && ex.start());
    const fonts = Promise.race([
      Promise.all([document.fonts.load('200px "Anton"'), document.fonts.load('80px "Bebas Neue"')]),
      new Promise((r) => setTimeout(r, 1500)),
    ]);
    import("./scene").then(async ({ createExhibition }) => {
      await fonts;
      if (!alive) return;
      ex = createExhibition({
        canvas: canvas.current,
        phone,
        onZone: (z) => setZone(z),
        onHover: (id) => setHover(id),
        onSelect: (item) => onSelect(item),
        onModel: (m) => alive && setModel(m),
      });
      api.current = ex;
      ex.setLabels(labelEls.current);
      onScroll();
      io = new IntersectionObserver(([e]) => {
        seen = e.isIntersecting;
        seen && !document.hidden ? ex.start() : ex.stop();
      });
      io.observe(sec);
    });
    window.addEventListener("scroll", onScroll, { passive: true });
    document.addEventListener("visibilitychange", onVis);
    return () => {
      alive = false;
      window.removeEventListener("scroll", onScroll);
      document.removeEventListener("visibilitychange", onVis);
      io && io.disconnect();
      ex && ex.dispose();
      api.current = null;
    };
  }, [phone, onSelect]);

  useEffect(() => {
    if (!api.current) return undefined;
    api.current.focus(open ? open.id : null);
    if (!open) return undefined;
    const prev = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    const onKey = (e) => e.key === "Escape" && setOpen(null);
    window.addEventListener("keydown", onKey);
    return () => {
      document.body.style.overflow = prev;
      window.removeEventListener("keydown", onKey);
    };
  }, [open]);

  const goTo = (k) => {
    const sec = section.current;
    const top = sec.offsetTop + (sec.offsetHeight - window.innerHeight) * (ZONE_START[k] / (HOLDS - 1));
    window.scrollTo({ top, behavior: "smooth" });
  };

  const room = ZONES[zone];
  return (
    <section
      ref={section}
      className="ex"
      style={{ height: `${(HOLDS - 1) * 95 + 100}vh` }}
      aria-label="Fofa, the exhibition"
    >
      <div className={`ex__stage ${open ? "is-focused" : ""} ${atStart ? "at-start" : ""}`}>
        <canvas ref={canvas} className="ex__canvas" />

        <div className="ex-labels" aria-hidden="true">
          {ZONES.flatMap((z) => z.items)
            .filter((it) => it.kind !== "exit" && it.kind !== "model")
            .map((it) => (
              <div
                key={it.id}
                ref={(el) => (labelEls.current[it.id] = el)}
                className={`ex-label ${hover === it.id ? "is-hot" : ""}`}
              >
                <span className="ex-label__n">No. {pad(it.n)}</span>
                <span className="ex-label__t">{it.title}</span>
              </div>
            ))}
        </div>

        <div className={`ex-open ${atStart && !open ? "is-in" : ""}`}>
          <p className="ex-open__kicker">
            <span>Now showing</span> {TOTAL} works · {ROOMS.length} rooms
          </p>
          <h1 className="gx-sr-only">Gallery</h1>
        </div>

        <div className={`ex-room ${!atStart && !open ? "is-in" : ""}`} key={zone}>
          {room.key === "exit" ? (
            <p className="ex-room__n">End of the visit</p>
          ) : (
            <p className="ex-room__n">
              Room {pad(zone + 1)} <i>/ {pad(ROOMS.length)}</i>
            </p>
          )}
          <p className="ex-room__name">{room.name}</p>
          <p className="ex-room__title">{room.title}</p>
        </div>

        <nav className={`ex-rail ${open ? "is-hidden" : ""}`} aria-label="Rooms">
          {ZONES.map((z, k) => (
            <button
              key={z.key}
              type="button"
              className={`ex-rail__stop ${k === zone ? "is-on" : ""} ${k < zone ? "is-past" : ""}`}
              onClick={() => goTo(k)}
            >
              <span className="ex-rail__name">{z.name}</span>
              <span className="ex-rail__dot" />
            </button>
          ))}
        </nav>

        <p className={`ex-hint ${atStart && !open ? "is-in" : ""}`}>
          <span>Scroll to walk in</span>
          <i />
          <span>{phone ? "Tap a work" : "Move to look around · Click a work"}</span>
        </p>

        {zone === MODEL_ZONE && !open && <ModelControls model={model} onGo={goModel} />}

        {open && <Card item={open} onClose={() => setOpen(null)} />}
      </div>
    </section>
  );
}

function ModelControls({ model, onGo }) {
  const n = MODELS.length;
  const m = MODELS[model.index];
  useEffect(() => {
    const onKey = (e) => {
      if (e.target.closest("input, textarea")) return;
      if (e.key === "ArrowRight") onGo((model.index + 1) % n);
      else if (e.key === "ArrowLeft") onGo((model.index - 1 + n) % n);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [model.index, n, onGo]);
  return (
    <div className="ex-model">
      <button type="button" className="ex-model__arrow is-prev" onClick={() => onGo((model.index - 1 + n) % n)} aria-label="Previous model">
        ←
      </button>
      <button type="button" className="ex-model__arrow is-next" onClick={() => onGo((model.index + 1) % n)} aria-label="Next model">
        →
      </button>
      {(model.loading || model.error) && (
        <p className="ex-model__load" role="status">
          {model.error ? "This model could not load." : `Loading the model${m.heavy ? " (a large one)" : ""}…`}
        </p>
      )}
      <div className="ex-model__panel">
        <div className="ex-model__row">
          <p className="ex-model__n">
            {pad(model.index + 1)} <i>/ {pad(n)}</i>
          </p>
          <div className="ex-model__text">
            <h2>{m.title}</h2>
            <p>Modelled in Blender · drag to turn it</p>
          </div>
          {m.slug && (
            <Link to={`/work/${m.slug}`} className="ex-model__go">
              Open the project →
            </Link>
          )}
        </div>
        <div className="ex-model__thumbs">
          {MODELS.map((x, i) => (
            <button key={x.id} type="button" className={i === model.index ? "is-on" : ""} onClick={() => onGo(i)} aria-label={x.title}>
              <img src={x.src} alt="" draggable="false" />
            </button>
          ))}
        </div>
      </div>
    </div>
  );
}

function Card({ item, onClose }) {
  const btn = useRef(null);
  useEffect(() => {
    btn.current && btn.current.focus({ preventScroll: true });
  }, [item]);
  return (
    <aside className="ex-card" role="dialog" aria-label={item.title} key={item.id}>
      <p className="ex-card__n">No. {pad(item.n)}</p>
      <h2 className="ex-card__title">{item.title}</h2>
      <p className="ex-card__meta">{item.meta}</p>
      <div className="ex-card__actions">
        {item.slug && (
          <Link to={`/work/${item.slug}`} className="ex-card__go">
            Open the project →
          </Link>
        )}
        <button ref={btn} type="button" className="ex-card__back" onClick={onClose}>
          ← Back to the exhibition
        </button>
      </div>
    </aside>
  );
}

const STILL_KIND = { laptop: "laptop", monitor: "laptop", phone: "phone", watch: "watch", tv: "tv", print: "poster", photo: "print", curved: "case", model: "case" };

function StillGallery() {
  return (
    <section className="vr-still">
      <h1 className="gx-sr-only">Gallery</h1>
      {ROOMS.map((r, ri) => (
        <div key={r.key} className="vr-still__room">
          <h2>
            <span>Room {pad(ri + 1)}</span> {r.name}
          </h2>
          <div className="vr-still__grid">
            {r.items.map((it) => {
              const src = it.kind === "watch" || it.kind === "tv" ? it.srcs[0] : it.src;
              const body = (
                <>
                  <Mockup kind={STILL_KIND[it.kind]} src={src} alt={it.title} />
                  <span className="vr-label">
                    <span className="vr-label__n">No. {pad(it.n)}</span>
                    <span className="vr-label__title">{it.title}</span>
                  </span>
                </>
              );
              return it.slug ? (
                <Link key={it.id} to={`/work/${it.slug}`} className="vr-still__work">
                  {body}
                </Link>
              ) : (
                <div key={it.id} className="vr-still__work">
                  {body}
                </div>
              );
            })}
          </div>
        </div>
      ))}
    </section>
  );
}

function Mockup({ kind, src, alt }) {
  const img = <img src={src} alt={alt} loading="lazy" draggable="false" />;
  if (kind === "laptop")
    return (
      <span className="mk mk--laptop">
        <span className="mk__base" />
        <span className="mk__lid">
          <span className="mk__screen">{img}</span>
        </span>
      </span>
    );
  if (kind === "tv")
    return (
      <span className="mk mk--tv">
        <span className="mk__screen">{img}</span>
        <span className="mk__feet" />
      </span>
    );
  return (
    <span className={`mk mk--${kind}`}>
      <span className="mk__screen">{img}</span>
    </span>
  );
}
