
import { useState } from "react";
import reference from "./data/dsu_subjects_easegpa.json";
import curriculum from "./data/dsu_datascience_2026_2030.json";
import SemesterPlanner from "./SemesterPlanner";

const patterns = {
  ...reference.patterns,
  combined: {
    combined: true,
    ciaMax: 60,
    ciaWeight: 60,
    seeMax: 80,
  },
};

function GpaPredictor() {
  const [branch, setBranch] = useState("");
  const [semester, setSemester] = useState("");
  const [cycle, setCycle] = useState("");
  const [source, setSource] = useState("official");

  const firstYear =
    semester !== "" && Number(semester) <= 2;

  const official =
    branch === "CS (DS)" && source === "official";

  const ready = Boolean(
    branch && semester && (!firstYear || cycle)
  );

  let subjects = [];

  if (ready) {
    if (official) {
      subjects = curriculum.courses
        .filter(
          (course) =>
            course.semester === Number(semester) &&
            (!firstYear || course.cycle === cycle) &&
            Number(course.credits) > 0
        )
        .map((course) => {
          const examBased =
            course.cie_max === 60 &&
            course.see_max === 40 &&
            !course.subject_name
              .toLowerCase()
              .includes("capstone");

          return {
            name: course.subject_name,
            credits: course.credits,
            examBased,
            manualPattern: examBased,
            pattern:
              course.assessment_type === "internal only" &&
              course.cie_max === 100
                ? "2"
                : undefined,
            options:
              curriculum.elective_choices[
                course.choice_group
              ]?.options?.map((item) => item.subject_name) || [],
            mooc:
              curriculum.elective_choices[
                course.choice_group
              ]?.mooc_alternative_mentioned_in_scheme || false,
          };
        });
    } else {
      const group = firstYear ? cycle : branch;

      subjects = (
        reference.semesters[semester]?.[group] || []
      ).map(([name, credits, type]) => ({
        name,
        credits,
        pattern: String(type),
        examBased: reference.patterns[type].seeMax > 0,
      }));
    }
  }

  const inputStyle = {
    display: "block",
    width: "100%",
    padding: "12px",
    marginTop: "8px",
  };

  return (
    <div
      style={{
        maxWidth: "1100px",
        margin: "auto",
        padding: "30px",
        textAlign: "left",
      }}
    >
      <h1>GPA Predictor</h1>

      <div
        style={{
          display: "grid",
          gridTemplateColumns:
            "repeat(auto-fit, minmax(min(100%, 220px), 1fr))",
          gap: "20px",
          background: "white",
          padding: "24px",
          border: "1px solid #e2e8f0",
          borderRadius: "16px",
        }}
      >
        <label>
          Select Branch

          <select
            style={inputStyle}
            value={branch}
            onChange={(e) => setBranch(e.target.value)}
          >
            <option value="">Choose your branch</option>

            {reference.branches.map((item) => (
              <option key={item} value={item}>
                {item}
              </option>
            ))}
          </select>
        </label>

        <label>
          Select Semester

          <select
            style={inputStyle}
            value={semester}
            onChange={(e) => {
              setSemester(e.target.value);
              setCycle("");
            }}
          >
            <option value="">Choose your semester</option>

            {[1, 2, 3, 4, 5, 6, 7, 8].map((sem) => (
              <option key={sem} value={sem}>
                Semester {sem}
              </option>
            ))}
          </select>
        </label>

        {branch === "CS (DS)" && (
          <label>
            Select Curriculum

            <select
              style={inputStyle}
              value={source}
              onChange={(e) => setSource(e.target.value)}
            >
              <option value="official">
                Batch 2026–2030
              </option>

              <option value="reference">
                Reference syllabus
              </option>
            </select>
          </label>
        )}

        {firstYear && (
          <label>
            Select Cycle

            <select
              style={inputStyle}
              value={cycle}
              onChange={(e) => setCycle(e.target.value)}
            >
              <option value="">Choose your cycle</option>

              <option value="Physics Cycle">
                Physics Cycle
              </option>

              <option value="Chemistry Cycle">
                Chemistry Cycle
              </option>
            </select>
          </label>
        )}
      </div>

      {!ready && (
        <div
          style={{
            textAlign: "center",
            padding: "60px 20px",
            color: "#64748b",
          }}
        >
          <div style={{ fontSize: "42px" }}>🎓</div>

          <p>
            {branch && semester && firstYear && !cycle
              ? "Select your cycle to view subjects."
              : "Select your branch and semester to view subjects."}
          </p>
        </div>
      )}

      {ready && (
        <>
          {!official && (
            <p>
              Reference syllabus — academic batch not verified.
            </p>
          )}

          {subjects.length > 0 ? (
            <SemesterPlanner
              key={`${branch}-${semester}-${cycle}-${source}`}
              subjects={subjects}
              patterns={patterns}
            />
          ) : (
            <p>
              Subject information is not available for
              this selection yet.
            </p>
          )}
        </>
      )}
    </div>
  );
}

export default GpaPredictor;
