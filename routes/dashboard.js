const express = require("express");
const router = express.Router();
const pool = require("../config/db");

// Recent Bookings (latest 10)
router.get("/bookings/recent", async (req, res) => {
  try {
    const [rows] = await pool.query(
      "SELECT id, customer_name, package_name, amount, status, created_at FROM bookings ORDER BY created_at DESC LIMIT 10"
    );
    res.json(rows);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "Error fetching recent bookings" });
  }
});

// Earnings (sum of paid bookings)
router.get("/earnings", async (req, res) => {
    try {
      const [rows] = await pool.query(
        "SELECT IFNULL(SUM(amount),0) AS total_earnings FROM bookings WHERE status='paid'"
      );
      res.json(rows[0]);
    } catch (err) {
      console.error(err);
      res.status(500).json({ error: "Error fetching earnings" });
    }
  });
  

// Recent Enquiries (latest 10)
router.get("/enquiries/recent", async (req, res) => {
  try {
    const [rows] = await pool.query(
      "SELECT id, name, email, message, status, created_at FROM enquiries ORDER BY created_at DESC LIMIT 10"
    );
    res.json(rows);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "Error fetching recent enquiries" });
  }
});

module.exports = router;
