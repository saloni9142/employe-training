const mongoose = require("mongoose");

const dailyProgressSchema = new mongoose.Schema(
  {
    employee: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true
    },

    assignment: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Assignment",
      required: true
    },

    training: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Training",
      required: true
    },

    topicId: {
      type: mongoose.Schema.Types.ObjectId,
      default: null
    },

    date: {
      type: Date,
      required: true
    },

    timeSpentMinutes: {
      type: Number,
      required: true,
      min: 0
    },

    completionPercentage: {
      type: Number,
      min: 0,
      max: 100,
      default: 0
    },

    status: {
      type: String,
      enum: ["in-progress", "completed"],
      default: "in-progress"
    },

    whatLearned: {
      type: String,
      required: true
    },

    challenges: {
      type: String,
      default: ""
    },

    nextPlan: {
      type: String,
      default: ""
    }
  },
  { timestamps: true }
);

// Ek employee ek topic ke liye ek din mein ek progress entry.
dailyProgressSchema.index(
  { employee: 1, training: 1, topicId: 1, date: 1 },
  { unique: true }
);

module.exports = mongoose.model("DailyProgress", dailyProgressSchema);
