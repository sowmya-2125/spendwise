const express = require("express");
const c = require("../controllers/authController");
const protect = require("../middleware/auth");
const router = express.Router();

router.post("/register", c.register);
router.post("/login", c.login);
router.get("/me", protect, c.me);
router.put("/budget", protect, c.updateBudget);

module.exports = router;
