const express = require("express");
const router = express.Router();

const Task = require("../models/Task");
const protect = require("../middleware/authMiddleware");

// ===============================
// ✅ CREATE TASK
// ===============================
router.post("/", protect, async (req, res) => {
  try {
    const { title, description, project, assignedTo } = req.body;

    // ❌ validation safety (IMPORTANT)
    if (!title || !project) {
      return res.status(400).json({
        message: "Title and Project are required",
      });
    }

    const task = await Task.create({
      title: title.trim(),
      description: description?.trim() || "",
      project,
      assignedTo: assignedTo || null,
      createdBy: req.user.id,
    });

    res.status(201).json(task);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// ===============================
// ✅ GET TASKS BY PROJECT
// ===============================
router.get("/project/:projectId", protect, async (req, res) => {
  try {
    const tasks = await Task.find({
      project: req.params.projectId,
    })
      .populate("assignedTo", "name email")
      .populate("createdBy", "name email")
      .sort({ createdAt: -1 });

    res.status(200).json(tasks);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// ===============================
// ✅ UPDATE TASK (SAFE UPDATE)
// ===============================
router.put("/:taskId", protect, async (req, res) => {
  try {
    const { title, description, status, assignedTo } = req.body;

    const updateData = {};

    if (title) updateData.title = title.trim();
    if (description !== undefined) updateData.description = description.trim();
    if (status) updateData.status = status;
    if (assignedTo !== undefined) updateData.assignedTo = assignedTo;

    const task = await Task.findByIdAndUpdate(
      req.params.taskId,
      { $set: updateData },
      { new: true, runValidators: true }
    );

    if (!task) {
      return res.status(404).json({ message: "Task not found" });
    }

    res.status(200).json(task);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// ===============================
// ✅ DELETE TASK
// ===============================
router.delete("/:taskId", protect, async (req, res) => {
  try {
    const task = await Task.findByIdAndDelete(req.params.taskId);

    if (!task) {
      return res.status(404).json({ message: "Task not found" });
    }

    res.status(200).json({ message: "Task deleted successfully" });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

module.exports = router;