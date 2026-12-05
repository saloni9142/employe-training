const DailyProgress = require("../models/DailyProgress");
const Assignment = require("../models/Assignment");
const Training = require("../models/Training");

const syncAssignmentStatus = async (assignmentData, training, userId) => {
  if (!assignmentData || !training) return;

  const allLogs = await DailyProgress.find({
    employee: userId,
    assignment: assignmentData._id,
  });

  if (allLogs.length === 0) {
    if (assignmentData.status !== "pending") {
      assignmentData.status = "pending";
      await assignmentData.save();
    }
    return;
  }

  let allDone = false;
  if (training.topics && training.topics.length > 0) {
    allDone = training.topics.every((topic) =>
      allLogs.some(
        (log) =>
          log.topicId &&
          log.topicId.toString() === topic._id.toString() &&
          (log.status === "completed" || log.completionPercentage === 100)
      )
    );
  } else {
    allDone = allLogs.some(
      (log) => log.status === "completed" || log.completionPercentage === 100
    );
  }

  assignmentData.status = allDone ? "completed" : "in-progress";
  await assignmentData.save();
};

const normalizeProgressDate = (dateInput) => {
  const parsed = new Date(dateInput);
  if (Number.isNaN(parsed.getTime())) return null;
  parsed.setUTCHours(0, 0, 0, 0);
  return parsed;
};

