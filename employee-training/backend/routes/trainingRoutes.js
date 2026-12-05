
const express = require("express");
const router = express.Router();

const {
  createTraining,
  getAllTrainings,
  getTrainingById,
  updateTraining,
  deleteTraining,
} = require("../controllers/trainingController");

const { protect, adminOnly } = require("../middleware/authMiddleware");

// Admin only routes
router.post("/", protect, adminOnly, createTraining);
router.get("/", protect, getAllTrainings);
router.get("/:id", protect, getTrainingById);
router.put("/:id", protect, adminOnly, updateTraining);
router.delete("/:id", protect, adminOnly, deleteTraining);

module.exports = router;

