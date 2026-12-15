const express = require("express");
const Ticket = require("../models/Ticket");
const Department = require("../models/Department");
const { protect } = require("../middleware/auth");
const { today } = require("../utils/day");

const router = express.Router();

// Gives the next number for a department. The count restarts every day.
async function nextNumber(departmentId) {
  const day = today();
  let dept = await Department.findOneAndUpdate(
    { _id: departmentId, counterDate: day },
    { $inc: { counter: 1 } },
    { new: true }
  );
  if (!dept) {
    dept = await Department.findOneAndUpdate(
      { _id: departmentId, counterDate: { $ne: day } },
      { $set: { counterDate: day, counter: 1 } },
      { new: true }
    );
  }
  if (!dept) {
    dept = await Department.findOneAndUpdate({ _id: departmentId }, { $inc: { counter: 1 } }, { new: true });
  }
  return dept;
}

async function averageServiceMinutes(departmentId) {
  const done = await Ticket.find({
    department: departmentId,
    day: today(),
    status: "done",
    calledAt: { $ne: null },
    finishedAt: { $ne: null },
  });
  if (!done.length) return 10;
  const total = done.reduce((sum, t) => sum + (t.finishedAt - t.calledAt), 0);
  return Math.max(1, Math.round(total / done.length / 60000));
}

// Reception issues a new ticket.
router.post("/", protect("reception", "admin"), async (req, res) => {
  const { departmentId, patientName, patientPhone } = req.body;
  if (!departmentId || !patientName) {
    return res.status(400).json({ message: "Department and patient name are required." });
  }
  const dept = await nextNumber(departmentId);
  if (!dept) return res.status(404).json({ message: "Department not found." });
  const number = dept.counter;
  const code = dept.prefix + "-" + String(number).padStart(3, "0");
  const ticket = await Ticket.create({
    department: dept._id,
    number,
    code,
    patientName,
    patientPhone,
    day: today(),
  });
  const peopleAhead = await Ticket.countDocuments({
    department: dept._id,
    day: today(),
    status: "waiting",
    number: { $lt: number },
  });
  res.status(201).json({ ticket, peopleAhead });
});

// Staff see today's waiting and serving patients.
router.get("/queue", protect("reception", "doctor", "admin"), async (req, res) => {
  const filter = { day: today(), status: { $in: ["waiting", "serving"] } };
  if (req.query.departmentId) filter.department = req.query.departmentId;
  const list = await Ticket.find(filter).populate("department", "name prefix").sort({ number: 1 });
  res.json(list);
});

// Public: the waiting-room TV screen.
router.get("/display", async (req, res) => {
  const departments = await Department.find().sort("name");
  const day = today();
  const result = await Promise.all(
    departments.map(async (d) => {
      const serving = await Ticket.find({ department: d._id, day, status: "serving" }).sort({ calledAt: -1 });
      const waiting = await Ticket.find({ department: d._id, day, status: "waiting" }).sort({ number: 1 });
      return {
        department: { name: d.name, prefix: d.prefix },
        nowServing: serving.map((t) => t.code),
        next: waiting.slice(0, 5).map((t) => t.code),
        waitingCount: waiting.length,
      };
    })
  );
  res.json(result);
});

// Public: a patient checks a ticket number, like G-014.
router.get("/track/:code", async (req, res) => {
  const code = req.params.code.toUpperCase();
  const ticket = await Ticket.findOne({ code, day: today() }).populate("department", "name prefix");
  if (!ticket) return res.status(404).json({ message: "Ticket not found for today." });
  let peopleAhead = 0;
  let estimatedMinutes = 0;
  if (ticket.status === "waiting") {
    peopleAhead = await Ticket.countDocuments({
      department: ticket.department._id,
      day: today(),
      status: "waiting",
      number: { $lt: ticket.number },
    });
    estimatedMinutes = peopleAhead * (await averageServiceMinutes(ticket.department._id));
  }
  res.json({
    code: ticket.code,
    status: ticket.status,
    department: ticket.department.name,
    peopleAhead,
    estimatedMinutes,
  });
});

// Calls the next waiting patient in a department.
router.post("/call-next", protect("reception", "doctor", "admin"), async (req, res) => {
  const { departmentId } = req.body;
  const ticket = await Ticket.findOneAndUpdate(
    { department: departmentId, day: today(), status: "waiting" },
    { status: "serving", calledAt: new Date(), servedBy: req.user._id },
    { sort: { number: 1 }, new: true }
  );
  if (!ticket) return res.status(404).json({ message: "No patients waiting." });
  res.json(ticket);
});

router.post("/:id/done", protect("reception", "doctor", "admin"), async (req, res) => {
  const ticket = await Ticket.findOneAndUpdate(
    { _id: req.params.id, status: "serving" },
    { status: "done", finishedAt: new Date() },
    { new: true }
  );
  if (!ticket) return res.status(404).json({ message: "Ticket is not being served." });
  res.json(ticket);
});

router.post("/:id/skip", protect("reception", "doctor", "admin"), async (req, res) => {
  const ticket = await Ticket.findOneAndUpdate(
    { _id: req.params.id, status: { $in: ["waiting", "serving"] } },
    { status: "skipped", finishedAt: new Date() },
    { new: true }
  );
  if (!ticket) return res.status(404).json({ message: "Ticket not found." });
  res.json(ticket);
});

// Admin dashboard numbers for today.
router.get("/stats", protect("admin"), async (req, res) => {
  const tickets = await Ticket.find({ day: today() });
  const count = (s) => tickets.filter((t) => t.status === s).length;
  const called = tickets.filter((t) => t.calledAt);
  const finished = tickets.filter((t) => t.calledAt && t.finishedAt && t.status === "done");
  const avg = (arr, fn) =>
    arr.length ? Math.round(arr.reduce((s, t) => s + fn(t), 0) / arr.length / 60000) : 0;
  const byHour = Array(24).fill(0);
  tickets.forEach((t) => {
    byHour[new Date(t.createdAt.getTime() + 3 * 60 * 60 * 1000).getUTCHours()]++;
  });
  res.json({
    total: tickets.length,
    waiting: count("waiting"),
    serving: count("serving"),
    done: count("done"),
    skipped: count("skipped"),
    averageWaitMinutes: avg(called, (t) => t.calledAt - t.createdAt),
    averageServiceMinutes: avg(finished, (t) => t.finishedAt - t.calledAt),
    byHour,
  });
});

module.exports = router;