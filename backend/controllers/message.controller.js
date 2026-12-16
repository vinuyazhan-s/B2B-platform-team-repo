const Order = require("../models/Order");
const Message = require("../models/Message");
const Rfq = require("../models/Rfq");

exports.submitRfq = async (req, res) => {
  try {
    const productCategory = String(req.body?.productCategory || "").trim();
    const targetQuantity = Number(req.body?.targetQuantity);
    const incoterm = String(req.body?.incoterm || "").toUpperCase();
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
    if (notes.length > 2000) {
      return res.status(400).json({ message: "Notes must be 2,000 characters or fewer" });
    }

    const rfq = await Rfq.create({
      requester: req.user.userId,
      productCategory,
      targetQuantity,
      incoterm,
      notes
    });
    res.status(201).json({ message: "Quote request submitted", rfq });
  } catch (error) {
    console.error("SUBMIT RFQ ERROR:", error);
    res.status(400).json({ message: "Could not submit quote request" });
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
