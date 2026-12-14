import { useEffect, useRef, useState } from "react";
import limeMarks from "../../assets/lime.png";
import "./AboutRoles.css";

const ROLES = [
  {
    id: "design",
    title: "Designer",
    tone: "lime",
    skills: ["UX/UI", "Branding", "Illustrations"],
    tools: ["Figma", "Photoshop", "Illustrator"],
  },
  {
    id: "code",
    title: "Developer",
    tone: "pink",
    skills: ["Coding", "Websites"],
    tools: ["VS Code", "React"],
  },
  {
    id: "photo",
    title: "Photographer",
    tone: "white",
    skills: ["Photography", "Reels"],
    tools: ["Photoshop", "Premiere", "After Effects", "CapCut"],
  },
];

const Icon = ({ id }) => (
  <svg className="roles__icon" viewBox="0 0 48 48" aria-hidden="true">
    {id === "design" && (
      <>
        <path d="M24 6 L36 30 L24 42 L12 30 Z" />
        <circle cx="24" cy="26" r="3.5" />
        <path d="M24 6 V22.5" />
      </>
    )}
    {id === "code" && (
      <path d="M16 12 L4 24 L16 36 M32 12 L44 24 L32 36 M28 8 L20 40" />
    )}
    {id === "photo" && (
      <>
        <path d="M5 15 H14 L18 9 H30 L34 15 H43 V39 H5 Z" />
        <circle cx="24" cy="26" r="7.5" />
      </>
    )}
  </svg>
);

export default function AboutRoles() {
  const ref = useRef(null);
  const [inView, setInView] = useState(false);
  const [open, setOpen] = useState(-1);

  useEffect(() => {
    const io = new IntersectionObserver(
      ([e]) => e.isIntersecting && setInView(true),
      { threshold: 0.25 },
    );
    io.observe(ref.current);
    return () => io.disconnect();
  }, []);

  return (
    <section
      ref={ref}
      className={`roles ${inView ? "is-in" : ""}`}
      aria-labelledby="roles-title"
    >
      <div className="roles__head">
        <p className="roles__kicker">( 03 ) what I do</p>
        <h2 id="roles-title" className="roles__title">
          <span className="roles__word">
            <span>One me,</span>
          </span>{" "}
          <span className="roles__word" style={{ "--i": 1 }}>
            <span>
              <em>three roles</em>
            </span>
          </span>
          <img className="roles__marks" src={limeMarks} alt="" />
        </h2>
      </div>

      <ul className="roles__row" onPointerLeave={() => setOpen(-1)}>
        {ROLES.map((r, i) => (
          <li
            key={r.id}
            className={`roles__card roles__card--${r.tone} ${open === i ? "is-open" : ""}`}
            style={{ "--i": i }}
            tabIndex={0}
            onPointerEnter={(e) => e.pointerType === "mouse" && setOpen(i)}
            onFocus={() => setOpen(i)}
            onBlur={() => setOpen(-1)}
          >
            <span className="roles__fill" aria-hidden="true" />
            <div className="roles__top">
              <span className="roles__num">
                {String(i + 1).padStart(2, "0")}
              </span>
              <Icon id={r.id} />
            </div>

            <h3 className="roles__name">{r.title}</h3>

            <div className="roles__more">
              <div>
                <p className="roles__label">Skills</p>
                <ul className="roles__chips">
                  {r.skills.map((x) => (
                    <li key={x}>{x}</li>
                  ))}
                </ul>
                <p className="roles__label">Tools</p>
                <ul className="roles__chips roles__chips--tools">
                  {r.tools.map((x) => (
                    <li key={x}>{x}</li>
                  ))}
                </ul>
              </div>
            </div>
          </li>
        ))}
      </ul>
    </section>
  );
}
