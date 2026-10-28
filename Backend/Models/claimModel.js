import mongoose, { Schema } from "mongoose";

const claimSchema = new Schema({
  donationId: {
    required: true,
    type:String
  },
  organizationId: {
    type: String,
    required: true,
  },
  requestQuantity: {
    type: Number,
    required: true,
  },

  status: {
    type: String,
    enum: ["pending", "accepted", "rejected", "completed"],
    default: "pending",
  },

  collectedAt: {
    type: String,
  },
  distributedAt: {
    type: String,
  },
},{
  timestamps:true
});

const claimModel = mongoose.model("Claim", claimSchema);
export default claimModel;
