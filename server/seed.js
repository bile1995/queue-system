require("dotenv").config();
const mongoose = require("mongoose");
const { seedDemo } = require("./utils/demoData");

async function run() {
  await mongoose.connect(process.env.MONGODB_URI);
  const result = await seedDemo();
  console.log("Demo data created: " + result.tickets + " tickets in " + result.departments + " departments.");
  console.log("Logins (password demo1234): admin@demo.com, reception@demo.com, doctor@demo.com");
  await mongoose.disconnect();
}

run().catch((e) => {
  console.error(e);
  process.exit(1);
});