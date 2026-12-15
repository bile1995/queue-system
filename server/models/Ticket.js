const mongoose = require("mongoose");

const ticketSchema = new mongoose.Schema(
  {
    department: { type: mongoose.Schema.Types.ObjectId, ref: "Department", required: true },
    number: { type: Number, required: true },
    code: { type: String, required: true },
    patientName: { type: String, required: true, trim: true },
    patientPhone: { type: String, default: "" },
    status: { type: String, enum: ["waiting", "serving", "done", "skipped"], default: "waiting" },
    day: { type: String, required: true },
    calledAt: { type: Date, default: null },
    finishedAt: { type: Date, default: null },
    servedBy: { type: mongoose.Schema.Types.ObjectId, ref: "User", default: null },
  },
  { timestamps: true }
);

ticketSchema.index({ department: 1, day: 1, number: 1 }, { unique: true });

module.exports = mongoose.model("Ticket", ticketSchema);