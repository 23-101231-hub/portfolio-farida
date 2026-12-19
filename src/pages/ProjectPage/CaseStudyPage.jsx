import { useEffect, useRef } from "react";
import { Link, Navigate, useParams } from "react-router-dom";
import Navbar, { ArrowUpRight } from "../../components/navbar/Navbar";
import Footer from "../../components/footer/Footer";
import { caseStudyFor } from "../../components/intro/caseStudies";
import useWork from "../../utils/useWork";
import { DeviceGallery, Palette, ScrollWords, pad, useReveal } from "./parts";
import { Crazy8 } from "./SketchSections";
import Sketch from "./Sketch";
import Laptop from "./Laptop";
import "./ProjectPage.css";

const clamp = (v) => Math.min(1, Math.max(0, v));

const TAPE = 47 * 25;
const timecode = (f) => {
  const s = Math.floor(f / 25);
  return `00:${pad(Math.floor(s / 60))}:${pad(s % 60)}:${pad(f % 25)}`;
};

function Act({ title }) {
  return (
    <header className="st-act" data-reveal>
      <h2 className="st-act__title">
        {title.split(" ").map((w, i) => (
          <span key={i} style={{ "--i": i }}>
            <span>{w}</span>
          </span>
        ))}
      </h2>
    </header>
  );
}

function Tick() {
  return (
    <svg className="st-plan__tick" viewBox="0 0 40 40" aria-hidden="true">
      <path
        className="st-plan__box"
        pathLength="1"
        d="M5 7 Q20 4 34 6 Q36 20 34 34 Q19 36 6 34 Q4 20 5 7 Z"
      />
      <path className="st-plan__check" pathLength="1" d="M10 20 L17 28 L36 3" />
    </svg>
  );
}

