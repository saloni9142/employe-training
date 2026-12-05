const Assignment = require("../models/Assignment");
const User = require("../models/User");
const Training = require("../models/Training");
const DailyProgress = require("../models/DailyProgress");

// 1. CREATE ASSIGNMENT
const createAssignment = async (req, res) => {
  try {
    const { employee, training, assignedDate, dueDate } = req.body;

    if (!employee || !training || !dueDate) {
      return res.status(400).json({
        success: false,
        message: "Employee, training and due date are required",
      });
    }

    const employeeExists = await User.findOne({
      _id: employee,
      role: "employee",
      isActive: true,
    });

    if (!employeeExists) {
      return res.status(404).json({
        success: false,
        message: "Active employee not found",
      });
    }

    const trainingExists = await Training.findById(training);

    if (!trainingExists) {
      return res.status(404).json({
        success: false,
        message: "Training not found",
      });
    }

    const existingAssignment = await Assignment.findOne({
      employee,
      training,
    });

    if (existingAssignment) {
      return res.status(409).json({
        success: false,
        message: "Training already assigned to this employee",
      });
    }

    if (dueDate && assignedDate && new Date(dueDate) < new Date(assignedDate)) {
      return res.status(400).json({
        success: false,
        message: "Due date cannot be before assigned date",
      });
    }

    const assignment = await Assignment.create({
      employee,
      training,
      assignedDate: assignedDate || new Date(),
      dueDate,
      status: "pending",
    });

    res.status(201).json({
      success: true,
      message: "Training assigned successfully",
      assignment,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

// 2. GET ALL ASSIGNMENTS
const getAllAssignments = async (req, res) => {
  try {
    const assignments = await Assignment.find()
      .populate("employee", "name email department")
      .populate("training", "title category duration")
      .sort({ createdAt: -1 });

    res.status(200).json({
      success: true,
      count: assignments.length,
      assignments,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

// 3. GET SINGLE ASSIGNMENT
const getAssignmentById = async (req, res) => {
  try {
    const assignment = await Assignment.findById(req.params.id)
      .populate("employee", "name email department")
      .populate("training", "title category duration topics");

    if (!assignment) {
      return res.status(404).json({
        success: false,
        message: "Assignment not found",
      });
    }

    res.status(200).json({
      success: true,
      assignment,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

// 4. UPDATE ASSIGNMENT
const updateAssignment = async (req, res) => {
  try {
    const { employee, training, assignedDate, dueDate, status } = req.body;

    const assignment = await Assignment.findById(req.params.id);

    if (!assignment) {
      return res.status(404).json({
        success: false,
        message: "Assignment not found",
      });
    }

    if (employee || training) {
      const newEmployee = employee || assignment.employee;
      const newTraining = training || assignment.training;

      const duplicate = await Assignment.findOne({
        employee: newEmployee,
        training: newTraining,
        _id: { $ne: assignment._id },
      });

      if (duplicate) {
        return res.status(409).json({
          success: false,
          message: "This training is already assigned to this employee",
        });
      }

      if (employee) {
        const employeeExists = await User.findOne({
          _id: employee,
          role: "employee",
          isActive: true,
        });

        if (!employeeExists) {
          return res.status(404).json({
            success: false,
            message: "Active employee not found",
          });
        }
      }

      if (training) {
        const trainingExists = await Training.findById(training);

        if (!trainingExists) {
          return res.status(404).json({
            success: false,
            message: "Training not found",
          });
        }
      }

      assignment.employee = newEmployee;
      assignment.training = newTraining;
    }

    const newAssignedDate = assignedDate || assignment.assignedDate;
    const newDueDate = dueDate || assignment.dueDate;

    if (new Date(newDueDate) < new Date(newAssignedDate)) {
      return res.status(400).json({
        success: false,
        message: "Due date cannot be before assigned date",
      });
    }

    if (assignedDate) assignment.assignedDate = assignedDate;
    if (dueDate) assignment.dueDate = dueDate;

    // Only allow valid assignment statuses
    if (status) {
      if (!["pending", "in-progress", "completed"].includes(status)) {
        return res.status(400).json({
          success: false,
          message: "Invalid assignment status",
        });
      }
      assignment.status = status;
    }

    await assignment.save();

    res.status(200).json({
      success: true,
      message: "Assignment updated successfully",
      assignment,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

// 5. DELETE ASSIGNMENT
const deleteAssignment = async (req, res) => {
  try {
    const assignment = await Assignment.findByIdAndDelete(req.params.id);

    if (!assignment) {
      return res.status(404).json({
        success: false,
        message: "Assignment not found",
      });
    }

    res.status(200).json({
      success: true,
      message: "Assignment deleted successfully",
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

const getMyAssignments = async (req, res) => {
  try {
    const assignments = await Assignment.find({ employee: req.user._id })
      .populate("training")
      .sort({ createdAt: -1 });

    const progressList = await DailyProgress.find({ employee: req.user._id });

    const result = assignments
      .filter((item) => item.training)
      .map((item) => {
        const training = item.training;
        const itemProgress = progressList.filter(
          (p) => p.assignment && p.assignment.toString() === item._id.toString()
        );

        const totalMinutesSpent = itemProgress.reduce(
          (sum, p) => sum + (p.timeSpentMinutes || 0),
          0
        );

        const topicProgress = {};
        let progress = 0;

        if (training.topics && training.topics.length > 0) {
          let totalPct = 0;
          training.topics.forEach((topic) => {
            const topicIdStr = topic._id.toString();
            const topicLogs = itemProgress.filter(
              (p) => p.topicId && p.topicId.toString() === topicIdStr
            );

            if (topicLogs.length > 0) {
              const maxPct = Math.max(
                ...topicLogs.map((p) => p.completionPercentage || 0)
              );
              const isCompleted =
                item.status === "completed" ||
                maxPct === 100 ||
                topicLogs.some((p) => p.status === "completed");
              topicProgress[topicIdStr] = {
                completionPercentage: item.status === "completed" ? 100 : maxPct,
                status: isCompleted ? "completed" : "in-progress",
                logsCount: topicLogs.length,
              };
              totalPct += item.status === "completed" ? 100 : maxPct;
            } else {
              const fallbackPct = item.status === "completed" ? 100 : 0;
              topicProgress[topicIdStr] = {
                completionPercentage: fallbackPct,
                status: item.status === "completed" ? "completed" : "pending",
                logsCount: 0,
              };
              totalPct += fallbackPct;
            }
          });
          progress = Math.round(totalPct / training.topics.length);
        } else if (item.status === "completed") {
          progress = 100;
        } else if (itemProgress.length > 0) {
          progress = Math.max(
            ...itemProgress.map((p) => p.completionPercentage || 0)
          );
        }

        if (item.status === "completed") {
          progress = 100;
        }

        return {
          ...item.toObject(),
          progress,
          topicProgress,
          totalMinutesSpent,
          logsCount: itemProgress.length,
        };
      });

    res.status(200).json({
      success: true,
      count: result.length,
      assignments: result,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

const enrollMyTraining = async (req, res) => {
  try {
    const { training: trainingId, dueDate } = req.body;

    if (!trainingId) {
      return res.status(400).json({
        success: false,
        message: "Training ID is required",
      });
    }

    const trainingExists = await Training.findById(trainingId);
    if (!trainingExists) {
      return res.status(404).json({
        success: false,
        message: "Training not found",
      });
    }

    let assignment = await Assignment.findOne({
      employee: req.user._id,
      training: trainingId,
    }).populate("training");

    if (assignment) {
      return res.status(200).json({
        success: true,
        alreadyEnrolled: true,
        message: "Already enrolled in this training",
        assignment,
      });
    }

    const defaultDueDate = new Date();
    defaultDueDate.setDate(defaultDueDate.getDate() + 30);

    const created = await Assignment.create({
      employee: req.user._id,
      training: trainingId,
      assignedDate: new Date(),
      dueDate: dueDate || defaultDueDate,
      status: "in-progress",
    });

    assignment = await Assignment.findById(created._id).populate("training");

    res.status(201).json({
      success: true,
      message: "Enrolled in training successfully",
      assignment,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

const updateMyAssignmentStatus = async (req, res) => {
  try {
    const { status } = req.body;

    if (!["pending", "in-progress", "completed"].includes(status)) {
      return res.status(400).json({
        success: false,
        message: "Invalid assignment status",
      });
    }

    const assignment = await Assignment.findOne({
      _id: req.params.id,
      employee: req.user._id,
    }).populate("training");

    if (!assignment) {
      return res.status(404).json({
        success: false,
        message: "Assigned training not found",
      });
    }

    assignment.status = status;
    await assignment.save();

    res.status(200).json({
      success: true,
      message: "Training status updated successfully",
      assignment,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

module.exports = {
  createAssignment,
  getAllAssignments,
  getMyAssignments,
  enrollMyTraining,
  updateMyAssignmentStatus,
  getAssignmentById,
  updateAssignment,
  deleteAssignment,
};

