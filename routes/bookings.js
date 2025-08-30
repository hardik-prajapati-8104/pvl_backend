const express = require("express");
const router = express.Router();
const { getBookings, createBooking, updateBooking } = require("../controllers/bookingsController");
const bookingController = require("../controllers/bookingsController");
// GET latest bookings
router.get("/", getBookings);

// CREATE new booking
router.post("/", createBooking);

// UPDATE booking status
router.put("/:id", updateBooking);
router.get("/earnings", bookingController.getEarnings);

router.post("/", async (req, res) => {
    const { user_name, package_name, amount, status } = req.body;
    try {
      await pool.query(
        "INSERT INTO bookings (user_name, package_name, amount, status) VALUES (?, ?, ?, ?)",
        [user_name, package_name, amount, status]
      );
      res.json({ message: "Booking added successfully" });
    } catch (err) {
      res.status(500).json({ error: err.message });
    }
  });
  
module.exports = router;
