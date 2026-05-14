const express = require("express");
const router = express.Router();

const protect = require("../middleware/authMiddleware");
const roleMiddleware = require("../middleware/roleMiddleware");

const Project = require("../models/Project");


// ✅ CREATE PROJECT (Admin only)
router.post("/", protect, roleMiddleware("Admin"), async (req, res) => {
  try {
    const { name, description, members } = req.body;

    const project = await Project.create({
      name,
      description,
      createdBy: req.user.id,
      members: members || [req.user.id],
    });

    res.status(201).json(project);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});


// ✅ GET ALL PROJECTS (for logged-in user)
router.get("/", protect, async (req, res) => {
  try {
    const projects = await Project.find({
      members: req.user.id,
    }).populate("createdBy", "name email");

    res.json(projects);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});


// ✅ GET SINGLE PROJECT
router.get("/:id", protect, async (req, res) => {
  try {
    const project = await Project.findById(req.params.id)
      .populate("createdBy", "name email")
      .populate("members", "name email");

    if (!project) {
      return res.status(404).json({ message: "Project not found" });
    }

    res.json(project);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});


// ✅ UPDATE PROJECT (Admin only)
router.put("/:id", protect, roleMiddleware("Admin"), async (req, res) => {
  try {
    const project = await Project.findByIdAndUpdate(
      req.params.id,
      req.body,
      { new: true }
    );

    res.json(project);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});


// ✅ DELETE PROJECT (Admin only)
router.delete("/:id", protect, roleMiddleware("Admin"), async (req, res) => {
  try {
    await Project.findByIdAndDelete(req.params.id);

    res.json({ message: "Project deleted" });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

module.exports = router;