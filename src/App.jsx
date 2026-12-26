import { useState } from "react";
import Home from "./Home";
import GpaPredictor from "./GpaPredictor";
import AttendanceCalculator from "./AttendanceCalculator";
import PyqLibrary from "./PyqLibrary";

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

          <button
            className={page === "attendance" ? "active" : ""}
            onClick={() => setPage("attendance")}
          >
            Attendance
          </button>

          <button
            className={page === "pyq" ? "active" : ""}
            onClick={() => setPage("pyq")}
          >
            PYQ Library
          </button>
        </nav>
      </header>

      <div hidden={page !== "home"}>
        <Home
          onOpenGpa={() => setPage("gpa")}
          onOpenAttendance={() => setPage("attendance")}
          onOpenPyq={() => setPage("pyq")}
        />
      </div>

      <div hidden={page !== "gpa"}>
        <GpaPredictor />
      </div>

      <div hidden={page !== "attendance"}>
        <AttendanceCalculator />
      </div>

      <div hidden={page !== "pyq"}>
        <PyqLibrary />
      </div>
    </div>
  );
}

export default App;