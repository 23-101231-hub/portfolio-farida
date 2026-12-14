import { useEffect, useRef, useState } from "react";
import "./VRPage.css";

const CALM = typeof window !== "undefined" && window.matchMedia?.("(prefers-reduced-motion: reduce)").matches;

export default function VRPage({ play = true }) {
  const [step, setStep] = useState("button");
  const timer = useRef(null);
  useEffect(() => () => clearTimeout(timer.current), []);

  const go = () => {
    if (step !== "button") return;
    setStep("going");
    timer.current = setTimeout(() => {
      window.scrollTo(0, 0);
      setStep("in");
    }, CALM ? 0 : 650);
  };

  if (step === "in")
    return (
      <div className="vr-room">
        <iframe
          className="vr-room__frame"
          src="/vr-app/index.html"
          title="Farida Rashad · VR Portfolio"
          allow="xr-spatial-tracking; fullscreen; autoplay"
          allowFullScreen
        />
        <button type="button" className="vr-room__close" aria-label="Close the VR portfolio" onClick={() => setStep("button")}>
          ✕
        </button>
      </div>
    );

  return (
    <div className={`vr-page ${play ? "is-playing" : ""} ${step === "going" ? "is-going" : ""}`}>
      <main className="vr-door">
        <button type="button" className="vr-btn" onClick={go} data-text="Show portfolio in VR">
          Show portfolio in VR
        </button>
      </main>
    </div>
  );
}
