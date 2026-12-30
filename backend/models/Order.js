const mongoose = require("mongoose");

const orderSchema = new mongoose.Schema(
  {
    buyer: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true
    },
    seller: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true
    },
    rfq: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Rfq",
      sparse: true
    },
    items: [
      {
        product: {
          type: mongoose.Schema.Types.ObjectId,
          ref: "Product"
        },
        name: String,
        quantity: Number,
        price: Number
      }
    ],
    totalAmount: Number,
    invoice: {
      incoterm: { type: String, enum: ["EXW", "FOB"] },
      namedPlace: String,
      charges: {
        packaging: { type: Number, default: 0 },
        originTransport: { type: Number, default: 0 },
        exportClearance: { type: Number, default: 0 },
        loading: { type: Number, default: 0 },
        freight: { type: Number, default: 0 },
        insurance: { type: Number, default: 0 }
      },
      invoiceTotal: Number,
      invoiceNumber: String,
      generatedAt: Date
    },
    address: String,
    mobile: String,
    status: {
      type: String,
      enum: ["PENDING", "APPROVED", "REJECTED"],
      default: "PENDING"
    }
  },
  { timestamps: true }
);

module.exports = mongoose.model("Order", orderSchema);
