const express = require("express");
const bcrypt = require("bcryptjs");
const jwt = require("jsonwebtoken");
const User = require("../models/User");
const { protect } = require("../middleware/auth");

const router = express.Router();

router.post("/login", async (req, res) => {
  const { email, password } = req.body;
  const user = await User.findOne({ email: (email || "").toLowerCase() });
  if (!user || !(await bcrypt.compare(password || "", user.password))) {
    return res.status(400).json({ message: "Wrong email or password." });
  }
  const token = jwt.sign({ id: user._id }, process.env.JWT_SECRET, { expiresIn: "12h" });
  res.json({ token, user: { id: user._id, name: user.name, email: user.email, role: user.role } });
});

// Only an admin can create staff accounts.
router.post("/register", protect("admin"), async (req, res) => {
  const { name, email, password, role } = req.body;
  if (!name || !email || !password) return res.status(400).json({ message: "Name, email and password are required." });
  const hashed = await bcrypt.hash(password, 10);
  const user = await User.create({ name, email, password: hashed, role });
  res.status(201).json({ id: user._id, name: user.name, email: user.email, role: user.role });
});

router.get("/me", protect(), (req, res) => res.json(req.user));

module.exports = router;