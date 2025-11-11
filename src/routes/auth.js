import express from "express";
import jwt from "jsonwebtoken";
import { User } from "../models/User.js";

const router = express.Router();

function createToken(user) {
	const payload = { sub: user._id.toString(), role: user.role };
	return jwt.sign(payload, process.env.JWT_SECRET, { expiresIn: "1d" });
}

router.post("/register", async (req, res) => {
	try {
		const { firstName, lastName, email, password, profilePicture, role } = req.body;
		if (!firstName || !lastName || !email || !password) {
			return res.status(400).json({ message: "Missing required fields" });
		}
		const existing = await User.findOne({ email });
		if (existing) {
			return res.status(409).json({ message: "Email already registered" });
		}
		const user = await User.create({
			firstName,
			lastName,
			email,
			password,
			profilePicture: profilePicture || "",
			role: role === "admin" ? "admin" : "user"
		});
		const token = createToken(user);
		return res.status(201).json({
			token,
			user: {
				id: user._id,
				firstName: user.firstName,
				lastName: user.lastName,
				email: user.email,
				profilePicture: user.profilePicture,
				role: user.role
			}
		});
	} catch (err) {
		console.log(err);
		return res.status(500).json({ message: "Registration failed", error: err.message });
	}
});

router.post("/login", async (req, res) => {
	try {
		const { email, password } = req.body;
		if (!email || !password) return res.status(400).json({ message: "Email and password required" });
		const user = await User.findOne({ email });
		if (!user) return res.status(401).json({ message: "Invalid credentials" });
		const match = await user.comparePassword(password);
		if (!match) return res.status(401).json({ message: "Invalid credentials" });
		const token = createToken(user);
		return res.json({
			token,
			user: {
				id: user._id,
				firstName: user.firstName,
				lastName: user.lastName,
				email: user.email,
				profilePicture: user.profilePicture,
				role: user.role
			}
		});
	} catch (err) {
		return res.status(500).json({ message: "Login failed", error: err.message });
	}
});

export default router;



