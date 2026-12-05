const express = require("express");
const router = express.Router();

const {
  getDashboardStats,
  getTrainingReports,
  getEmployeeReports,
  getDailyReports,
} = require("../controllers/reportController");

const { protect, adminOnly } = require("../middleware/authMiddleware");

router.use(protect, adminOnly);

router.get("/dashboard", getDashboardStats);
router.get("/trainings", getTrainingReports);
router.get("/employees", getEmployeeReports);
router.get("/daily", getDailyReports);

module.exports = router;

