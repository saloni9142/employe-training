const express = require("express");
const router = express.Router();

const {
  createDailyProgress,
  getMyProgress,
  getAllProgress,
  updateMyProgress,
  deleteMyProgress,
} = require("../controllers/dailyProgressController");

const { protect, adminOnly } = require("../middleware/authMiddleware");

// Employee routes
router.post("/", protect, createDailyProgress);
router.get("/my-progress", protect, getMyProgress);
router.put("/:id", protect, updateMyProgress);
router.delete("/:id", protect, deleteMyProgress);

// Admin route
router.get("/all", protect, adminOnly, getAllProgress);

module.exports = router;

