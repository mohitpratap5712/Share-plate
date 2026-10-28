import mongoose from "mongoose";
import claimModel from "../Models/claimModel.js";
import Donation from "../Models/donationModel.js";
import userModel from "../Models/userModel.js";

const donationFields = [
  "foodName",
  "quantity",
  "units",
  "preparedAT",
  "consumeBY",
  "PickupDeadlines",
  "location",
  "imageUrl",
  "description",
];

function donationStatus(donation) {
  if (new Date(donation.consumeBY) < new Date()) return "expired";
  return donation.status || "available";
}

function formatDonation(donation) {
  const record = donation.toObject ? donation.toObject() : donation;
  return { ...record, status: donationStatus(record) };
}

async function addDonorDetails(donations) {
  const formattedDonations = donations.map(formatDonation);
  const donorIds = [
    ...new Set(
      formattedDonations
        .map((donation) => String(donation.donorId))
        .filter((id) => mongoose.isValidObjectId(id)),
    ),
  ];
  const donors = await userModel
    .find({ _id: { $in: donorIds } })
    .select("name organizationName role isVerified varificationStatus")
    .lean();
  const donorById = new Map(
    donors.map((donor) => [
      String(donor._id),
      {
        name: donor.name,
        organizationName: donor.organizationName || "",
        role: donor.role,
        isVerified:
          Boolean(donor.isVerified) || donor.varificationStatus === "varified",
      },
    ]),
  );

  return formattedDonations.map((donation) => ({
    ...donation,
    donor: donorById.get(String(donation.donorId)) || null,
  }));
}

function validDonationBody(body) {
  const requiredFieldsExist = ["foodName", "quantity", "units", "preparedAT", "consumeBY", "PickupDeadlines", "location"]
    .every((field) => String(body[field] ?? "").trim());
  if (!requiredFieldsExist) return false;

  const preparedAt = new Date(body.preparedAT).getTime();
  const consumeBy = new Date(body.consumeBY).getTime();
  const pickupDeadline = new Date(body.PickupDeadlines).getTime();
  return Number.isFinite(preparedAt) && Number.isFinite(consumeBy) &&
    Number.isFinite(pickupDeadline) && preparedAt <= consumeBy && pickupDeadline <= consumeBy;
}

function applyDonationFields(donation, body) {
  for (const field of donationFields) {
    if (body[field] !== undefined) donation[field] = body[field];
  }
}

function canManageDonation(user, donation) {
  return user.role === "Admin" || String(donation.donorId) === String(user._id);
}

