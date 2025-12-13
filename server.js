const express = require("express");
const path = require("path");
const pool = require("./config/database");

const app = express();
const PORT = 3000;

// Middleware
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// Static files
app.use(express.static(path.join(__dirname, "public")));

// Routes API
const projectRoutes = require("./routes/projectroutes");
app.use("/api/projects", projectRoutes);

// Run server
app.listen(PORT, () => {
    console.log(`Server running at http://localhost:${PORT}`);
});

app.get("/projects", async (req, res) => {
  try {
    const result = await pool.query("SELECT * FROM projects ORDER BY created_at DESC");
    res.json(result.rows);
  } catch (err) {
    console.error(err);
    res.status(500).send("Server error");
  }
});