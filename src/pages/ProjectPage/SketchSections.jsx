import { useEffect, useRef, useState } from "react";
import Sketch from "./Sketch";
import { pad } from "./parts";

export function Crazy8({ ideas, pick = 0 }) {
  return (
    <div className="c8" data-reveal>
      <div className="c8__top">
        <span className="c8__clock" aria-hidden="true">
          <i />
        </span>
        <span>8 ideas</span>
        <span className="c8__sep">/</span>
        <span>8 minutes</span>
        <span className="c8__sep">/</span>
        <span>1 sheet of paper</span>
      </div>
      <ol className="c8__sheet">
        {ideas.map((idea, i) => (
          <li key={i} className={`c8__panel ${i === pick ? "is-pick" : ""}`} style={{ "--d": `${0.25 + i * 0.32}s` }}>
            <span className="c8__n">{i + 1}</span>
            <Sketch blocks={idea.blocks} className="c8__sketch" />
            <span className="c8__caption">{idea.caption}</span>
            {i === pick && (
              <svg className="c8__circle" viewBox="0 0 200 130" preserveAspectRatio="none" aria-hidden="true">
                <path pathLength="1" d="M28,24 C70,2 160,6 186,38 C206,66 180,118 104,122 C34,126 4,96 8,62 C11,38 40,22 70,16" />
              </svg>
            )}
            {i === pick && <span className="c8__pick">this one!</span>}
          </li>
        ))}
      </ol>
    </div>
  );
}

export function WireCompare({ frames }) {
  const [screen, setScreen] = useState(0);
  const [x, setX] = useState(100);
  const [sweep, setSweep] = useState(false);
  const ref = useRef(null);

  useEffect(() => {
    const el = ref.current;
    if (!el) return undefined;
    let t;
    const io = new IntersectionObserver(
      ([e]) => {
        if (!e.isIntersecting) return;
        io.disconnect();
        setSweep(true);
        setX(52);
        t = setTimeout(() => setSweep(false), 1600);
      },
      { threshold: 0.45 }
    );
    io.observe(el);
    return () => {
      io.disconnect();
      clearTimeout(t);
    };
  }, []);

  const f = frames[screen];
  const choose = (i) => {
    setScreen(i);
    setSweep(true);
    setX(100);
    requestAnimationFrame(() => requestAnimationFrame(() => setX(52)));
    setTimeout(() => setSweep(false), 1600);
  };

  return (
    <div className="wc" ref={ref}>
      <div className="wc__tabs" role="tablist" aria-label="Screens">
        {frames.map((fr, i) => (
          <button
            key={fr.title}
            type="button"
            role="tab"
            aria-selected={i === screen}
            className={`wc__tab ${i === screen ? "is-on" : ""}`}
            onClick={() => choose(i)}
          >
            <span>{pad(i + 1)}</span> {fr.title}
          </button>
        ))}
      </div>

      <div className={`wc__stage ${sweep ? "is-sweeping" : ""}`} style={{ "--x": `${x}%`, aspectRatio: `${f.w} / 100`, width: `min(100%, calc(74vh * ${f.w / 100}))` }}>
        <img className="wc__final" src={f.image} alt={`${f.title}, final design`} />
        <div className="wc__paper" key={screen}>
          <Sketch blocks={f.blocks} w={f.w} className="wc__sketch" />
        </div>
        <span className={`wc__label wc__label--l ${x < 22 ? "is-hidden" : ""}`}>Wireframe</span>
        <span className={`wc__label wc__label--r ${x > 78 ? "is-hidden" : ""}`}>Final</span>
        <span className="wc__handle" aria-hidden="true">
          <span>↔</span>
        </span>
        <input
          className="wc__range"
          type="range"
          min="0"
          max="100"
          value={x}
          onChange={(e) => {
            setSweep(false);
            setX(Number(e.target.value));
          }}
          aria-label="Slide between the wireframe and the final design"
        />
      </div>
    </div>
  );
}
