import { useEffect, useRef, useState } from "react";
import "./SkillsProcess.css";

const STEPS = [
  { title: "Discover", text: "Getting to know the brand, the people it talks to and what the project needs to do.", tone: "lime" },
  { title: "Sketch", text: "Moodboards, rough ideas and quick sketches until the right direction clicks.", tone: "pink" },
  { title: "Design", text: "Turning the chosen idea into the real thing: layouts, visuals, motion and details.", tone: "white" },
  { title: "Deliver", text: "Polishing, building and handing over files that are ready to go live.", tone: "lime" },
];
const pad = (n) => String(n).padStart(2, "0");

export default function SkillsProcess() {
  const ref = useRef(null);
  const [inView, setInView] = useState(false);

  useEffect(() => {
    const io = new IntersectionObserver(([e]) => e.isIntersecting && setInView(true), { threshold: 0.2 });
    io.observe(ref.current);
    return () => io.disconnect();
  }, []);

  return (
    <section ref={ref} className={`skills-process ${inView ? "is-in" : ""}`} aria-labelledby="process-title">
      <div className="skills-process__head">
        <h2 id="process-title" className="skills-process__title">
          <span className="skills-process__word">
            <span>How I</span>
          </span>{" "}
          <span className="skills-process__word skills-process__word--lime" style={{ "--i": 1 }}>
            <span>Work</span>
          </span>
        </h2>
        <p className="skills-process__sub">From the first idea to the final piece</p>
      </div>

      <ol className="skills-process__steps">
        {STEPS.map((s, i) => (
          <li key={s.title} className={`skills-process__card skills-process__card--${s.tone}`} style={{ "--i": i }}>
            <span className="skills-process__num">{pad(i + 1)}</span>
            <h3 className="skills-process__name">{s.title}</h3>
            <p className="skills-process__text">{s.text}</p>
          </li>
        ))}
      </ol>
    </section>
  );
}
