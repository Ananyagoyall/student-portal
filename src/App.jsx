
import { useState } from "react";
import Home from "./Home";
import GpaPredictor from "./GpaPredictor";

function App() {
  const [page, setPage] = useState("home");

  return (
    <div>
      <header className="portal-header">
        <button
          className="portal-logo"
          onClick={() => setPage("home")}
        >
          Student Portal
        </button>

        <nav className="portal-nav">
          <button
            className={page === "home" ? "active" : ""}
            onClick={() => setPage("home")}
          >
            Home
          </button>

          <button
            className={page === "gpa" ? "active" : ""}
            onClick={() => setPage("gpa")}
          >
            GPA Predictor
          </button>
        </nav>
      </header>

      <div hidden={page !== "home"}>
        <Home onOpenGpa={() => setPage("gpa")} />
      </div>

      <div hidden={page !== "gpa"}>
        <GpaPredictor />
      </div>
    </div>
  );
}

export default App;
