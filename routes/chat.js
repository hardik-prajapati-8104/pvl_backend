const express = require("express");
const router = express.Router();
const { GoogleGenerativeAI } = require("@google/generative-ai");
const pool = require("../config/db"); 
const genAI = new GoogleGenerativeAI(process.env.GEMINI_API_KEY);
router.post("/register-email", async (req, res) => {
    try {
      const { email, newsletter } = req.body;
      if (!email) {
        return res.status(400).json({ error: "Email is required" });
      }
  
      console.log("📩 Received email:", email, "Newsletter:", newsletter);
  
      await pool.query(
        "INSERT INTO chat_users (email, newsletter) VALUES (?, ?)",
        [email, newsletter ? 1 : 0]
      );
  
      res.status(201).json({ success: true, message: "Email registered" });
    } catch (err) {
      console.error("❌ Error saving email:", err);
      res.status(500).json({ error: "Server error", details: err.message });
    }
  });
  
router.post("/send-message", async (req, res) => {
  const { message } = req.body;

  if (!message) {
    return res.status(400).json({ error: "Message is required" });
  }

  try {
    const model = genAI.getGenerativeModel({ model: "gemini-1.5-flash" });

    const result = await model.generateContent([
      "You are a travel assistant. Be helpful and friendly.",
      message,
    ]);

    res.json({ reply: result.response.text() });
  } catch (error) {
    console.error("AI error:", error);
    res.json({ reply: "⚠️ Sorry, I couldn’t generate a response right now." });
  }
});
module.exports = router;