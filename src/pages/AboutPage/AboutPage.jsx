import Navbar from "../../components/navbar/Navbar";
import Hero from "../../components/hero/Hero";
import PortfolioRibbon from "../../components/portfolioRibbon/PortfolioRibbon";
import Footer from "../../components/footer/Footer";
import "./AboutPage.css";

// About page (key 2 on the phone keypad).
// `play` waits for the preloader to leave, so the entrance isn't hidden behind it.
export default function AboutPage({ play = true }) {
  return (
    <div className="about-page">
      <Navbar play={play} />
      <main>
        <Hero play={play} />
        <PortfolioRibbon start={play} />
      </main>
      <Footer />
    </div>
  );
}
