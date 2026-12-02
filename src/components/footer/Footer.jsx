import { useEffect, useRef, useState } from "react";
import LOGO_LETTERS from "../preloader/logoPaths";
import { ArrowUpRight } from "../navbar/Navbar";
import "./Footer.css";

// Contact links. `value` is the small text under each one, `href` is where it goes.
const CONTACTS = [
  { id: "email", label: "Email", value: "faridahu8@gmail.com", href: "mailto:faridahu8@gmail.com" },
  { id: "behance", label: "Behance", value: "behance.net/faridarashad", href: "https://www.behance.net/faridarashad" },
  {
    id: "linkedin",
    label: "LinkedIn",
    value: "in/farida-rashad",
    href: "https://www.linkedin.com/in/farida-rashad-595a2236a",
  },
];

function Icon({ id }) {
  if (id === "email")
    return (
      <svg viewBox="0 0 24 24" aria-hidden="true">
        <rect x="2.5" y="5" width="19" height="14" rx="1.5" fill="none" stroke="currentColor" strokeWidth="2" />
        <path d="M3 6l9 7 9-7" fill="none" stroke="currentColor" strokeWidth="2" />
      </svg>
    );
  if (id === "behance") return <span className="footer__be">Bē</span>;
  return <span className="footer__in">in</span>;
}

export default function Footer() {
  const ref = useRef(null);
  const [inView, setInView] = useState(false);

  useEffect(() => {
    const io = new IntersectionObserver(([e]) => e.isIntersecting && setInView(true), { threshold: 0.3 });
    io.observe(ref.current);
    return () => io.disconnect();
  }, []);

  return (
    <footer ref={ref} className={`footer ${inView ? "is-in" : ""}`} id="contact">
      <div className="footer__frame">
        <div className="footer__top">
          {/* the Fofa logo draws itself, then fills (like the preloader) */}
          <svg className="footer__logo" viewBox="25 30 532 248" role="img" aria-label="Fofa">
            {LOGO_LETTERS.map(({ id, d }, i) => (
              <path key={id} d={d} pathLength="1" fillRule="evenodd" style={{ "--i": i }} />
            ))}
          </svg>

          <span className="footer__divider" aria-hidden="true" />

          <div className="footer__cta">
            <h2 className="footer__title">
              <span className="footer__row">
                <span>Let&apos;s build</span>
              </span>
              <span className="footer__row footer__row--pink">
                <span>Something bold.</span>
              </span>
            </h2>

            <ul className="footer__links">
              {CONTACTS.map((c, i) => (
                <li key={c.id} className={`footer__link footer__link--${c.id}`} style={{ "--i": i }}>
                  <a href={c.href} target={c.id === "email" ? undefined : "_blank"} rel="noreferrer">
                    <span className="footer__icon">
                      <Icon id={c.id} />
                    </span>
                    <span className="footer__label">
                      {c.label}
                      <ArrowUpRight className="footer__arrow" />
                    </span>
                    <span className="footer__value">{c.value}</span>
                  </a>
                </li>
              ))}
            </ul>
          </div>
        </div>

        <span className="footer__line" aria-hidden="true" />
        <p className="footer__credit">
          <span aria-hidden="true" />
          Farida Rashad - Portfolio 2026
          <span aria-hidden="true" />
        </p>
      </div>
    </footer>
  );
}
