import mongoose, { Schema } from "mongoose";
const userSchema = new Schema({
  name: {
    type: String,
    required: true,
  },
  email: {
    type: String,
    required: true,
    unique: true,
    lowercase: true,
    trim: true,
  },
  phone: {
    type: String,
    unique: true,
    sparse: true,
    trim: true,
  },
  password: {
    type: String,
    required: true,
  },
  role: {
    type: String,
    enum: ["user", "donor", "NGO", "event_organization", "Admin"],
    default: "user",
  },
  organizationName: {
    type: String,
  },
  varificationStatus: {
    type: String,
    enum: ["varified", "notVarified"],
    default: "notVarified",
  },
  isVerified: {
    type: Boolean,
    default: false,
  },
  isBlocked: {
    type: Boolean,
    default: false,
  },
}, { timestamps: true });

const userModel = mongoose.model("User",userSchema)
export default userModel
