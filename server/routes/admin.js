const express = require("express");
const { protect } = require("../middleware/auth");
const { seedDemo } = require("../utils/demoData");

const router = express.Router();
const enabled = () => process.env.ALLOW_DEMO === "true";

router.get("/demo-status", protect("admin"), (req, res) => {
  res.json({ enabled: enabled() });
});

router.post("/demo-data", protect("admin"), async (req, res) => {
  if (!enabled()) return res.status(403).json({ message: "Demo data is turned off on this server." });
  const result = await seedDemo();
  res.json({ message: "Demo data created.", ...result });
});

module.exports = router;