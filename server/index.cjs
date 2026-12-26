const multer = require("multer");
const fs = require("fs");
const { randomUUID } = require("crypto");
const express = require("express");
const path = require("path");
const sqlite = require("node:sqlite");

const Database = sqlite.Database || sqlite.DatabaseSync;

const app = express();
const PORT = 3001;

app.use(express.json());
// Allow our local React website to access the backend
app.use((req, res, next) => {
  const origin = req.headers.origin;

  const allowedOrigins = [
    "http://localhost:5173",
    "http://127.0.0.1:5173"
  ];

  if (origin && !allowedOrigins.includes(origin)) {
    return res.status(403).json({
      message: "Origin not allowed"
    });
  }

  if (origin) {
    res.setHeader("Access-Control-Allow-Origin", origin);
    res.vary("Origin");
  }

  next();
});
// Connect to the database
const db = new Database(
  path.join(__dirname, "pyqs.sqlite")
);

// Create question papers table
db.exec(`
  CREATE TABLE IF NOT EXISTS papers (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    subject TEXT NOT NULL,
    branch TEXT NOT NULL,
    semester INTEGER NOT NULL CHECK (semester BETWEEN 1 AND 8),
    year INTEGER NOT NULL,
    type TEXT NOT NULL CHECK (
      type IN ('Mid Semester', 'End Semester')
    ),
    file_name TEXT NOT NULL UNIQUE,
    status TEXT NOT NULL DEFAULT 'pending' CHECK (
      status IN ('pending', 'approved', 'rejected')
    )
  )
`);

console.log("Database connected successfully!");

// Health check API
app.get("/api/health", (req, res) => {
  res.json({
    message: "Student Portal Backend is working!"
  });
});

// Get approved question papers
app.get("/api/papers", (req, res) => {
  const papers = db.prepare(`
    SELECT id, subject, branch, semester, year, type
    FROM papers
    WHERE status = 'approved'
    ORDER BY id DESC
  `).all();

  res.json(papers);
});
// Create private upload folder
const uploadFolder = path.join(__dirname, "uploads");

fs.mkdirSync(uploadFolder, { recursive: true });

// Configure file uploads
const upload = multer({
  storage: multer.memoryStorage(),
  limits: {
    fileSize: 5 * 1024 * 1024,
    files: 1,
    fields: 6,
    fieldSize: 256
  }
}).single("file");

// Upload question paper
app.post("/api/papers", (req, res) => {
  upload(req, res, (error) => {

    if (error) {
      return res.status(400).json({
        message: "Upload failed. Maximum file size is 5 MB."
      });
    }

    const {
      subject,
      branch,
      semester,
      year,
      type,
      permission
    } = req.body || {};

    // Validate paper details
    if (
      typeof subject !== "string" ||
      !subject.trim() ||
      typeof branch !== "string" ||
      !branch.trim() ||
      !Number.isInteger(Number(semester)) ||
      Number(semester) < 1 ||
      Number(semester) > 8 ||
      !Number.isInteger(Number(year)) ||
      Number(year) < 2021 ||
      Number(year) > new Date().getFullYear() ||
      !["Mid Semester", "End Semester"].includes(type)
    ) {
      return res.status(400).json({
        message: "Please enter valid paper details."
      });
    }

    if (permission !== "yes") {
      return res.status(400).json({
        message: "Please confirm you have permission to share this paper."
      });
    }

    // Check PDF file
    if (
      !req.file ||
      req.file.mimetype !== "application/pdf" ||
      req.file.buffer.subarray(0, 5).toString() !== "%PDF-"
    ) {
      return res.status(400).json({
        message: "Please upload a PDF file."
      });
    }

    const fileName = `${randomUUID()}.pdf`;
    const filePath = path.join(uploadFolder, fileName);

    try {
      // Save PDF
      fs.writeFileSync(filePath, req.file.buffer);

      // Save details to database
      db.prepare(`
        INSERT INTO papers
        (subject, branch, semester, year, type, file_name, status)
        VALUES (?, ?, ?, ?, ?, ?, 'pending')
      `).run(
        subject.trim(),
        branch.trim(),
        Number(semester),
        Number(year),
        type,
        fileName
      );

      res.status(201).json({
        message: "Paper uploaded successfully! Awaiting approval."
      });

    } catch (error) {
      fs.rmSync(filePath, { force: true });

      res.status(500).json({
        message: "Unable to save the paper."
      });
    }
  });
});
// Open or download approved PDFs
app.get("/api/papers/:id/file", (req, res) => {
  const id = Number(req.params.id);

  if (!Number.isInteger(id) || id < 1) {
    return res.status(400).json({
      message: "Invalid paper ID"
    });
  }

  const paper = db.prepare(`
    SELECT file_name
    FROM papers
    WHERE id = ? AND status = 'approved'
  `).get(id);

  if (!paper || !/^[a-f0-9-]{36}\.pdf$/i.test(paper.file_name)) {
    return res.status(404).json({
      message: "Paper not found"
    });
  }

  const filePath = path.join(
    uploadFolder,
    paper.file_name
  );

  if (!fs.existsSync(filePath)) {
    return res.status(404).json({
      message: "PDF not found"
    });
  }

  res.setHeader("X-Content-Type-Options", "nosniff");
  res.type("application/pdf");

  if (req.query.download === "1") {
    return res.download(filePath, "question-paper.pdf");
  }

  res.sendFile(filePath);
});
// Start server
app.listen(PORT, "127.0.0.1", () => {
  console.log("Backend running on http://127.0.0.1:3001");
});