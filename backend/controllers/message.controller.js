const mongoose = require("mongoose");
const Order = require("../models/Order");
const Message = require("../models/Message");
const Rfq = require("../models/Rfq");
const User = require("../models/User");

exports.submitRfq = async (req, res) => {
  try {
    const productCategory = String(req.body?.productCategory || "").trim();
    const targetQuantity = Number(req.body?.targetQuantity);
    const incoterm = String(req.body?.incoterm || "").toUpperCase();
    const destination = String(req.body?.destination || "").trim();
    const notes = String(req.body?.notes || "").trim();

    if (!productCategory || productCategory.length > 160) {
      return res.status(400).json({ message: "Enter a product or category (160 characters or fewer)" });
    }
    if (!Number.isInteger(targetQuantity) || targetQuantity < 1) {
      return res.status(400).json({ message: "Target quantity must be a positive whole number" });
    }
    if (!["EXW", "FOB"].includes(incoterm)) {
      return res.status(400).json({ message: "Choose EXW or FOB" });
    }
    if (!destination || destination.length > 300) {
      return res.status(400).json({ message: "Enter a delivery destination (300 characters or fewer)" });
    }
    if (notes.length > 2000) {
      return res.status(400).json({ message: "Notes must be 2,000 characters or fewer" });
    }

    const rfq = await Rfq.create({
      requester: req.user.userId,
      productCategory,
      targetQuantity,
      incoterm,
      destination,
      notes
    });
    res.status(201).json({ message: "Quote request submitted", rfq });
  } catch (error) {
    console.error("SUBMIT RFQ ERROR:", error);
    res.status(400).json({ message: "Could not submit quote request" });
  }
};

exports.getRfqs = async (req, res) => {
  try {
    const isBuyer = req.user.role === "BUYER";
    const query = isBuyer
      ? { requester: req.user.userId }
      : {
          $or: [
            { status: "OPEN" },
            { status: "AWARDED", "offers.supplier": req.user.userId }
          ]
        };
    const rfqs = await Rfq.find(query)
      .sort({ createdAt: -1 })
      .populate("requester", "name companyName")
      .populate("offers.supplier", "name companyName email");

    if (isBuyer) return res.json(rfqs);

    const sellerId = String(req.user.userId);
    return res.json(rfqs.map((rfq) => {
      const request = rfq.toObject();
      request.offers = request.offers.filter(
        (offer) => String(offer.supplier?._id || offer.supplier) === sellerId
      );
      return request;
    }));
  } catch (error) {
    console.error("GET RFQS ERROR:", error);
    return res.status(500).json({ message: "Could not load sourcing requests" });
  }
};

exports.submitRfqOffer = async (req, res) => {
  try {
    const supplier = await User.findOne({
      _id: req.user.userId,
      role: "SELLER",
      approved: true
    }).select("_id");
    if (!supplier) {
      return res.status(403).json({ message: "Only approved suppliers can submit offers" });
    }

    const unitPrice = Number(req.body?.unitPrice);
    const incoterm = String(req.body?.incoterm || "").toUpperCase();
    const namedPlace = String(req.body?.namedPlace || "").trim();
    const leadTimeDays = Number(req.body?.leadTimeDays);
    const notes = String(req.body?.notes || "").trim();
    const suppliedCharges = req.body?.charges || {};
    const chargeNames = [
      "packaging",
      "originTransport",
      "exportClearance",
      "loading",
      "freight",
      "insurance"
    ];
    const charges = {};

    if (!Number.isFinite(unitPrice) || unitPrice <= 0) {
      return res.status(400).json({ message: "Unit price must be greater than zero" });
    }
    if (!["EXW", "FOB"].includes(incoterm)) {
      return res.status(400).json({ message: "Choose EXW or FOB" });
    }
    if (!namedPlace || namedPlace.length > 200) {
      return res.status(400).json({ message: "Enter a named place or port (200 characters or fewer)" });
    }
    if (!Number.isInteger(leadTimeDays) || leadTimeDays < 1) {
      return res.status(400).json({ message: "Lead time must be a positive whole number of days" });
    }
    if (notes.length > 2000) {
      return res.status(400).json({ message: "Offer notes must be 2,000 characters or fewer" });
    }
    for (const key of chargeNames) {
      const value = Number(suppliedCharges[key] || 0);
      if (!Number.isFinite(value) || value < 0) {
        return res.status(400).json({ message: "Invoice charges must be zero or a positive amount" });
      }
      charges[key] = value;
    }

    const rfq = await Rfq.findOne({ _id: req.params.rfqId, status: "OPEN" });
    if (!rfq) return res.status(404).json({ message: "Open sourcing request not found" });
    if (rfq.offers.some((offer) => String(offer.supplier) === String(supplier._id))) {
      return res.status(409).json({ message: "You have already submitted an offer for this request" });
    }

    const chargeTotal = incoterm === "FOB"
      ? charges.packaging + charges.originTransport + charges.exportClearance + charges.loading
      : charges.packaging;
    const offerId = new mongoose.Types.ObjectId();
    const offer = {
      _id: offerId,
      supplier: supplier._id,
      unitPrice,
      incoterm,
      namedPlace,
      charges,
      leadTimeDays,
      notes,
      invoiceNumber: `PI-${rfq._id.toString().slice(-6).toUpperCase()}-${offerId.toString().slice(-6).toUpperCase()}`,
      invoiceTotal: unitPrice * rfq.targetQuantity + chargeTotal
    };
    const updatedRfq = await Rfq.findOneAndUpdate(
      {
        _id: rfq._id,
        status: "OPEN",
        "offers.supplier": { $ne: supplier._id }
      },
      { $push: { offers: offer } },
      { new: true, runValidators: true }
    );
    if (!updatedRfq) {
      return res.status(409).json({ message: "This request is no longer open or you already submitted an offer" });
    }

    return res.status(201).json({
      message: "Pro-forma invoice submitted",
      offer: updatedRfq.offers.id(offerId)
    });
  } catch (error) {
    console.error("SUBMIT RFQ OFFER ERROR:", error);
    return res.status(400).json({ message: "Could not submit supplier offer" });
  }
};

