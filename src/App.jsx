import { useEffect, useState } from "react";
import { BrowserRouter, Route, Routes, useLocation } from "react-router-dom";
import Preloader from "./components/preloader/Preloader";
import Intro from "./components/intro/Intro";
import PhoneSection from "./components/phone/PhoneSection";
import HomePage from "./pages/HomePage/HomePage";
import WorkPage from "./pages/WorkPage/WorkPage";
import AboutPage from "./pages/AboutPage/AboutPage";

// Every new page starts at the top.
function ScrollToTop() {
  const { pathname } = useLocation();
  useEffect(() => {
    window.scrollTo(0, 0); // braces: scrollTo may return a Promise, which an effect must not return
  }, [pathname]);
  return null;
}

function Pages() {
  // true once the preloader starts leaving: pages start their entrance animations then
  const [loaded, setLoaded] = useState(false);

  return (
    <>
      <ScrollToTop />
      <Preloader onLeave={() => setLoaded(true)} />
      <Routes>
        <Route
          path="/"
          element={
            // the website's intro: the screen wall, with the phone section behind it
            <main>
              <Intro
                start={loaded}
                inside={({ live, entered }) => <PhoneSection live={live} ringing={entered} />}
              />
            </main>
          }
        />
        <Route path="/home" element={<HomePage play={loaded} />} />
        <Route path="/work" element={<WorkPage play={loaded} />} />
        <Route path="/about" element={<AboutPage play={loaded} />} />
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
