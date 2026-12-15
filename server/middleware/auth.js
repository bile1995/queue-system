const jwt = require("jsonwebtoken");
const User = require("../models/User");

function protect(...roles) {
  return async (req, res, next) => {
    try {
      const header = req.headers.authorization || "";
      const token = header.startsWith("Bearer ") ? header.slice(7) : null;
      if (!token) return res.status(401).json({ message: "Please log in." });
      const decoded = jwt.verify(token, process.env.JWT_SECRET);
      const user = await User.findById(decoded.id).select("-password");
      if (!user) return res.status(401).json({ message: "User not found." });
      if (roles.length && !roles.includes(user.role)) {
        return res.status(403).json({ message: "You do not have permission." });
      }
      req.user = user;
      next();
    } catch (e) {
      res.status(401).json({ message: "Invalid or expired token." });
    }
  };
}

module.exports = { protect };