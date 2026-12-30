const express = require("express");
const router = express.Router();
const {
  register,
  login,
  changeAdminPassword,
  getCurrentUser,
  verifyGstin,
} = require("../controllers/auth.controller");
const auth = require("../middleware/auth.middleware");

router.post("/register", register);
router.post("/verify-gstin", verifyGstin);
router.post("/login", login);
router.get("/me", auth, getCurrentUser);
router.put("/admin/password", auth, changeAdminPassword);

module.exports = router;
