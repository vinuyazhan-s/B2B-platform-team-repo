const mongoose = require("mongoose");

const offerSchema = new mongoose.Schema({
  supplier: {
    type: mongoose.Schema.Types.ObjectId,
    ref: "User",
    required: true
  },
  unitPrice: {
    type: Number,
    required: true,
    min: 0.01
  },
  incoterm: {
    type: String,
    enum: ["EXW", "FOB"],
    required: true
  },
  namedPlace: {
    type: String,
    required: true,
    trim: true,
    maxlength: 200
  },
  charges: {
    packaging: { type: Number, default: 0, min: 0 },
    originTransport: { type: Number, default: 0, min: 0 },
    exportClearance: { type: Number, default: 0, min: 0 },
    loading: { type: Number, default: 0, min: 0 },
    freight: { type: Number, default: 0, min: 0 },
    insurance: { type: Number, default: 0, min: 0 }
  },
  leadTimeDays: {
    type: Number,
    required: true,
    min: 1
  },
  notes: {
    type: String,
    trim: true,
    maxlength: 2000,
    default: ""
  },
  invoiceNumber: {
    type: String,
    required: true
  },
  invoiceTotal: {
    type: Number,
    required: true,
    min: 0
  },
  generatedAt: {
    type: Date,
    required: true,
    default: Date.now
  }
}, { timestamps: true });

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
  destination: {
    type: String,
    trim: true,
    maxlength: 300,
    default: ""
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
  },
  status: {
    type: String,
    enum: ["OPEN", "AWARDED", "CLOSED"],
    default: "OPEN",
    index: true
  },
  offers: {
    type: [offerSchema],
    default: []
  },
  selectedOffer: {
    type: mongoose.Schema.Types.ObjectId
  }
}, { timestamps: true });

module.exports = mongoose.model("Rfq", rfqSchema);
