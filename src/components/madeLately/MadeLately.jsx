import { useEffect, useRef, useState } from "react";
import photo1 from "../../assets/photo1.png";
import photo2 from "../../assets/photo2.png";
import photo3 from "../../assets/photo3.png";
import photo4 from "../../assets/photo4.png";
import { ArrowUpRight } from "../navbar/Navbar";
import "./MadeLately.css";

// Section 3: "Things I've made lately" — a fan of cards that keeps turning around a centre circle.

const Plus = ({ className }) => (
  <svg className={className} viewBox="0 0 20 20" aria-hidden="true">
    <path d="M10 1v18M1 10h18" stroke="currentColor" strokeWidth="1.6" fill="none" />
  </svg>
);

function PhotoCard({ src, n, alt, accent }) {
  return (
    <div className={`lately-card lately-card--photo lately-card--${accent}`}>
      <img src={src} alt={alt} draggable="false" loading="lazy" />
      <Plus className="lately-card__plus lately-card__plus--tl" />
      {accent === "checker" && (
        <span className="lately-card__checker" aria-hidden="true">
          {Array.from({ length: 6 }, (_, i) => (
            <i key={i} />
          ))}
        </span>
      )}
      {accent === "bar" && <span className="lately-card__bar" aria-hidden="true" />}
      {accent === "cross" && <Plus className="lately-card__plus lately-card__plus--big" />}
      {accent === "pinkbar" && <span className="lately-card__bar lately-card__bar--pink" aria-hidden="true" />}
      <span className="lately-card__label">
        Photography <b>0{n}</b>
      </span>
    </div>
  );
}

function BrandCard() {
  return (
    <div className="lately-card lately-card--brand">
      <span className="lately-card__bracket lately-card__bracket--tl" />
      <span className="lately-card__bracket lately-card__bracket--bl" />
      <span className="lately-card__reg">®</span>
      <svg className="lately-card__shapes" viewBox="0 0 200 200" aria-hidden="true">
        {/* four quarter circles, pinwheel style */}
        <path d="M95 95 L0 95 A95 95 0 0 1 95 0 Z" />
        <path d="M105 0 L105 95 A95 95 0 0 0 200 0 Z" />
        <path d="M95 200 L95 105 A95 95 0 0 0 0 200 Z" />
        <path d="M105 105 L200 105 A95 95 0 0 1 105 200 Z" />
      </svg>
      <span className="lately-card__tag">Branding —</span>
    </div>
  );
}

function UiUxCard() {
  return (
    <div className="lately-card lately-card--uiux">
      <span className="lately-card__big">UI/UX</span>
      <ArrowUpRight className="lately-card__arrow" />
      <span className="lately-card__block" aria-hidden="true" />
      <div className="lately-card__phone" aria-hidden="true">
        <span className="lately-card__phone-num">01 —</span>
        <span className="lately-card__phone-play">▲</span>
      </div>
      <span className="lately-card__side">
        Product
        <br />
        Design —
      </span>
    </div>
  );
}

function CreativeCard() {
  return (
    <div className="lately-card lately-card--creative">
      <span className="lately-card__big">
        Creative
        <br />
        Director
      </span>
      <ArrowUpRight className="lately-card__arrow lately-card__arrow--bottom" />
      <span className="lately-card__corner" aria-hidden="true" />
    </div>
  );
}

function SystemCard() {
  return (
    <div className="lately-card lately-card--system">
      <div className="lately-card__box">
        <span className="lately-card__stripe" aria-hidden="true" />
        <span className="lately-card__no">N°3</span>
        <span className="lately-card__star" aria-hidden="true">
          ✱
        </span>
        <span className="lately-card__small">
          Brand
          <br />
          System —
        </span>
      </div>
    </div>
  );
}

function CodingCard() {
  return (
    <div className="lately-card lately-card--coding">
      <span className="lately-card__lines" aria-hidden="true">
        {[70, 45, 85, 30, 60, 50].map((w, i) => (
          <i key={i} style={{ width: `${w}%` }} />
        ))}
      </span>
      <span className="lately-card__code">&lt;/&gt;</span>
      <span className="lately-card__tag lately-card__tag--light">Coding —</span>
    </div>
  );
}

