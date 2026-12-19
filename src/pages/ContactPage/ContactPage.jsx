import { useEffect, useRef, useState } from "react";
import Navbar from "../../components/navbar/Navbar";
import Footer, { CONTACTS, Icon } from "../../components/footer/Footer";
import CallSection from "../../components/callSection/CallSection";
import BriefSection from "../../components/briefSection/BriefSection";
import { supabase } from "../../utils/supabase";
import "./ContactPage.css";

const EMAIL = CONTACTS.find((c) => c.id === "email");
const RINGS = 8;
const OPEN_AFTER = 900;

function CoverArt() {
  return (
    <div className="book__art" aria-hidden="true">
      <svg className="book__burst" viewBox="0 0 120 90">
        <path d="M14 70 L44 62 M30 26 L52 50 M70 6 L68 40" />
      </svg>
      <svg className="book__bubble" viewBox="0 0 110 90">
        <path d="M55 8 C83 8 102 24 102 42 C102 60 83 74 55 74 C48 74 42 73 36 71 L16 84 L22 64 C12 58 8 50 8 42 C8 24 27 8 55 8 Z" />
        <circle cx="38" cy="42" r="5" />
        <circle cx="55" cy="42" r="5" />
        <circle cx="72" cy="42" r="5" />
      </svg>
      <span className="book__lets">Let&apos;s</span>
      <span className="book__talk">Talk</span>
      <svg className="book__ticks" viewBox="0 0 60 60">
        <path d="M10 44 L36 18 M22 52 L50 40 M6 26 L24 6" />
      </svg>
      <svg className="book__swoosh" viewBox="0 0 400 60">
        <path d="M8 52 C120 20 260 8 392 14" />
      </svg>
    </div>
  );
}

const FieldIcon = ({ kind }) => (
  <svg className="book__ficon" viewBox="0 0 24 24" aria-hidden="true">
    {kind === "name" && (
      <>
        <circle cx="12" cy="8" r="4.2" />
        <path d="M4 21 C4 15.5 8 13.5 12 13.5 C16 13.5 20 15.5 20 21 Z" />
      </>
    )}
    {kind === "email" && (
      <>
        <rect x="2.5" y="5" width="19" height="14" rx="1" />
        <path d="M3 6 L12 13 L21 6" />
      </>
    )}
    {kind === "message" && (
      <>
        <path d="M12 3.5 C17.5 3.5 21 6.8 21 10.6 C21 14.4 17.5 17.6 12 17.6 C11 17.6 10 17.5 9 17.2 L4 20.5 L5.5 15.6 C3.9 14.3 3 12.6 3 10.6 C3 6.8 6.5 3.5 12 3.5 Z" />
        <circle cx="8.5" cy="10.6" r="0.6" />
        <circle cx="12" cy="10.6" r="0.6" />
        <circle cx="15.5" cy="10.6" r="0.6" />
      </>
    )}
  </svg>
);

export default function ContactPage({ play = true }) {
  const [open, setOpen] = useState(false);
  const [sending, setSending] = useState(false);
  const [sent, setSent] = useState(false);
  const form = useRef(null);

  useEffect(() => {
    if (!play) return;
    const t = setTimeout(() => setOpen(true), OPEN_AFTER);
    return () => clearTimeout(t);
  }, [play]);

  const send = async (e) => {
    e.preventDefault();
    if (sending) return;
    const f = new FormData(form.current);
    const name = f.get("name").trim();
    const from = f.get("email").trim();
    const message = f.get("message").trim();
    const subject = `Hello from ${name}`;
    const body = `${message}\n\n${name}\n${from}`;

    setSending(true);
    const saved =
      supabase &&
      !(await supabase
        .from("contact_messages")
        .insert({ sender_name: name, sender_email: from, subject, message, status: "unread" })).error;
    setSending(false);

    setOpen(false);
    window.scrollTo({ top: 0, behavior: "smooth" });
    if (saved) {
      setSent(true);
      form.current && form.current.reset();
      return;
    }
    setTimeout(() => {
      window.location.href = `${EMAIL.href}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;
      form.current && form.current.reset();
    }, 1150);
  };

  return (
    <div className="contact-page">
      <Navbar play={play} />
      <main className={`contact ${play ? "is-playing" : ""}`}>
        <h1 className="contact__sr">Contact</h1>

        <div className={`book ${open ? "is-open" : ""}`}>
          <span className="book__board" aria-hidden="true" />

          <div className="book__page" inert={!open}>
            <p className="book__tag">
              Contact with me!
              <svg className="book__tag-ticks" viewBox="0 0 50 40" aria-hidden="true">
                <path d="M8 34 L20 8 M22 36 L42 18 M30 40 L48 38" />
              </svg>
            </p>

            <form ref={form} className="book__form" onSubmit={send}>
              <label className="book__field">
                <span className="book__label">
                  <FieldIcon kind="name" /> Your Name
                </span>
                <input name="name" type="text" autoComplete="name" required />
              </label>
              <label className="book__field">
                <span className="book__label">
                  <FieldIcon kind="email" /> Email
                </span>
                <input name="email" type="email" autoComplete="email" required />
              </label>
              <label className="book__field">
                <span className="book__label">
                  <FieldIcon kind="message" /> Message
                </span>
                <textarea name="message" rows="2" required />
              </label>

              <div className="book__actions">
                <button type="submit" className="book__send" disabled={sending}>
                  {sending ? "Sending…" : "Send it"} <span aria-hidden="true">→</span>
                  <svg className="book__send-ticks" viewBox="0 0 50 40" aria-hidden="true">
                    <path d="M8 34 L20 8 M22 36 L42 18 M30 40 L48 38" />
                  </svg>
                </button>
              </div>
            </form>

            <ul className="book__links">
              {CONTACTS.map((c) => (
                <li key={c.id}>
                  <a href={c.href} target={c.id === "email" ? undefined : "_blank"} rel="noreferrer">
                    <span className={`book__licon book__licon--${c.id}`}>
                      <Icon id={c.id} />
                    </span>
                    {c.id === "email" ? c.value : c.label}
                  </a>
                </li>
              ))}
            </ul>
          </div>

          <div className="book__cover">
            <button
              type="button"
              className="book__face book__face--front"
              onClick={() => setOpen(true)}
              aria-label="Open the notebook"
              tabIndex={open ? -1 : 0}
            >
              <CoverArt />
              <span className="book__hint" role="status">{sent ? "message sent, thank you ✦" : "tap to open ✦"}</span>
            </button>
            <div className="book__face book__face--back">
              <CoverArt />
            </div>
          </div>

          <div className="book__rings" aria-hidden="true">
            {Array.from({ length: RINGS }, (_, i) => (
              <span key={i} />
            ))}
          </div>
        </div>
      </main>

      <BriefSection />

      <CallSection />
      <Footer />
    </div>
  );
}
