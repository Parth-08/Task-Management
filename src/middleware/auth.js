import jwt from "jsonwebtoken";


export function authenticate(req, res, next) {
	const authHeader = req.headers.authorization || "";
	const token = authHeader.startsWith("Bearer ") ? authHeader.substring(7) : null;
	if (!token) {
		return res.status(401).json({ message: "Authentication token missing" });
	}
	try {
		const payload = jwt.verify(token, process.env.JWT_SECRET);
		req.user = { id: payload.sub, role: payload.role };
		return next();
	} catch (err) {
		return res.status(401).json({ message: "Invalid or expired token" });
	}
}

export function restrictAdminMutations(req, res, next) {

	if (req.user?.role === "admin" && ["POST", "PUT", "PATCH", "DELETE"].includes(req.method)) {
		return res.status(403).json({ message: "Admins are read-only on tasks" });
	}
	return next();
}

export async function ensureAdmin(req, res, next) {
	if (!req.user) return res.status(401).json({ message: "Unauthorized" });
	if (req.user.role !== "admin") return res.status(403).json({ message: "Forbidden" });
	return next();
}

export async function attachUserIfPresent(req, _res, next) {
	const authHeader = req.headers.authorization || "";
	const token = authHeader.startsWith("Bearer ") ? authHeader.substring(7) : null;
	if (token) {
		try {
			const payload = jwt.verify(token, process.env.JWT_SECRET);
			req.user = { id: payload.sub, role: payload.role };
		} catch (err) {
			console.log(err);
		}
	}
	next();
}



