const Cart = require("../models/Cart");
const Order = require("../models/Order");
const Product = require("../models/Product");

/* =========================
   BUYER: PLACE ORDER
========================= */
exports.placeOrder = async (req, res) => {
  try {
    const userId = req.user.userId;
    const { address, mobile, name } = req.body;

    if (!address || !mobile) {
      return res
        .status(400)
        .json({ message: "Address and mobile are required" });
    }

    const cart = await Cart.findOne({ user: userId }).populate("items.product");

    if (!cart || cart.items.length === 0) {
      return res.status(400).json({ message: "Cart is empty" });
    }

    for (const item of cart.items) {
      const product = item.product;
      if (!product)
        return res
          .status(400)
          .json({ message: "A product in your cart is no longer available" });
      if (
        item.quantity < product.minOrderQuantity ||
        item.quantity > product.stock
      ) {
        return res.status(400).json({
          message: `${product.name} must be ordered in quantities between ${product.minOrderQuantity} and ${product.stock}`,
        });
      }
    }

    const itemsBySeller = new Map();
    for (const item of cart.items) {
      const sellerId = String(item.product.seller);
      if (!itemsBySeller.has(sellerId)) itemsBySeller.set(sellerId, []);
      itemsBySeller.get(sellerId).push(item);
    }

    const orders = [];
    for (const [sellerId, sellerItems] of itemsBySeller) {
      const order = await Order.create({
        buyer: userId,
        seller: sellerId,
        items: sellerItems.map((item) => ({
          product: item.product._id,
          name: item.product.name,
          quantity: item.quantity,
          price: item.product.price,
        })),
        totalAmount: sellerItems.reduce(
          (sum, item) => sum + item.quantity * item.product.price,
          0,
        ),
        address,
        mobile,
        name,
        status: "PENDING",
      });
      orders.push(order);
    }

    cart.items = [];
    await cart.save();

    res.json({
      message: `${orders.length} order${orders.length === 1 ? "" : "s"} placed successfully`,
      orders,
    });
  } catch (err) {
    console.error("PLACE ORDER ERROR:", err);
    res.status(500).json({ message: "Order failed" });
  }
};

/* =========================
   SELLER: VIEW ORDERS
========================= */
exports.getSellerOrders = async (req, res) => {
  try {
    const orders = await Order.find({
      seller: req.user.userId,
    })
      .sort({ createdAt: -1 })
      .populate("buyer", "name email")
      .populate("seller", "name email companyName companyAddress gstNumber")
      .populate("items.product", "name price");

    res.json(orders);
  } catch (err) {
    res.status(500).json({ message: "Failed to fetch seller orders" });
  }
};

exports.saveSellerInvoice = async (req, res) => {
  try {
    const { incoterm, namedPlace, charges = {} } = req.body || {};
    if (!["EXW", "FOB"].includes(incoterm)) {
      return res
        .status(400)
        .json({ message: "Choose EXW or FOB Incoterms 2020" });
    }
    if (!String(namedPlace || "").trim()) {
      return res.status(400).json({
        message: "Enter the named place or port for the selected Incoterm",
      });
    }

    const chargeNames = [
      "packaging",
      "originTransport",
      "exportClearance",
      "loading",
      "freight",
      "insurance",
    ];
    const invoiceCharges = {};
    for (const key of chargeNames) {
      const amount = Number(charges[key] || 0);
      if (!Number.isFinite(amount) || amount < 0) {
        return res.status(400).json({
          message: "Invoice charges must be zero or a positive amount",
        });
      }
      invoiceCharges[key] = amount;
    }

    const order = await Order.findOne({
      _id: req.params.id,
      seller: req.user.userId,
    });
    if (!order) return res.status(404).json({ message: "Order not found" });

    const storedGoodsTotal = Number(order.totalAmount);
    const goodsTotal =
      Number.isFinite(storedGoodsTotal) && storedGoodsTotal > 0
        ? storedGoodsTotal
        : order.items.reduce(
            (sum, item) =>
              sum + Number(item.price || 0) * Number(item.quantity || 0),
            0,
          );
    const sellerCharges =
      incoterm === "FOB"
        ? invoiceCharges.packaging +
          invoiceCharges.originTransport +
          invoiceCharges.exportClearance +
          invoiceCharges.loading
        : invoiceCharges.packaging;

    order.invoice = {
      incoterm,
      namedPlace: String(namedPlace).trim(),
      charges: invoiceCharges,
      invoiceTotal: goodsTotal + sellerCharges,
      invoiceNumber: `INV-${order._id.toString().toUpperCase()}`,
      generatedAt: new Date(),
    };
    await order.save();
    res.json({ message: "Invoice saved", invoice: order.invoice });
  } catch (err) {
    res.status(500).json({ message: "Failed to save invoice" });
  }
};

/* =========================
   SELLER: APPROVE ORDER
========================= */
exports.approveOrder = async (req, res) => {
  try {
    const order = await Order.findOne({
      _id: req.params.id,
      seller: req.user.userId,
    }).populate("items.product");

    if (!order) {
      return res
        .status(404)
        .json({ message: "Order not found for this seller" });
    }
    if (order.status === "APPROVED") {
      return res.status(400).json({ message: "Order is already approved" });
    }

    for (const item of order.items) {
      if (!item.product) continue;
      const product = await Product.findOne({
        _id: item.product._id,
        seller: req.user.userId,
      });

      if (!product) {
        return res.status(404).json({
          message: "One of the ordered products is no longer available",
        });
      }
      if (product.stock < item.quantity) {
        return res.status(400).json({
          message: `Insufficient stock for ${item.name || product.name}`,
        });
      }

      product.stock -= item.quantity;
      await product.save();
    }

    order.status = "APPROVED";
    await order.save();

    res.json({ message: "Order approved & stock updated" });
  } catch (err) {
    console.error("APPROVAL ERROR:", err);
    res.status(500).json({ message: "Approval failed" });
  }
};

/* =========================
   BUYER: ORDER STATUS
========================= */
exports.getBuyerOrders = async (req, res) => {
  try {
    const orders = await Order.find({
      buyer: req.user.userId,
    })
      .sort({ createdAt: -1 })
      .populate("buyer", "name email")
      .populate("seller", "name email companyName companyAddress gstNumber")
      .populate(
        "items.product",
        "name price image specifications minOrderQuantity",
      );

    res.json(orders);
  } catch (err) {
    res.status(500).json({ message: "Failed to fetch orders" });
  }
};
