import { API_BASE_URL } from "./api";
import { useState } from "react";

function PyqUpload() {
  const [message, setMessage] = useState("");
  const [uploading, setUploading] = useState(false);

  const branches = [
    "CSE",
    "Data Science",
    "AIML",
    "Cyber Security",
    "AI & Data Science",
    "AI & Robotics",
    "CST",
    "ECE",
    "Mechanical Engineering",
    "Aerospace Engineering",
    "All Branches"
  ];

  const currentYear = new Date().getFullYear();

  const years = Array.from(
    { length: currentYear - 2021 + 1 },
    (_, index) => currentYear - index
  );

  async function handleUpload(e) {
    e.preventDefault();

    const form = e.currentTarget;
    const formData = new FormData(form);
    const file = formData.get("file");

    if (!file || file.size > 5 * 1024 * 1024) {
      setMessage("Please select a PDF smaller than 5 MB.");
      return;
    }

    setUploading(true);
    setMessage("Uploading paper...");

    try {
      const response = await fetch(
        `${API_BASE_URL}/api/papers`,
        {
          method: "POST",
          body: formData
        }
      );

      const result = await response.json();

      setMessage(result.message);

      if (response.ok) {
        form.reset();
      }

    } catch (error) {
      setMessage("Upload failed. Check if your backend is running.");
    } finally {
      setUploading(false);
    }
  }

  // Enable uploads only during local development
  if (!API_BASE_URL) {
  return (
    <div className="pyq-contribution">

      <h3>Contribute a Question Paper</h3>

      <p>
        Help your classmates by suggesting question
        papers from authorized public sources.
      </p>

      <a
        className="pyq-contribute-button"
        href="https://github.com/Ananyagoyall/student-portal/issues/new?template=pyq-submission.yml"
        target="_blank"
        rel="noopener noreferrer"
      >
        Contribute a Paper →
      </a>

      <p>
        A GitHub account is required. Submissions
        are public and reviewed before being added.
      </p>

    </div>
  );
}

  return (
    <form className="pyq-upload-form" onSubmit={handleUpload}>

      <label>Subject Name</label>
      <input
        name="subject"
        placeholder="e.g. Data Structures"
        maxLength={100}
        required
      />

      <label>Branch</label>
      <select name="branch" defaultValue="" required>
        <option value="" disabled>Select Branch</option>

        {branches.map((branch) => (
          <option key={branch} value={branch}>
            {branch}
          </option>
        ))}
      </select>

      <label>Semester</label>
      <select name="semester" defaultValue="" required>
        <option value="" disabled>Select Semester</option>

        {[1, 2, 3, 4, 5, 6, 7, 8].map((sem) => (
          <option key={sem} value={sem}>
            Semester {sem}
          </option>
        ))}
      </select>

      <label>Exam Year</label>
      <select name="year" defaultValue="" required>
        <option value="" disabled>Select Year</option>

        {years.map((year) => (
          <option key={year} value={year}>
            {year}
          </option>
        ))}
      </select>

      <label>Exam Type</label>
      <select name="type" defaultValue="" required>
        <option value="" disabled>Select Exam Type</option>
        <option value="Mid Semester">Mid Semester</option>
        <option value="End Semester">End Semester</option>
      </select>

      <label>Upload PDF (Maximum 5 MB)</label>
      <input
        type="file"
        name="file"
        accept=".pdf,application/pdf"
        required
      />

      <label className="pyq-permission">
        <input
          type="checkbox"
          name="permission"
          value="yes"
          required
        />
        <span>
  I have permission to share this question paper.
</span>
      </label>

      <button
        type="submit"
        className="pyq-upload-button"
        disabled={uploading}
      >
        {uploading ? "Uploading..." : "Submit for Approval"}
      </button>

      {message && (
        <p role="status">{message}</p>
      )}

    </form>
  );
}

export default PyqUpload;