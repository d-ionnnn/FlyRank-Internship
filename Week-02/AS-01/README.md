## Build your first CRUD API

## Goal/Deliverables
- Build a small API that manages a to-do list: you can create tasks, read them, update them, and delete them — the four CRUD operations. You will see and test your API in a visual page called Swagger UI, and publish everything to GitHub.

## Run the API

```sh
npm install
npm start
```

Open [http://localhost:3000/docs](http://localhost:3000/docs) to view the interactive API documentation.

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
