const pool = require("../config/db");

// Fetch all configs
exports.getAllConfigs = () => {
  return pool.query("SELECT * FROM configurations");
};

// Fetch config by key
exports.getConfigByKey = (key) => {
  return pool.query("SELECT * FROM configurations WHERE `config_key` = ?", [key]);
};

// Update config by key
exports.updateConfigByKey = (key, config_value, status = 1) => {
  return new Promise((resolve, reject) => {
    const query = "UPDATE configurations SET config_value = ?, status = ? WHERE `config_key` = ?";
    pool.query(query, [config_value, status, key], (err, result) => {
      if (err) return reject(err);
      resolve(result); // result.affectedRows will tell if the update was successful
    });
  });
};

exports.deleteConfigByKey = (key) => {
  return new Promise((resolve, reject) => {
    const query = "DELETE FROM configurations WHERE config_key = ?";
    pool.query(query, [key], (err, result) => {
      if (err) return reject(err);
      resolve(result);
    });
  });
};

// Add a new config
exports.addConfig = (config_key, config_value, status = 1) => {
  return new Promise((resolve, reject) => {
    const query = "INSERT INTO configurations (config_key, config_value, status) VALUES (?, ?, ?)";
    pool.query(query, [config_key, config_value, status], (err, result) => {
      if (err) return reject(err);
      resolve(result);
    });
  });
};
