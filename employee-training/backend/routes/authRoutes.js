const express = require("express");
const router = express.Router();
const {
  login,
  register,
  getMe,
  updateProfile,
  resetPassword,
} = require("../controllers/authController");
const { protect } = require("../middleware/authMiddleware");

router.post("/login", login);
router.post("/register", register);
router.post("/forgot-password", resetPassword);
router.get("/me", protect, getMe);
router.put("/profile", protect, updateProfile);

module.exports = router;