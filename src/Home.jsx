import "./Home.css";
import studyHero from "./assets/study-hero.png";
function Home({ onOpenGpa, onOpenAttendance, onOpenPyq }) {
  return (
    <div className="home-page">

      {/* Homepage heading */}
      <div className="home-hero">
<img
  src={studyHero}
  className="hero-illustration"
  alt=""
/>
        <h1>
          Your academic journey,
          <br />
          <span>simplified.</span>
        </h1>

        <p>
          Plan your grades, manage your attendance,
          and prepare for exams — all in one place.
        </p>

        {/* Animated scroll arrow */}
        <button
          className="scroll-arrow"
          type="button"
          aria-label="Scroll to academic tools"
          onClick={() =>
            document
              .getElementById("academic-tools")
              ?.scrollIntoView({
                behavior: window.matchMedia(
                  "(prefers-reduced-motion: reduce)"
                ).matches
                  ? "auto"
                  : "smooth"
              })
          }
        >
          ↓
        </button>

      </div>

      {/* Academic Tools heading */}
      <h2
        className="features-heading"
        id="academic-tools"
      >
        Academic Tools
      </h2>

      <div className="feature-grid">

        {/* GPA Predictor */}
        <article className="feature-card">

          <div className="feature-icon purple">
            📊
          </div>

          <h2>GPA Predictor</h2>

          <p>
            Calculate the end-sem marks required for
            your desired grades and target SGPA.
          </p>

          <button
            className="primary-button"
            onClick={onOpenGpa}
          >
            Open Predictor →
          </button>

        </article>

        {/* Attendance Calculator */}
        <article className="feature-card">

          <div className="feature-icon green">
            📅
          </div>

          <h2>Attendance Calculator</h2>

          <p>
            Plan your attendance and calculate how
            many classes you need to reach 75%.
          </p>

          <button
            className="primary-button"
            onClick={onOpenAttendance}
          >
            Open Attendance Calculator →
          </button>

        </article>

        {/* PYQ Library */}
        <article className="feature-card">

          <div className="feature-icon orange">
            📚
          </div>

          <h2>PYQ Library</h2>

          <p>
            Browse previous-year question papers by
            branch, semester, year and exam type.
          </p>

          <button
            className="primary-button"
            onClick={onOpenPyq}
          >
            Explore PYQ Library →
          </button>

        </article>

      </div>

    </div>
  );
}

export default Home;