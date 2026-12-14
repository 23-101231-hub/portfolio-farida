import { useEffect, useRef, useState } from "react";
import { CONTACTS } from "../footer/Footer";
import { SKILLS } from "../skillsHero/SkillsHero";
import limeMarks from "../../assets/lime.png";
import "./BriefSection.css";

const EMAIL = CONTACTS.find((c) => c.id === "email").href;
const WHEN = ["ASAP", "in a few weeks", "whenever it's ready"];

const list = (items) =>
  items.length < 2 ? items.join("") : `${items.slice(0, -1).join(", ")} and ${items[items.length - 1]}`;

export default function BriefSection() {
  const ref = useRef(null);
  const [inView, setInView] = useState(false);
  const [name, setName] = useState("");
  const [needs, setNeeds] = useState([]);
  const [when, setWhen] = useState("");
  const [reach, setReach] = useState("");
  const [tried, setTried] = useState(false);

  useEffect(() => {
    const io = new IntersectionObserver(([e]) => e.isIntersecting && setInView(true), { threshold: 0.25 });
    io.observe(ref.current);
    return () => io.disconnect();
  }, []);

  const toggle = (s) => setNeeds((n) => (n.includes(s) ? n.filter((x) => x !== s) : [...n, s]));

  const filled = [name.trim(), needs.length, when, reach.trim()];
  const done = filled.filter(Boolean).length;
  const ready = done === filled.length;

  const send = (e) => {
    e.preventDefault();
    if (!ready) return setTried(true);
    const body =
      `Hey Fofa! I'm ${name.trim()} and I need help with ${list(needs)}. ` +
      `I'd love it ${when}. Reach me at ${reach.trim()}.`;
    window.location.href = `${EMAIL}?subject=${encodeURIComponent(`New brief from ${name.trim()}`)}&body=${encodeURIComponent(body)}`;
  };

  const blank = (ok) => `brief__blank ${tried && !ok ? "is-missing" : ""}`;

  return (
    <section ref={ref} className={`brief ${inView ? "is-in" : ""}`} aria-labelledby="brief-title">
      <div className="brief__head">
        <p className="brief__kicker">( 02 ) fill in the blanks</p>
        <h2 id="brief-title" className="brief__title">
          <span className="brief__word">
            <span>Build your</span>
          </span>{" "}
          <span className="brief__word" style={{ "--i": 1 }}>
            <span>
              <em>brief</em>
              <img className="brief__marks" src={limeMarks} alt="" />
            </span>
          </span>
        </h2>
      </div>

      <form className="brief__card" onSubmit={send} noValidate>
        <p className="brief__progress" aria-live="polite">
          <span style={{ "--p": done / filled.length }} />
          {done} / {filled.length} blanks
        </p>

        <div className="brief__text">
          <span className="brief__line">Hey Fofa! I&apos;m</span>{" "}
          <input
            className={blank(name.trim())}
            value={name}
            onChange={(e) => setName(e.target.value)}
            placeholder="your name"
            aria-label="Your name"
            autoComplete="name"
            size={Math.max(9, name.length + 1)}
          />{" "}
          <span className="brief__line">and I need help with</span>{" "}
          <span className={`brief__chips ${tried && !needs.length ? "is-missing" : ""}`} role="group" aria-label="What you need">
            {SKILLS.map((s) => (
              <button
                key={s}
                type="button"
                className={`brief__chip ${needs.includes(s) ? "is-on" : ""}`}
                aria-pressed={needs.includes(s)}
                onClick={() => toggle(s)}
              >
                {s}
              </button>
            ))}
          </span>
          <span className="brief__line">. I&apos;d love it</span>{" "}
          <span className={`brief__chips ${tried && !when ? "is-missing" : ""}`} role="radiogroup" aria-label="When">
            {WHEN.map((w) => (
              <button
                key={w}
                type="button"
                role="radio"
                aria-checked={when === w}
                className={`brief__chip brief__chip--pink ${when === w ? "is-on" : ""}`}
                onClick={() => setWhen(w)}
              >
                {w}
              </button>
            ))}
          </span>
          <span className="brief__line">. Reach me at</span>{" "}
          <input
            className={blank(reach.trim())}
            value={reach}
            onChange={(e) => setReach(e.target.value)}
            placeholder="email or phone"
            aria-label="How to reach you"
            autoComplete="email"
            size={Math.max(14, reach.length + 1)}
          />
          <span className="brief__line">.</span>
        </div>

        <div className="brief__foot">
          {tried && !ready && <span className="brief__hint">Fill the pink blanks first ✦</span>}
          <button type="submit" className={`brief__send ${ready ? "is-ready" : ""}`}>
            Send brief <span aria-hidden="true">→</span>
          </button>
        </div>
      </form>
    </section>
  );
}
