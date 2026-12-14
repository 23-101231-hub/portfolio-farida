import Navbar from "../../components/navbar/Navbar";
import Hero from "../../components/hero/Hero";
import PortfolioRibbon from "../../components/portfolioRibbon/PortfolioRibbon";
import AboutRoles from "../../components/aboutRoles/AboutRoles";
import Footer from "../../components/footer/Footer";
import "./AboutPage.css";

export default function AboutPage({ play = true }) {
  return (
    <div className="about-page">
      <Navbar play={play} />
      <main>
        <Hero play={play} />
        <PortfolioRibbon start={play} />
        <AboutRoles />
      </main>
      <Footer />
    </div>
  );
}
