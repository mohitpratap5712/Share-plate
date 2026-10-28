import userModel from "../Models/userModel.js";
import mongoose from "mongoose";
import bcrypt from "bcrypt";
import jwt from "jsonwebtoken";

const publicUser = (user) => ({
  _id: user._id,
  name: user.name,
  email: user.email,
  phone: user.phone,
  organizationName: user.organizationName,
  role: user.role,
  isVerified: user.isVerified || user.varificationStatus === "varified",
  isBlocked: Boolean(user.isBlocked),
  createdAt: user.createdAt,
});

function createToken(user) {
  const secret = process.env.JWT_SECRET;
  if (!secret) throw new Error("JWT_SECRET is not configured");
  return jwt.sign({ id: user._id }, secret, { expiresIn: "7d" });
}

const userController = {
  async register(req, res) {
    try {
      if (!process.env.JWT_SECRET) {
        return res.status(500).json({ success: false, message: "Authentication is not configured on the server." });
      }
      const { name, email, password, phone, organizationName, role } = req.body;
      const allowedRoles = ["user", "donor", "NGO", "event_organization"];
      if (!name?.trim() || !email?.trim() || !password) {
        return res.status(400).json({ success: false, message: "Name, email, and password are required." });
      }
      if (password.length < 8) {
        return res.status(400).json({ success: false, message: "Password must be at least 8 characters." });
      }
      if (!allowedRoles.includes(role)) {
        return res.status(400).json({ success: false, message: "Choose a valid account type." });
      }

      const normalizedEmail = email.trim().toLowerCase();
      const existingUser = await userModel.findOne({ email: normalizedEmail });
      if (existingUser) {
        return res.status(409).json({ success: false, message: "An account with this email already exists." });
      }

      const user = await userModel.create({
        name: name.trim(),
        email: normalizedEmail,
        phone: phone?.trim() || undefined,
        organizationName: organizationName?.trim() || "",
        role,
        password: await bcrypt.hash(password, 10),
      });
      return res.status(201).json({
        success: true,
        message: "Your Shareplate account is ready.",
        user: publicUser(user),
        token: createToken(user),
      });
    } catch (error) {
      if (error.code === 11000) {
        return res.status(409).json({ success: false, message: "An account with these details already exists." });
      }
      return res.status(500).json({ success: false, message: "We could not create your account." });
    }
  },

  async login(req, res) {
    try {
      if (!process.env.JWT_SECRET) {
        return res.status(500).json({ success: false, message: "Authentication is not configured on the server." });
      }
      const { email, password } = req.body;
      if (!email?.trim() || !password) {
        return res.status(400).json({ success: false, message: "Email and password are required." });
      }

      const user = await userModel.findOne({ email: email.trim().toLowerCase() });
      if (!user || !(await bcrypt.compare(password, user.password))) {
        return res.status(401).json({ success: false, message: "Email or password is incorrect." });
      }
      if (user.isBlocked) {
        return res.status(403).json({ success: false, message: "Your account has been blocked. Contact Shareplate support for help." });
      }

      return res.status(200).json({
        success: true,
        message: "Welcome back.",
        user: publicUser(user),
        token: createToken(user),
      });
    } catch (error) {
      return res.status(500).json({ success: false, message: "We could not log you in. Please try again." });
    }
  },

  async listUsers(req, res) {
    try {
      const users = await userModel.find().select("-password").sort({ createdAt: -1 }).lean();
      const safeUsers = users.map((user) => ({
        ...user,
        isVerified: user.isVerified || user.varificationStatus === "varified",
        isBlocked: Boolean(user.isBlocked),
      }));
      return res.json({ success: true, users: safeUsers });
    } catch (error) {
      return res.status(500).json({ success: false, message: "We could not load community members." });
    }
  },

  async updateUserStatus(req, res) {
    try {
      if (!mongoose.isValidObjectId(req.params.id)) {
        return res.status(400).json({ success: false, message: "This account link is not valid." });
      }
      if (String(req.user._id) === req.params.id) {
        return res.status(400).json({ success: false, message: "You cannot change your own account status." });
      }

      const { isBlocked, isVerified } = req.body;
      if (typeof isBlocked !== "boolean" && typeof isVerified !== "boolean") {
        return res.status(400).json({ success: false, message: "Provide a valid block or verification status." });
      }

      const target = await userModel.findById(req.params.id);
      if (!target) {
        return res.status(404).json({ success: false, message: "This account could not be found." });
      }
      if (target.role === "Admin") {
        return res.status(403).json({ success: false, message: "Admin account status cannot be changed here." });
      }
      if (typeof isVerified === "boolean" && !["donor", "NGO"].includes(target.role)) {
        return res.status(400).json({ success: false, message: "Only donor and NGO accounts can be verified." });
      }

      if (typeof isBlocked === "boolean") target.isBlocked = isBlocked;
      if (typeof isVerified === "boolean") {
        target.isVerified = isVerified;
        target.varificationStatus = isVerified ? "varified" : "notVarified";
      }
      await target.save();
      return res.json({
        success: true,
        message: "Account status updated.",
        user: publicUser(target),
      });
    } catch (error) {
      return res.status(500).json({ success: false, message: "We could not update this account." });
    }
  },
};

export default userController;
