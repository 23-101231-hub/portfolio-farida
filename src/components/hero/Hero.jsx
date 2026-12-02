import { Link } from "react-router-dom";
import fofa from "../../assets/fofa.png";
import limeMarks from "../../assets/lime.png";
import { ArrowUpRight } from "../navbar/Navbar";
import ParticlePhoto from "./ParticlePhoto";
import "./Hero.css";

const TITLE = "PORTFOLIO";

// `play`: start the animations. PORTFOLIO comes first (each letter drops in, typed one by one),
// then everything else (timed with --after, set on the page).
export default function Hero({ play = true }) {
  return (
    <section className={`hero ${play ? "is-playing" : ""}`} aria-label="Intro">
      <div className="hero__frame">
        <h1 className="hero__title" aria-label="Portfolio">
          {[...TITLE].map((ch, i) => (
            <span
              key={i}
              className={`hero__letter ${i === TITLE.length - 1 ? "hero__letter--last" : ""}`}
              style={{ "--i": i }}
              aria-hidden="true"
            >
              {ch}
            </span>
          ))}
        </h1>

        <img className="hero__mark hero__mark--top" src={limeMarks} alt="" />

        <h2 className="hero__sub">Digital Design</h2>

        <p className="hero__roles">UX/UI Designer • Full Stack Developer • Photographer</p>

        <svg className="hero__squiggle" viewBox="0 0 100 60" aria-hidden="true">
          <path
            pathLength="1"
            d="M4 50 L30 22 L22 44 L48 16 L40 42 L64 20 L58 40 L84 30 M44 50 L96 44"
          />
        </svg>

        <img className="hero__mark hero__mark--cta" src={limeMarks} alt="" />

        <Link className="hero__cta" to="/work">
          <span className="hero__cta-box" aria-hidden="true" />
          <span className="hero__cta-face">
            View my work <ArrowUpRight className="hero__cta-arrow" />
          </span>
        </Link>

        <p className="hero__meta">
          <span className="hero__meta-line" aria-hidden="true" />
          Based in Cairo <span className="hero__meta-sep">/</span> Portfolio 2026{" "}
          <span className="hero__meta-sep">/</span> Available for projects
        </p>

        <ParticlePhoto className="hero__photo" src={fofa} alt="Fofa" />
      </div>
    </section>
  );
}
