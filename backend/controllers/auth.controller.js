const User = require("../models/User");
const bcrypt = require("bcryptjs");
const jwt = require("jsonwebtoken");
const { GstVerificationError, verifyGstin } = require("../services/gstVerification.service");

exports.verifyGstin = async (req, res) => {
  try {
    const verification = await verifyGstin(req.body?.gstin);
    return res.json(verification);
  } catch (error) {
    if (error instanceof GstVerificationError) {
      return res.status(error.statusCode).json({ message: error.message });
    }
    console.error("GSTIN VERIFICATION ERROR:", error);
    return res.status(502).json({ message: "GST verification failed" });
  }
};

/* REGISTER */
exports.register = async (req, res) => {
  try {
    const { name, email, password } = req.body;
    const role = String(req.body.role || "BUYER").toUpperCase();
    const companyName = String(req.body.companyName || "").trim();
    const companyAddress = String(req.body.companyAddress || "").trim();
    const gstNumber = String(req.body.gstNumber || "").trim().toUpperCase();

    if (!name || !email || !password)
      return res.status(400).json({ message: "Name, email, and password are required" });
    if (!["BUYER", "SELLER"].includes(role))
      return res.status(400).json({ message: "Invalid registration role" });
    if (role === "SELLER") {
      if (!companyName || !companyAddress || !gstNumber)
        return res.status(400).json({ message: "Company name, address, and GST number are required for seller registration" });
      if (!/^\d{2}[A-Z]{5}\d{4}[A-Z][1-9A-Z]Z[0-9A-Z]$/.test(gstNumber))
        return res.status(400).json({ message: "Enter a valid 15-character GST number" });
    }

    const existingUser = await User.findOne({ email });
    if (existingUser)
      return res.status(400).json({ message: "User already exists" });

    const hashedPassword = await bcrypt.hash(password, 10);

    const gstVerification = role === "SELLER" ? await verifyGstin(gstNumber) : null;
    const user = await User.create({
      name,
      email,
      password: hashedPassword,
      role,
      companyName: role === "SELLER" ? companyName : "",
      companyAddress: role === "SELLER" ? companyAddress : "",
      gstNumber: role === "SELLER" ? gstNumber : "",
      ...(gstVerification ? { gstVerification } : {}),
      approved: role === "SELLER" ? false : true
    });

    res.status(201).json({
      message: "Registered successfully",
      gstVerification,
    });
  } catch (error) {
    if (error instanceof GstVerificationError) {
      return res.status(error.statusCode).json({ message: error.message });
    }
    res.status(500).json({ message: "Registration failed" });
  }
};

/* LOGIN */
exports.login = async (req, res) => {
  try {
    const { email, username, password } = req.body;
    const loginName = String(username || email || "").trim();

    const user = await User.findOne({
      $or: [{ email: loginName.toLowerCase() }, { name: loginName }]
    });
    if (!user)
      return res.status(404).json({ message: "User not found" });

    const isMatch = await bcrypt.compare(password, user.password);
    if (!isMatch)
      return res.status(401).json({ message: "Invalid credentials" });

    if (user.role === "SELLER" && !user.approved)
      return res.status(403).json({ message: "Seller not approved yet" });

    const token = jwt.sign(
      { userId: user._id, role: user.role },
      process.env.JWT_SECRET,
      { expiresIn: "1d" }
    );

    res.json({ token, role: user.role });
  } catch (error) {
    res.status(500).json({ message: "Login failed" });
  }
};

exports.changeAdminPassword = async (req, res) => {
  try {
    const { currentPassword, newPassword } = req.body;
    if (!currentPassword || !newPassword || newPassword.length < 8) {
      return res.status(400).json({ message: "Enter your current password and a new password with at least 8 characters" });
    }
    const user = await User.findById(req.user.userId);
    if (!user || user.role !== "ADMIN") {
      return res.status(403).json({ message: "Admin access required" });
    }
    const matches = await bcrypt.compare(currentPassword, user.password);
    if (!matches) return res.status(401).json({ message: "Current password is incorrect" });
    user.password = await bcrypt.hash(newPassword, 10);
    await user.save();
    res.json({ message: "Admin password changed successfully" });
  } catch (error) {
    res.status(500).json({ message: "Could not change password" });
  }
};

exports.getCurrentUser = async (req, res) => {
  try {
    const user = await User.findById(req.user.userId)
      .select("name email role companyName");
    if (!user) return res.status(404).json({ message: "User not found" });
    res.json(user);
  } catch (error) {
    res.status(500).json({ message: "Could not load account profile" });
  }
};
