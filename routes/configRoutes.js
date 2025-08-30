const express = require("express");
const router = express.Router();
const pool = require("../config/db"); // your MySQL pool

// GET /api/config or /api/config?key=KeyName
router.get("/", async (req, res) => {
  try {
    const key = req.query.key;

    let query = "SELECT config_key, config_value FROM configurations";
    const params = [];

    if (key) {
      query += " WHERE config_key = ?";
      params.push(key);
    }

    const [rows] = await pool.query(query, params);

    if (key && rows.length === 0) {
      return res.status(404).json({ error: "Key not found" });
    }

    // Parse JSON values if stored as JSON
    const parsedRows = rows.map((row) => {
      try {
        return { ...row, config_value: JSON.parse(row.config_value) };
      } catch {
        return row;
      }
    });

    if (key) return res.json(parsedRows[0]);
    res.json(parsedRows);
  } catch (err) {
    console.error("GET /api/config error:", err);
    res.status(500).json({ error: "Server error while fetching configs" });
  }
});

// POST /api/config
// Add new configuration
router.post("/", async (req, res) => {
  try {
    const { config_key, config_value } = req.body;

    if (!config_key || config_value === undefined) {
      return res.status(400).json({ error: "Key and value are required" });
    }

    const valueToStore =
      typeof config_value === "object" ? JSON.stringify(config_value) : config_value;

    await pool.query(
      "INSERT INTO configurations (config_key, config_value) VALUES (?, ?)",
      [config_key, valueToStore]
    );

    res.json({ message: "Configuration added successfully" });
  } catch (err) {
    console.error("POST /api/config error:", err);
    res.status(500).json({ error: "Failed to add configuration" });
  }
});

// PUT /api/config/:key
// Update existing configuration by key
router.put("/:key", async (req, res) => {
  try {
    const { key } = req.params;
    const { config_value, status } = req.body;

    if (config_value === undefined) {
      return res.status(400).json({ error: "Value is required" });
    }

    const valueToStore =
      typeof config_value === "object" ? JSON.stringify(config_value) : config_value;

    let query = "UPDATE configurations SET config_value = ?";
    const params = [valueToStore];

    if (status !== undefined) {
      query += ", status = ?";
      params.push(status);
    }

    query += " WHERE config_key = ?";
    params.push(key);

    const [result] = await pool.query(query, params);

    if (result.affectedRows === 0) {
      return res.status(404).json({ error: "Key not found" });
    }

    res.json({ message: "Configuration updated successfully" });
  } catch (err) {
    console.error("PUT /api/config/:key error:", err);
    res.status(500).json({ error: "Failed to update configuration" });
  }
});

// DELETE /api/config/:key
// Delete configuration by key
router.delete("/:key", async (req, res) => {
  try {
    const { key } = req.params;

    const [result] = await pool.query(
      "DELETE FROM configurations WHERE config_key = ?",
      [key]
    );

    if (result.affectedRows === 0) {
      return res.status(404).json({ error: "Key not found" });
    }

    res.json({ message: `Configuration "${key}" deleted successfully` });
  } catch (err) {
    console.error("DELETE /api/config/:key error:", err);
    res.status(500).json({ error: "Failed to delete configuration" });
  }
});

module.exports = router;
