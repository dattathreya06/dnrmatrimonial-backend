require("dotenv").config();
const { createAdmin } = require("../models/adminModel");

(async () => {
  try {
    await createAdmin("admin@gmail.com", "admin123");
    console.log("Admin seeded: admin@gmail.com / admin123");
    process.exit(0);
  } catch (e) {
    console.error("Seeding error:", e);
    process.exit(1);
  }
})();
