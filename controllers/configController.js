const configModel = require("../models/configModel");

// GET /configs
exports.getAllConfigs = async (req, res) => {
  try {
    const [rows] = await configModel.getAllConfigs();
    const parsedRows = rows.map(row => {
      try {
        return { ...row, config_value: JSON.parse(row.config_value) };
      } catch {
        return row;
      }
    });
    res.json(parsedRows);
  } catch (error) {
    console.error("Get All Configs Error:", error);
    res.status(500).json({ error: "Server error while fetching configs" });
  }
};

// GET /configs/:key
exports.getConfigByKey = async (req, res) => {
  try {
    const { key } = req.params;
    const [rows] = await configModel.getConfigByKey(key);

    if (rows.length === 0) {
      return res.status(404).json({ error: "Config not found" });
    }

    let value = rows[0].config_value;
    try { value = JSON.parse(value); } catch {}

    res.json({ config_key: rows[0].config_key, config_value: value });
  } catch (error) {
    console.error("Get Config By Key Error:", error);
    res.status(500).json({ error: "Server error while fetching config" });
  }
};

// POST /configs
exports.addConfig = async (req, res) => {
  try {
    const { config_key, config_value } = req.body;

    if (!config_key || config_value === undefined) {
      return res.status(400).json({ error: "Key and value are required" });
    }

    const valueToStore = typeof config_value === "object" ? JSON.stringify(config_value) : config_value;

    await configModel.addConfig(config_key, valueToStore);
    res.json({ message: "Config added successfully" });
  } catch (error) {
    console.error("Add Config Error:", error);
    res.status(500).json({ error: "Server error while adding config" });
  }
};

// PUT /configs/:key
exports.updateConfig = async (req, res) => {
  try {
    const { key } = req.params;
    const { config_value, status } = req.body;

    if (config_value === undefined) {
      return res.status(400).json({ error: "Value is required" });
    }

    const valueToStore = typeof config_value === "object" ? JSON.stringify(config_value) : config_value;

    const result = await configModel.updateConfigByKey(key, valueToStore, status);

    if (result.affectedRows === 0) {
      return res.status(404).json({ error: "Config not found" });
    }

    res.json({ message: "Config updated successfully" });
  } catch (error) {
    console.error("Update Config Error:", error);
    res.status(500).json({ error: "Server error while updating config" });
  }
};

// DELETE /configs/:key
exports.deleteConfig = async (req, res) => {
  try {
    const { key } = req.params;
    const result = await configModel.deleteConfigByKey(key);

    if (result.affectedRows === 0) {
      return res.status(404).json({ error: "Config not found" });
    }

    res.json({ message: `Config "${key}" deleted successfully` });
  } catch (error) {
    console.error("Delete Config Error:", error);
    res.status(500).json({ error: "Server error while deleting config" });
  }
};
