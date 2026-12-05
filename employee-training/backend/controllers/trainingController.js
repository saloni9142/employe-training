const Training = require("../models/Training");

const formatTopics = (topics = []) => {
  return topics.map((topic, index) => {
    if (typeof topic === "string") {
      return { title: topic, order: index + 1 };
    }
    return topic;
  });
};

// 1. CREATE TRAINING
const createTraining = async (req, res) => {
  try {
    const {
      title,
      description,
      category,
      duration,
      trainer,
      topics,
      status,
    } = req.body;

    if (!title || !category) {
      return res.status(400).json({
        success: false,
        message: "Title and category are required",
      });
    }

    const training = await Training.create({
      title,
      description,
      category,
      duration: duration ? String(duration) : "",
      trainer,
      topics: formatTopics(topics),
      status: status ? status.toLowerCase() : "upcoming",
    });

    res.status(201).json({
      success: true,
      message: "Training created successfully",
      training,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

// 2. GET ALL TRAININGS
const getAllTrainings = async (req, res) => {
  try {
    const trainings = await Training.find().sort({
      createdAt: -1,
    });

    res.status(200).json({
      success: true,
      count: trainings.length,
      trainings,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

// 3. GET SINGLE TRAINING
const getTrainingById = async (req, res) => {
  try {
    const training = await Training.findById(req.params.id);

    if (!training) {
      return res.status(404).json({
        success: false,
        message: "Training not found",
      });
    }

    res.status(200).json({
      success: true,
      training,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

// 4. UPDATE TRAINING
const updateTraining = async (req, res) => {
  try {
    const updateData = { ...req.body };

    if (updateData.topics) {
      updateData.topics = formatTopics(updateData.topics);
    }

    if (updateData.status) {
      updateData.status = updateData.status.toLowerCase();
    }

    if (updateData.duration !== undefined) {
      updateData.duration = String(updateData.duration);
    }

    const training = await Training.findByIdAndUpdate(
      req.params.id,
      updateData,
      {
        new: true,
        runValidators: true,
      }
    );

    if (!training) {
      return res.status(404).json({
        success: false,
        message: "Training not found",
      });
    }

    res.status(200).json({
      success: true,
      message: "Training updated successfully",
      training,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

// 5. DELETE TRAINING
const deleteTraining = async (req, res) => {
  try {
    const training = await Training.findByIdAndDelete(
      req.params.id
    );

    if (!training) {
      return res.status(404).json({
        success: false,
        message: "Training not found",
      });
    }

    res.status(200).json({
      success: true,
      message: "Training deleted successfully",
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

module.exports = {
  createTraining,
  getAllTrainings,
  getTrainingById,
  updateTraining,
  deleteTraining,
};

