const express = require("express");
const router = express.Router();
const enquiriesController = require("../controllers/enquiriesController");

// ✅ Get the latest 5 enquiries
router.get("/", enquiriesController.getEnquiries);

// ✅ Create a new enquiry
router.post("/", enquiriesController.createEnquiry);

// ✅ Update enquiry (status + reply in one route)
router.patch("/:id", enquiriesController.updateEnquiry);

module.exports = router;
