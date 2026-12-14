import { Link } from "react-router-dom";
import limeMarks from "../../assets/lime.png";
import { ArrowUpRight } from "../navbar/Navbar";
import "./SkillsHero.css";

export const SKILLS = ["UX/UI", "Branding", "Photography", "Coding", "Illustrations", "Reels", "3D Modelling"];
const pad = (n) => String(n).padStart(2, "0");
const LINKS = { "UX/UI": "/skills/ux-ui" };

function Ribbon({ className, reverse }) {
  const run = [...SKILLS, ...SKILLS];
  return (
    <div className={`skills-hero__ribbon ${className}`} aria-hidden="true">
      <div className={`skills-hero__track ${reverse ? "is-reverse" : ""}`}>
        {[0, 1].map((copy) => (
          <span key={copy} className="skills-hero__run">
            {run.map((s, i) => (
              <span key={i}>
                {s}
                <i>✦</i>
              </span>
            ))}
          </span>
        ))}
      </div>
    </div>
  );
}

export default function SkillsHero({ play = true }) {
  return (
    <section className={`skills-hero ${play ? "is-in" : ""}`} aria-labelledby="skills-title">
      <div className="skills-hero__grid">
        <div className="skills-hero__head">
          <p className="skills-hero__count">
            ( {pad(SKILLS.length)} ) <span>disciplines</span>
          </p>
          <img className="skills-hero__marks" src={limeMarks} alt="" />
          <h1 id="skills-title" className="skills-hero__title">
            <span className="skills-hero__word">
              <span>Skill</span>
            </span>
            <span className="skills-hero__word skills-hero__word--lime" style={{ "--i": 1 }}>
              <span>Set</span>
              <svg className="skills-hero__star" viewBox="0 0 100 100" aria-hidden="true">
                <path
                  pathLength="1"
                  d="M50 6 L60 40 L94 40 L66 60 L78 94 L50 72 L22 94 L34 60 L6 40 L40 40 Z M44 30 L56 70"
                />
              </svg>
            </span>
          </h1>
          <p className="skills-hero__sub">Turning ideas into visual experiences</p>
        </div>

        <ol className="skills-hero__list">
          {SKILLS.map((s, i) => (
            <li key={s} className="skills-hero__item" style={{ "--i": i }}>
              <span className="skills-hero__num">{pad(i + 1)}</span>
              <span className="skills-hero__name">{s}</span>
              <ArrowUpRight className="skills-hero__arrow" />
              {LINKS[s] && <Link to={LINKS[s]} className="skills-hero__link" aria-label={`Open ${s}`} />}
            </li>
          ))}
        </ol>
      </div>

      <div className="skills-hero__ribbons">
        <Ribbon className="skills-hero__ribbon--lime" />
        <Ribbon className="skills-hero__ribbon--pink" reverse />
      </div>
    </section>
  );
}
