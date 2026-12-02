import { useEffect, useState } from "react";
import { Link, NavLink } from "react-router-dom";
import LOGO_LETTERS from "../preloader/logoPaths";
import "./Navbar.css";

// `to` = a page (gets the underline while you're on it); `href` = a section link.
const LINKS = [
  { label: "Home", to: "/home" },
  { label: "Work", to: "/work" },
  { label: "About", to: "/about" },
  { label: "Skills", href: "#skills" },
  { label: "Contact", href: "#contact" },
];

export function ArrowUpRight({ className }) {
  return (
    <svg className={className} viewBox="0 0 24 24" aria-hidden="true">
      <path d="M6 18 18 6M8 6h10v10" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="square" />
    </svg>
  );
}

function NavItem({ link, onClick }) {
  return link.to ? (
    <NavLink to={link.to} className={({ isActive }) => (isActive ? "is-active" : "")} end onClick={onClick}>
      {link.label}
    </NavLink>
  ) : (
    <a href={link.href} onClick={onClick}>
      {link.label}
    </a>
  );
}

// `play`: run the entrance animation (it waits for --nav-delay, set by the page).
export default function Navbar({ play = true }) {
  const [open, setOpen] = useState(false); // the menu on small screens
  const close = () => setOpen(false);

  // while open: no page scrolling; Escape or a wider screen closes it
  useEffect(() => {
    if (!open) return;
    const onKey = (e) => e.key === "Escape" && setOpen(false);
    const wide = window.matchMedia("(min-width: 761px)");
    const onWide = (e) => e.matches && setOpen(false);
    window.addEventListener("keydown", onKey);
    wide.addEventListener("change", onWide);
    const html = document.documentElement;
    const before = html.style.overflow;
    html.style.overflow = "hidden";
    return () => {
      window.removeEventListener("keydown", onKey);
      wide.removeEventListener("change", onWide);
      html.style.overflow = before;
    };
  }, [open]);

  return (
    <header className={`navbar ${play ? "is-playing" : ""}`}>
      <Link to="/" className="navbar__logo" aria-label="Fofa, back to the intro">
        <svg viewBox="30 30 530 250" aria-hidden="true">
          {LOGO_LETTERS.map(({ id, d }) => (
            <path key={id} d={d} fillRule="evenodd" />
          ))}
        </svg>
      </Link>

      <nav className="navbar__links" aria-label="Main">
        {LINKS.map((l, i) => (
          <span key={l.label} className="navbar__item" style={{ "--i": i }}>
            {i > 0 && <span className="navbar__slash" aria-hidden="true">/</span>}
            <NavItem link={l} />
          </span>
        ))}
      </nav>

      <div className="navbar__cta-cell">
        <a className="navbar__cta" href="#contact" onClick={close}>
          Get in touch <ArrowUpRight className="navbar__arrow" />
        </a>
        <button
          type="button"
          className={`navbar__burger ${open ? "is-open" : ""}`}
          aria-label={open ? "Close menu" : "Open menu"}
          aria-expanded={open}
          aria-controls="navbar-menu"
          onClick={() => setOpen((o) => !o)}
        >
          <span />
          <span />
        </button>
      </div>

      {/* small screens: full-screen menu under the bar */}
      <nav id="navbar-menu" className={`navbar__menu ${open ? "is-open" : ""}`} aria-label="Menu">
        {LINKS.map((l, i) => (
          <span key={l.label} className="navbar__menu-item" style={{ "--i": i }}>
            <NavItem link={l} onClick={close} />
          </span>
        ))}
      </nav>
    </header>
  );
}
