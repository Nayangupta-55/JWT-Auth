const express = require("express");
const mongoose = require("mongoose");
const Task = require("../models/Task");

const router = express.Router();

const validId = (req, res, next) =>
  mongoose.isValidObjectId(req.params.id)
    ? next()
    : res.status(400).json({ message: "Invalid task id." });

// Every query is scoped to req.userId, so users only ever see their own tasks.
router.get("/", async (req, res, next) => {
  try {
    res.json(await Task.find({ user: req.userId }).sort({ createdAt: -1 }));
  } catch (err) { next(err); }
});

router.post("/", async (req, res, next) => {
  try {
    const title = req.body.title?.trim();
    if (!title) return res.status(400).json({ message: "Task title is required." });
    const task = await Task.create({ user: req.userId, title });
    res.status(201).json(task);
  } catch (err) { next(err); }
});

router.patch("/:id", validId, async (req, res, next) => {
  try {
    const task = await Task.findOneAndUpdate(
      { _id: req.params.id, user: req.userId },
      { done: Boolean(req.body.done) },
      { new: true }
    );
    if (!task) return res.status(404).json({ message: "Task not found." });
    res.json(task);
  } catch (err) { next(err); }
});

router.delete("/:id", validId, async (req, res, next) => {
  try {
    const task = await Task.findOneAndDelete({ _id: req.params.id, user: req.userId });
    if (!task) return res.status(404).json({ message: "Task not found." });
    res.json({ message: "Task deleted." });
  } catch (err) { next(err); }
});

module.exports = router;
