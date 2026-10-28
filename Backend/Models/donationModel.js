import mongoose, { Schema } from "mongoose";

const donationSchema = new Schema({
  donorId: {
    type: String,
    required: true,
  },
  foodName: {
    type: String,
    required: true,
  },

  quantity: {
    type: String,
    required: true,
  },

  units: {
    type: String,
    required: true,
  },
  preparedAT: {
    type: Date,
    required: true,
  },
  consumeBY: {
    type: Date,
    required: true,
  },
  PickupDeadlines: {
    type: Date,
    required: true,
  },
  location: {
    type: String,
    required: true,
  },
  imageUrl: {
    type: String,
    default: "",
  },
  description: {
    type: String,
    default: "",
  },
  status: {
    type: String,
    enum: ["available", "claimed"],
    default: "available",
  },
}, { timestamps: true });
const Donation = mongoose.model("Donate",donationSchema)

export default Donation