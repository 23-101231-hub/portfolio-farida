import { useEffect, useRef, useState } from "react";
import { Link, Navigate, useParams } from "react-router-dom";
import Navbar, { ArrowUpRight } from "../../components/navbar/Navbar";
import Footer from "../../components/footer/Footer";
import { ALL_WORK } from "../../components/intro/projects";
import { caseStudyFor } from "../../components/intro/caseStudies";
import { pad, useReveal } from "./parts";
import Laptop from "./Laptop";
import "./ProjectPage.css";

const ALL = ALL_WORK.filter((p) => p.image);
export const VISIBLE = ALL.filter((p) => p.work !== false);
export const findProject = (slug) => ALL.find((p) => p.slug === slug);

const kindOf = (p) => [].concat(p.category || [])[0];
const clamp = (v) => Math.min(1, Math.max(0, v));
const rnd = (i, k) => {
  const x = Math.sin(i * 12.9898 + k * 78.233) * 43758.5453;
  return x - Math.floor(x);
};

function storyOf(project, cs) {
  const cover = project.full || project.image;
  if (cs.story) return cs.story.map((c) => ({ ...c, image: c.image || cover }));
  const lines = [
    ["The brief", cs.problem],
    ["The idea", cs.idea],
    ["The result", cs.outcome],
  ].filter(([, t]) => t);
  const images = [cover, ...(project.gallery || [])];
  const n = Math.max(images.length, lines.length);
  return Array.from({ length: n }, (_, i) => ({
    image: images[i % images.length],
    title: lines[i] ? lines[i][0] : `Screen ${pad(i + 1)}`,
    text: lines[i] ? lines[i][1] : "",
    screen: i > 0 && project.device && project.device !== "render",
  }));
}

