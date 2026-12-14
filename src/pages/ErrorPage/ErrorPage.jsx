import { Link } from "react-router-dom";
import Navbar, { ArrowUpRight } from "../../components/navbar/Navbar";
import Footer from "../../components/footer/Footer";
import limeMarks from "../../assets/lime.png";
import "./ErrorPage.css";

export default function ErrorPage({ play = true }) {
  return (
    <div className={`error-page ${play ? "is-in" : ""}`}>
      <Navbar play={play} />
      <main className="error">
        <div className="error__stage">
          <img className="error__marks" src={limeMarks} alt="" />
          <h1 className="error__code" aria-label="404">
            <span className="error__layer" aria-hidden="true">404</span>
            <span className="error__layer error__layer--pink" aria-hidden="true">404</span>
            <span className="error__layer error__layer--lime" aria-hidden="true">404</span>
          </h1>
          <p className="error__sticker" aria-hidden="true">
            oops!
          </p>
        </div>

        <p className="error__title">This page isn't here</p>
        <p className="error__sub">It got lost, or I'm still working on it.</p>

        <div className="error__actions">
          <Link to="/skills" className="error__btn error__btn--lime">
            Back to skills <ArrowUpRight className="error__arrow" />
          </Link>
          <Link to="/home" className="error__btn error__btn--ghost">
            Go home <ArrowUpRight className="error__arrow" />
          </Link>
        </div>
      </main>
      <Footer />
    </div>
  );
}
