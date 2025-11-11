import dotenv from "dotenv";
dotenv.config();

import { createApp } from "./app.js";
import { connectToDatabase } from "./config/db.js";

const port = process.env.PORT 
const mongoUri = process.env.MONGODB_URI 

async function bootstrap() {
	try {
		await connectToDatabase(mongoUri);
		const app = createApp();
		app.listen(port, () => {
			console.log(`Server running on http://localhost:${port}`);
		});
	} catch (err) {
		console.log(err);
		process.exit(1);
	}
}

bootstrap();