const donationController = {
  async list(req, res) {
    try {
      const donations = await Donation.find().sort({ createdAt: -1 }).lean();
      return res.json({
        success: true,
        donations: await addDonorDetails(donations),
      });
    } catch (error) {
      return res.status(500).json({ success: false, message: "We could not load donation listings." });
    }
  },

  async getOne(req, res) {
    try {
      if (!mongoose.isValidObjectId(req.params.id)) {
        return res.status(400).json({ success: false, message: "This donation link is not valid." });
      }
      const donation = await Donation.findById(req.params.id);
      if (!donation) {
        return res.status(404).json({ success: false, message: "This donation is no longer available." });
      }
      const [donationWithDonor] = await addDonorDetails([donation]);
      return res.json({ success: true, donation: donationWithDonor });
    } catch (error) {
      return res.status(500).json({ success: false, message: "We could not load this donation." });
    }
  },

  async create(req, res) {
    try {
      if (!validDonationBody(req.body)) {
        return res.status(400).json({ success: false, message: "Add the food name, quantity, dates, and pickup location." });
      }
      const donation = new Donation({ ...req.body, donorId: req.user._id, status: "available" });
      await donation.save();
      return res.status(201).json({
        success: true,
        message: "Your donation is now listed.",
        donation: (await addDonorDetails([donation]))[0],
      });
    } catch (error) {
      return res.status(400).json({ success: false, message: "We could not save this donation. Check the dates and try again." });
    }
  },

  async update(req, res) {
    try {
      if (!mongoose.isValidObjectId(req.params.id)) {
        return res.status(400).json({ success: false, message: "This donation link is not valid." });
      }
      const donation = await Donation.findById(req.params.id);
      if (!donation) {
        return res.status(404).json({ success: false, message: "This donation is no longer available." });
      }
      if (!canManageDonation(req.user, donation)) {
        return res.status(403).json({ success: false, message: "You can only edit your own donations." });
      }
      applyDonationFields(donation, req.body);
      if (!validDonationBody(donation)) {
        return res.status(400).json({ success: false, message: "Food, quantity, dates, and pickup location are required." });
      }
      await donation.save();
      return res.json({
        success: true,
        message: "Your listing has been updated.",
        donation: (await addDonorDetails([donation]))[0],
      });
    } catch (error) {
      return res.status(400).json({ success: false, message: "We could not update this donation. Check the dates and try again." });
    }
  },

  async remove(req, res) {
    try {
      if (!mongoose.isValidObjectId(req.params.id)) {
        return res.status(400).json({ success: false, message: "This donation link is not valid." });
      }
      const donation = await Donation.findById(req.params.id);
      if (!donation) {
        return res.status(404).json({ success: false, message: "This donation is already gone." });
      }
      if (!canManageDonation(req.user, donation)) {
        return res.status(403).json({ success: false, message: "You can only remove your own donations." });
      }
      await donation.deleteOne();
      await claimModel.deleteMany({ donationId: String(donation._id) });
      return res.json({ success: true, message: "The donation listing has been removed." });
    } catch (error) {
      return res.status(500).json({ success: false, message: "We could not remove this donation." });
    }
  },

  async claimDonation(req, res) {
    try {
      if (!mongoose.isValidObjectId(req.body.donationId)) {
        return res.status(400).json({ success: false, message: "Choose a valid donation to request." });
      }
      const donation = await Donation.findById(req.body.donationId);
      if (!donation) {
        return res.status(404).json({ success: false, message: "This donation is no longer available." });
      }
      if (String(donation.donorId) === String(req.user._id)) {
        return res.status(403).json({ success: false, message: "You cannot request your own donation." });
      }
      if (donationStatus(donation) !== "available") {
        return res.status(409).json({ success: false, message: "This donation is no longer available to request." });
      }
      const existingClaim = await claimModel.findOne({
        donationId: String(donation._id),
        organizationId: String(req.user._id),
        status: { $in: ["pending", "accepted"] },
      });
      if (existingClaim) {
        return res.status(409).json({ success: false, message: "You have already requested this donation." });
      }
      const claim = await claimModel.create({
        donationId: donation._id,
        organizationId: req.user._id,
        requestQuantity: Number(donation.quantity) || 1,
      });
      return res.status(201).json({ success: true, message: "Your request has been sent to the donor.", claim });
    } catch (error) {
      return res.status(500).json({ success: false, message: "We could not request this donation." });
    }
  },

  async listClaims(req, res) {
    try {
      let claims;
      if (req.user.role === "Admin") {
        claims = await claimModel.find().sort({ createdAt: -1 }).lean();
      } else {
        const donations = await Donation.find({ donorId: String(req.user._id) }).select("_id").lean();
        const ownedDonationIds = donations.map(({ _id }) => String(_id));
        claims = await claimModel.find({
          $or: [
            { donationId: { $in: ownedDonationIds } },
            { organizationId: String(req.user._id) },
          ],
        })
          .sort({ createdAt: -1 }).lean();
      }

      const donationIds = [...new Set(claims.map((claim) => String(claim.donationId)))]
        .filter((id) => mongoose.isValidObjectId(id));
      const requesterIds = [...new Set(claims.map((claim) => String(claim.organizationId)))]
        .filter((id) => mongoose.isValidObjectId(id));
      const [donations, requesters] = await Promise.all([
        Donation.find({ _id: { $in: donationIds } }).lean(),
        userModel.find({ _id: { $in: requesterIds } }).select("name email organizationName role").lean(),
      ]);
      const donationById = new Map(donations.map((donation) => [String(donation._id), donation]));
      const requesterById = new Map(requesters.map((requester) => [String(requester._id), requester]));

      return res.json({
        success: true,
        claims: claims.map((claim) => ({
          ...claim,
          donation: donationById.get(String(claim.donationId)) || null,
          requester: requesterById.get(String(claim.organizationId)) || null,
        })),
      });
    } catch (error) {
      console.error("Could not load donation requests:", error);
      return res.status(500).json({ success: false, message: "We could not load donation requests." });
    }
  },

  async updateClaimStatus(req, res) {
    try {
      const { status } = req.body;
      if (!["accepted", "rejected"].includes(status)) {
        return res.status(400).json({ success: false, message: "Choose approve or decline for this request." });
      }
      if (!mongoose.isValidObjectId(req.params.id)) {
        return res.status(400).json({ success: false, message: "This request link is not valid." });
      }

      const claim = await claimModel.findById(req.params.id);
      if (!claim) {
        return res.status(404).json({ success: false, message: "This request could not be found." });
      }
      const donation = await Donation.findById(claim.donationId);
      if (!donation) {
        return res.status(404).json({ success: false, message: "The donation for this request no longer exists." });
      }
      if (!canManageDonation(req.user, donation)) {
        return res.status(403).json({ success: false, message: "Only the donor can respond to this request." });
      }
      if (claim.status !== "pending") {
        return res.status(409).json({ success: false, message: "This request has already been answered." });
      }

      if (status === "accepted") {
        const reservedDonation = await Donation.findOneAndUpdate(
          { _id: donation._id, status: { $ne: "claimed" }, consumeBY: { $gt: new Date() } },
          { $set: { status: "claimed" } },
          { new: true },
        );
        if (!reservedDonation) {
          return res.status(409).json({ success: false, message: "This food has already been claimed or has expired." });
        }

        const acceptedClaim = await claimModel.findOneAndUpdate(
          { _id: claim._id, status: "pending" },
          { $set: { status: "accepted" } },
          { new: true },
        );
        if (!acceptedClaim) {
          await Donation.updateOne({ _id: donation._id, status: "claimed" }, { $set: { status: "available" } });
          return res.status(409).json({ success: false, message: "This request has already been answered." });
        }
        await claimModel.updateMany(
          { donationId: String(donation._id), _id: { $ne: claim._id }, status: "pending" },
          { $set: { status: "rejected" } },
        );
        return res.json({ success: true, message: "Request approved.", claim: acceptedClaim });
      }

      const rejectedClaim = await claimModel.findOneAndUpdate(
        { _id: claim._id, status: "pending" },
        { $set: { status: "rejected" } },
        { new: true },
      );
      if (!rejectedClaim) {
        return res.status(409).json({ success: false, message: "This request has already been answered." });
      }
      return res.json({ success: true, message: "Request declined.", claim: rejectedClaim });
    } catch (error) {
      return res.status(500).json({ success: false, message: "We could not update this request." });
    }
  },
};

export default donationController;
