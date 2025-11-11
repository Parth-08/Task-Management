import request from "supertest";
import { MongoMemoryServer } from "mongodb-memory-server";
import mongoose from "mongoose";
import { createApp } from "../src/app.js";
import { User } from "../src/models/User.js";

let app;
let mongoServer;
let userToken;
let adminToken;
let createdTaskId;

async function registerAndLoginUser(overrides = {}) {
	const payload = {
		firstName: "Test",
		lastName: "User",
		email: `user${Date.now()}@example.com`,
		password: "password123",
		role: "user",
		...overrides
	};
	const reg = await request(app).post("/api/auth/register").send(payload);
	return reg.body.token;
}

beforeAll(async () => {
	process.env.JWT_SECRET = "test-secret";
	mongoServer = await MongoMemoryServer.create();
	const uri = mongoServer.getUri();
	mongoose.set("strictQuery", true);
	await mongoose.connect(uri);
	app = createApp();
});

afterAll(async () => {
	await mongoose.disconnect();
	if (mongoServer) await mongoServer.stop();
});

afterEach(async () => {
	const collections = await mongoose.connection.db.collections();
	for (const collection of collections) {
		await collection.deleteMany({});
	}
	userToken = undefined;
	adminToken = undefined;
	createdTaskId = undefined;
});

describe("Tasks API", () => {
	test("authenticated user can create, read, update, and delete tasks", async () => {
		userToken = await registerAndLoginUser({ email: "user1@example.com" });

		// Create
		const createRes = await request(app)
			.post("/api/tasks")
			.set("Authorization", `Bearer ${userToken}`)
			.send({ title: "My Task", description: "Do something", status: "todo" });
		expect(createRes.status).toBe(201);
		expect(createRes.body._id).toBeTruthy();
		createdTaskId = createRes.body._id;

	
		const listRes = await request(app)
			.get("/api/tasks")
			.set("Authorization", `Bearer ${userToken}`);
		expect(listRes.status).toBe(200);
		expect(Array.isArray(listRes.body)).toBe(true);
		expect(listRes.body.length).toBe(1);


		const getRes = await request(app)
			.get(`/api/tasks/${createdTaskId}`)
			.set("Authorization", `Bearer ${userToken}`);
		expect(getRes.status).toBe(200);
		expect(getRes.body.title).toBe("My Task");

	
		const updateRes = await request(app)
			.put(`/api/tasks/${createdTaskId}`)
			.set("Authorization", `Bearer ${userToken}`)
			.send({ status: "done", title: "My Task Updated" });
		expect(updateRes.status).toBe(200);
		expect(updateRes.body.status).toBe("done");
		expect(updateRes.body.title).toBe("My Task Updated");

	
		const deleteRes = await request(app)
			.delete(`/api/tasks/${createdTaskId}`)
			.set("Authorization", `Bearer ${userToken}`);
		expect(deleteRes.status).toBe(200);
	});

	test("admin can read all tasks but cannot create/update/delete", async () => {
		
		userToken = await registerAndLoginUser({ email: "user2@example.com" });
		const seeded = await request(app)
			.post("/api/tasks")
			.set("Authorization", `Bearer ${userToken}`)
			.send({ title: "Seeded Task" });
		expect(seeded.status).toBe(201);

		adminToken = await registerAndLoginUser({ email: "admin@example.com", role: "admin" });

		
		const listRes = await request(app)
			.get("/api/tasks")
			.set("Authorization", `Bearer ${adminToken}`);
		expect(listRes.status).toBe(200);
		expect(listRes.body.length).toBe(1);

		const createRes = await request(app)
			.post("/api/tasks")
			.set("Authorization", `Bearer ${adminToken}`)
			.send({ title: "Admin Created Task" });
		expect(createRes.status).toBe(403);

		
		const updateRes = await request(app)
			.put(`/api/tasks/${seeded.body._id}`)
			.set("Authorization", `Bearer ${adminToken}`)
			.send({ title: "Admin Update" });
		expect(updateRes.status).toBe(403);

		const deleteRes = await request(app)
			.delete(`/api/tasks/${seeded.body._id}`)
			.set("Authorization", `Bearer ${adminToken}`);
		expect(deleteRes.status).toBe(403);
	});

	test("rejects unauthenticated access", async () => {
		const createRes = await request(app).post("/api/tasks").send({ title: "No auth" });
		expect(createRes.status).toBe(401);
		const listRes = await request(app).get("/api/tasks");
		expect(listRes.status).toBe(401);
	});
});


