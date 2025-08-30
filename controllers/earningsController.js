const pool = require("../config/db");

// Get total earnings from paid bookings
exports.getEarnings = async (req, res) => {
  try {
    const [rows] = await pool.query("SELECT SUM(amount) as totalEarnings FROM bookings WHERE status='paid'");
    res.json(rows[0]);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};
