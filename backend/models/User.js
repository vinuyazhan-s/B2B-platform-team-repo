const mongoose = require("mongoose");

const userSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: true,
    },

    email: {
      type: String,
      required: true,
      unique: true,
    },

    companyName: {
      type: String,
      trim: true,
      default: "",
    },

    companyAddress: {
      type: String,
      trim: true,
      default: "",
    },

    gstNumber: {
      type: String,
      trim: true,
      uppercase: true,
      default: "",
    },

    gstVerification: {
      status: {
        type: String,
        enum: ["NOT_VERIFIED", "VERIFIED", "INACTIVE"],
        default: "NOT_VERIFIED",
      },
      taxpayerStatus: { type: String, trim: true, default: "" },
      legalName: { type: String, trim: true, default: "" },
      tradeName: { type: String, trim: true, default: "" },
      constitutionOfBusiness: { type: String, trim: true, default: "" },
      registeredAddress: { type: String, trim: true, default: "" },
      registrationDate: { type: String, trim: true, default: "" },
      verifiedAt: { type: Date, default: null },
      isDemoSample: { type: Boolean, default: false },
    },

    password: {
      type: String,
      required: true,
    },

    role: {
      type: String,
      enum: ["ADMIN", "SELLER", "BUYER"],
      default: "BUYER",
    },

    approved: {
      type: Boolean,
      default: false,
    },

    premiumFeatured: {
      type: Boolean,
      default: false,
    },
  },
  { timestamps: true },
);

module.exports = mongoose.model("User", userSchema);
