import request from "supertest";
import { MongoMemoryServer } from "mongodb-memory-server";
import mongoose from "mongoose";
import { createApp } from "../src/app.js";


let app;
let mongoServer;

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
});

describe("Auth API", () => {
	test("register creates a user and returns token", async () => {
		const res = await request(app)
			.post("/api/auth/register")
			.send({
				firstName: "John",
				lastName: "Doe",
				email: "john@example.com",
				password: "password123",
				profilePicture: ""
			});
		expect(res.status).toBe(201);
		expect(res.body.token).toBeTruthy();
		expect(res.body.user.email).toBe("john@example.com");
	});

	test("login returns token for valid credentials", async () => {
		
		await request(app).post("/api/auth/register").send({
			firstName: "Jane",
			lastName: "Doe",
			email: "jane@example.com",
			password: "password123"
		});
		
		const res = await request(app)
			.post("/api/auth/login")
			.send({ email: "jane@example.com", password: "password123" });
	
		expect(res.status).toBe(200);
		expect(res.body.token).toBeTruthy();
		expect(res.body.user.email).toBe("jane@example.com");
	});

	test("login fails with 401 for wrong password", async () => {
		await request(app).post("/api/auth/register").send({
			firstName: "Jake",
			lastName: "Smith",
			email: "jake@example.com",
			password: "password123"
		});
		const res = await request(app)
			.post("/api/auth/login")
			.send({ email: "jake@example.com", password: "wrongpass" });
		expect(res.status).toBe(401);
	});

	test("register rejects duplicate emails", async () => {
		const payload = {
			firstName: "Dup",
			lastName: "User",
			email: "dup@example.com",
			password: "password123"
		};
		await request(app).post("/api/auth/register").send(payload);
		const res = await request(app).post("/api/auth/register").send(payload);
		expect(res.status).toBe(409);
	});
});


