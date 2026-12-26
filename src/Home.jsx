import "./Home.css";

function Home({ onOpenGpa, onOpenAttendance, onOpenPyq }) {
  return (
    <main className="home-page">
      <div className="home-hero">
        <h1>
          Your academic journey,
          <br />
          <span>simplified.</span>
        </h1>

        <p>
          Plan your grades, manage your attendance,
          and prepare for exams — all in one place.
        </p>

        <button
          className="primary-button"
          onClick={onOpenGpa}
        >
          Explore GPA Predictor →
        </button>
      </div>

      <h2 className="features-heading">
        Academic Tools
      </h2>

      <div className="feature-grid">

        <article className="feature-card">
          <div className="feature-icon purple">📊</div>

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

        <article className="feature-card">
          <div className="feature-icon green">📅</div>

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

        <article className="feature-card">
          <div className="feature-icon orange">📚</div>

          <h2>PYQ Library</h2>

          <p>
            Browse previous-year question papers
            by branch, semester, year and exam type.
          </p>

          <button
            className="primary-button"
            onClick={onOpenPyq}
          >
            Explore PYQ Library →
          </button>
        </article>

      </div>
    </main>
  );
}

export default Home;