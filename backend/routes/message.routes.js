const express = require("express");
const auth = require("../middleware/auth.middleware");
const role = require("../middleware/role.middleware");
const { getOrderMessages, sendOrderMessage, submitRfq } = require("../controllers/message.controller");

const router = express.Router();
router.post("/rfq", auth, submitRfq);
router.get("/orders/:orderId", auth, role("BUYER", "SELLER"), getOrderMessages);
router.post("/orders/:orderId", auth, role("BUYER", "SELLER"), sendOrderMessage);

module.exports = router;
