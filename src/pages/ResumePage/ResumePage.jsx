import { useRef } from "react";
import { Link } from "react-router-dom";
import Navbar, { ArrowUpRight } from "../../components/navbar/Navbar";
import Footer from "../../components/footer/Footer";
import { useReveal, pad } from "../ProjectPage/parts";
import { CV_FILE, PERSON, OBJECTIVE, EDUCATION, EXPERIENCE, VOLUNTEERING, SKILLS, LANGUAGES } from "./resume";
import "./ResumePage.css";

export default function ResumePage({ play = true }) {
  const root = useRef(null);
  useReveal(root, "resume");
  const [first, last] = PERSON.name.split(" ");

  return (
    <div className={`resume-page ${play ? "is-playing" : ""}`} ref={root}>
      <Navbar play={play} />
      <main className="rs">
        <header className="rs-top">
          <div className="rs-top__main">
            <p className="rs-label">
              Resume <i>/</i> 2026
            </p>
            <h1 className="rs-top__name" aria-label={PERSON.name}>
              <span aria-hidden="true">
                <span>{first}</span>
              </span>
              <span aria-hidden="true">
                <span>{last}</span>
              </span>
            </h1>
            <p className="rs-top__full">{PERSON.fullName}</p>
          </div>
          <div className="rs-top__side">
            <p className="rs-top__role">{PERSON.role}</p>
            <ul className="rs-top__facts">
              <li>{PERSON.place}</li>
              <li>
                <a href={`mailto:${PERSON.email}`}>{PERSON.email}</a>
              </li>
              <li>
                <a href={`tel:+2${PERSON.phone}`}>{PERSON.phone}</a>
              </li>
              <li>
                <a href={PERSON.linkedin} target="_blank" rel="noreferrer">
                  LinkedIn <ArrowUpRight className="rs-arrow" />
                </a>
                <a href={PERSON.behance} target="_blank" rel="noreferrer">
                  Behance <ArrowUpRight className="rs-arrow" />
                </a>
              </li>
            </ul>
            <a className="rs-btn" href={CV_FILE} download>
              Download CV <DownArrow />
            </a>
          </div>
        </header>

        <Section n={1} title="Profile">
          <p className="rs-profile">
            <Marked text={OBJECTIVE} />
          </p>
        </Section>

        <Section n={2} title="Education">
          <ol className="rs-time" data-reveal>
            <li className="rs-time__item">
              <span className="rs-time__when">
                <b>{EDUCATION.year}</b>
                {EDUCATION.note}
              </span>
              <div>
                <h3 className="rs-time__title">{EDUCATION.school}</h3>
                <p className="rs-time__meta">
                  {EDUCATION.short} <i>·</i> {EDUCATION.field}
                </p>
              </div>
            </li>
          </ol>
        </Section>

        <Section n={3} title="Experience">
          <ol className="rs-time" data-reveal>
            {EXPERIENCE.map((e) => (
              <li className="rs-time__item" key={e.title + e.place}>
                <span className="rs-time__when">{e.length && <b>{e.length}</b>}</span>
                <div>
                  <h3 className="rs-time__title">{e.project ? e.title : e.place}</h3>
                  <p className="rs-time__meta">{e.project ? `${e.project} · ${e.place}` : e.title}</p>
                  {e.points.length > 0 && <Points items={e.points} />}
                </div>
              </li>
            ))}
          </ol>
        </Section>

        <Section n={4} title="Volunteering">
          <article className="rs-card" data-reveal>
            <span className="rs-card__tag">{VOLUNTEERING.role}</span>
            <h3 className="rs-time__title">{VOLUNTEERING.title}</h3>
            <p className="rs-time__meta">{VOLUNTEERING.place}</p>
            <Points items={VOLUNTEERING.points} />
          </article>
        </Section>

        <Section n={5} title="Skills">
          <div className="rs-skills" data-reveal>
            {SKILLS.map((s, i) => (
              <div className="rs-skills__col" key={s.group} style={{ "--i": i }}>
                <h3>{s.group}</h3>
                <ul>
                  {s.items.map((it) => (
                    <li key={it}>{it}</li>
                  ))}
                </ul>
              </div>
            ))}
          </div>
        </Section>

        <Section n={6} title="Languages">
          <ul className="rs-langs" data-reveal>
            {LANGUAGES.map((l) => (
              <li key={l.name}>
                <b>{l.name}</b>
                <span>{l.level}</span>
              </li>
            ))}
          </ul>
        </Section>

        <section className="rs-end" data-reveal>
          <h2 className="rs-end__title">
            Prefer it <span>on paper?</span>
          </h2>
          <p className="rs-end__text">A one-page PDF version of this resume, made to be printed and easy to read.</p>
          <div className="rs-end__btns">
            <a className="rs-btn" href={CV_FILE} download>
              Download CV <DownArrow />
            </a>
            <Link className="rs-btn rs-btn--line" to="/contact">
              Get in touch <ArrowUpRight className="rs-arrow" />
            </Link>
          </div>
        </section>
      </main>
      <Footer />
    </div>
  );
}

function DownArrow() {
  return (
    <svg className="rs-arrow" viewBox="0 0 24 24" aria-hidden="true">
      <path d="M12 4v15M5 12l7 7 7-7" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="square" />
    </svg>
  );
}

function Marked({ text }) {
  return text.split("**").map((part, i) => (i % 2 ? <strong key={i}>{part}</strong> : part));
}

function Points({ items }) {
  return (
    <ul className="rs-points">
      {items.map((p, i) => (
        <li key={i}>
          <Marked text={p} />
        </li>
      ))}
    </ul>
  );
}

function Section({ n, title, children }) {
  return (
    <section className="rs-sec">
      <header className="rs-sec__head" data-reveal>
        <span className="rs-sec__n">{pad(n)}</span>
        <h2 className="rs-sec__title">{title}</h2>
      </header>
      <div className="rs-sec__body">{children}</div>
    </section>
  );
}
