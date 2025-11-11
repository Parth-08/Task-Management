import express from "express";
import cors from "cors";
import morgan from "morgan";
import authRoutes from "./routes/auth.js";
import taskRoutes from "./routes/tasks.js";
import adminRoutes from "./routes/admin.js";

export function createApp() {
	const app = express();
	app.use(cors());
	app.use(express.json({ limit: "2mb" }));
	app.use(morgan("dev"));

	app.get("/health", (_req, res) => res.json({ status: "ok" }));

	app.use("/api/auth", authRoutes);
	app.use("/api/tasks", taskRoutes);
	app.use("/api/admin", adminRoutes);

	return app;
}



