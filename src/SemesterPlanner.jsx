
import { useState } from "react";

const grades = [
  { name: "O", min: 90, points: 10 },
  { name: "A+", min: 80, points: 9 },
  { name: "A", min: 70, points: 8 },
  { name: "B+", min: 60, points: 7 },
  { name: "B", min: 55, points: 6 },
  { name: "C", min: 50, points: 5 },
  { name: "P", min: 40, points: 4 },
  { name: "F", min: 0, points: 0 },
];

function validMark(value, max) {
  return (
    value !== undefined &&
    value !== "" &&
    Number.isFinite(Number(value)) &&
    Number(value) >= 0 &&
    Number(value) <= max
  );
}

function getGrade(total) {
  return grades.find(
    (grade) => total + 0.000000001 >= grade.min
  );
}

function MarkInput({ label, max, value, onChange }) {
  return (
    <label style={{ display: "block", marginBottom: "10px" }}>
      {label}

      <input
        type="number"
        step="any"
        min="0"
        max={max}
        value={value ?? ""}
        onChange={(e) => onChange(e.target.value)}
        style={{
          display: "block",
          width: "100%",
          padding: "10px",
          boxSizing: "border-box",
        }}
      />
    </label>
  );
}

function SemesterPlanner({ subjects, patterns }) {
  const [marks, setMarks] = useState({});

  function updateMarks(index, field, value) {
    setMarks((previous) => {
      const row = previous[index] || {};

      if (field === "elective") {
        return {
          ...previous,
          [index]: {
            elective: value,
            target: row.target || "O",
          },
        };
      }

      if (field === "pattern") {
        return {
          ...previous,
          [index]: {
            ...row,
            pattern: value,
            mse: "",
            cia: "",
          },
        };
      }

      return {
        ...previous,
        [index]: {
          ...row,
          [field]: value,
        },
      };
    });
  }

  const results = subjects.map((subject, index) => {
    const data = marks[index] || {};

    // Skill Enhancement is marked out of 100

    const isSkillEnhancement =
      /skill enhancement/i.test(subject.name);

    const examBased =
      subject.examBased && !isSkillEnhancement;

    const manualPattern =
      subject.manualPattern && !isSkillEnhancement;

    const pattern = isSkillEnhancement
      ? {
          ciaMax: 100,
          ciaWeight: 100,
          seeMax: 0,
        }
      : patterns[
          manualPattern ? data.pattern : subject.pattern
        ];

    const target =
      grades.find(
        (grade) => grade.name === (data.target || "O")
      ) || grades[0];

    const choiceNeeded = Boolean(
      subject.options?.length || subject.mooc
    );

    const choiceReady =
      !choiceNeeded ||
      (Boolean(data.elective) &&
        data.elective !== "__mooc__");

    const canEnter = Boolean(
      choiceReady &&
      pattern &&
      pattern.normalizationVerified !== false
    );

    let internal = null;
    let required = null;
    let predictedGrade = null;

    if (canEnter) {
      if (examBased) {
        const internalValid = pattern.combined
          ? validMark(data.cia, 60)
          : validMark(data.mse, 40) &&
            validMark(data.cia, pattern.ciaMax);

        if (internalValid) {
          internal = pattern.combined
            ? Number(data.cia)
            : (Number(data.mse) / 40) * pattern.mseWeight +
              (Number(data.cia) / pattern.ciaMax) *
                pattern.ciaWeight;

          required = Math.max(
            0,
            Math.ceil(
              (target.min - internal) * 2 - 0.000000001
            )
          );

          // Use the selected target grade for SGPA

          predictedGrade = target;
        }
      } else {
        if (validMark(data.cia, pattern.ciaMax)) {
          const total =
            (Number(data.cia) / pattern.ciaMax) * 100;

          predictedGrade = getGrade(total);
        }
      }
    }

    return {
      subject,
      data,
      pattern,
      internal,
      required,
      predictedGrade,
      choiceNeeded,
      choiceReady,
      canEnter,
      examBased,
      manualPattern,
      isSkillEnhancement,
    };
  });

  // Calculate SGPA using grade points and credits

  const totalCredits = subjects.reduce(
    (sum, subject) => sum + subject.credits,
    0
  );

  const totalGradePoints = results.reduce(
    (sum, result) =>
      sum +
      result.subject.credits *
        (result.predictedGrade?.points ?? 0),
    0
  );

  const completed = results.filter(
    (result) => result.predictedGrade !== null
  ).length;

  const allCompleted =
    completed === subjects.length && totalCredits > 0;

  const impossibleCount = results.filter(
    (result) =>
      result.required !== null && result.required > 80
  ).length;

  const sgpa = allCompleted
    ? (totalGradePoints / totalCredits).toFixed(2)
    : null;

  const selectStyle = {
    display: "block",
    width: "100%",
    padding: "10px",
    marginBottom: "15px",
  };

  return (
    <section style={{ marginTop: "30px" }}>
      <h2>Semester Subjects</h2>

      <p>Total Credits: {totalCredits}</p>

      {results.map((result, index) => {
        const {
          subject,
          data,
          pattern,
          internal,
          required,
          predictedGrade,
          choiceNeeded,
          choiceReady,
          canEnter,
          examBased,
          manualPattern,
          isSkillEnhancement,
        } = result;

        return (
          <div
            key={index}
            style={{
              border: "1px solid gray",
              borderRadius: "12px",
              padding: "20px",
              marginBottom: "20px",
            }}
          >
            <h3>{subject.name}</h3>

            <p>Credits: {subject.credits}</p>

            {choiceNeeded && (
              <label>
                Select Elective

                <select
                  style={selectStyle}
                  value={data.elective || ""}
                  onChange={(e) =>
                    updateMarks(index, "elective", e.target.value)
                  }
                >
                  <option value="">Choose elective</option>

                  {(subject.options || []).map((item) => (
                    <option key={item} value={item}>
                      {item}
                    </option>
                  ))}

                  {subject.mooc && (
                    <option value="__mooc__">MOOC</option>
                  )}
                </select>
              </label>
            )}

            {data.elective === "__mooc__" && (
              <p>MOOC marking scheme requires verification.</p>
            )}

            {choiceReady && manualPattern && (
              <label>
                Select Marking Pattern

                <select
                  style={selectStyle}
                  value={data.pattern || ""}
                  onChange={(e) =>
                    updateMarks(index, "pattern", e.target.value)
                  }
                >
                  <option value="">Choose marking pattern</option>

                  <option value="0">MSE 30 + CIA 30</option>

                  <option value="1">MSE 20 + CIA 40</option>

                  <option value="4">
                    MSE 30 + CIA scaled to 30
                  </option>

                  <option value="combined">
                    Total internal marks out of 60
                  </option>
                </select>
              </label>
            )}

            {choiceReady && !canEnter && (
              <p>
                {manualPattern && !data.pattern
                  ? "Select your marking pattern."
                  : "Marking scheme needs verification."}
              </p>
            )}

            {canEnter && (
              <>
                {examBased && !pattern.combined && (
                  <MarkInput
                    label="Mid-Sem Marks (out of 40)"
                    max={40}
                    value={data.mse}
                    onChange={(value) =>
                      updateMarks(index, "mse", value)
                    }
                  />
                )}

                <MarkInput
                  label={
                    isSkillEnhancement
                      ? "Skill Enhancement Marks (out of 100)"
                      : pattern.combined
                        ? "Total Internal Marks (out of 60)"
                        : examBased
                          ? `CIA Marks (out of ${pattern.ciaMax})`
                          : `Total Marks (out of ${pattern.ciaMax})`
                  }
                  max={pattern.ciaMax}
                  value={data.cia}
                  onChange={(value) =>
                    updateMarks(index, "cia", value)
                  }
                />

                {examBased && (
                  <>
                    <label>Select Target Grade</label>

                    <select
                      style={selectStyle}
                      value={data.target || "O"}
                      onChange={(e) =>
                        updateMarks(index, "target", e.target.value)
                      }
                    >
                      {grades
                        .filter((grade) => grade.name !== "F")
                        .map((grade) => (
                          <option
                            key={grade.name}
                            value={grade.name}
                          >
                            {grade.name}
                          </option>
                        ))}
                    </select>

                    {internal !== null && (
                      <p>
                        Internal Marks: {internal.toFixed(2)}/60
                      </p>
                    )}

                    {required !== null && (
                      <h3>
                        {required > 80
                          ? "Target grade is not achievable"
                          : `Required End-Sem: ${required}/80`}
                      </h3>
                    )}
                  </>
                )}

                {predictedGrade && (
                  <h3>
                    {examBased ? "Target Grade" : "Grade"}:
                    {" "}{predictedGrade.name}
                  </h3>
                )}
              </>
            )}
          </div>
        );
      })}

      <div
        style={{
          border: "1px solid gray",
          padding: "20px",
          borderRadius: "12px",
        }}
      >
        <h2>Target SGPA</h2>

        {allCompleted ? (
          <h1>{sgpa}/10</h1>
        ) : (
          <p>
            {completed}/{subjects.length} subjects completed.
            Enter marks for all subjects.
          </p>
        )}

        {impossibleCount > 0 && (
          <p style={{ color: "#fca5a5" }}>
            {impossibleCount} selected grade target(s) are not
            achievable with current internal marks.
            The target SGPA is hypothetical.
          </p>
        )}

        <p>
          Estimated SGPA if selected target grades are achieved.
          Official grading and passing rules require verification.
        </p>
      </div>
    </section>
  );
}

export default SemesterPlanner;
