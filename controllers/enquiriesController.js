const pool = require("../config/db");
const nodemailer = require("nodemailer");

// Helper to fetch config from DB
async function getConfig(key) {
  const [rows] = await pool.query(
    "SELECT config_value FROM configurations WHERE config_key = ?",
    [key]
  );
  if (!rows.length) return null;
  try {
    return JSON.parse(rows[0].config_value);
  } catch {
    return rows[0].config_value;
  }
}

// ✅ Get latest 5 enquiries
const getEnquiries = async (req, res) => {
  try {
    const [rows] = await pool.query(
      "SELECT * FROM enquiries ORDER BY created_at DESC LIMIT 5"
    );
    res.json(rows);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "Failed to fetch enquiries" });
  }
};

// ✅ Create enquiry
const createEnquiry = async (req, res) => {
  const { name, email, message } = req.body;
  if (!name || !email || !message) {
    return res.status(400).json({ error: "All fields are required" });
  }
  try {
    await pool.query(
      "INSERT INTO enquiries (name, email, message, status) VALUES (?, ?, ?, 'new')",
      [name, email, message]
    );
    res.json({ message: "Enquiry submitted successfully" });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "Failed to submit enquiry" });
  }
};

// ✅ Update enquiry and send reply dynamically using DB SMTP
const updateEnquiry = async (req, res) => {
  const { id } = req.params;
  const { status, reply } = req.body;
  if (!id) return res.status(400).json({ error: "Enquiry ID required" });

  try {
    const [rows] = await pool.query("SELECT * FROM enquiries WHERE id = ?", [id]);
    if (!rows.length) return res.status(404).json({ error: "Enquiry not found" });

    const enquiry = rows[0];

    // Update status & reply in DB
    await pool.query(
      "UPDATE enquiries SET status = ?, reply = ? WHERE id = ?",
      [status || "resolved", reply || null, id]
    );

    if (reply) {
      // Fetch SMTP credentials dynamically from DB
      const smtpUser = await getConfig("SMTP_USER");
      const smtpPass = await getConfig("SMTP_PASS");

      const transporter = nodemailer.createTransport({
        service: "gmail",
        auth: { user: smtpUser, pass: smtpPass },
      });

      await transporter.sendMail({
        from: smtpUser,
        to: enquiry.email,
        subject: `Reply to Your Enquiry - PVL Tourism`,
        html: `<p>Hello <b>${enquiry.name}</b>,</p><p>${reply}</p><p>Thanks,<br/>PVL Tourism Team</p>`,
      });
    }

    res.json({ message: "Enquiry updated & email sent" });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "Failed to update enquiry" });
  }
};

module.exports = { getEnquiries, createEnquiry, updateEnquiry };
