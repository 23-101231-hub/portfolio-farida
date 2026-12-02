import Navbar from "../../components/navbar/Navbar";
import WorkRoll from "../../components/workRoll/WorkRoll";
import Footer from "../../components/footer/Footer";
import "./WorkPage.css";

// Work page (key 3 on the phone keypad).
// `play` waits for the preloader to leave, so the entrance isn't hidden behind it.
export default function WorkPage({ play = true }) {
  return (
    <div className="work-page">
      <Navbar play={play} />
      <main>
        <WorkRoll play={play} />
      </main>
      <Footer />
    </div>
  );
}
