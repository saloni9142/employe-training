const User = require("../models/User");
const Training = require("../models/Training");
const Assignment = require("../models/Assignment");
const DailyProgress = require("../models/DailyProgress");

// 1. DASHBOARD STATISTICS
const getDashboardStats = async (req, res) => {
  try {
    const [
      totalEmployees,
      activeTrainings,
      completedTrainings,
      pendingAssignments,
      totalAssignments,
      completedAssignments,
    ] = await Promise.all([
      User.countDocuments({
        role: "employee",
        isActive: true,
      }),
      Training.countDocuments({ status: "ongoing" }),
      Training.countDocuments({ status: "completed" }),
      Assignment.countDocuments({ status: "pending" }),
      Assignment.countDocuments(),
      Assignment.countDocuments({ status: "completed" }),
    ]);

    res.status(200).json({
      success: true,
      stats: {
        totalEmployees,
        activeTrainings,
        completedTrainings,
        pendingAssignments,
        totalAssignments,
        completedAssignments,
      },
    });

  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

// 2. TRAINING REPORT
const getTrainingReports = async (req, res) => {
  try {
    const reports = await Assignment.aggregate([
      {
        $group: {
          _id: "$training",
          totalEmployees: { $sum: 1 },
          completed: {
            $sum: {
              $cond: [
                { $eq: ["$status", "completed"] },
                1,
                0,
              ],
            },
          },
          pending: {
            $sum: {
              $cond: [
                { $eq: ["$status", "pending"] },
                1,
                0,
              ],
            },
          },
          inProgress: {
            $sum: {
              $cond: [
                { $eq: ["$status", "in-progress"] },
                1,
                0,
              ],
            },
          },
        },
      },
      {
        $lookup: {
          from: "trainings",
          localField: "_id",
          foreignField: "_id",
          as: "training",
        },
      },
      { $unwind: "$training" },
      {
        $project: {
          _id: 1,
          title: "$training.title",
          category: "$training.category",
          totalEmployees: 1,
          completed: 1,
          pending: 1,
          inProgress: 1,
        },
      },
    ]);

    res.status(200).json({
      success: true,
      reports,
    });

  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

// 3. EMPLOYEE REPORT
const getEmployeeReports = async (req, res) => {
  try {
    const reports = await Assignment.aggregate([
      {
        $group: {
          _id: "$employee",
          totalTrainings: { $sum: 1 },
          completedTrainings: {
            $sum: {
              $cond: [
                { $eq: ["$status", "completed"] },
                1,
                0,
              ],
            },
          },
        },
      },
      {
        $lookup: {
          from: "users",
          localField: "_id",
          foreignField: "_id",
          as: "employee",
        },
      },
      { $unwind: "$employee" },
      {
        $project: {
          name: "$employee.name",
          email: "$employee.email",
          department: "$employee.department",
          totalTrainings: 1,
          completedTrainings: 1,
          progressPercentage: {
            $round: [
              {
                $cond: [
                  { $gt: ["$totalTrainings", 0] },
                  {
                    $multiply: [
                      {
                        $divide: [
                          "$completedTrainings",
                          "$totalTrainings",
                        ],
                      },
                      100,
                    ],
                  },
                  0,
                ],
              },
              0,
            ],
          },
        },
      },
    ]);

    res.status(200).json({
      success: true,
      reports,
    });

  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

// 4. DAILY LEARNING ACTIVITY
const getDailyReports = async (req, res) => {
  try {
    const reports = await DailyProgress.find()
      .populate("employee", "name email department")
      .populate("training", "title topics")
      .sort({ date: -1 });

    res.status(200).json({
      success: true,
      count: reports.length,
      reports,
    });

  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

module.exports = {
  getDashboardStats,
  getTrainingReports,
  getEmployeeReports,
  getDailyReports,
};

