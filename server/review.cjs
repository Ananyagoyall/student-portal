const path = require("path");
const sqlite = require("node:sqlite");

const Database = sqlite.Database || sqlite.DatabaseSync;

const db = new Database(
  path.join(__dirname, "pyqs.sqlite")
);

const action = process.argv[2];
const id = Number(process.argv[3]);

// Show pending papers
if (action === "list") {
  const papers = db.prepare(`
    SELECT *
    FROM papers
    WHERE status = 'pending'
  `).all();

  console.table(papers);
}

// Approve or reject a paper
else if (
  ["approve", "reject"].includes(action) &&
  Number.isInteger(id) &&
  id > 0
) {
  const status = action === "approve"
    ? "approved"
    : "rejected";

  const result = db.prepare(`
    UPDATE papers
    SET status = ?
    WHERE id = ? AND status = 'pending'
  `).run(status, id);

  if (Number(result.changes) > 0) {
    console.log(`Paper ${id} has been ${status}!`);
  } else {
    console.log("No matching pending paper found.");
  }
}

else {
  console.log("Use: list, approve ID, or reject ID");
}

db.close();