exports.acceptRfqOffer = async (req, res) => {
  try {
    const request = await Rfq.findOne({
      _id: req.params.rfqId,
      requester: req.user.userId
    });
    if (!request) return res.status(404).json({ message: "Sourcing request not found" });
    if (request.status === "AWARDED") {
      if (String(request.selectedOffer) !== String(req.params.offerId)) {
        return res.status(409).json({ message: "Another supplier has already been selected" });
      }
      const existingOrder = await Order.findOne({ rfq: request._id });
      if (existingOrder) return res.json({ message: "Supplier already selected", order: existingOrder });
    }

    const rfq = await Rfq.findOneAndUpdate(
      {
        _id: request._id,
        requester: req.user.userId,
        status: "OPEN",
        "offers._id": req.params.offerId
      },
      {
        $set: {
          status: "AWARDED",
          selectedOffer: req.params.offerId
        }
      },
      { new: true }
    )
      .populate("requester", "name companyName")
      .populate("offers.supplier", "name companyName email");

    if (!rfq) {
      return res.status(409).json({
        message: "This request is no longer open or the selected offer was not found"
      });
    }

    const offer = rfq.offers.id(req.params.offerId);
    try {
      const order = await Order.create({
        buyer: req.user.userId,
        seller: offer.supplier._id,
        rfq: rfq._id,
        items: [{
          name: rfq.productCategory,
          quantity: rfq.targetQuantity,
          price: offer.unitPrice
        }],
        totalAmount: offer.unitPrice * rfq.targetQuantity,
        address: rfq.destination,
        status: "PENDING",
        invoice: {
          incoterm: offer.incoterm,
          namedPlace: offer.namedPlace,
          charges: offer.charges,
          invoiceTotal: offer.invoiceTotal,
          invoiceNumber: offer.invoiceNumber,
          generatedAt: offer.generatedAt
        }
      });
      return res.json({ message: "Supplier selected and order created", rfq, order });
    } catch (error) {
      await Rfq.updateOne(
        { _id: rfq._id, status: "AWARDED", selectedOffer: req.params.offerId },
        { $set: { status: "OPEN" }, $unset: { selectedOffer: 1 } }
      );
      throw error;
    }
  } catch (error) {
    console.error("ACCEPT RFQ OFFER ERROR:", error);
    return res.status(500).json({ message: "Could not create an order from this supplier offer" });
  }
};

async function findParticipantOrder(orderId, user) {
  const order = await Order.findById(orderId).select("buyer seller");
  if (!order) return null;

  const userId = String(user.userId);
  const isBuyer = user.role === "BUYER" && String(order.buyer) === userId;
  const isSeller = user.role === "SELLER" && String(order.seller) === userId;
  return isBuyer || isSeller ? order : null;
}

exports.getOrderMessages = async (req, res) => {
  try {
    const order = await findParticipantOrder(req.params.orderId, req.user);
    if (!order) return res.status(404).json({ message: "Order not found" });

    const messages = await Message.find({ order: order._id })
      .sort({ createdAt: 1 })
      .populate("sender", "name role");
    res.json(messages);
  } catch (error) {
    res.status(400).json({ message: "Could not load order messages" });
  }
};

exports.sendOrderMessage = async (req, res) => {
  try {
    const body = String(req.body?.body || "").trim();
    if (!body) return res.status(400).json({ message: "Message cannot be empty" });
    if (body.length > 2000) return res.status(400).json({ message: "Message must be 2,000 characters or fewer" });

    const order = await findParticipantOrder(req.params.orderId, req.user);
    if (!order) return res.status(404).json({ message: "Order not found" });

    const message = await Message.create({
      order: order._id,
      sender: req.user.userId,
      senderRole: req.user.role,
      body
    });
    await message.populate("sender", "name role");
    res.status(201).json(message);
  } catch (error) {
    res.status(400).json({ message: "Could not send message" });
  }
};
