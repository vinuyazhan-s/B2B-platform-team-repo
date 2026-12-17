const User = require("../models/User");
const Order = require("../models/Order");

/* ADMIN STATS */
exports.getAdminStats = async (req, res) => {
  try {
    const buyers = await User.countDocuments({ role: "BUYER" });
    const sellers = await User.countDocuments({ role: "SELLER" });
    const activeSellers = await User.countDocuments({
      role: "SELLER",
      approved: true,
    });

    res.json({
      buyers,
      sellers,
      activeSellers,
    });
  } catch (err) {
    res.status(500).json({ message: "Failed to load stats" });
  }
};

/* PENDING SELLERS */
exports.getPendingSellers = async (req, res) => {
  try {
    const sellers = await User.find({
      role: "SELLER",
      approved: false,
    }).select("-password");

    res.json(sellers);
  } catch (err) {
    res.status(500).json({ message: "Failed to fetch sellers" });
  }
};

/* APPROVE SELLER */
exports.approveSeller = async (req, res) => {
  try {
    await User.findByIdAndUpdate(req.params.id, {
      approved: true,
    });

    res.json({ message: "Seller approved successfully" });
  } catch (err) {
    res.status(500).json({ message: "Approval failed" });
  }
};

/* SET OR CLEAR THE SINGLE PREMIUM SELLER PLACEMENT */
exports.setFeaturedSeller = async (req, res) => {
  try {
    const { sellerId } = req.body;

    if (sellerId) {
      const seller = await User.findOne({
        _id: sellerId,
        role: "SELLER",
        approved: true,
      });

      if (!seller) {
        return res.status(404).json({ message: "Approved seller not found" });
      }

      await User.updateMany(
        { role: "SELLER", premiumFeatured: true },
        { $set: { premiumFeatured: false } },
      );
      seller.premiumFeatured = true;
      await seller.save();

      return res.json({
        message: "Premium seller placement updated",
        sellerId: seller._id,
      });
    }

    await User.updateMany(
      { role: "SELLER", premiumFeatured: true },
      { $set: { premiumFeatured: false } },
    );
    return res.json({ message: "Premium seller placement removed" });
  } catch (err) {
    console.error("SET FEATURED SELLER ERROR:", err);
    return res
      .status(500)
      .json({ message: "Could not update premium seller placement" });
  }
};

exports.getApprovedSellers = async (req, res) => {
  try {
    const sellers = await User.find({
      role: "SELLER",
      approved: true,
    }).select("name email");

    res.json(sellers);
  } catch (err) {
    res.status(500).json({ message: "Failed to fetch approved sellers" });
  }
};

exports.getUsers = async (req, res) => {
  try {
    const [buyers, sellers] = await Promise.all([
      User.find({ role: "BUYER" }).select("name email createdAt"),
      User.find({ role: "SELLER" }).select(
        "name email companyName companyAddress gstNumber approved premiumFeatured createdAt",
      ),
    ]);
    res.json({ buyers, sellers });
  } catch (err) {
    res.status(500).json({ message: "Failed to fetch users" });
  }
};

exports.getOrders = async (req, res) => {
  try {
    const orders = await Order.find()
      .sort({ createdAt: -1 })
      .populate("buyer", "name email")
      .populate("seller", "name email");
    res.json(orders);
  } catch (err) {
    res.status(500).json({ message: "Failed to fetch orders" });
  }
};