function ReelsCard() {
  return (
    <div className="lately-card lately-card--reels">
      <span className="lately-card__film lately-card__film--top" aria-hidden="true" />
      <span className="lately-card__play" aria-hidden="true">
        ▶
      </span>
      <span className="lately-card__big lately-card__big--bottom">Reels</span>
      <ArrowUpRight className="lately-card__arrow" />
      <span className="lately-card__film lately-card__film--bottom" aria-hidden="true" />
    </div>
  );
}

// 10 different cards, 36° apart all the way round the circle
const CARDS = [
  <PhotoCard src={photo1} n={1} alt="Little boy waving in a village lane" accent="checker" />,
  <BrandCard />,
  <PhotoCard src={photo2} n={2} alt="Smiling woman in a black headscarf" accent="bar" />,
  <UiUxCard />,
  <PhotoCard src={photo3} n={3} alt="Little girl in a pink coat" accent="cross" />,
  <CreativeCard />,
  <PhotoCard src={photo4} n={4} alt="Splash of water in a glass with strawberries" accent="pinkbar" />,
  <SystemCard />,
  <CodingCard />,
  <ReelsCard />,
];
const SLOTS = CARDS;
const STEP = 360 / SLOTS.length;

export default function MadeLately() {
  const ref = useRef(null);
  const turnRef = useRef(null);
  const [inView, setInView] = useState(false);

  useEffect(() => {
    const io = new IntersectionObserver(([e]) => e.isIntersecting && setInView(true), { threshold: 0.25 });
    io.observe(ref.current);
    return () => io.disconnect();
  }, []);

  // scrolling turns the fan a little more (on top of its slow, constant rotation)
  useEffect(() => {
    let raf = 0;
    const update = () => {
      raf = 0;
      const el = ref.current;
      if (!el || !turnRef.current) return;
      const r = el.getBoundingClientRect();
      const p = (window.innerHeight - r.top) / (window.innerHeight + r.height); // 0 -> 1 while it crosses the screen
      turnRef.current.style.transform = `rotate(${(p - 0.5) * 50}deg)`;
    };
    const onScroll = () => {
      if (!raf) raf = requestAnimationFrame(update);
    };
    update();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => {
      window.removeEventListener("scroll", onScroll);
      cancelAnimationFrame(raf);
    };
  }, []);

  return (
    <section ref={ref} className={`lately ${inView ? "is-in" : ""}`} aria-labelledby="lately-title">
      <div className="lately__frame">
        {/* the fan: turns slowly forever; scrolling adds a bit more */}
        <div ref={turnRef} className="lately__turn">
          <div className="lately__ring">
            {SLOTS.map((card, i) => (
              <div key={i} className="lately__slot" style={{ "--a": `${i * STEP}deg`, "--i": i }}>
                <div className="lately__card-wrap">{card}</div>
              </div>
            ))}
          </div>
        </div>

        {/* centre circle */}
        <div className="lately__circle">
          <svg className="lately__orbit-text" viewBox="0 0 200 200" aria-hidden="true">
            <defs>
              <path id="lately-text-path" d="M100 100 m-80 0 a80 80 0 1 1 160 0 a80 80 0 1 1 -160 0" />
            </defs>
            <text>
              <textPath href="#lately-text-path">
                PORTFOLIO • PORTFOLIO • PORTFOLIO • PORTFOLIO • PORTFOLIO •
              </textPath>
            </text>
          </svg>
          <span className="lately__dash" aria-hidden="true" />
          <span className="lately__tri" aria-hidden="true" />
          <h2 id="lately-title" className="lately__title">
            <span>Things I&apos;ve</span>
            <span>
              Made <em>Lately</em>
            </span>
          </h2>
          <p className="lately__tags">
            Photography <i>/</i> Brand <i>/</i> UI·UX
          </p>
        </div>
      </div>
    </section>
  );
}
