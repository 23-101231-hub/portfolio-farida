import { useSearchParams } from "react-router-dom";
import Navbar from "../../components/navbar/Navbar";
import WorkRoll from "../../components/workRoll/WorkRoll";
import Footer from "../../components/footer/Footer";
import { ALL_WORK as PROJECTS, CATEGORIES } from "../../components/intro/projects";
import "./WorkPage.css";

const ALL = "All";
const WITH_IMAGE = PROJECTS.filter((p) => p.image && p.work !== false);
const inCategory = (p, c) => c === ALL || [].concat(p.category || []).includes(c);
const toParam = (c) => c.toLowerCase().replace(/[^a-z0-9]+/g, "-");

export default function WorkPage({ play = true }) {
  const [params, setParams] = useSearchParams();
  const tabs = [ALL, ...CATEGORIES];
  const current = tabs.find((c) => toParam(c) === params.get("type")) || ALL;
  const inTab = WITH_IMAGE.filter((p) => inCategory(p, current));
  const groups = current === ALL ? [] : [...new Set(inTab.map((p) => p.group).filter(Boolean))];
  const group = groups.find((g) => toParam(g) === params.get("group")) || ALL;
  const items = group === ALL ? inTab : inTab.filter((p) => p.group === group);

  const choose = (c) => {
    setParams(c === ALL ? {} : { type: toParam(c) }, { replace: true });
    window.scrollTo(0, 0);
  };
  const chooseGroup = (g) => {
    setParams(g === ALL ? { type: toParam(current) } : { type: toParam(current), group: toParam(g) }, { replace: true });
    window.scrollTo(0, 0);
  };

  const bar = (
    <div className="work-bar">
    <nav className="work-tabs" aria-label="Project categories">
      {tabs.map((c) => {
        const count = WITH_IMAGE.filter((p) => inCategory(p, c)).length;
        return (
          <button
            key={c}
            type="button"
            className={`work-tabs__tab ${c === current ? "is-active" : ""}`}
            aria-pressed={c === current}
            ref={
              c === current
                ? (el) => {
                    const bar = el?.parentElement;
                    if (bar && bar.scrollWidth > bar.clientWidth)
                      bar.scrollLeft = el.offsetLeft - (bar.clientWidth - el.offsetWidth) / 2;
                  }
                : undefined
            }
            onClick={() => choose(c)}
          >
            {c}
            <sup>{String(count).padStart(2, "0")}</sup>
          </button>
        );
      })}
    </nav>
      {groups.length > 1 && (
        <nav className="work-groups" aria-label={`${current} groups`}>
          {[ALL, ...groups].map((g) => (
            <button
              key={g}
              type="button"
              className={`work-groups__chip ${g === group ? "is-active" : ""}`}
              aria-pressed={g === group}
              onClick={() => chooseGroup(g)}
            >
              {g}
              <sup>{String(g === ALL ? inTab.length : inTab.filter((p) => p.group === g).length).padStart(2, "0")}</sup>
            </button>
          ))}
        </nav>
      )}
    </div>
  );

  return (
    <div className="work-page">
      <Navbar play={play} />
      <main>
        {items.length ? (
          <WorkRoll key={`${current}/${group}`} items={items} play={play}>
            {bar}
          </WorkRoll>
        ) : (
          <section className="work-empty">
            {bar}
            <p className="work-empty__big">Coming soon</p>
            <p className="work-empty__sub">{current} projects are on their way.</p>
          </section>
        )}
      </main>
      <Footer />
    </div>
  );
}
