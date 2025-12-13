const { Pool } = require("pg");

const pool = new Pool({
  user: "postgres",        // username postgres
  host: "localhost",
  database: "personal_web", // nama database
  password: "Craft279",
  port: 5432
});

// test koneksi
pool.connect((err) => {
  if (err) {
    console.error("❌ Database connection failed", err);
  } else {
    console.log("✅ PostgreSQL connected");
  }
});

module.exports = pool;