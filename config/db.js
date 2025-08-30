const mysql = require("mysql2/promise"); // use promise API
require("dotenv").config();

const db = mysql.createPool({
  host: process.env.DB_HOST,
  user: process.env.DB_USER,
  password: process.env.DB_PASSWORD,
  database: process.env.DB_NAME,
  waitForConnections: true,
  connectionLimit: 10,
  queueLimit: 0,
});

// test connection once
(async () => {
  try {
    const conn = await db.getConnection();
    console.log("✅ Connected to MySQL DB!");
    conn.release();
  } catch (err) {
    console.error("❌ DB connection failed:", err.message);
  }
})();

module.exports = db;