export default function CaseStudyPage({ play = true }) {
  const { slug } = useParams();
  const root = useRef(null);
  const bar = useRef(null);
  const tc = useRef(null);
  const wireNo = useRef(null);
  const wireName = useRef(null);
  useReveal(root, slug);
  const { visible, find, ready } = useWork();

  const project = find(slug);
  const cs = project ? caseStudyFor(project) : null;

  useEffect(() => {
    let raf = 0;
    const update = () => {
      raf = 0;
      const page = root.current;
      if (!page) return;
      const vh = window.innerHeight;
      const vw = window.innerWidth;
      const max = document.documentElement.scrollHeight - vh;
      if (bar.current)
        bar.current.style.transform = `scaleX(${max > 0 ? Math.min(1, window.scrollY / max) : 0})`;

      page.querySelectorAll("[data-scene]").forEach((s) => {
        const r = s.getBoundingClientRect();
        const p = clamp(-r.top / Math.max(1, r.height - vh));
        s.style.setProperty("--p", p.toFixed(4));
        const kind = s.dataset.scene;

        if (kind === "rewind" && tc.current) {
          tc.current.textContent = timecode(
            Math.round(TAPE * (1 - clamp(p / 0.75))),
          );
        }

        if (kind === "words") {
          const words = s.querySelectorAll(".sc-words__w");
          words.forEach((w, i) =>
            w.style.setProperty(
              "--w",
              clamp(p * (words.length + 4) - i).toFixed(3),
            ),
          );
        }

        if (kind === "wire") {
          const sheets = s.querySelectorAll(".st-wire__sheet");
          const n = sheets.length;
          const x = p * n;
          sheets.forEach((sh, i) => {
            const local = x - i;
            sh.style.setProperty(
              "--in",
              (i === 0 ? 1 : clamp((local + 0.2) / 0.2)).toFixed(4),
            );
            sh.style.setProperty("--d", clamp((local + 0.1) / 0.35).toFixed(4));
            sh.style.setProperty("--k", clamp((local - 0.25) / 0.4).toFixed(4));
          });
          const now = Math.min(n - 1, Math.floor(x));
          if (wireNo.current) wireNo.current.textContent = pad(now + 1);
          if (wireName.current) wireName.current.textContent = sheets[now].dataset.title;
        }

        if (kind === "track") {
          const list = s.querySelector(".st-track__list");
          if (!list) return;
          const dist = Math.max(0, list.scrollWidth - vw);
          list.style.transform = `translateX(${-p * dist}px)`;
          list.querySelectorAll(".st-track__step").forEach((step) => {
            const b = step.getBoundingClientRect();
            const d = Math.abs(b.left + b.width / 2 - vw / 2) / vw;
            step.style.setProperty("--f", clamp(1 - d * 1.8).toFixed(3));
          });
        }
      });
    };
    const onScroll = () => {
      if (!raf) raf = requestAnimationFrame(update);
    };
    update();
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onScroll);
    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onScroll);
    };
  }, [slug]);

  if (!project) return ready ? <Navigate to="/work" replace /> : null;
  if (!cs.hasCase) return <Navigate to={`/work/${slug}`} replace />;

  const withCase = visible.filter((p) => caseStudyFor(p).hasCase);
  const nextCase =
    withCase[
      (withCase.findIndex((p) => p.slug === slug) + 1) % withCase.length
    ];
  const first = cs.wireframes && cs.wireframes[0];

  return (
    <div
      key={slug}
      ref={root}
      className={`project-page case-page st-page ${play ? "is-playing" : ""}`}
    >
      <div className="cs-progress" aria-hidden="true">
        <span ref={bar} />
      </div>
      <Navbar play={play} />
      <main>
        <section className="st-rewind" data-scene="rewind">
          <div className="st-rewind__stage">
            <div
              className="st-rewind__frame"
              style={{ "--ar": first ? first.w / 100 : 1.53 }}
            >
              <img
                className="st-rewind__final"
                src={project.full || project.image}
                alt={project.title}
              />
              <div className="st-rewind__paper">
                {first ? (
                  <Sketch
                    blocks={first.blocks}
                    w={first.w}
                    className="st-rewind__sketch"
                  />
                ) : (
                  <span className="st-rewind__blank">?</span>
                )}
              </div>
              <span className="st-rewind__head" aria-hidden="true" />
            </div>

            <div className="st-rewind__title">
              <span className="st-rewind__kicker">The making of</span>
              <h1 aria-label={project.title}>
                {project.title.split(" ").map((w, i) => (
                  <span
                    key={i}
                    className="st-rewind__word"
                    style={{ "--i": i }}
                    aria-hidden="true"
                  >
                    <span>{w}</span>
                  </span>
                ))}
              </h1>
              <span className="st-rewind__hint">Scroll to rewind</span>
            </div>

            <p className="st-rewind__hud" aria-hidden="true">
              <span className="st-rewind__rec">◀◀ Rewind</span>
              <span ref={tc}>{timecode(TAPE)}</span>
            </p>

            <p className="st-rewind__end">
              Day one. <span>Just lines on paper.</span>
            </p>

            <Link to={`/work/${slug}`} className="st-rewind__back">
              <span aria-hidden="true">←</span> The project
            </Link>
          </div>
        </section>

        {cs.problem && (
          <section className="sc-words st-problem" data-scene="words">
            <div className="sc-words__stage">
              <Act title="The problem" />
              <p className="sc-words__text">
                {cs.problem.split(" ").map((w, i) => (
                  <span key={i} className="sc-words__w">
                    {w}{" "}
                  </span>
                ))}
              </p>
            </div>
          </section>
        )}

        {cs.goals && (
          <section className="st-plan">
            <Act title="The plan" />
            <div className="st-plan__note" data-reveal>
              <span className="st-plan__tape" aria-hidden="true" />
              <span className="st-plan__head">To do</span>
              <ul>
                {cs.goals.map((g, i) => (
                  <li key={g} style={{ "--i": i }}>
                    <Tick />
                    <span>{g}</span>
                  </li>
                ))}
              </ul>
            </div>
          </section>
        )}

        {cs.process && (
          <section
            className="st-track"
            data-scene="track"
            style={{ "--n": cs.process.length }}
          >
            <div className="st-track__stage">
              <Act title="The road" />
              <div className="st-track__rail" aria-hidden="true">
                <span />
              </div>
              <ol className="st-track__list">
                {cs.process.map((s, i) => (
                  <li key={s.title} className="st-track__step">
                    <span className="st-track__n">{pad(i + 1)}</span>
                    <h3 className="st-track__title">{s.title}</h3>
                    <p className="st-track__text">{s.text}</p>
                  </li>
                ))}
              </ol>
            </div>
          </section>
        )}

        {cs.crazy8 && (
          <section className="st-block">
            <Act title="Eight ideas" />
            <Crazy8 ideas={cs.crazy8.ideas} pick={cs.crazy8.pick} />
          </section>
        )}

        {cs.idea && (
          <section className="st-idea" data-scene="idea">
            <div className="st-idea__stage">
              <Act title="The idea" />
              <svg
                className="st-idea__bulb"
                viewBox="0 0 60 80"
                aria-hidden="true"
              >
                <path d="M30 6 C14 6 6 18 6 30 C6 42 16 47 19 56 L41 56 C44 47 54 42 54 30 C54 18 46 6 30 6 Z" />
                <path d="M21 63 L39 63 M23 70 L37 70" />
                <path
                  className="st-idea__fil"
                  d="M24 44 L27 34 L30 42 L33 34 L36 44"
                />
              </svg>
              <div className="st-idea__text">
                <p className="st-idea__dim">{cs.idea}</p>
                <p className="st-idea__lit" aria-hidden="true">
                  {cs.idea}
                </p>
              </div>
            </div>
          </section>
        )}

        {cs.wireframes && (
          <section
            className="st-wire"
            data-scene="wire"
            style={{ "--n": cs.wireframes.length }}
          >
            <div className="st-wire__stage">
              <Act title="Paper to pixels" />
              <div className="st-wire__box">
                {cs.wireframes.map((f, i) => (
                  <figure
                    key={f.title}
                    className="st-wire__sheet"
                    data-title={f.title}
                    style={{ "--i": i }}
                  >
                    <Sketch
                      blocks={f.blocks}
                      w={f.w}
                      className="st-wire__sketch"
                    />
                    <img
                      className="st-wire__final"
                      src={f.image}
                      alt={`${f.title}, final design`}
                      loading="lazy"
                    />
                    <span className="st-wire__scan" aria-hidden="true" />
                  </figure>
                ))}
              </div>
              <p className="st-wire__caption">
                <span ref={wireNo}>01</span>{" "}
                <i>/ {pad(cs.wireframes.length)}</i>
                <b ref={wireName}>{cs.wireframes[0].title}</b>
              </p>
            </div>
          </section>
        )}

        {cs.challenges && (
          <section className="st-block st-fixes">
            <Act title="Plot twists" />
            <div className="st-fixes__grid">
              {cs.challenges.map((c, i) => (
                <div key={c.problem} className="st-fix" data-reveal>
                  <span className="st-fix__n" aria-hidden="true">
                    {pad(i + 1)}
                  </span>
                  <p className="st-fix__problem">
                    <span>{c.problem}</span>
                  </p>
                  <p className="st-fix__solution">
                    <span className="st-fix__tag">Fixed</span>
                    {c.solution}
                  </p>
                </div>
              ))}
            </div>
          </section>
        )}

        <section className="st-block st-result">
          <Act title="The result" />
          {!cs.video && <DeviceGallery project={project} />}
        </section>
        {cs.video && (
          <Laptop
            src={cs.video.src}
            poster={cs.video.poster}
            title={project.title}
          />
        )}

        {cs.outcome && (
          <section className="st-block st-end">
            <p className="st-end__the" data-reveal>
              The end.
            </p>
            <ScrollWords text={cs.outcome} className="cs-outcome" />
            {cs.palette && <Palette colors={cs.palette} />}
          </section>
        )}

        <section className="cs-end" data-reveal>
          <p className="cs-end__big">
            Got a project <span>like this?</span>
          </p>
          <div className="project-actions">
            <Link to="/contact" className="pp-btn pp-btn--lime pp-btn--big">
              Let's talk <ArrowUpRight className="pp-btn__arrow" />
            </Link>
            <Link
              to={`/work/${slug}`}
              className="pp-btn pp-btn--ghost pp-btn--big"
            >
              Back to the project
            </Link>
          </div>
        </section>

        <Link to={`/work/${nextCase.slug}/case-study`} className="project-next">
          <span className="project-next__label">Next case study</span>
          <span className="project-next__title">{nextCase.title}</span>
          <img className="project-next__thumb" src={nextCase.image} alt="" />
        </Link>
      </main>
      <Footer />
    </div>
  );
}
