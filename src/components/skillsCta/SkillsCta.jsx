import { useEffect, useRef, useState } from "react";
import { ArrowUpRight } from "../navbar/Navbar";
import { SKILLS } from "../skillsHero/SkillsHero";
import "./SkillsCta.css";

const EMAIL = "mailto:faridahu8@gmail.com";
const RING = "LET'S TALK ✦ LET'S TALK ✦ LET'S TALK ✦ ";
const LINE_A = "GOT AN IDEA? ✦ ";
const LINE_B = "LET'S MAKE IT REAL ✦ ";
const PULL = 0.28;

const SPOTS = [
  [-330, -120, -10],
  [300, -140, 8],
  [-390, 80, 6],
  [370, 60, -7],
  [-220, 175, -4],
  [230, 180, 5],
  [0, 218, -3],
];

export default function SkillsCta() {
  const ref = useRef(null);
  const lineA = useRef(null);
  const lineB = useRef(null);
  const badge = useRef(null);
  const [inView, setInView] = useState(false);

  useEffect(() => {
    const io = new IntersectionObserver(([e]) => e.isIntersecting && setInView(true), { threshold: 0.25 });
    io.observe(ref.current);
    return () => io.disconnect();
  }, []);

  useEffect(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    let raf;
    const frame = () => {
      raf = requestAnimationFrame(frame);
      if (!ref.current || !lineA.current || !lineB.current) return;
      const r = ref.current.getBoundingClientRect();
      if (r.bottom < 0 || r.top > window.innerHeight) return;
      const t = (window.innerHeight - r.top) / (window.innerHeight + r.height);
      lineA.current.style.transform = `translateX(${(-30 + t * 20).toFixed(2)}%)`;
      lineB.current.style.transform = `translateX(${(-10 - t * 20).toFixed(2)}%)`;
    };
    raf = requestAnimationFrame(frame);
    return () => cancelAnimationFrame(raf);
  }, []);

  const lean = (e) => {
    if (e.pointerType !== "mouse" || !badge.current) return;
    const r = badge.current.getBoundingClientRect();
    const x = (e.clientX - (r.left + r.width / 2)) * PULL;
    const y = (e.clientY - (r.top + r.height / 2)) * PULL;
    badge.current.style.setProperty("--mx", `${x.toFixed(1)}px`);
    badge.current.style.setProperty("--my", `${y.toFixed(1)}px`);
  };
  const letGo = () => {
    if (!badge.current) return;
    badge.current.style.setProperty("--mx", "0px");
    badge.current.style.setProperty("--my", "0px");
  };

  const repeat = (text) => text.repeat(6);

  return (
    <section ref={ref} className={`skills-cta ${inView ? "is-in" : ""}`} aria-labelledby="skills-cta-title">
      <h2 id="skills-cta-title" className="skills-cta__lines">
        <span className="skills-cta__line" ref={lineA} aria-hidden="true">
          {repeat(LINE_A)}
        </span>
        <span className="skills-cta__line skills-cta__line--lime" ref={lineB} aria-hidden="true">
          {repeat(LINE_B)}
        </span>
        <span className="skills-cta__sr">Got an idea? Let's make it real.</span>
      </h2>

      <div className="skills-cta__stage">
        <ul className="skills-cta__stickers" aria-hidden="true">
          {SKILLS.map((s, i) => (
            <li
              key={s}
              className={`skills-cta__sticker skills-cta__sticker--${i % 3}`}
              style={{
                "--x": SPOTS[i % SPOTS.length][0],
                "--y": SPOTS[i % SPOTS.length][1],
                "--r": `${SPOTS[i % SPOTS.length][2]}deg`,
                "--i": i,
              }}
            >
              {s}
            </li>
          ))}
        </ul>

        <a
          ref={badge}
          className="skills-cta__badge"
          href={EMAIL}
          onPointerMove={lean}
          onPointerLeave={letGo}
          aria-label="Let's talk: send me an email"
        >
          <svg className="skills-cta__ring" viewBox="0 0 200 200" aria-hidden="true">
            <defs>
              <path id="skills-cta-circle" d="M100 100 m-76 0 a76 76 0 1 1 152 0 a76 76 0 1 1 -152 0" />
            </defs>
            <text>
              <textPath href="#skills-cta-circle" textLength="474">
                {RING}
              </textPath>
            </text>
          </svg>
          <ArrowUpRight className="skills-cta__arrow" />
        </a>
      </div>
    </section>
  );
}
