const express = require("express");
const router = express.Router();
const { register, login, changeAdminPassword } = require("../controllers/auth.controller");
const auth = require("../middleware/auth.middleware");

router.post("/register", register);
router.post("/login", login);
router.put("/admin/password", auth, changeAdminPassword);

module.exports = router;
