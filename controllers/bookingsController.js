const pool = require("../config/db");

// 🔹 Get recent bookings (latest 5, excluding paid)
exports.getBookings = async (req, res) => {
  try {
    const [rows] = await pool.query(
      `SELECT id, user_name, package_name, amount, status, created_at 
       FROM bookings 
       WHERE status != 'paid' 
       ORDER BY created_at DESC 
       LIMIT 5`
    );
    res.json(rows);
  } catch (err) {
    console.error("Error fetching bookings:", err);
    res.status(500).json({ error: err.message });
  }
};

// 🔹 Create booking
exports.createBooking = async (req, res) => {
  const { user_name, package_name, amount, status } = req.body;

  if (!user_name || !package_name || !amount) {
    return res.status(400).json({ error: "Missing required fields" });
  }

  try {
    const [result] = await pool.query(
      "INSERT INTO bookings (user_name, package_name, amount, status) VALUES (?, ?, ?, ?)",
      [user_name, package_name, amount, status || "pending"]
    );

    res.json({
      message: "Booking created successfully",
      bookingId: result.insertId,
    });
  } catch (err) {
    console.error("Error creating booking:", err);
    res.status(500).json({ error: err.message });
  }
};

// 🔹 Update booking status
exports.updateBooking = async (req, res) => {
  const { id } = req.params;
  const { status } = req.body;

  if (!status) {
    return res.status(400).json({ error: "Status is required" });
  }

  try {
    await pool.query("UPDATE bookings SET status = ? WHERE id = ?", [status, id]);
    res.json({ message: "Booking updated successfully" });
  } catch (err) {
    console.error("Error updating booking:", err);
    res.status(500).json({ error: err.message });
  }
};

// 🔹 Get total earnings
exports.getEarnings = async (req, res) => {
  try {
    const [rows] = await pool.query(
      "SELECT IFNULL(SUM(amount), 0) AS total_earnings FROM bookings WHERE status = 'paid'"
    );
    res.json(rows[0]); // { total_earnings: 12000 }
  } catch (err) {
    console.error("Error fetching earnings:", err);
    res.status(500).json({ error: err.message });
  }
};
