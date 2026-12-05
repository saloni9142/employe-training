const express = require("express");
const router = express.Router();

const {
  createAssignment,
  getAllAssignments,
  getMyAssignments,
  enrollMyTraining,
  updateMyAssignmentStatus,
  getAssignmentById,
  updateAssignment,
  deleteAssignment,
} = require("../controllers/assignmentController");

const { protect, adminOnly } = require("../middleware/authMiddleware");

router.get("/my", protect, getMyAssignments);
router.post("/enroll", protect, enrollMyTraining);
router.patch("/my/:id/status", protect, updateMyAssignmentStatus);

router.use(protect, adminOnly);

router.post("/", createAssignment);
router.get("/", getAllAssignments);
router.get("/:id", getAssignmentById);
router.put("/:id", updateAssignment);
router.delete("/:id", deleteAssignment);

module.exports = router;

