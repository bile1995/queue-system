const bcrypt = require("bcryptjs");
const User = require("../models/User");
const Department = require("../models/Department");
const Ticket = require("../models/Ticket");
const { today } = require("./day");

const names = [
  "Abebe Kebede", "Hanna Tesfaye", "Mohamed Ali", "Selam Girma", "Yonas Bekele",
  "Fatuma Hassan", "Dawit Alemu", "Marta Haile", "Abdi Ahmed", "Tigist Worku",
  "Samuel Tadesse", "Amina Yusuf", "Kidus Mekonnen", "Rahel Desta",
];

async function seedDemo() {
  await Promise.all([Department.deleteMany({}), Ticket.deleteMany({})]);

  const hash = await bcrypt.hash("demo1234", 10);
  const demoUsers = [
    { name: "Demo Admin", email: "admin@demo.com", role: "admin" },
    { name: "Demo Reception", email: "reception@demo.com", role: "reception" },
    { name: "Demo Doctor", email: "doctor@demo.com", role: "doctor" },
  ];
  for (const u of demoUsers) {
    const exists = await User.findOne({ email: u.email });
    if (!exists) await User.create({ ...u, password: hash });
  }

  const day = today();
  const depts = await Department.create([
    { name: "Outpatient", prefix: "O", counter: 7, counterDate: day },
    { name: "Laboratory", prefix: "L", counter: 5, counterDate: day },
    { name: "Pharmacy", prefix: "P", counter: 4, counterDate: day },
  ]);

  let n = 0;
  const now = Date.now();
  for (const d of depts) {
    for (let i = 1; i <= d.counter; i++) {
      const created = new Date(now - (d.counter - i + 3) * 6 * 60000);
      let status = "waiting";
      let calledAt = null;
      let finishedAt = null;
      if (i <= 3) {
        status = "done";
        calledAt = new Date(created.getTime() + 8 * 60000);
        finishedAt = new Date(calledAt.getTime() + 9 * 60000);
      } else if (i === 4) {
        status = "serving";
        calledAt = new Date(now - 2 * 60000);
      }
      await Ticket.create({
        department: d._id,
        number: i,
        code: d.prefix + "-" + String(i).padStart(3, "0"),
        patientName: names[n++ % names.length],
        day,
        status,
        calledAt,
        finishedAt,
        createdAt: created,
      });
    }
  }

  return { departments: depts.length, tickets: n };
}

async function clearAll(keepUserId) {
  const tickets = await Ticket.deleteMany({});
  const departments = await Department.deleteMany({});
  const users = await User.deleteMany({ email: /@demo\.com$/i, _id: { $ne: keepUserId } });
  return {
    tickets: tickets.deletedCount,
    departments: departments.deletedCount,
    users: users.deletedCount,
  };
}

module.exports = { seedDemo, clearAll };