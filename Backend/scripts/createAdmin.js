import dotenv from "dotenv";
import mongoose from "mongoose";
import bcrypt from "bcrypt";
import userModel from "../Models/userModel.js";

dotenv.config();

async function createAdmin() {
  const email = process.env.ADMIN_EMAIL?.trim().toLowerCase();
  const password = process.env.ADMIN_PASSWORD;

  if (!process.env.MONGODB || !email || !password) {
    throw new Error("Set MONGODB, ADMIN_EMAIL, and ADMIN_PASSWORD before creating the admin account.");
  }
  if (password.length < 8) {
    throw new Error("ADMIN_PASSWORD must be at least 8 characters.");
  }

  await mongoose.connect(process.env.MONGODB);
  const hashedPassword = await bcrypt.hash(password, 10);
  const user = await userModel.findOneAndUpdate(
    { email },
    {
      $set: { role: "Admin", password: hashedPassword },
      $setOnInsert: { name: "Shareplate Admin", email },
    },
    { returnDocument: "after", upsert: true, runValidators: true, setDefaultsOnInsert: true },
  );

  console.log(`Admin account ready for ${user.email}.`);
}

try {
  await createAdmin();
} catch (error) {
  console.error(`Admin setup failed: ${error.message}`);
  process.exitCode = 1;
} finally {
  await mongoose.disconnect();
}
