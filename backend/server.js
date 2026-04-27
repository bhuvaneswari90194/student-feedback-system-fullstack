const express = require("express");
const cors = require("cors");

const app = express();

app.use(cors());
app.use(express.json());

// test route
app.get("/", (req, res) => {
  res.send("Server is running");
});

// routes
const feedbackRoutes = require("./feedbackRoutes");
app.use("/api/feedback", feedbackRoutes);

// START SERVER
app.listen(5000, () => {
  console.log("🚀 Server running on http://localhost:5000");
});