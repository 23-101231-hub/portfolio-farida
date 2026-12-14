import { useEffect, useState } from "react";
import { BrowserRouter, Route, Routes, useNavigate } from "react-router-dom";
import Preloader from "./components/preloader/Preloader";
import Intro from "./components/intro/Intro";
import HomePage from "./pages/HomePage/HomePage";
import WorkPage from "./pages/WorkPage/WorkPage";
import { WorkItem } from "./pages/PhotoPage/PhotoPage";
import AboutPage from "./pages/AboutPage/AboutPage";
import SkillsPage from "./pages/SkillsPage/SkillsPage";
import ContactPage from "./pages/ContactPage/ContactPage";
import ErrorPage from "./pages/ErrorPage/ErrorPage";
import CaseStudyPage from "./pages/ProjectPage/CaseStudyPage";
import GalleryPage from "./pages/GalleryPage/GalleryPage";
import ResumePage from "./pages/ResumePage/ResumePage";
import CategoriesPage from "./pages/CategoriesPage/CategoriesPage";
import SitemapPage from "./pages/SitemapPage/SitemapPage";
import VRPage from "./pages/VRPage/VRPage";
import SplashCursor from "./components/splashCursor/SplashCursor";
import PageTransition, { usePageTransition } from "./components/pageTransition/PageTransition";

const CALM = typeof window !== "undefined" && window.matchMedia?.("(prefers-reduced-motion: reduce)").matches;
function Splash({ pathname }) {
  if (CALM || pathname.startsWith("/gallery") || pathname.startsWith("/vr")) return null;
  return (
    <SplashCursor
      colors={["#fb0477", "#eaff00"]}
      rainbow={false}
      size={1}
      force={1}
      swirl={3}
      trail={1}
      clickSplash
      colorSpeed={1}
      intensity={1}
      momentum={1}
      shading={1}
      glow={0}
      quality="high"
      intro
      contained={false}
    />
  );
}

function ScrollToTop({ pathname }) {
  useEffect(() => {
    window.scrollTo(0, 0);
  }, [pathname]);
  return null;
}

function Pages() {
  const navigate = useNavigate();
  const [loaded, setLoaded] = useState(false);
  const { shown, phase, run } = usePageTransition();
  const play = loaded && phase !== "hold";

  return (
    <>
      <ScrollToTop pathname={shown.pathname} />
      <Splash pathname={shown.pathname} />
      <PageTransition phase={phase} run={run} />
      <Preloader onLeave={() => setLoaded(true)} />
      <Routes location={shown}>
        <Route
          path="/"
          element={
            <main>
              <Intro start={loaded} onEntered={() => navigate("/home")} />
            </main>
          }
        />
        <Route path="/home" element={<HomePage play={play} />} />
        <Route path="/work" element={<WorkPage play={play} />} />
        <Route path="/work/:slug" element={<WorkItem play={play} />} />
        <Route path="/work/:slug/case-study" element={<CaseStudyPage play={play} />} />
        <Route path="/vr" element={<VRPage play={play} />} />
        <Route path="/sitemap" element={<SitemapPage play={play} />} />
        <Route path="/categories" element={<CategoriesPage play={play} />} />
        <Route path="/gallery" element={<GalleryPage play={play} />} />
        <Route path="/about" element={<AboutPage play={play} />} />
        <Route path="/resume" element={<ResumePage play={play} />} />
        <Route path="/skills" element={<SkillsPage play={play} />} />
        <Route path="/contact" element={<ContactPage play={play} />} />
        <Route path="/skills/ux-ui" element={<ErrorPage play={play} />} />
        <Route path="*" element={<ErrorPage play={play} />} />
      </Routes>
    </>
  );
}

export default function App() {
  return (
    <BrowserRouter>
      <Pages />
    </BrowserRouter>
  );
}
