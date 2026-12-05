const express = require("express");
const cors = require("cors");
require("dotenv").config();
const authRoutes= require("./routes/authRoutes");
const employeeRoutes=require("./routes/emloyeeRoutes");
const trainingRoutes= require("./routes/trainingRoutes");
const assignmentRoutes=require("./routes/assignmentRoutes");
const dailyProgressRoutes=require("./routes/dailyProgressRoutes");
const reportRoutes=require("./routes/reportRoutes")

const connectDB = require("./config/db");

const app = express();

// Middleware
app.use(cors({
  origin:"http://localhost:5173",
  credentials:true

}));
app.use(express.json());
app.use("/api/auth",authRoutes);
app.use("/api/employees",employeeRoutes);
app.use("/api/trainings",trainingRoutes);
app.use("/api/assignments",assignmentRoutes);
app.use("/api/progress",dailyProgressRoutes);
app.use("/api/reports",reportRoutes);




// Database connection
connectDB();

// Test route
app.get("/", (req, res) => {
  res.status(200).json({
    success: true,
    message: "Employee Training Management API is running"
  });
});

const PORT = process.env.PORT || 5000;

app.listen(PORT, () => {
  console.log(`Server running on port ${PORT}`);
});

