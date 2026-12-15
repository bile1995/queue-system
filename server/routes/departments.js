const express = require("express");
const Department = require("../models/Department");
const { protect } = require("../middleware/auth");

const router = express.Router();

router.get("/", async (req, res) => {
  const list = await Department.find().select("name prefix").sort("name");
  res.json(list);
});

router.post("/", protect("admin"), async (req, res) => {
  const { name, prefix } = req.body;
  if (!name || !prefix) return res.status(400).json({ message: "Name and prefix are required." });
  const dept = await Department.create({ name, prefix });
  res.status(201).json(dept);
});

module.exports = router;