const db = require("./db");

// insert feedback
exports.addFeedback = (req, res) => {
    const { studentName, subject, rating, comments } = req.body;

    const sql = `
        INSERT INTO feedback (student_name, subject, rating, comments)
        VALUES (?, ?, ?, ?)
    `;

    db.query(sql, [studentName, subject, rating, comments], (err, result) => {
        if (err) {
            console.log(err);
            return res.status(500).json({ error: "Database error" });
        }

        res.json({ message: "✅ Feedback saved" });
    });
};