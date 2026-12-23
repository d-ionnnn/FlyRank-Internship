# Containerized Todo REST API
**Week-03 | AS-02**

## Project Overview

This project involves developing a Todo REST API using Express.js and PostgreSQL, with Docker Compose managing the application and database services.

The API implements the four CRUD operations (Create, Read, Update, and Delete), allowing users to manage task records through HTTP requests.

The primary objective is to build a reproducible application environment where the backend and database can run together without requiring manual installation of Node.js dependencies or PostgreSQL on the host machine.

## Technologies Used

| Technology | Purpose |
|---|---|
| Node.js | JavaScript runtime for the backend |
| Express.js | Handles HTTP requests and API routes |
| PostgreSQL 17 | Relational database for persistent task storage |
| Docker | Packages and runs application services in containers |
| Docker Compose | Configures and manages the API and database services |
| curl | Sends HTTP requests for API testing |

## Project Architecture

The application consists of two main services:

1. **Express API:** Receives HTTP requests, processes task operations, and communicates with PostgreSQL.
2. **PostgreSQL Database:** Stores task records persistently.

Docker Compose manages both services and provides an internal network for communication between the API and database.

```text
Client (curl)
     |
     | HTTP requests
     v
Express.js API
     |
     | Database connection
     v
PostgreSQL 17
     |
     v
Docker Volume
```

## Requirements

- Docker Desktop
- Docker Engine running
- Git

Node.js and PostgreSQL do not need to be installed locally if all application dependencies and database services are configured through Docker.

## Environment Configuration

The application uses environment variables to configure the database connection and application services.

The required variables are documented in `.env.example`.

### Initial Setup

Clone the repository and navigate into the project directory.

Create your local environment file:

**PowerShell:**
```powershell
Copy-Item .env.example .env
```

**Linux/macOS:**
```bash
cp .env.example .env
```

Configure the required values in `.env` if necessary.

Do not commit `.env` because it may contain sensitive configuration values. Keep `.env.example` in the repository as a reference for other developers.

## Run the Application

Start the application and database services using one command:

```bash
docker compose up
```

Docker Compose handles:

- Building the Express.js application image when required.
- Pulling the PostgreSQL image when necessary.
- Creating and starting the containers.
- Configuring communication between the API and database.
- Connecting PostgreSQL to persistent storage through a named Docker volume.

The API is accessible at:

```text
http://localhost:3000
```

To run the services in the background:

```bash
docker compose up -d
```

To rebuild the application image before starting:

```bash
docker compose up -d --build
```

## API Endpoints

The Todo API provides the following CRUD operations.

| Method | Endpoint | Description |
|---|---|---|
| GET | `/tasks` | Retrieve all tasks |
| GET | `/tasks/:id` | Retrieve a specific task |
| POST | `/tasks` | Create a new task |
| PUT | `/tasks/:id` | Update an existing task |
| DELETE | `/tasks/:id` | Delete a task |

## API Testing with curl

The API can be tested through HTTP requests using curl.

### Retrieve All Tasks

```bash
curl -i http://localhost:3000/tasks
```

**Actual Response:**

Paste the actual terminal output here.

### Create a Task

```bash
curl -i -X POST http://localhost:3000/tasks \
-H "Content-Type: application/json" \
-d '{"title":"Test Docker API"}'
```

These requests demonstrate communication between the client and the Express.js API.

## PostgreSQL Database Verification

PostgreSQL can be accessed directly through the running database container.

Connect to the database:

```bash
docker compose exec db psql -U postgres -d tasks
```

### Inspect Database Tables

```sql
\dt
```

This displays the tables available in the PostgreSQL database.

### Retrieve Task Records

```sql
SELECT * FROM tasks;
```

This retrieves the task records stored in PostgreSQL.

These queries help verify that the API is interacting with the intended database.

## Docker Container Management

### Check Running Services

```bash
docker compose ps
```

### View Application Logs

```bash
docker compose logs
```

### Stop and Remove Containers

```bash
docker compose down
```

The command removes the Compose-managed containers and network but normally retains named volumes.

## Persistent Database Storage

PostgreSQL stores its database files in a Docker named volume mounted at:

```text
/var/lib/postgresql/data
```

Using a named volume separates database storage from the lifecycle of the container.

This allows database records to remain available even when the PostgreSQL container is removed and recreated.

**Important:** Removing the volume itself can permanently delete the stored database records.

## Project Verification

The project should be tested from a fresh repository clone to verify that its environment is reproducible.

Expected workflow:

1. Clone the repository.
2. Copy `.env.example` to `.env`.
3. Run `docker compose up`.
4. Confirm that the Express API and PostgreSQL services start.
5. Send a `GET /tasks` request.
6. Verify that task records are returned.
7. Query PostgreSQL to confirm that the records are stored persistently.

The intended outcome is a reproducible Todo API environment that can be started without manually installing or configuring PostgreSQL and Node.js dependencies on the host machine.