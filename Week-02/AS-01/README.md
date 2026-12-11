# Build your first CRUD API

## Goal/Deliverables
- Build a small API that manages a to-do list: you can create tasks, read them, update them, and delete them — the four CRUD operations. You will see and test your API in a visual page called Swagger UI, and publish everything to GitHub.

## Run the Task Management API
### Installation
- node.js 
- npm

### Server Initialization
- The server starts at http://localhost:3000

### API Endpoints
| Method | Endpoint | Description |
|---|---|---|
| GET | /tasks | Retrieve all tasks |
| POST | /tasks | Create a task |
| PUT | /tasks/:id | Update a task |
| DELETE | /tasks/:id | Delete a task |

### API Test Sample
1. We must initialize before routes that read `req.body` `app.use(express.json());` to be able to parse JSON request bodies.

2. WIth POST, we must use `curl -i -X POST http://localhost:3000/tasks -H "Content-Type: application/json -d '{"title":"Buy Milk"}'` to send a request to the server.

3. The actual response `{"message":"Created","task":{"id":8,"title":"Buy Milk","done":false}}`.


## Try the CRUD flow in Swagger UI

Use the **Try it out** button for each endpoint, in this order:

1. `POST /tasks`: use `{"title":"Try Swagger UI CRUD"}` and click **Execute**. Note the returned task ID.
2. `GET /tasks`: click **Execute** to list tasks and confirm the new task appears.
3. `PUT /tasks/{id}`: enter the ID from step 1, use `{"title":"Updated in Swagger UI","done":true}`, then click **Execute**.
4. `DELETE /tasks/{id}`: enter the same ID and click **Execute**.
5. Run `GET /tasks` again to confirm the task is gone.

Task data is stored in memory, so it resets when the server restarts.

## Swagger UI

![My Swagger UI Screenshot](image.png)
