import { useState } from "react";
import "./AttendanceCalculator.css";

function AttendanceCalculator() {
  const [mode, setMode] = useState("percentage");
  const [percentage, setPercentage] = useState("");
  const [total, setTotal] = useState("");
  const [attended, setAttended] = useState("");
  const [missed, setMissed] = useState("0");

  const t = Number(total);
  const p = Number(percentage);
  const m = Number(missed);

  const a =
    mode === "percentage"
      ? Math.round((p / 100) * t)
      : Number(attended);

  const valid =
    total !== "" &&
    Number.isSafeInteger(t) &&
    t > 0 &&
    missed !== "" &&
    Number.isSafeInteger(m) &&
    m >= 0 &&
    Number.isSafeInteger(t + m) &&
    (mode === "percentage"
      ? percentage !== "" && p >= 0 && p <= 100
      : attended !== "" &&
        Number.isSafeInteger(a) &&
        a >= 0 &&
        a <= t);

  const newPercentage = valid
    ? (a / (t + m)) * 100
    : 0;

  const currentPercentage = valid
    ? (a / t) * 100
    : 0;

  const requiredClasses = valid
    ? Math.max(0, 3 * (t + m) - 4 * a)
    : 0;

  const meetsTarget =
    valid && 4 * a >= 3 * (t + m);

  const gaugeColor = meetsTarget
    ? "#059669"
    : "#d97706";

  function blockNegativeKey(e) {
    if (e.key === "-" || e.key === "e" || e.key === "E") {
      e.preventDefault();
    }
  }

  function handleChange(setter, max) {
    return (e) => {
      const value = e.target.value;
      if (value === "") {
        setter("");
        return;
      }
      const num = Number(value);
      if (num >= 0 && (max === undefined || num <= max)) {
        setter(value);
      }
    };
  }

  function reset() {
    setPercentage("");
    setTotal("");
    setAttended("");
    setMissed("0");
    setMode("percentage");
  }

  return (
    <main className="attendance-page">
      <div className="attendance-heading">
        <h1>Attendance Calculator</h1>

        <p>
          Understand your attendance and plan how
          to reach the 75% target.
        </p>
      </div>

      <div className="attendance-layout">
        <div className="attendance-form">
          <div className="attendance-form-header">
            <h2>Attendance Details</h2>

            <button
              className="attendance-reset"
              onClick={reset}
            >
              Reset
            </button>
          </div>

          <label>Input Method</label>

          <div className="attendance-mode">
            <button
              className={
                mode === "percentage" ? "selected" : ""
              }
              onClick={() => setMode("percentage")}
            >
              Percentage
            </button>

            <button
              className={
                mode === "exact" ? "selected" : ""
              }
              onClick={() => setMode("exact")}
            >
              Exact Classes
            </button>
          </div>

          {mode === "percentage" && (
            <label className="attendance-field">
              Current Attendance (%)

              <input
                type="number"
                min="0"
                max="100"
                step="any"
                placeholder="Enter percentage"
                value={percentage}
                onKeyDown={blockNegativeKey}
                onChange={handleChange(setPercentage, 100)}
              />
            </label>
          )}

          <label className="attendance-field">
            Total Classes Conducted

            <input
              type="number"
              min="1"
              placeholder="Total classes"
              value={total}
              onKeyDown={blockNegativeKey}
              onChange={handleChange(setTotal)}
            />
          </label>

          {mode === "exact" && (
            <label className="attendance-field">
              Classes Attended

              <input
                type="number"
                min="0"
                max={t || undefined}
                placeholder="Classes attended"
                value={attended}
                onKeyDown={blockNegativeKey}
                onChange={handleChange(setAttended, t || undefined)}
              />
            </label>
          )}

          <label className="attendance-field">
            Classes You Plan to Miss

            <input
              type="number"
              min="0"
              value={missed}
              onKeyDown={blockNegativeKey}
              onChange={handleChange(setMissed)}
            />
          </label>

          <div className="attendance-note">
            No ERP login required. All calculations
            happen in your browser.
          </div>
        </div>

        <div className="attendance-results">
          <div className="attendance-overview">
            <h2>Projected Attendance</h2>

            <div
              className="attendance-gauge"
              style={{
                "--progress":
                  `${valid ? newPercentage : 0}%`,
                "--gauge-color":
                  valid ? gaugeColor : "#cbd5e1",
              }}
            >
              <div className="attendance-gauge-inner">
                <strong>
                  {valid
                    ? `${newPercentage.toFixed(2)}%`
                    : "—"}
                </strong>

                <span>After missed classes</span>
              </div>
            </div>

            {valid && (
              <>
                <div
                  className={
                    meetsTarget
                      ? "attendance-status good"
                      : "attendance-status warning"
                  }
                >
                  {meetsTarget
                    ? "75% target satisfied"
                    : "Below 75% target"}
                </div>

                <div className="attendance-stats">
                  <div>
                    <span>Current</span>

                    <strong>
                      {currentPercentage.toFixed(2)}%
                    </strong>
                  </div>

                  <div>
                    <span>Classes missed</span>
                    <strong>{m}</strong>
                  </div>
                </div>
              </>
            )}

            {!valid && (
              <p>
                Enter valid attendance details
                to see your results.
              </p>
            )}
          </div>

          <div className="attendance-recovery">
            <h2>Recovery Plan</h2>

            <div className="recovery-number">
              {valid ? requiredClasses : "—"}
            </div>

            <p>
              {valid
                ? requiredClasses === 0
                  ? "You already meet the 75% target."
                  : "Consecutive classes to attend to reach 75%."
                : "Your recovery estimate will appear here."}
            </p>
          </div>

          {valid && (
            <p className="attendance-disclaimer">
              {mode === "percentage"
                ? `Estimated attended classes: ${a}/${t}. Rounded percentages may affect accuracy.`
                : `Attended classes: ${a}/${t}.`}
              {" "}Recovery assumes you attend all
              required upcoming classes.
            </p>
          )}
        </div>
      </div>
    </main>
  );
}

export default AttendanceCalculator;