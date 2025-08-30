const Booking = require('../models/bookingModel');
const Package = require('../models/packageModel');
const Review = require('../models/reviewModel');

exports.getBookingStats = async (req, res) => {
  try {
    const totalBookings = await Booking.countDocuments();
    const totalTours = await Booking.countDocuments({ type: 'tour' });
    const totalFlights = await Booking.countDocuments({ type: 'flight' });
    const totalHotels = await Booking.countDocuments({ type: 'hotel' });

    res.json({ totalBookings, totalTours, totalFlights, totalHotels });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};

exports.getTopPackages = async (req, res) => {
  try {
    const packages = await Package.find().sort({ bookings: -1 }).limit(5);
    res.json(packages);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};

exports.getRecentReviews = async (req, res) => {
  try {
    const reviews = await Review.find().sort({ createdAt: -1 }).limit(5);
    res.json(reviews);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};
