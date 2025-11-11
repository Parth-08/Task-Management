# Task Management API (Node.js, Express, Mongoose)

Simple RESTful API that supports user registration/login, task CRUD for authenticated users, and read-only task access for admins. Includes Jest + Supertest tests using an in-memory MongoDB.

## Tech Stack
- Node.js, Express
- MongoDB with Mongoose
- JWT authentication (bcrypt password hashing)
- Jest + Supertest + mongodb-memory-server (for tests)

## Project Structure
```
src/
  app.js
  server.js
  config/db.js
  middleware/auth.js
  models/
    User.js
    Task.js
  routes/
    auth.js
    tasks.js
    admin.js
tests/
  auth.test.js
  tasks.test.js
package.json
README.md
```

## Prerequisites
- Node.js 22v
- MongoDB (for local run). Tests do NOT need a running MongoDB.

## Setup
1) Install dependencies:
```
npm install
```

2) Create a `.env` file in the project root:
```
PORT=4000
MONGODB_URI=mongodb://localhost:27017/task_management
JWT_SECRET=replace-with-a-strong-secret
JWT_EXPIRES_IN=1d
```

Note: Your current `src/server.js` reads values only from the environment. Ensure the vars are present before starting.

## Run
- Development (with nodemon):
```
npm run dev
```
- Production:
```
npm start
```
The server will start on `http://localhost:PORT` (default 4000).

## Test
Tests run in ESM mode and spin up an in-memory MongoDB. No local DB or .env required for tests.
```
npm test
```

If needed for PowerShell, you can run once with:
```
$env:NODE_OPTIONS="--experimental-vm-modules"; npm test
```

## Authentication
- JWT-based. Provide token in `Authorization: Bearer <token>` header.
- Roles:
  - user: full CRUD on tasks.
  - admin: read-only on tasks (cannot create/update/delete).

## API Endpoints
Base URL: `/api`

- Auth
  - `POST /api/auth/register`
    - body: `{ firstName, lastName, email, password, profilePicture?, role? }`
    - response: `{ token, user }`
  - `POST /api/auth/login`
    - body: `{ email, password }`
    - response: `{ token, user }`

- Tasks (requires Authorization header)
  - `POST /api/tasks` (user only; admin forbidden) — create a task
    - body: `{ title, description?, status? (todo|in_progress|done), dueDate? }`
  - `GET /api/tasks` — list all tasks
  - `GET /api/tasks/:id` — get a task by id
  - `PUT /api/tasks/:id` (user only; admin forbidden) — update a task
  - `DELETE /api/tasks/:id` (user only; admin forbidden) — delete a task

- Admin (requires admin token)
  - `GET /api/admin/tasks` — list all tasks (read-only)

## Notes
- Passwords are hashed with bcrypt before saving.
- JWTs are signed with `JWT_SECRET` and default to `JWT_EXPIRES_IN` (1d).
- The current implementation allows any authenticated user to manage any task (as per requirements).

## Useful Commands (Windows PowerShell)
- Set env vars for current session and start dev server:
```
$env:PORT=4000; $env:MONGODB_URI="mongodb://localhost:27017/task_management"; $env:JWT_SECRET="replace-me"; $env:JWT_EXPIRES_IN="1d"; npm run dev
```


# Task-Management
