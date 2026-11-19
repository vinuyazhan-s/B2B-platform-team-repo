const express = require("express");
const auth = require("../middleware/auth.middleware");
const role = require("../middleware/role.middleware");
const { getOrderMessages, sendOrderMessage } = require("../controllers/message.controller");

const router = express.Router();
router.get("/orders/:orderId", auth, role("BUYER", "SELLER"), getOrderMessages);
router.post("/orders/:orderId", auth, role("BUYER", "SELLER"), sendOrderMessage);

module.exports = router;
