const mongoose = require("mongoose");

const departmentSchema = new mongoose.Schema({
  name: { type: String, required: true, unique: true, trim: true },
  prefix: { type: String, required: true, unique: true, uppercase: true, maxlength: 3 },
  counter: { type: Number, default: 0 },
  counterDate: { type: String, default: "" },
});

module.exports = mongoose.model("Department", departmentSchema);