const mysql = require("mysql2");

const db = mysql.createConnection({
    host: "localhost",
    user: "root",
    password: "Bhuvanamysql.2007",   // ⚠️ put your MySQL password here
    database: "feedback_system"
});

db.connect((err) => {
    if (err) {
        console.log("❌ Connection failed:", err);
    } else {
        console.log("✅ MySQL Connected");
    }
});

module.exports = db;