import { useEffect, useRef, useState } from "react";
import CircularCarousel from "../circularCarousel/CircularCarousel";
import limeMarks from "../../assets/lime.png";
import { makeServiceCards } from "./serviceCards";
import "./Services.css";

// "What I do": the title, then a rotating 3D ring of service cards (React Bits CircularCarousel).
export default function Services() {
  const ref = useRef(null);
  const [inView, setInView] = useState(false);
  const [cards, setCards] = useState(null);

  // build the card images once (they use the Bebas font, so wait for it)
  useEffect(() => {
    let alive = true;
    makeServiceCards().then((list) => {
      // twice around the ring so it looks full, like the design
      if (alive) setCards([...list, ...list]);
    });
    return () => {
      alive = false;
    };
  }, []);

  // play the title animation when the section scrolls into view
  useEffect(() => {
    const io = new IntersectionObserver(([e]) => e.isIntersecting && setInView(true), { threshold: 0.25 });
    io.observe(ref.current);
    return () => io.disconnect();
  }, []);

  return (
    <section ref={ref} className={`services ${inView ? "is-in" : ""}`} id="services" aria-labelledby="services-title">
      <div className="services__head">
        <img className="services__marks" src={limeMarks} alt="" />
        <h2 id="services-title" className="services__title">
          <span className="services__word">
            <span>What</span>
          </span>{" "}
          <span className="services__word" style={{ "--i": 1 }}>
            <span>I</span>
          </span>{" "}
          <span className="services__word services__word--lime" style={{ "--i": 2 }}>
            <span>Do</span>
          </span>
          <svg className="services__star" viewBox="0 0 100 100" aria-hidden="true">
            <path
              pathLength="1"
              d="M50 6 L60 40 L94 40 L66 60 L78 94 L50 72 L22 94 L34 60 L6 40 L40 40 Z M44 30 L56 70"
            />
          </svg>
        </h2>
        <p className="services__sub">Turning ideas into visual experiences</p>
      </div>

      <div className="services__stage">
        <div className="services__glow" aria-hidden="true" />
        {cards && inView && (
          <CircularCarousel
            items={cards}
            preset="cylinder"
            intro="rise"
            cardWidth={230}
            aspectRatio={0.9}
            speed={14}
            captions={false}
            gap={22}
            tilt={-9}
            curve={1}
            perspective={2200}
            autoplay="drift"
            direction="left"
            momentum={0.6}
            snap
            pauseOnHover
            focusOnClick
            draggable
            parallax={0.3}
            stretch={0.5}
            fadeColor="#111111"
            depthFade={0.5}
            innerShade={0.55}
            cornerRadius={16}
          />
        )}
      </div>
    </section>
  );
}
