# Build Your First CRUD API

## Goal and Deliverables

Build a small Task Management API that supports the four CRUD operations: Create, Read, Update, and Delete. The project uses Express.js for the API and SQLite for persistent data storage. API endpoints can be explored and tested through Swagger UI.

## Run the Task Management API

### Requirements
- Node.js
- npm

### Installation

Clone the repository and install its dependencies:

```bash
npm install
```

### Start the Server

Run the following command:

```bash
node hello-world.js
```

The server starts at:

```text
http://localhost:3000
```

The application automatically:
- Creates `tasks.db` if it does not exist.
- Creates the required `tasks` table.
- Seeds the database with three initial tasks when the table is empty.

No manual database initialization is required.

## Database Configuration

### Why SQLite?

SQLite was chosen for this project because of its simplicity and lightweight architecture.

- **Single file:** The entire database is stored in one file, making it easy to manage and transfer.
- **Zero setup:** No separate database server or database installation is required to run the application.
- **Persistent storage:** Unlike in-memory storage, SQLite preserves task data even after the server is stopped or restarted.
- **Lightweight:** It integrates directly with the Node.js application through `better-sqlite3`.

### Database Location

The database file is named `tasks.db` and is located in the project directory.

```text
AS-01/
├── hello-world.js
├── tasks.db
├── package.json
├── package-lock.json
└── .gitignore
```

The database file is generated automatically when the application starts and is usually excluded from Git through `.gitignore`.

This means each fresh clone creates its own database and starts with the three seeded tasks instead of relying on an existing database file.

## API Endpoints

| Method | Endpoint | Description |
|---|---|---|
| GET | `/tasks` | Retrieve all tasks |
| GET | `/tasks/:id` | Retrieve a specific task |
| POST | `/tasks` | Create a task |
| PUT | `/tasks/:id` | Update a task |
| DELETE | `/tasks/:id` | Delete a task |

## API Testing

### JSON Request Parsing

The following middleware must be initialized before routes that access `req.body`:

```js
app.use(express.json());
```

This allows Express to parse incoming JSON request bodies into JavaScript objects.

### POST Request Example

Create a task using curl:

```bash
curl -i -X POST http://localhost:3000/tasks -H "Content-Type: application/json" -d '{"title":"Buy Milk"}'
```

Example response:

```json
{
  "message": "Created",
  "task": {
    "id": 8,
    "title": "Buy Milk",
    "done": false
  }
}
```

## Try the CRUD Flow in Swagger UI

Use the **Try it out** button for each endpoint in this order:

1. `POST /tasks`: Use `{"title":"Try Swagger UI CRUD"}` and click **Execute**. Note the returned task ID.
2. `GET /tasks`: Click **Execute** to retrieve all tasks and confirm the new task appears.
3. `PUT /tasks/{id}`: Enter the ID from step 1 and use `{"title":"Updated in Swagger UI","done":true}`.
4. `DELETE /tasks/{id}`: Enter the same ID and click **Execute**.
5. Run `GET /tasks` again to confirm the task has been deleted.

## Example SQL Query (Stage 4)

The following query retrieves the title of a specific task using its ID:

```sql
SELECT title
FROM tasks
WHERE id = 2;
```

This demonstrates selecting a specific column and filtering records using a `WHERE` condition.

## Database Screenshot

The following screenshot shows the SQLite database opened in DB Browser for SQLite, including the `tasks` table and its stored records.

![SQLite Database Screenshot](database.png)

## Swagger UI Screenshot

![My Swagger UI Screenshot](image.png)


