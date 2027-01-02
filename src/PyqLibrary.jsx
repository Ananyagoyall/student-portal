import { API_BASE_URL } from "./api";
import { useState, useEffect } from "react";
import localPapers from "./data/pyqs.json";
import PyqUpload from "./PyqUpload";
import "./PyqLibrary.css";

function PyqLibrary() {
  const [search, setSearch] = useState("");
  const [branch, setBranch] = useState("");
  const [semester, setSemester] = useState("");
  const [year, setYear] = useState("");
  const [type, setType] = useState("");
  const [approvedPapers, setApprovedPapers] = useState([]);

  // Fetch approved papers from backend
  useEffect(() => {
    if (!API_BASE_URL) return;

    fetch(`${API_BASE_URL}/api/papers`)
      .then((res) => {
        if (!res.ok) {
          throw new Error("Failed to load papers");
        }
        return res.json();
      })
      .then((data) => {
        setApprovedPapers(
          data.map((paper) => ({
            ...paper,
            id: `db-${paper.id}`,
            previewUrl: `${API_BASE_URL}/api/papers/${paper.id}/file`,
            downloadUrl: `${API_BASE_URL}/api/papers/${paper.id}/file?download=1`
          }))
        );
      })
      .catch(console.error);
  }, []);

  const papers = [
    ...approvedPapers,
    ...localPapers.filter(
      (paper) =>
        import.meta.env.DEV ||
        paper.file !== "pyqs/test-paper.pdf"
    )
  ];

  const branches = [
    ...new Set(
      papers.map((paper) => paper.branch).filter(Boolean)
    )
  ];

  const filteredPapers = papers.filter((paper) => {
    return (
      paper.subject.toLowerCase().includes(search.toLowerCase()) &&
      (!branch || paper.branch === branch) &&
      (!semester || paper.semester === Number(semester)) &&
      (!year || paper.year === Number(year)) &&
      (!type || paper.type === type)
    );
  });

  function resetFilters() {
    setSearch("");
    setBranch("");
    setSemester("");
    setYear("");
    setType("");
  }

  return (
    <div className="pyq-library">

      <div className="pyq-header">
        <h1>PYQ Library</h1>
        <p>
          Prepare smarter with previous-year question papers.
        </p>
      </div>

      <div className="pyq-filters">

        <input
          className="pyq-search"
          type="text"
          aria-label="Search subjects"
          placeholder="Search for a subject..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
        />

        <div className="pyq-filter-grid">

          <select
            aria-label="Branch"
            value={branch}
            onChange={(e) => setBranch(e.target.value)}
          >
            <option value="">All Branches</option>

            {branches.map((b) => (
              <option key={b} value={b}>
                {b}
              </option>
            ))}
          </select>

          <select
            aria-label="Semester"
            value={semester}
            onChange={(e) => setSemester(e.target.value)}
          >
            <option value="">All Semesters</option>

            {[1, 2, 3, 4, 5, 6, 7, 8].map((sem) => (
              <option key={sem} value={sem}>
                Semester {sem}
              </option>
            ))}
          </select>

          <select
            aria-label="Exam year"
            value={year}
            onChange={(e) => setYear(e.target.value)}
          >
            <option value="">All Years</option>

            {[2026, 2025, 2024, 2023, 2022, 2021].map((y) => (
              <option key={y} value={y}>
                {y}
              </option>
            ))}
          </select>

          <select
            aria-label="Exam type"
            value={type}
            onChange={(e) => setType(e.target.value)}
          >
            <option value="">All Exam Types</option>
            <option value="Mid Semester">Mid Semester</option>
            <option value="End Semester">End Semester</option>
          </select>

        </div>

        <button
          className="pyq-reset"
          onClick={resetFilters}
        >
          Reset Filters
        </button>

      </div>

      <details className="pyq-contribute" style={{ marginTop: 0, marginBottom: "24px", padding: "20px" }}>

        <summary style={{ cursor: "pointer", fontSize: "1.2rem", fontWeight: 700 }}>＋ Contribute a Question Paper</summary>

        <PyqUpload />

      </details>

      <p className="pyq-count">
        Showing {filteredPapers.length} question paper records
      </p>

      <div className="pyq-grid">

        {filteredPapers.map((paper) => (
          <div className="pyq-card" key={paper.id}>

            <div className="pyq-icon">📄</div>

            <span className="pyq-tag">
              {paper.type}
            </span>

            <h3>{paper.subject}</h3>

            <p>
              Semester {paper.semester} • {paper.year}
            </p>

            <p>
              {paper.branch || "Branch not verified"}
            </p>

            {paper.file || paper.previewUrl ? (
              <div className="pyq-actions">

                <a
                  className="pyq-preview"
                  href={
                    paper.previewUrl ||
                    `${import.meta.env.BASE_URL}${paper.file}`
                  }
                  target="_blank"
                  rel="noopener noreferrer"
                >
                  Preview
                </a>

                <a
                  className="pyq-download"
                  href={
                    paper.downloadUrl ||
                    `${import.meta.env.BASE_URL}${paper.file}`
                  }
                  download
                >
                  Download
                </a>

              </div>
            ) : paper.sourceUrl ? (
              <div className="pyq-actions">
                <a
                  className="pyq-preview"
                  href={paper.sourceUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                >
                  Find on DSU Hub
                </a>
              </div>
            ) : (
              <p className="pyq-status">
                PDF not added yet
              </p>
            )}

          </div>
        ))}

      </div>

      {filteredPapers.length === 0 && (
        <div className="pyq-empty">
          <h3>No papers found</h3>
          <p>Try changing your search or filters.</p>
        </div>
      )}

    </div>
  );
}

export default PyqLibrary;