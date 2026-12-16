const mongoose = require("mongoose");

const rfqSchema = new mongoose.Schema({
  requester: {
    type: mongoose.Schema.Types.ObjectId,
    ref: "User",
    required: true,
    index: true
  },
  productCategory: {
    type: String,
    required: true,
    trim: true,
    maxlength: 160
  },
  targetQuantity: {
    type: Number,
    required: true,
    min: 1
  },
  incoterm: {
    type: String,
    enum: ["EXW", "FOB"],
    required: true
  },
  notes: {
    type: String,
    trim: true,
    maxlength: 2000,
    default: ""
  }
}, { timestamps: true });

module.exports = mongoose.model("Rfq", rfqSchema);
