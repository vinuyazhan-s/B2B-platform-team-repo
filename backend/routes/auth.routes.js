const express = require("express");
const router = express.Router();
const { register, login, changeAdminPassword, getCurrentUser } = require("../controllers/auth.controller");
const auth = require("../middleware/auth.middleware");

router.post("/register", register);
router.post("/login", login);
router.get("/me", auth, getCurrentUser);
router.put("/admin/password", auth, changeAdminPassword);

module.exports = router;
