import { Link } from "react-router-dom";
import Navbar from "../../components/navbar/Navbar";
import Footer from "../../components/footer/Footer";
import { ALL_WORK, CATEGORIES } from "../../components/intro/projects";
import { caseStudyFor } from "../../components/intro/caseStudies";
import "./SitemapPage.css";

const WORK = ALL_WORK.filter((p) => p.image && p.work !== false);
const toParam = (c) => c.toLowerCase().replace(/[^a-z0-9]+/g, "-");
const pad = (n) => String(n).padStart(2, "0");

const WORK_TREE = CATEGORIES.map((c) => {
  const items = WORK.filter((p) => [].concat(p.category).includes(c));
  const groups = [...new Set(items.map((p) => p.group).filter(Boolean))];
  return {
    name: c,
    to: `/work?type=${toParam(c)}`,
    count: items.length,
    groups: groups.length > 1 ? groups.map((g) => ({ name: g, to: `/work?type=${toParam(c)}&group=${toParam(g)}` })) : [],
    projects: items.map((p) => ({ title: p.title, to: `/work/${p.slug}`, cs: caseStudyFor(p).hasCase ? `/work/${p.slug}/case-study` : null })),
  };
});

const PAGES = [
  { name: "Home", to: "/home", note: "The intro opens into it" },
  { name: "Work", to: "/work", note: `${WORK.length} works`, work: true },
  { name: "Categories", to: "/categories", note: "Every category, on a wheel" },
  { name: "Gallery", to: "/gallery", note: "A 3D walk through the work" },
  { name: "About", to: "/about" },
  { name: "Resume", to: "/resume", note: "With the CV to download" },
  { name: "Skills", to: "/skills" },
  { name: "Blog", to: "/blog", note: "Opens the error page" },
  { name: "Contact", to: "/contact" },
];

export default function SitemapPage({ play = true }) {
  return (
    <div className={`sm-page ${play ? "is-playing" : ""}`}>
      <Navbar play={play} />
      <main className="sm">
        <header className="sm-head">
          <p className="sm-kicker">Website</p>
          <h1 className="sm-title">Sitemap</h1>
        </header>

        <ol className="sm-list">
          {PAGES.map((p, i) => (
            <li key={p.name} className="sm-item" style={{ "--i": i }}>
              <span className="sm-num">{pad(i + 1)}</span>
              <div className="sm-main">
                <Link to={p.to} className="sm-name">
                  {p.name}
                </Link>
                {p.note && <p className="sm-note">{p.note}</p>}
              </div>

              {p.sub && (
                <ul className="sm-sub">
                  {p.sub.map((s) => (
                    <li key={s.to}>
                      <Link to={s.to}>{s.name}</Link>
                    </li>
                  ))}
                </ul>
              )}

              {p.work && (
                <div className="sm-work">
                  {WORK_TREE.map((c) => (
                    <div key={c.name} className="sm-cat">
                      <p className="sm-cat__head">
                        <Link to={c.to} className="sm-cat__name">
                          {c.name}
                        </Link>
                        <sup>{pad(c.count)}</sup>
                        {c.groups.length > 0 && (
                          <span className="sm-cat__groups">
                            {c.groups.map((g) => (
                              <Link key={g.to} to={g.to}>
                                {g.name}
                              </Link>
                            ))}
                          </span>
                        )}
                      </p>
                      <ul className="sm-projects">
                        {c.projects.map((pr) => (
                          <li key={pr.to}>
                            <Link to={pr.to}>{pr.title}</Link>
                            {pr.cs && (
                              <Link to={pr.cs} className="sm-cs">
                                Case study
                              </Link>
                            )}
                          </li>
                        ))}
                      </ul>
                    </div>
                  ))}
                </div>
              )}
            </li>
          ))}
        </ol>
      </main>
      <Footer />
    </div>
  );
}
