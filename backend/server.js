const express = require("express");
const cors = require("cors");
const dotenv = require("dotenv");

const connectDB = require("./config/db");

// Load env FIRST
dotenv.config();

// Connect DB
connectDB();

const app = express();

/* ======================
   MIDDLEWARES
====================== */

// ✅ FIX 1: CORS (IMPORTANT FOR FRONTEND + RAILWAY)
app.use(cors({
  origin: "*",   // later replace with your Vercel URL
  credentials: true,
}));

app.use(express.json());

/* ======================
   ROUTES
====================== */

const authRoutes = require("./routes/authRoutes");
const userRoutes = require("./routes/userRoutes");
const projectRoutes = require("./routes/projectRoutes");
const taskRoutes = require("./routes/taskRoutes");

app.use("/api/auth", authRoutes);
app.use("/api/user", userRoutes);
app.use("/api/projects", projectRoutes);
app.use("/api/tasks", taskRoutes);

/* ======================
   HEALTH CHECK ROUTE
====================== */

app.get("/", (req, res) => {
  res.json({
    message: "Team Task Manager API Running 🚀",
    status: "OK",
  });
});

/* ======================
   404 HANDLER
====================== */

app.use((req, res) => {
  res.status(404).json({ message: "Route not found" });
});

/* ======================
   GLOBAL ERROR HANDLER
====================== */

app.use((err, req, res, next) => {
  console.error("🔥 Server Error:", err.message);
  res.status(500).json({ message: "Internal Server Error" });
});

/* ======================
   START SERVER (FIXED)
====================== */

// ✅ FIX 2: Railway requires this
const PORT = process.env.PORT || 5000;

app.listen(PORT, "0.0.0.0", () => {
  console.log(`Server running on port ${PORT}`);
});