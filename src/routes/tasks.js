import express from "express";
import { Task } from "../models/Task.js";
import { authenticate, restrictAdminMutations } from "../middleware/auth.js";

const router = express.Router();


router.use(authenticate, restrictAdminMutations);

// Create task
router.post("/", async (req, res) => {
	try {
		const { title, description, status, dueDate } = req.body;
		if (!title) return res.status(400).json({ message: "Title is required" });
		const task = await Task.create({
			title,
			description: description || "",
			status: status || "todo",
			dueDate: dueDate ? new Date(dueDate) : undefined,
			owner: req.user.id
		});
		return res.status(201).json(task);
	} catch (err) {
		return res.status(500).json({ message: "Failed to create task", error: err.message });
	}
});


router.get("/", async (_req, res) => {
	try {
		const tasks = await Task.find({}).sort({ createdAt: -1 });
		return res.json(tasks);
	} catch (err) {
		return res.status(500).json({ message: "Failed to fetch tasks", error: err.message });
	}
});

// Get single task
router.get("/:id", async (req, res) => {
	try {
		const task = await Task.findById(req.params.id);
		if (!task) return res.status(404).json({ message: "Task not found" });
		return res.json(task);
	} catch (err) {
		return res.status(500).json({ message: "Failed to fetch task", error: err.message });
	}
});

// Update task
router.put("/:id", async (req, res) => {
	try {
		const updates = {};
		["title", "description", "status", "dueDate"].forEach((field) => {
			if (req.body[field] !== undefined) updates[field] = req.body[field];
		});
		if (updates.dueDate) updates.dueDate = new Date(updates.dueDate);
		const task = await Task.findByIdAndUpdate(req.params.id, updates, { new: true });
		if (!task) return res.status(404).json({ message: "Task not found" });
		return res.json(task);
	} catch (err) {
		return res.status(500).json({ message: "Failed to update task", error: err.message });
	}
});

// Delete task
router.delete("/:id", async (req, res) => {
	try {
		const task = await Task.findByIdAndDelete(req.params.id);
		if (!task) return res.status(404).json({ message: "Task not found" });
		return res.json({ message: "Task deleted" });
	} catch (err) {
		return res.status(500).json({ message: "Failed to delete task", error: err.message });
	}
});

export default router;



