const express = require("express");
const router = express.Router();   // ✅ THIS WAS MISSING
const db = require("./db");

// ================= INSERT FEEDBACK =================
router.post("/submit", (req, res) => {
  console.log("BODY:", req.body);

  const { studentName, subject, rating, comments } = req.body;

  const sql =
    "INSERT INTO feedback (student_name, subject, rating, comments) VALUES (?, ?, ?, ?)";

  db.query(sql, [studentName, subject, rating, comments], (err, result) => {
    if (err) {
      console.log("DB ERROR:", err);
      return res.status(500).json(err);
    }

    console.log("INSERTED SUCCESS");
    res.json({ message: "Inserted" });
  });
});

// ================= GET FEEDBACK =================
router.get("/", (req, res) => {
  db.query("SELECT * FROM feedback", (err, result) => {
    if (err) {
      console.log("FETCH ERROR:", err);
      return res.status(500).json(err);
    }

    res.json(result);
  });
});

module.exports = router;   // ✅ ALSO REQUIRED