export default function ProjectPage({ play = true }) {
  const { slug } = useParams();
  const root = useRef(null);
  const [chapter, setChapter] = useState(0);
  useReveal(root, slug);

  const project = findProject(slug);
  const cs = project ? caseStudyFor(project) : null;
  const chapters = project ? storyOf(project, cs) : [];

  useEffect(() => {
    let raf = 0;
    let last = -1;
    const update = () => {
      raf = 0;
      const page = root.current;
      if (!page) return;
      const vh = window.innerHeight;
      page.querySelectorAll("[data-scene]").forEach((s) => {
        const r = s.getBoundingClientRect();
        const p = clamp(-r.top / Math.max(1, r.height - vh));
        s.style.setProperty("--p", p.toFixed(4));

        if (s.dataset.scene === "words") {
          const words = s.querySelectorAll(".sc-words__w");
          const n = words.length;
          words.forEach((w, i) =>
            w.style.setProperty("--w", clamp(p * (n + 4) - i).toFixed(3)),
          );
        }

        if (s.dataset.scene === "deck") {
          const cards = s.querySelectorAll(".sc-deck__card");
          const n = cards.length;
          const x = p * n;
          cards.forEach((c, i) => {
            const arrive = i === 0 ? 1 : clamp((x - i + 0.55) / 0.5);
            const buried = i === n - 1 ? 0 : clamp((x - i - 0.45) / 0.5);
            c.style.setProperty("--a", arrive.toFixed(4));
            c.style.setProperty("--b", buried.toFixed(4));
          });
          const now = Math.min(n - 1, Math.floor(x + 0.3));
          if (now !== last) {
            last = now;
            setChapter(now);
          }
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

  if (!project) return <Navigate to="/work" replace />;

  const index = VISIBLE.findIndex((p) => p.slug === slug);
  const next = VISIBLE[(index + 1) % VISIBLE.length];
  const kind = kindOf(project);
  const statement = cs.statement || cs.problem || cs.tagline || "";
  const credits = [
    ["Project", project.title],
    ["Design", "Farida Rashad"],
    ["Role", cs.role],
    ["Platform", cs.platform],
    ["Made with", cs.tools && cs.tools.join(" + ")],
    ["Category", project.group ? `${kind} / ${project.group}` : kind],
    ["Year", cs.year || project.year],
  ].filter(([, v]) => v);
  const current = chapters[chapter] || chapters[0];

  return (
    <div
      key={slug}
      ref={root}
      className={`project-page sc-page ${play ? "is-playing" : ""}`}
    >
      <Navbar play={play} />
      <main>
        <section className="sc-open" data-scene="open">
          <div className="sc-open__stage">
            <figure className="sc-open__cover">
              <img src={project.full || project.image} alt={project.title} />
            </figure>

            <h1 className="sc-open__title" aria-label={project.title}>
              {project.title.split(" ").map((word, wi, arr) => {
                const before = arr.slice(0, wi).join(" ").length + (wi ? 1 : 0);
                return (
                  <span key={wi} className="sc-open__word" aria-hidden="true">
                    {[...word].map((ch, ci) => {
                      const i = before + ci;
                      return (
                        <span
                          key={ci}
                          className="sc-open__ch"
                          style={{
                            "--i": i,
                            "--dx": `${(rnd(i, 1) - 0.5) * 160}vw`,
                            "--dy": `${(rnd(i, 2) - 0.5) * 140}vh`,
                            "--rot": `${(rnd(i, 3) - 0.5) * 540}deg`,
                            "--in": `${(rnd(i, 4) - 0.5) * 50}deg`,
                          }}
                        >
                          {ch}
                        </span>
                      );
                    })}
                  </span>
                );
              })}
            </h1>
            {cs.tagline && <p className="sc-open__tag">{cs.tagline}</p>}

            <Link to="/work" className="sc-open__back">
              <span aria-hidden="true">←</span> All work
            </Link>
            <span className="sc-open__cue" aria-hidden="true" />
          </div>
        </section>

        {statement && (
          <section className="sc-words" data-scene="words">
            <div className="sc-words__stage">
              <p className="sc-words__text">
                {statement.split(" ").map((w, i) => (
                  <span
                    key={i}
                    className={`sc-words__w ${w.includes("*") ? "is-hot" : ""}`}
                  >
                    {w.replace(/\*/g, "")}{" "}
                  </span>
                ))}
              </p>
            </div>
          </section>
        )}

        {cs.video && (
          <Laptop
            src={cs.video.src}
            poster={cs.video.poster}
            title={project.title}
          />
        )}

        <section
          className="sc-deck"
          data-scene="deck"
          style={{ "--n": chapters.length }}
          aria-label={`${project.title}, the story`}
        >
          <div className="sc-deck__stage">
            <p className="sc-deck__giant" aria-hidden="true" key={chapter}>
              {current.title}
            </p>

            <div className="sc-deck__pile">
              {chapters.map((c, i) => (
                <figure
                  key={i}
                  className={`sc-deck__card ${c.screen ? "is-screen" : ""}`}
                  style={{ "--i": i, "--tilt": `${(rnd(i, 5) - 0.5) * 8}deg` }}
                >
                  <img
                    src={c.image}
                    alt={c.title}
                    loading={i > 1 ? "lazy" : undefined}
                  />
                </figure>
              ))}
            </div>

            <div className="sc-deck__caption" key={`t${chapter}`}>
              <span className="sc-deck__n">
                {pad(chapter + 1)} <i>/ {pad(chapters.length)}</i>
              </span>
              <span className="sc-deck__title">{current.title}</span>
              {current.text && (
                <span className="sc-deck__text">{current.text}</span>
              )}
            </div>
          </div>
        </section>

        {cs.hasCase && (
          <Link to={`/work/${slug}/case-study`} className="pp-door" data-reveal>
            <span className="pp-door__label">The making of</span>
            <span className="pp-door__big">
              <span>The case</span> <span>study</span>
              <ArrowUpRight className="pp-door__arrow" />
            </span>
          </Link>
        )}

        <Link to={`/work/${next.slug}`} className="project-next">
          <span className="project-next__label">Next project</span>
          <span className="project-next__title">{next.title}</span>
          <img className="project-next__thumb" src={next.image} alt="" />
        </Link>
      </main>
      <Footer />
    </div>
  );
}
