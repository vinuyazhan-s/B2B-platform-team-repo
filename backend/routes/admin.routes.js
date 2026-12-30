const express = require("express");
const router = express.Router();

const adminController = require("../controllers/admin.controller");
const auth = require("../middleware/auth.middleware");
const role = require("../middleware/role.middleware");

// 🔹 Pending sellers
router.get(
  "/pending-sellers",
  auth,
  role("ADMIN"),
  adminController.getPendingSellers,
);

// 🔹 Approved sellers
router.get(
  "/approved-sellers",
  auth,
  role("ADMIN"),
  adminController.getApprovedSellers,
);

// 🔹 Approve seller
router.put(
  "/approve-seller/:id",
  auth,
  role("ADMIN"),
  adminController.approveSeller,
);

router.post(
  "/sellers/:id/verify-gstin",
  auth,
  role("ADMIN"),
  adminController.verifySellerGstin,
);

router.put(
  "/featured-seller",
  auth,
  role("ADMIN"),
  adminController.setFeaturedSeller,
);

// 🔹 Admin stats
router.get("/stats", auth, role("ADMIN"), adminController.getAdminStats);

router.get("/users", auth, role("ADMIN"), adminController.getUsers);
router.get("/orders", auth, role("ADMIN"), adminController.getOrders);

module.exports = router;
