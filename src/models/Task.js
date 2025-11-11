import mongoose from "mongoose";

const taskSchema = new mongoose.Schema(
	{
		title: { type: String, required: true, trim: true },
		description: { type: String, default: "" },
		status: { type: String, enum: ["todo", "in_progress", "done"], default: "todo" },
		dueDate: { type: Date },
		owner: { type: mongoose.Schema.Types.ObjectId, ref: "User" }
	},
	{ timestamps: true }
);

export const Task = mongoose.model("Task", taskSchema);



