// src/routes/enquiryRoutes.js
const express = require("express");
const { protectAdmin } = require("../middleware/authMiddleware");
const { getPaginated } = require("../models/enquiryModel");

const router = express.Router();

router.use(protectAdmin);

router.get("/", async (req, res) => {
  try {
    const page = parseInt(req.query.page) || 1;
    const limit = parseInt(req.query.limit) || 5;

    const result = await getPaginated(page, limit);

    res.json({ data: result });
  } catch (error) {
    res.status(500).json({ message: "Server error" });
  }
});

module.exports = router;