// 1. SUBMIT DAILY PROGRESS
const createDailyProgress = async (req, res) => {
  try {
    const {
      assignment,
      topicId,
      date,
      timeSpentMinutes,
      completionPercentage,
      status,
      whatLearned,
      challenges,
      nextPlan,
    } = req.body;

    if (!assignment || !date || !whatLearned?.trim()) {
      return res.status(400).json({
        success: false,
        message: "Assignment, date and learning summary are required",
      });
    }

    const assignmentData = await Assignment.findOne({
      _id: assignment,
      employee: req.user._id,
    });

    if (!assignmentData) {
      return res.status(404).json({
        success: false,
        message: "Assigned training not found",
      });
    }

    const training = await Training.findById(assignmentData.training);

    if (!training) {
      return res.status(404).json({
        success: false,
        message: "Training not found",
      });
    }

    const hasTopics = training.topics && training.topics.length > 0;
    let resolvedTopicId = null;

    if (hasTopics) {
      if (!topicId || topicId === "general") {
        return res.status(400).json({
          success: false,
          message: "Please select a topic",
        });
      }

      const topicExists = training.topics.some(
        (topic) => topic._id.toString() === String(topicId)
      );

      if (!topicExists) {
        return res.status(400).json({
          success: false,
          message: "Invalid topic selected",
        });
      }

      resolvedTopicId = topicId;
    }

    const progressDate = normalizeProgressDate(date);

    if (!progressDate) {
      return res.status(400).json({
        success: false,
        message: "Invalid date",
      });
    }

    const existingProgress = await DailyProgress.findOne({
      employee: req.user._id,
      training: training._id,
      topicId: resolvedTopicId,
      date: progressDate,
    });

    if (existingProgress) {
      return res.status(409).json({
        success: false,
        message: "Progress already submitted for this topic today. You can edit the existing entry below.",
      });
    }

    const minutes = Number(timeSpentMinutes);
    const completion = Number(completionPercentage);

    if (
      !Number.isFinite(minutes) ||
      minutes <= 0 ||
      !Number.isFinite(completion) ||
      completion < 0 ||
      completion > 100
    ) {
      return res.status(400).json({
        success: false,
        message: "Invalid time or completion percentage",
      });
    }

    const resolvedStatus =
      status === "completed" || completion === 100 ? "completed" : "in-progress";

    const progress = await DailyProgress.create({
      employee: req.user._id,
      assignment: assignmentData._id,
      training: training._id,
      topicId: resolvedTopicId,
      date: progressDate,
      timeSpentMinutes: minutes,
      completionPercentage: completion,
      status: resolvedStatus,
      whatLearned: whatLearned.trim(),
      challenges: challenges || "",
      nextPlan: nextPlan || "",
    });

    await syncAssignmentStatus(assignmentData, training, req.user._id);

    const populated = await DailyProgress.findById(progress._id)
      .populate("training", "title category topics")
      .populate("assignment", "assignedDate dueDate status");

    res.status(201).json({
      success: true,
      message: "Daily progress submitted successfully",
      progress: populated,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

// 2. EMPLOYEE: GET MY PROGRESS
const getMyProgress = async (req, res) => {
  try {
    const progress = await DailyProgress.find({
      employee: req.user._id,
    })
      .populate("training", "title category topics")
      .populate("assignment", "assignedDate dueDate status")
      .sort({ date: -1, createdAt: -1 });

    res.status(200).json({
      success: true,
      count: progress.length,
      progress,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

// 3. ADMIN: GET ALL EMPLOYEES' PROGRESS
const getAllProgress = async (req, res) => {
  try {
    const progress = await DailyProgress.find()
      .populate("employee", "name email department")
      .populate("training", "title category topics")
      .populate("assignment", "dueDate status")
      .sort({ date: -1, createdAt: -1 });

    res.status(200).json({
      success: true,
      count: progress.length,
      progress,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

// 4. EMPLOYEE: UPDATE MY PROGRESS
const updateMyProgress = async (req, res) => {
  try {
    const {
      timeSpentMinutes,
      completionPercentage,
      status,
      whatLearned,
      challenges,
      nextPlan,
    } = req.body;

    const progress = await DailyProgress.findOne({
      _id: req.params.id,
      employee: req.user._id,
    });

    if (!progress) {
      return res.status(404).json({
        success: false,
        message: "Progress record not found",
      });
    }

    if (timeSpentMinutes !== undefined) {
      const minutes = Number(timeSpentMinutes);
      if (!Number.isFinite(minutes) || minutes <= 0) {
        return res.status(400).json({
          success: false,
          message: "Time spent must be greater than 0",
        });
      }
      progress.timeSpentMinutes = minutes;
    }

    if (completionPercentage !== undefined) {
      const completion = Number(completionPercentage);
      if (!Number.isFinite(completion) || completion < 0 || completion > 100) {
        return res.status(400).json({
          success: false,
          message: "Completion must be between 0 and 100",
        });
      }
      progress.completionPercentage = completion;
    }

    if (status !== undefined) {
      if (!["in-progress", "completed"].includes(status)) {
        return res.status(400).json({
          success: false,
          message: "Invalid progress status",
        });
      }
      progress.status = status;
    }

    if (progress.completionPercentage === 100) {
      progress.status = "completed";
    }

    if (whatLearned !== undefined) progress.whatLearned = whatLearned;
    if (challenges !== undefined) progress.challenges = challenges;
    if (nextPlan !== undefined) progress.nextPlan = nextPlan;

    await progress.save();

    const [assignmentData, training] = await Promise.all([
      Assignment.findById(progress.assignment),
      Training.findById(progress.training),
    ]);
    await syncAssignmentStatus(assignmentData, training, req.user._id);

    const populated = await DailyProgress.findById(progress._id)
      .populate("training", "title category topics")
      .populate("assignment", "assignedDate dueDate status");

    res.status(200).json({
      success: true,
      message: "Progress updated successfully",
      progress: populated,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

// 5. EMPLOYEE: DELETE MY PROGRESS
const deleteMyProgress = async (req, res) => {
  try {
    const progress = await DailyProgress.findOneAndDelete({
      _id: req.params.id,
      employee: req.user._id,
    });

    if (!progress) {
      return res.status(404).json({
        success: false,
        message: "Progress record not found",
      });
    }

    const [assignmentData, training] = await Promise.all([
      Assignment.findById(progress.assignment),
      Training.findById(progress.training),
    ]);
    await syncAssignmentStatus(assignmentData, training, req.user._id);

    res.status(200).json({
      success: true,
      message: "Progress deleted successfully",
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

module.exports = {
  createDailyProgress,
  getMyProgress,
  getAllProgress,
  updateMyProgress,
  deleteMyProgress,
};

