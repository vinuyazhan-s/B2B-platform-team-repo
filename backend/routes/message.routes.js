const express = require("express");
const auth = require("../middleware/auth.middleware");
const role = require("../middleware/role.middleware");
const {
  getOrderMessages,
  sendOrderMessage,
  submitRfq,
  getRfqs,
  submitRfqOffer,
  acceptRfqOffer
} = require("../controllers/message.controller");

const router = express.Router();
router.post("/rfq", auth, role("BUYER"), submitRfq);
router.get("/rfq", auth, role("BUYER", "SELLER"), getRfqs);
router.post("/rfq/:rfqId/offers", auth, role("SELLER"), submitRfqOffer);
router.put("/rfq/:rfqId/offers/:offerId/accept", auth, role("BUYER"), acceptRfqOffer);
router.get("/orders/:orderId", auth, role("BUYER", "SELLER"), getOrderMessages);
router.post("/orders/:orderId", auth, role("BUYER", "SELLER"), sendOrderMessage);

module.exports = router;
