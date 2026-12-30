const Product = require("../models/Product");
const User = require("../models/User");
const cloudinary = require("../config/cloudinary");
const fs = require("fs");

/* ADD PRODUCT */
exports.addProduct = async (req, res) => {
  try {
    const body = req.body || {};
    const { name, price, stock, category, specifications } = body;
    const minOrderQuantity = Number(body.minOrderQuantity || 1);

    if (!req.user || !req.user.userId) {
      return res.status(401).json({ message: "Unauthorized" });
    }

    const missingFields = [];
    if (!String(name || "").trim()) missingFields.push("product name");
    if (!String(category || "").trim()) missingFields.push("category");
    if (
      price === undefined ||
      price === "" ||
      !Number.isFinite(Number(price)) ||
      Number(price) < 0
    )
      missingFields.push("valid price");
    if (
      stock === undefined ||
      stock === "" ||
      !Number.isInteger(Number(stock)) ||
      Number(stock) < 0
    )
      missingFields.push("whole-number stock");
    if (!Number.isInteger(minOrderQuantity) || minOrderQuantity < 1)
      missingFields.push("minimum order quantity of at least 1");
    if (missingFields.length) {
      return res
        .status(400)
        .json({
          message: `Check these product fields: ${missingFields.join(", ")}`,
        });
    }

    let imageUrl = null;
    if (req.file) {
      // If Cloudinary is configured, upload there; otherwise use local file path
      const hasCloudinaryConfig =
        process.env.CLOUDINARY_API_KEY &&
        process.env.CLOUDINARY_CLOUD_NAME &&
        process.env.CLOUDINARY_API_SECRET;

      if (hasCloudinaryConfig) {
        try {
          const result = await cloudinary.uploader.upload(req.file.path, {
            folder: "products",
          });
          imageUrl = result.secure_url;
          // remove temp file
          try {
            fs.unlinkSync(req.file.path);
          } catch (e) {
            console.warn("Failed to remove temp file", e);
          }
        } catch (err) {
          console.error("Cloudinary upload failed:", err);
          // keep local file as fallback URL (absolute URL)
          imageUrl = `${req.protocol}://${req.get("host")}/uploads/${req.file.filename}`;
        }
      } else {
        // fallback: serve directly from uploads folder
        imageUrl = `${req.protocol}://${req.get("host")}/uploads/${req.file.filename}`;
      }
    }

    const product = await Product.create({
      name,
      price: Number(price),
      stock: Number(stock),
      category,
      specifications: specifications || "",
      minOrderQuantity,
      image: imageUrl,
      seller: req.user.userId,
    });

    res.status(201).json(product);
  } catch (err) {
    console.error("ADD PRODUCT ERROR:", err);
    res.status(500).json({ message: "Add product failed" });
  }
};

/* ✅ GET SELLER PRODUCTS */
exports.getMyProducts = async (req, res) => {
  try {
    if (!req.user || !req.user.userId) {
      return res.status(401).json({ message: "Unauthorized" });
    }

    const products = await Product.find({
      seller: req.user.userId,
    });

    res.json(products);
  } catch (err) {
    console.error("GET SELLER PRODUCTS ERROR:", err);
    res.status(500).json({ message: "Fetch failed" });
  }
};

/* UPDATE PRODUCT */
exports.updateProduct = async (req, res) => {
  try {
    const updateData = { ...req.body };
    if (updateData.minOrderQuantity !== undefined) {
      updateData.minOrderQuantity = Number(updateData.minOrderQuantity);
      if (
        !Number.isInteger(updateData.minOrderQuantity) ||
        updateData.minOrderQuantity < 1
      ) {
        return res
          .status(400)
          .json({
            message: "Minimum order quantity must be a positive whole number",
          });
      }
    }

    if (req.file) {
      const hasCloudinaryConfig =
        process.env.CLOUDINARY_API_KEY &&
        process.env.CLOUDINARY_CLOUD_NAME &&
        process.env.CLOUDINARY_API_SECRET;

      if (hasCloudinaryConfig) {
        try {
          const result = await cloudinary.uploader.upload(req.file.path, {
            folder: "products",
          });
          updateData.image = result.secure_url;
          try {
            fs.unlinkSync(req.file.path);
          } catch (e) {
            console.warn("Failed to remove temp file", e);
          }
        } catch (err) {
          console.error("Cloudinary update upload failed:", err);
          // fallback to local file (absolute URL)
          updateData.image = `${req.protocol}://${req.get("host")}/uploads/${req.file.filename}`;
        }
      } else {
        updateData.image = `${req.protocol}://${req.get("host")}/uploads/${req.file.filename}`;
      }
    }

    const product = await Product.findOneAndUpdate(
      { _id: req.params.id, seller: req.user.userId },
      updateData,
      { new: true },
    );

    res.json(product);
  } catch (err) {
    console.error("UPDATE PRODUCT ERROR:", err);
    res.status(500).json({ message: "Update failed" });
  }
};

/* DELETE PRODUCT */
exports.deleteProduct = async (req, res) => {
  try {
    await Product.findOneAndDelete({
      _id: req.params.id,
      seller: req.user.userId,
    });

    res.json({ message: "Deleted successfully" });
  } catch (err) {
    console.error("DELETE PRODUCT ERROR:", err);
    res.status(500).json({ message: "Delete failed" });
  }
};

/* ✅ GET ALL PRODUCTS (BUYER) */
exports.getAllProducts = async (req, res) => {
  try {
    const products = await Product.find().populate("seller", "name email"); // ✅ THIS LINE FIXES IT

    res.json(products);
  } catch (err) {
    res.status(500).json({ message: "Failed to fetch products" });
  }
};

/* PUBLIC APPROVED SUPPLIERS WITH IN-STOCK PRODUCT COUNTS */
exports.getVerifiedSellers = async (req, res) => {
  try {
    const sellers = await User.find({ role: "SELLER", approved: true })
      .select("name companyName gstNumber gstVerification.status premiumFeatured")
      .sort({ premiumFeatured: -1, companyName: 1, name: 1 })
      .lean();

    const sellerIds = sellers.map((seller) => seller._id);
    const productCounts = await Product.aggregate([
      { $match: { seller: { $in: sellerIds }, stock: { $gt: 0 } } },
      { $group: { _id: "$seller", count: { $sum: 1 } } },
    ]);
    const countsBySeller = new Map(
      productCounts.map(({ _id, count }) => [String(_id), count]),
    );

    res.json(
      sellers.map((seller) => ({
        ...seller,
        activeProductCount: countsBySeller.get(String(seller._id)) || 0,
      })),
    );
  } catch (err) {
    console.error("GET VERIFIED SELLERS ERROR:", err);
    res.status(500).json({ message: "Failed to fetch verified suppliers" });
  }
};
