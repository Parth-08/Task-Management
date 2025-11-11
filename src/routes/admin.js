import express from "express";
import { Task } from "../models/Task.js";
import { authenticate, ensureAdmin } from "../middleware/auth.js";

const router = express.Router();

router.use(authenticate, ensureAdmin);

router.get("/tasks", async (_req, res) => {
	try {
		const tasks = await Task.find({}).sort({ createdAt: -1 });
		return res.json(tasks);
	} catch (err) {
		return res.status(500).json({ message: "Failed to fetch tasks", error: err.message });
	}
});

export default router;



