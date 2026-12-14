import Navbar from "../../components/navbar/Navbar";
import SkillsHero from "../../components/skillsHero/SkillsHero";
import SkillsProcess from "../../components/skillsProcess/SkillsProcess";
import SkillsTools from "../../components/skillsTools/SkillsTools";
import Footer from "../../components/footer/Footer";
import "./SkillsPage.css";

export default function SkillsPage({ play = true }) {
  return (
    <div className="skills-page">
      <Navbar play={play} />
      <main>
        <SkillsHero play={play} />
        <SkillsProcess />
        <SkillsTools />
      </main>
      <Footer />
    </div>
  );
}
