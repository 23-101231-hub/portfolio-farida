import { useEffect, useRef, useState } from "react";
import { useNavigate } from "react-router-dom";
import phone from "../../assets/phone.png";
import limeMarks from "../../assets/lime.png";
import blackMarks from "../../assets/black.png";
import { enableSoundOnFirstClick, playRing, stopRing } from "./ringSound";
import Keypad from "./Keypad";
import "./PhoneSection.css";

const WORDS = ["Pick", "up", "the", "phone"];
const RING_SECONDS = 2.2 * 0.3; // the shaking part of the "ring" animation in the CSS

// Three curved "ringing" lines. Drawn opening to the right; flip with CSS for the left side.
function Waves({ className }) {
  return (
    <svg className={className} viewBox="0 0 60 100" aria-hidden="true">
      {[0, 1, 2].map((i) => {
        const x = 6 + i * 15;
        const h = 18 + i * 13;
        return (
          <path
            key={i}
            d={`M ${x} ${50 - h} Q ${x + 14 + i * 6} 50 ${x} ${50 + h}`}
            style={{ "--w": i }}
          />
        );
      })}
    </svg>
  );
}

// The black screen we land in after the intro.
// Plays when it comes into view (and again each time you come back to it).
// Pass `live` to control when it plays (e.g. from the intro); without it, it plays when scrolled into view.
// `ringing` controls when the phone rings (defaults to `live`).
export default function PhoneSection({ live: liveProp, ringing: ringingProp }) {
  const ref = useRef(null);
  const [inView, setInView] = useState(false);
  const live = liveProp ?? inView;
  const [answered, setAnswered] = useState(false); // keypad open = phone picked up, ringing stops
  const ringing = (ringingProp ?? live) && !answered;

  // cut the ringtone right away (even mid-ring) when it should stop, and when leaving the page
  useEffect(() => {
    if (!ringing) stopRing();
  }, [ringing]);
  useEffect(() => () => stopRing(), []);

  // Only the phone itself opens the keypad, not the empty space around it:
  // check the clicked pixel of the image is not transparent.
  const alphaRef = useRef(null);
  const readAlpha = (img) => {
    const c = document.createElement("canvas");
    c.width = img.naturalWidth;
    c.height = img.naturalHeight;
    const cx = c.getContext("2d", { willReadFrequently: true });
    cx.drawImage(img, 0, 0);
    alphaRef.current = { data: cx.getImageData(0, 0, c.width, c.height).data, w: c.width, h: c.height };
  };
  const onPhone = (e) => {
    const a = alphaRef.current;
    if (!a) return true;
    const r = e.currentTarget.querySelector("img").getBoundingClientRect();
    const px = Math.floor(((e.clientX - r.left) / r.width) * a.w);
    const py = Math.floor(((e.clientY - r.top) / r.height) * a.h);
    if (px < 0 || py < 0 || px >= a.w || py >= a.h) return false;
    return a.data[(py * a.w + px) * 4 + 3] > 60;
  };
  const onPhoneClick = (e) => {
    // e.detail === 0: opened with the keyboard (Enter / Space), always allowed
    if (e.detail === 0 || onPhone(e)) setAnswered(true);
  };
  const onPhoneHover = (e) => {
    e.currentTarget.classList.toggle("is-over-phone", onPhone(e));
  };

  // a key with a page: let the dial tone and press play, then go there
  const navigate = useNavigate();
  const onSelect = (item) => {
    if (!item.path) return;
    setTimeout(() => navigate(item.path), 260);
  };

  useEffect(() => {
    if (liveProp !== undefined) return;
    const io = new IntersectionObserver(([e]) => setInView(e.intersectionRatio > 0.55), {
      threshold: [0, 0.55, 1],
    });
    io.observe(ref.current);
    return () => io.disconnect();
  }, [liveProp]);

  // Sound turns on at the first click anywhere; after that every ring is heard.
  useEffect(() => enableSoundOnFirstClick(), []);

  const onRing = (e) => {
    if (e.animationName === "ring" && ringing) playRing(RING_SECONDS);
  };

  return (
    <section ref={ref} className={`phone-sec ${live ? "is-live" : ""} ${ringing ? "is-ringing" : ""}`} aria-label="Contact">
      {/* lime half: a slash cuts the black screen, then the triangle opens from it */}
      <div className="phone-sec__lime" />
      <svg className="phone-sec__slash" viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true">
        <line x1="23" y1="0" x2="100" y2="97" pathLength="1" />
      </svg>

      <h2 className="phone-sec__title">
        <img className="phone-sec__marks phone-sec__marks--left" src={limeMarks} alt="" />
        {WORDS.map((w, i) => (
          <span key={w} className="phone-sec__word" style={{ "--i": i }}>
            <span>{w}</span>
          </span>
        ))}
        <img className="phone-sec__marks phone-sec__marks--right" src={blackMarks} alt="" />
      </h2>

      <div className="phone-sec__phone">
        <button
          type="button"
          className="phone-sec__ring"
          onAnimationStart={onRing}
          onAnimationIteration={onRing}
          onClick={onPhoneClick}
          onPointerMove={onPhoneHover}
          onPointerLeave={(e) => e.currentTarget.classList.remove("is-over-phone")}
          aria-label="Pick up the phone to open the menu"
        >
          <Waves className="phone-sec__waves phone-sec__waves--left" />
          <Waves className="phone-sec__waves phone-sec__waves--right" />
          <img src={phone} alt="" draggable="false" onLoad={(e) => readAlpha(e.currentTarget)} />
        </button>
      </div>

      <Keypad open={answered} onClose={() => setAnswered(false)} onSelect={onSelect} />
    </section>
  );
}
