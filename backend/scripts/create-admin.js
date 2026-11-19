require("dotenv").config();

const mongoose = require("mongoose");
const bcrypt = require("bcryptjs");
const User = require("../models/User");

async function createAdmin() {
  const { MONGO_URI } = process.env;
  const adminName = process.env.ADMIN_NAME || "vinuyazhanadmin";
  const adminEmail = process.env.ADMIN_EMAIL || "vinuyazhanadmin";
  const adminPassword = process.env.ADMIN_PASSWORD || "12345678";
  if (!MONGO_URI) {
    throw new Error("Set MONGO_URI before running this command.");
  }

  await mongoose.connect(MONGO_URI);
  const email = adminEmail.trim().toLowerCase();
  const existing = await User.findOne({ email });

  if (existing && existing.role !== "ADMIN") {
    throw new Error("That email already belongs to a non-admin account. Choose a different ADMIN_EMAIL.");
  }

  if (existing) {
    throw new Error("An admin account already exists for that email. Use its existing password to log in.");
  }

  const password = await bcrypt.hash(adminPassword, 10);
  await User.create({
    name: adminName.trim(),
    email,
    password,
    role: "ADMIN",
    approved: true
  });

  console.log(`Admin account created for ${email}. Use the Admin Login button on the home page.`);
}

createAdmin()
  .catch(error => {
    console.error(`Could not create admin: ${error.message}`);
    process.exitCode = 1;
  })
  .finally(async () => {
    await mongoose.disconnect();
  });
