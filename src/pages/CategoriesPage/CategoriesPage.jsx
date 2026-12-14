import { useEffect, useMemo, useState } from "react";
import { useNavigate } from "react-router-dom";
import Navbar from "../../components/navbar/Navbar";
import Footer from "../../components/footer/Footer";
import OptionWheel from "../../components/optionWheel/OptionWheel";
import "./CategoriesPage.css";

const toParam = (c) => c.toLowerCase().replace(/[^a-z0-9]+/g, "-");
const CATS = [
  { name: "UX/UI", category: "UX/UI" },
  { name: "Websites", category: "UX/UI", group: "Websites" },
  { name: "Mobile Apps", category: "UX/UI", group: "Mobile Apps" },
  { name: "Smart TV", category: "UX/UI", group: "Smart TV" },
  { name: "Smart Watch", category: "UX/UI", group: "Smart Watch" },
  { name: "Branding", category: "Branding" },
  { name: "Photography", category: "Photography" },
  { name: "3D Modelling", category: "3D Modelling" },
].map((c) => ({ ...c, to: `/work?type=${toParam(c.category)}${c.group ? `&group=${toParam(c.group)}` : ""}` }));

const CALM = typeof window !== "undefined" && window.matchMedia?.("(prefers-reduced-motion: reduce)").matches;

let ctx;
function tick() {
  try {
    ctx = ctx || new (window.AudioContext || window.webkitAudioContext)();
    if (ctx.state === "suspended") ctx.resume();
    const t = ctx.currentTime;
    const o = ctx.createOscillator();
    const g = ctx.createGain();
    o.type = "triangle";
    o.frequency.setValueAtTime(1900, t);
    o.frequency.exponentialRampToValueAtTime(900, t + 0.03);
    g.gain.setValueAtTime(0.0001, t);
    g.gain.exponentialRampToValueAtTime(0.12, t + 0.004);
    g.gain.exponentialRampToValueAtTime(0.0001, t + 0.05);
    o.connect(g).connect(ctx.destination);
    o.start(t);
    o.stop(t + 0.06);
  } catch {
  }
}

function useWordSize() {
  const get = () => (typeof window === "undefined" ? 7 : Math.max(3.2, Math.min(8, window.innerWidth / 16 / 9)));
  const [size, setSize] = useState(get);
  useEffect(() => {
    const on = () => setSize(get());
    window.addEventListener("resize", on);
    return () => window.removeEventListener("resize", on);
  }, []);
  return size;
}

export default function CategoriesPage({ play = true }) {
  const navigate = useNavigate();
  const size = useWordSize();
  const inset = typeof window === "undefined" ? 120 : Math.max(48, Math.min(160, window.innerWidth * 0.09));
  const names = useMemo(() => CATS.map((c) => c.name), []);

  return (
    <div className={`cat-page ${play ? "is-playing" : ""}`}>
      <Navbar play={play} />
      <main className="cat">
        <section className="cat__stage">
          <div className="cat__wheel">
            <OptionWheel
              items={names}
              defaultSelected={0}
              textColor="#5c5c5c"
              activeColor="#ffffff"
              side="left"
              fontSize={size}
              spacing={1.12}
              curve={1}
              tilt={6}
              blur={CALM ? 0 : 2}
              fade={0.36}
              minOpacity={0}
              smoothing={CALM ? 1 : 200}
              inset={inset}
              draggable
              releaseAtEnds
              onChange={() => tick()}
              onSelect={(n) => navigate(CATS[n].to)}
            />
          </div>
        </section>
      </main>
      <Footer />
    </div>
  );
}
