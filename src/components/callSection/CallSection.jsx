import { useEffect, useRef, useState } from "react";
import { useNavigate } from "react-router-dom";
import LOGO_LETTERS from "../preloader/logoPaths";
import { CONTACTS } from "../footer/Footer";
import limeMarks from "../../assets/lime.png";
import { enableSoundOnFirstClick, playDial, playRing, stopRing } from "./ringSound";
import "./CallSection.css";

const link = (id) => CONTACTS.find((c) => c.id === id)?.href;

const KEYS = [
  { key: "1", label: "Home", path: "/home" },
  { key: "2", label: "About", path: "/about" },
  { key: "3", label: "Work", path: "/work" },
  { key: "4", label: "Skills", path: "/skills" },
  { key: "5", label: "Note", action: "note" },
  { key: "6", label: "Email", href: link("email") },
  { key: "7", label: "Behance", href: link("behance") },
  { key: "8", label: "LinkedIn", href: link("linkedin") },
  { key: "9", label: "Intro", path: "/" },
  { key: "*", label: "" },
  { key: "0", label: "Hang up", action: "hangup" },
  { key: "#", label: "" },
];

const PHONE = "010 6168 1702";
const ACT_AFTER = 450;

const PhoneIcon = ({ className }) => (
  <svg className={className} viewBox="0 0 24 24" aria-hidden="true">
    <path d="M6.6 10.8a15.1 15.1 0 0 0 6.6 6.6l2.2-2.2a1 1 0 0 1 1-.25 11.4 11.4 0 0 0 3.6.57 1 1 0 0 1 1 1V20a1 1 0 0 1-1 1A17 17 0 0 1 3 4a1 1 0 0 1 1-1h3.5a1 1 0 0 1 1 1c0 1.25.2 2.45.57 3.57a1 1 0 0 1-.25 1z" />
  </svg>
);

export default function CallSection() {
  const ref = useRef(null);
  const navigate = useNavigate();
  const [inView, setInView] = useState(false);
  const [state, setState] = useState("ringing");
  const [seconds, setSeconds] = useState(0);
  const [dialed, setDialed] = useState("");
  const [pressed, setPressed] = useState(null);

  const ringing = state === "ringing" && inView;

  useEffect(() => {
    const io = new IntersectionObserver(([e]) => setInView(e.intersectionRatio > 0.45), { threshold: [0, 0.45, 1] });
    io.observe(ref.current);
    return () => io.disconnect();
  }, []);

  useEffect(() => enableSoundOnFirstClick(), []);
  useEffect(() => {
    if (!ringing) stopRing();
  }, [ringing]);
  useEffect(() => () => stopRing(), []);

  useEffect(() => {
    if (state !== "talking") return;
    setSeconds(0);
    const t = setInterval(() => setSeconds((s) => s + 1), 1000);
    return () => clearInterval(t);
  }, [state]);

  const onShake = (e) => {
    if (e.animationName === "call-shake" && ringing) playRing(0.9);
  };

  const answer = () => {
    setDialed("");
    setState("talking");
  };

  const press = (k) => {
    playDial(k.key);
    setPressed(k.key);
    setTimeout(() => setPressed((p) => (p === k.key ? null : p)), 160);
    if (!k.label) return;
    setDialed(k.label);
    setTimeout(() => {
      if (k.action === "hangup") setState("declined");
      else if (k.action === "note") window.scrollTo({ top: 0, behavior: "smooth" });
      else if (k.href?.startsWith("mailto:")) window.location.href = k.href;
      else if (k.href) window.open(k.href, "_blank", "noreferrer");
      else if (k.path) navigate(k.path);
    }, ACT_AFTER);
  };
  const pressRef = useRef(press);
  pressRef.current = press;

  useEffect(() => {
    if (state !== "talking") return;
    const onKey = (e) => {
      if (e.target.closest?.("input, textarea")) return;
      const k = KEYS.find((x) => x.key === e.key);
      if (k) pressRef.current(k);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [state]);

  const time = `${String(Math.floor(seconds / 60)).padStart(2, "0")}:${String(seconds % 60).padStart(2, "0")}`;

  return (
    <section ref={ref} className={`call ${inView ? "is-in" : ""} is-${state}`} aria-labelledby="call-title">
      <div className="call__text">
        <p className="call__kicker">( 03 ) or the old-fashioned way</p>
        <h2 id="call-title" className="call__title">
          <img className="call__marks" src={limeMarks} alt="" />
          <span className="call__word">
            <span>Give me</span>
          </span>
          <span className="call__word" style={{ "--i": 1 }}>
            <span>
              a <em>ring</em>
            </span>
          </span>
        </h2>
        <p className="call__sub">
          My phone is ringing. Pick it up: every key on the pad takes you somewhere.
        </p>
      </div>

      <div className="call__stage">
        <span className="call__pulse" aria-hidden="true" />
        <span className="call__pulse" style={{ "--d": "0.8s" }} aria-hidden="true" />

        <div
          className={`call__phone ${ringing ? "is-shaking" : ""}`}
          onAnimationStart={onShake}
          onAnimationIteration={onShake}
        >
          <span className="call__island" aria-hidden="true" />

          <div className="call__screen" aria-live="polite">
            {state === "ringing" && (
              <div className="call__incoming">
                <p className="call__status">incoming call…</p>
                <div className="call__avatar">
                  <svg viewBox="30 30 530 250" aria-hidden="true">
                    {LOGO_LETTERS.map(({ id, d }) => (
                      <path key={id} d={d} fillRule="evenodd" />
                    ))}
                  </svg>
                </div>
                <p className="call__name">{PHONE}</p>
                <p className="call__note">Portfolio hotline</p>

                <div className="call__buttons">
                  <button type="button" className="call__btn call__btn--decline" onClick={() => setState("declined")}>
                    <PhoneIcon />
                    <span>Decline</span>
                  </button>
                  <button type="button" className="call__btn call__btn--accept" onClick={answer}>
                    <PhoneIcon />
                    <span>Answer</span>
                  </button>
                </div>
              </div>
            )}

            {state === "talking" && (
              <div className="call__talking">
                <p className="call__status">
                  Fofa <span>{time}</span>
                </p>
                <p className="call__display">{dialed || "Press a key"}</p>
                <div className="call__pad">
                  {KEYS.map((k) => (
                    <button
                      key={k.key}
                      type="button"
                      className={`call__key ${pressed === k.key ? "is-pressed" : ""}`}
                      onClick={() => press(k)}
                      aria-label={k.label ? `${k.key}: ${k.label}` : k.key}
                    >
                      <span className="call__num">{k.key}</span>
                      {k.label && <span className="call__label">{k.label}</span>}
                    </button>
                  ))}
                </div>
              </div>
            )}

            {state === "declined" && (
              <div className="call__declined">
                <p className="call__status">call ended</p>
                <p className="call__sad">Missed you!</p>
                <button type="button" className="call__pill call__pill--lime" onClick={() => window.scrollTo({ top: 0, behavior: "smooth" })}>
                  Leave a note instead
                </button>
                <button type="button" className="call__pill" onClick={() => setState("ringing")}>
                  Call back
                </button>
              </div>
            )}
          </div>
        </div>
      </div>
    </section>
  );
}
