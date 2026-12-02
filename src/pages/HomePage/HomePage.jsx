import Navbar from "../../components/navbar/Navbar";
import ProjectsOrbit from "../../components/projectsOrbit/ProjectsOrbit";
import MadeLately from "../../components/madeLately/MadeLately";
import Footer from "../../components/footer/Footer";
import "./HomePage.css";

// Home page (key 1 on the phone keypad).
// `play` waits for the preloader to leave, so the entrance isn't hidden behind it.
export default function HomePage({ play = true }) {
  return (
    <div className="home-page">
      <Navbar play={play} />
      <main>
        <ProjectsOrbit play={play} />
        <MadeLately />
      </main>
      <Footer />
    </div>
  );
}
