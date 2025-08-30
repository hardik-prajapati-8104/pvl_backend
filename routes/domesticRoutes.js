const express = require("express");
const router = express.Router();
const pool = require("../config/db");

router.get("/", async (req, res) => {
  try {
    const { key } = req.query; // e.g. ?key=domestic or ?key=pvl_packages/goa

    if (!key) {
      // ✅ If no key → return all categories list
      const [categories] = await pool.query(
        "SELECT id, category_name, category_key FROM categories ORDER BY id ASC"
      );
      return res.json(categories);
    }

    let query;
    let params = [key.toLowerCase(), key.toLowerCase()];

    if (key.toLowerCase() === "domestic") {
      query = `
        SELECT 
          c.category_name,
          d.id, 
          d.title, 
          d.slug, 
          d.duration, 
          d.price, 
          d.location,
          d.popularity, 
          d.thumbnail, 
          d.destinations,
          COALESCE(
            JSON_ARRAYAGG(
              CASE 
                WHEN t.id IS NOT NULL THEN JSON_OBJECT('label', t.label, 'icon', t.icon)
              END
            ), JSON_ARRAY()
          ) AS tags
        FROM domestic_tour_packages d
        JOIN categories c ON c.category_key = ?
        LEFT JOIN tags t 
          ON d.id = t.package_id AND t.category_key = ?
        GROUP BY d.id, c.category_name
        ORDER BY d.id ASC
      `;
    } else if (key.toLowerCase() === "international") {
      query = `
        SELECT 
          c.category_name,
          d.id, 
          d.title, 
          d.slug, 
          d.duration, 
          d.price, 
          d.location,
          d.popularity, 
          d.thumbnail, 
          d.destinations,
          COALESCE(
            JSON_ARRAYAGG(
              CASE 
                WHEN t.id IS NOT NULL THEN JSON_OBJECT('label', t.label, 'icon', t.icon)
              END
            ), JSON_ARRAY()
          ) AS tags
        FROM international_tour_packages d
        JOIN categories c ON c.category_key = ?
        LEFT JOIN tags t 
          ON d.id = t.package_id AND t.category_key = ?
        GROUP BY d.id, c.category_name
        ORDER BY d.id ASC
      `;
    } else if (key.toLowerCase() === "imagination") {
      query = `
        SELECT 
          c.category_name,
          i.id,
          i.slug,
          i.name,
          i.image
        FROM imagination_packages i
        JOIN categories c 
          ON c.category_key COLLATE utf8mb4_general_ci = i.category_key COLLATE utf8mb4_general_ci
        WHERE c.category_key = 'imagination'
      `;
      params = [];
    } else if (key.toLowerCase().startsWith("pvl_packages")) {
      // ✅ Handle both ?key=pvl_packages and ?key=pvl_packages/goa
      const parts = key.toLowerCase().split("/");
      const subKey = parts[1]; // e.g. "goa"

      query = `
        SELECT 
          c.category_name,
          d.id AS destination_id,
          d.region AS destination_name,
          d.slug AS destination_slug,
          p.id AS package_id,
          p.title,
          p.slug,
          p.price,
          p.nights,
          p.days,
          p.premium,
          p.description,
          p.image
        FROM categories c
        JOIN pvl_categories d ON c.id = d.category_id
        JOIN pvl_packages p ON d.id = p.category_item_id
        WHERE c.category_key = 'pvl_packages'
      `;

      if (subKey) {
        query += " AND d.slug = ?";
        params.push(subKey);
      }

      query += " ORDER BY d.region, p.title";

      const [results] = await pool.query(query, params);
            // 🔥 Group packages by destination_slug
            const grouped = {};
            results.forEach((row) => {
              if (!grouped[row.destination_slug]) {
                grouped[row.destination_slug] = [];
              }
              grouped[row.destination_slug].push({
                title: row.title,
                slug: row.slug,
                price: parseFloat(row.price),
                nights: row.nights,
                days: row.days,
                premium: !!row.premium,
                description: row.description,
                image: row.image,
              });
            });
      
            return res.json(grouped);
    } else if (key.toLowerCase() === "best_selling") {
      query = `
        SELECT 
          c.category_name,
          b.id,
          b.slug,
          b.name,
          b.image
        FROM best_selling_destinations b
        JOIN categories c 
          ON c.category_key COLLATE utf8mb4_general_ci = b.category_key COLLATE utf8mb4_general_ci
        WHERE c.category_key = 'best_selling'
      `;
      params = [];
    } else {
      return res.status(400).json({ error: "Invalid category key" });
    }

    const [results] = await pool.query(query, params);

    // ✅ Format response depending on category
    let formatted;
    if (key.toLowerCase() === "imagination" || key.toLowerCase() === "best_selling") {
      formatted = results.map((row) => ({
        category_name: row.category_name,
        id: row.id,
        slug: row.slug,
        name: row.name,
        image: row.image
      }));
    } else if (key.toLowerCase().startsWith("pvl_packages")) {
      formatted = results.map((row) => ({
        category_name: row.category_name,
        destination_id: row.destination_id,
        destination_name: row.destination_name,
        destination_slug: row.destination_slug,
        package_id: row.package_id,
        title: row.title,
        slug: row.slug,
        price: row.price,
        nights: row.nights,
        days: row.days,
        premium: row.premium,
        description: row.description,
        image: row.image
      }));
    } else {
      // ✅ domestic / international
      formatted = results.map((row) => ({
        category_name: row.category_name,
        id: row.id,
        title: row.title,
        slug: row.slug,
        duration: row.duration,
        price: row.price,
        location: row.location,
        popularity: row.popularity,
        thumbnail: row.thumbnail,
        destinations: row.destinations,
        tags: row.tags || []
      }));
    }

    res.json(formatted);
  } catch (err) {
    console.error("Error fetching category packages:", err);
    res.status(500).json({ error: "Internal server error" });
  }
});

module.exports = router;
