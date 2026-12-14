# Connecting your CRUD to the database

**FlyRank Internship · Backend Track · Week 3 · Assignment A2**

Take your in-memory CRUD API and move its storage to a real SQLite database. The endpoints stay the same, but your data survives a restart.

| Time | Stretch | Bonus | Lanes | Cost |
|---|---:|---:|---|---|
| Approximately 4 hours across 6 stages | +2 hours | AI stage, +1 hour | JavaScript or Python | $0; no credit card |

## The developer survival kit

You will practice:

- SQLite
- SQL queries
- Persistence
- Parameterized queries
- DB Browser for SQLite

## Submission

Submit a public GitHub repository with at least 6 commits, a README, and a database screenshot.

## How to read this document

New words are shown in **bold** the first time they appear. Every one is explained in the glossary at the end.

Work through the stages in order. Each stage ends with a checkpoint that proves it works. This assignment is the direct sequel to A1 — *Build your first CRUD API*. Continue in the same repository and the same lane.

## Contents

1. [Goal and purpose](#1-goal-and-purpose)
2. [The big idea in 60 seconds](#2-the-big-idea-in-60-seconds)
3. [Tools — pick one lane](#3-tools--pick-one-lane)
4. [The task — six stages](#4-the-task--six-stages)
5. [Bonus stage — the AI rematch](#5-bonus-stage--the-ai-rematch)
6. [Requirements and stretch goals](#6-requirements-and-stretch-goals)
7. [Done means](#7-done-means)
8. [Curated resources](#8-curated-resources)
9. [Glossary](#9-glossary)

## 1. Goal and purpose

Take the CRUD API you built in Assignment 1 and replace the in-memory task list with a real SQLite database.

Your endpoints should behave exactly the same. The difference is that your data survives when the server restarts because it lives in a file called `tasks.db` instead of in your program's memory.

In the last assignment, your tasks disappeared every time you restarted the server. That was not a bug. It was the limitation of storing data in memory, and Week 3 was designed to fix it.

Real applications keep their data in a database. Instead of a list living inside your code, your server saves each task to disk so it is still there tomorrow. That change — from memory to disk — turns your project from a demo into something real.

Almost none of your API changes. Clients send the same requests to the same endpoints and receive the same responses. Only the storage layer underneath changes.

The API describes what your application does. The database describes where it keeps its data. A shop's checkout works this way, and so does FlyRank: an endpoint that returns an SEO report looks identical whether the report sits in memory, in SQLite, or in a large Postgres cluster.

Beginners often expect this to be a major rewrite. It is not. Change your storage code and leave your routes alone. If you find yourself rewriting your endpoints, stop. Only the storage code should be changing.

## 2. The big idea in 60 seconds

In Assignment 1, the architecture was a client talking to an API that talked to a list in memory. Now it becomes a client talking to the same API that talks to a SQLite database:

```text
Assignment 1:  Client -> API -> a list in memory
This assignment: Client -> API -> SQLite database (tasks.db)
```

The client cannot tell the difference:

| Layer | Assignment 1 | This assignment | Does the client notice? |
|---|---|---|---|
| Client | Sends `GET /tasks`, `POST /tasks`, and other requests | Sends the same requests | — |
| API / routes | `GET /tasks` returns tasks | `GET /tasks` returns tasks | No |
| Storage | A list in a variable | Rows in `tasks.db` | No |
| After a restart | Data is gone | Data is still there | Only you notice |

The API is the promise. The database is where the promise is kept. Swapping the storage keeps the promise. The rest of the assignment moves one layer from memory to disk, one endpoint at a time.

## 3. Tools — pick one lane

Both lanes build exactly the same thing. Stay in the lane you chose for Assignment 1. This is the same repository growing, not a new project.

| | JavaScript lane | Python lane |
|---|---|---|
| **Language** | Node.js | Python 3.10+ |
| **Your app** | Reuse your A1 Express API | Reuse your A1 FastAPI app |
| **Database library** | `better-sqlite3`; install it with `npm install`; synchronous and simple to read | `sqlite3`, which is built into Python, or SQLModel as an ORM |
| **Database file** | `tasks.db`, created automatically | `tasks.db`, created automatically |
| **Viewer** | DB Browser for SQLite | DB Browser for SQLite |
| **API testing** | `curl` and Hoppscotch | `curl` and Hoppscotch |
| **Publishing** | Git and a free GitHub account | Git and a free GitHub account |

SQLite needs no server and no separate installation. It is a file on your computer that is created the first time your app runs.

Python's `sqlite3` is already in the standard library. JavaScript's `better-sqlite3` is a friendly option because its queries are synchronous, so the code reads from top to bottom without `await`.

## 4. The task — six stages

Work through the stages in order. Each stage ends with a checkpoint that you can run to prove it works. Commit to Git after every stage. That gives you at least 6 honest commits.

If you only finish Stage 3, submit anyway. A working half is worth more than a broken whole.

### Stage 0 — Create your database

**Estimated time: 30 minutes**

Before you can store anything, you need a shelf to store it on.

1. Install your lane's tool:
   - JavaScript: `npm install better-sqlite3`
   - Python: nothing is required because `sqlite3` ships with Python.
   - SQLModel users: `pip install sqlmodel`.
2. In your code, open — and therefore create — a database file named `tasks.db`. Opening a SQLite file that does not exist creates it.
3. Create a table named `tasks` if it does not already exist. Give it three columns:
   - `id`: integer primary key; the database assigns IDs.
   - `title`: text.
   - `done`: boolean, stored as `0` or `1`.
4. Seed three example tasks, but only if the table is empty. Count the rows first and insert the examples only when the count is `0`. This prevents the examples from multiplying every time the application starts.

**Checkpoint:** Restart your application three times. `GET /tasks`, or the database opened in DB Browser, should show exactly three tasks — not six or nine. The table should survive restarts, and the seed should run only once.

**Commit:** `Stage 0: create SQLite database`

### Stage 1 — Read from the database

**Estimated time: 45 minutes**

Your data is on the shelf. Now teach the API to read it instead of reading from memory.

1. Replace the code behind `GET /tasks` so it runs this SQL query and returns whatever the database gives back:

   ```sql
   SELECT * FROM tasks;
   ```

2. Replace `GET /tasks/{id}` so it fetches one row:

   ```sql
   SELECT * FROM tasks WHERE id = ?;
   ```

   The `?` is a **parameterized query** placeholder. Pass the ID separately. Never glue it into the SQL string yourself. This habit keeps databases safe.
3. Unknown IDs should still return `404` with this response, exactly as in Assignment 1:

   ```json
   { "error": "Task not found" }
   ```

Only the data source changes.

**Checkpoint:**

```bash
curl -i http://localhost:3000/tasks
```

This should return `200` and the three seeded tasks read from `tasks.db`.

```bash
curl -i http://localhost:3000/tasks/999
```

This should return `404` and the error JSON.

**Commit:** `Stage 1: database read endpoints`

### Stage 2 — Create new tasks

**Estimated time: 45 minutes**

A new task arrives. This time it is written down for good.

1. Change `POST /tasks` so it runs an insert instead of pushing onto a list:

   ```sql
   INSERT INTO tasks (title, done) VALUES (?, ?)
   ```

   Let the database assign the ID. Set `done` to `false` or `0`.
2. Keep the same validation as Assignment 1. A missing or empty title should still return `400`. A successful create should still return `201` with the new task, including the ID assigned by the database.

**Checkpoint:** Create a couple of tasks. Stop the server, start it again, and run `GET /tasks`. The tasks you created should still be there. This is the first time your data has survived a restart. That is the entire point of a database.

**Commit:** `Stage 2: insert into database`

### Stage 3 — Update and delete

**Estimated time: 45 minutes**

Tasks get finished and cancelled. The database remembers both.

1. Change `PUT /tasks/{id}` to run:

   ```sql
   UPDATE tasks SET title = ?, done = ? WHERE id = ?
   ```

   Return the updated task. An unknown ID returns `404`. An invalid body returns `400`.
2. Change `DELETE /tasks/{id}` to run:

   ```sql
   DELETE FROM tasks WHERE id = ?
   ```

   An unknown ID returns `404`. On success, return `204` with an empty body, as before.
3. Stop and observe that you now have a complete, database-backed CRUD API. Your data outlives your program.

**Checkpoint:** Create a task, mark it done with `PUT`, then delete it. Confirm every step with `GET /tasks`. Restart the server between two steps and verify that the state remains. The expected status codes are `201`, `200`, `204`, and `404`.

**Commit:** `Stage 3: update and delete with SQL`

### Stage 4 — Learn your first SQL by hand

**Estimated time: 45 minutes**

You have been sending SQL through your code. Now open the database and talk to it directly.

1. Open `tasks.db` in DB Browser for SQLite. You will see the `tasks` table and its rows, laid out like a spreadsheet.
2. In the **Execute SQL** tab, run each query by hand and read what comes back:

   ```sql
   SELECT * FROM tasks;                    -- list every task
   SELECT * FROM tasks WHERE done = 1;     -- only completed tasks
   SELECT COUNT(*) FROM tasks;             -- count the tasks
   UPDATE tasks SET done = 1;              -- mark every task completed
   DELETE FROM tasks WHERE done = 1;       -- delete all completed tasks
   ```

3. After a query changes data, call `GET /tasks` from your API. Your API should reflect the change instantly because the API and DB Browser read the same file. There is one source of truth.

**Checkpoint:** Change the database by hand in DB Browser and then see that change through your API without restarting the server. Save one query you ran and one sentence describing what it returned for your README.

**Commit:** `Stage 4: explored SQLite`

### Stage 5 — Publish your database project

**Estimated time: 30 minutes**

Your work counts when someone else can clone it and run it.

1. Push the updated project to your public GitHub repository. Use the same repository from Assignment 1; its stage commits come with it.
2. Update your README with:
   - Why SQLite was chosen: one file, zero setup, and persistence across restarts.
   - Where the database file lives: `tasks.db`, created automatically and usually ignored by Git so each clone starts fresh.
   - One documented command to start the project.
   - A screenshot of the database open in DB Browser.
   - One example SQL query from Stage 4.
3. Make sure the database is created automatically. Someone who clones your repository and runs the documented command should get a working app with its table and three seeded tasks, without manual setup.

**Checkpoint:** On a clean clone — or after deleting `tasks.db` and restarting — your documented command should start the server, create `tasks.db`, and make `GET /tasks` return the three example tasks. A stranger should be able to do this in under 5 minutes.

**Commit:** `Stage 5: database documentation`

### Optional extras — make it yours

These extras are optional. Pick anything that interests you.

- **Search with SQL:** Add `GET /tasks?search=milk` using SQL's `LIKE` operator: `WHERE title LIKE ?`.
- **Filter by status:** Add `GET /tasks?done=true` using `WHERE done = ?`.
- **Sort alphabetically:** Return tasks ordered by title with `ORDER BY title`.
- **Real statistics:** Add `GET /stats` using `SELECT COUNT(*)` in SQL instead of counting in application code.
- **Timestamps:** Add `created_at` and `updated_at` columns and set them on insert and update. In your README, write two sentences about changing the table's shape. That experience is why migrations exist, which you will learn about later.

**Commit, if you build an extra:** `Extras: <what you added>`

## 5. Bonus stage — the AI rematch

**Estimated time: 1 hour · Optional**

You just moved a whole API onto a database by hand. Now ask an AI assistant to perform the same migration and review its work.

You completed Stages 0–5 by hand for a reason. You now know what a correct memory-to-SQLite swap looks like. That knowledge turns this stage from a magic show into a code review.

1. **Write the prompt yourself.** Without copying from this document, write a prompt asking an AI assistant to move an in-memory CRUD task API to SQLite. Specify your lane and library, the columns in the `tasks` table, table creation, seeding three tasks only when the table is empty, the five endpoints with unchanged behavior, the `400` and `404` rules, and parameterized queries.
2. **Generate in quarantine.** Put the AI version in a separate folder such as `ai-version/`, or use a separate branch. Leave your hand-built Stages 0–5 code untouched. That hand-built version is your submission.
3. **Run it.** Check whether it starts on the first try and creates `tasks.db`. Run your Stage 2 and Stage 3 checkpoints against it. Check whether the seed runs only once and whether data survives a restart.
4. **Diff it.** Compare the AI's storage code with yours:

   ```bash
   git diff --no-index your-file ai-file
   ```

   Add an **AI vs me** section to your README and answer these questions:
   - What did the AI do better, and can you explain it? Examples include a transaction, a smarter schema, or cleaner parameter binding.
   - What did it get wrong or quietly ignore? Examples include multiplying seeds, string-glued SQL, a changed status code, or an invented column type.
   - What did your prompt forget to specify, and what did the AI silently decide for you?
5. **Have one rematch.** Improve your prompt based on what you learned. Regenerate the code and note in one sentence what changed.

An AI's output is only as good as its specification. You could judge the output because you built the thing yourself first.

**Checkpoint:** Your README has an **AI vs me** section containing your full prompt and at least three concrete differences you found.

**Commit:** `Stage 6: AI vs me` — keep the AI code in its own folder or branch.

## 6. Requirements and stretch goals

### Required

Every requirement should be checkable in under a minute.

- The API exposes the same CRUD endpoints as Assignment 1:
  - `GET /tasks`
  - `GET /tasks/:id`
  - `POST /tasks`
  - `PUT /tasks/:id`
  - `DELETE /tasks/:id`
- The request and response shapes remain the same.
- Tasks are stored in SQLite, in `tasks.db`, rather than in memory.
- Data survives a server restart. Show this through the API and by opening `tasks.db` in DB Browser.
- The database file is created automatically if it is missing.
- The `tasks` table is created automatically if it is missing.
- Three example tasks are seeded only on the first run. Restarting does not duplicate them.
- All CRUD operations use SQL queries with parameterized placeholders. Do not glue user input into SQL strings.
- Preserve the status codes from A1:
  - `200` for success
  - `201` for creation
  - `204` for successful deletion with no content
  - `400` for an invalid body
  - `404` for an unknown ID
- Return a JSON error message for each error.
- Update the public GitHub repository with a README explaining why SQLite was chosen, how to run the project, one example SQL query, and a DB Browser screenshot.

### Stretch goals

- Prove that the API did not change. Keep your A1 endpoint tests, or use the same `curl` commands, and show that they still pass against the SQLite version. Explain in your README why identical tests prove that storage is an implementation detail.
- Add an index on the column used by a search or filter extra. Write one line explaining what an index is for.
- Wrap a multi-step change in a transaction, such as seeding the three tasks, so the operation is all-or-nothing. Explain in one line why that matters.
- Complete Stage 6, the AI rematch, by prompting an AI, running its version, comparing it with yours, and writing the **AI vs me** section.

## 7. Done means

You are done when:

- The full CRUD cycle works against the database. Show it with `curl -i`, including the correct status codes, and by opening `tasks.db` in DB Browser and seeing the same rows.
- Persistence is proven. Create tasks, restart the server, and confirm that they are still there.
- Your repository is public.
- Your README explains the SQLite choice and works on a clean clone. The database creates itself.
- `git log` shows one honest commit per stage.

## 8. Curated resources

Do not read everything. Use each section when you need it. All resources are free and require no credit card. Rows marked **JS** are for the JavaScript lane. Rows marked **Py** are for the Python lane.

### §1 — What SQLite is

| Resource | Format | Why it is useful |
|---|---|---|
| What is SQLite? — SQLite Tutorial | Article, about 8 minutes | A plain explanation of a serverless, zero-configuration database that lives in one file. Read it before Stage 0. |
| When to use SQLite — official | Official article, about 10 minutes | Explains what SQLite is good at and when to use Postgres. It answers the “why SQLite?” question in your README. |
| Codecademy — What is SQLite | Article, about 10 minutes | A second explanation, including examples of where SQLite is used in the real world. |

### §2 — Your database library

| Resource | Lane | Why it is useful |
|---|---|---|
| `better-sqlite3` on npm | JS | Shows `Database('tasks.db')`, `.prepare()`, `.run()`, `.get()`, and `.all()` for CRUD. It is synchronous. |
| Python `sqlite3` documentation and tutorial | Py | Built into Python. The tutorial covers connect → create table → insert → select → persist, which closely matches Stages 0–2. |
| SQLModel documentation | Py | The ORM option from the FastAPI author. Use it if you prefer defining a `Task` model instead of writing SQL strings. |

### §3 — Build-along tutorials

Watching or typing along is allowed and encouraged. Make the final code yours by using your own fields, validation, and extras.

| Resource | Lane | Format | Why it is useful |
|---|---|---|---|
| REST API with Node, Express, and SQLite | JS | Article, about 17 minutes | Builds an Express API backed by `better-sqlite3`; the closest worked example for the JavaScript lane. |
| FastAPI — SQL databases | Py | Official tutorial | Shows a FastAPI application using SQLite and SQLModel for full CRUD. |
| freeCodeCamp — Work with SQLite in Python | Py | Handbook | Explains raw `sqlite3`, connections, cursors, parameterized queries, and commits. |
| SQLite Databases with Python — Full Course | Py | Video, about 1 hour | Covers tables, inserts, queries, and parameters. |

### §4 — SQL by hand

| Resource | Format | Why it is useful |
|---|---|---|
| DB Browser for SQLite | Free app | The visual tool used in Stage 4. Open `tasks.db`, browse rows, and run SQL by hand. Available for Windows, macOS, and Linux. |
| SQLBolt | Interactive lessons, about 1 hour | Teaches `SELECT`, `WHERE`, `ORDER BY`, `INSERT`, `UPDATE`, and `DELETE` with instant feedback. |
| Internal — SQL basics guide | Internal guide | A one-page survival guide to common query shapes and traps such as missing `WHERE` clauses and string-glued SQL. |
| SQLite Tutorial — `SELECT`, `LIKE`, and `ORDER BY` | Reference site | Helps with search, sorting, and statistics extras. |

### §5 — Keep it safe

| Resource | Format | Why it is useful |
|---|---|---|
| Bobby Tables — preventing SQL injection | Reference, about 10 minutes | Explains why values should be passed as `?` parameters instead of glued into SQL and includes fixes for major languages. |

### §6 — Git and GitHub

| Resource | Format | Why it is useful |
|---|---|---|
| Internal — Git and GitHub guide | Internal guide | Covers add → commit → push and `.gitignore`, including ignoring `tasks.db` so each clone starts fresh. |
| GitHub Docs — Hello World | Official guide, about 15 minutes | A quick refresher on repositories and pushing code. |
| How to write a good README | Article, about 15 minutes | Explains what a useful README contains, including the SQLite choice, run command, and screenshot. |

### Suggested path for a complete beginner

1. **Before Stage 0:** Read both introductory resources in §1. This takes about 15 minutes.
2. **Stages 0–3:** Keep your lane's build-along tutorial in §3 and your library documentation in §2 open. Build one stage at a time.
3. **Stage 4:** Install DB Browser from §4. If SQL feels unfamiliar, complete a few SQLBolt lessons first.
4. **Stage 5:** Use the internal Git guide in §6 to commit and push.
5. **When curious or stuck:** Use the optional resources. Everything marked optional can remain optional.

### Per-stage critical resources

| Stage | Keep these open |
|---|---|
| 0–3 — Build the database | Your lane's build-along tutorial in §3 and library documentation in §2 |
| 4 — SQL by hand | DB Browser, SQLBolt, and the internal SQL basics guide in §4 |
| 5 — Publish | The internal Git and GitHub guide in §6 |
| Any time — “Why SQLite?” | §1, What SQLite is and when to use it |

## 9. Glossary

| Word | What it means |
|---|---|
| **API** | The set of doors your program offers so other programs can talk to it. Here, it means the five task endpoints. It stayed the same throughout the assignment; only what is behind it changed. |
| **Database** | A system that stores data on disk so it is still there after a program stops and starts again. Your to-do list now lives in one. |
| **SQLite** | A lightweight database that is a single file on your computer. It has no separate server to install or run. Your whole database is `tasks.db`. |
| **Storage layer** | The part of your code responsible for keeping and fetching data. This assignment swaps the storage layer from memory to SQLite while leaving the rest of the app alone. |
| **Table** | A collection of related data arranged in rows and columns, like one sheet in a spreadsheet. You create a table called `tasks`. |
| **Row** | One record in a table. In this assignment, one task is one row. |
| **Column** | One named, typed property stored for every row. Here, the columns are `id`, `title`, and `done`. |
| **Primary key** | A column whose value uniquely identifies each row. `id` is the primary key of `tasks`; SQLite fills it in for you. |
| **SQL** | Structured Query Language, the language used to create, read, update, and delete data in a database. `SELECT * FROM tasks` is SQL. |
| **Query** | One SQL command sent to a database. The four commands used here are `SELECT`, `INSERT`, `UPDATE`, and `DELETE`. |
| **Parameterized query** | A query that leaves a `?` placeholder for user input and passes the value separately instead of pasting it into the SQL text. This protects user data from breaking or attacking the database. |
| **Seed** | To insert starting example data the first time an app runs. Here, the three example tasks are inserted only when the table is empty. |
| **Persistence** | The quality of data staying available after a program stops and starts. Memory has no persistence; a database provides it. |
| **Schema** | The shape of a database: which tables exist and which columns they have. Your schema is one `tasks` table with `id`, `title`, and `done`. |
| **Migration** | A controlled, written-down change to a database's schema as a project grows, such as adding a `created_at` column. |
| **CRUD** | Create, Read, Update, Delete — the four basic things an app does with its data and the four operations moved onto the database. |
| **Validation / validate** | Checking incoming data before trusting it, such as verifying that `title` is present and non-empty. Bad input is rejected with `400`. |
| **Status code** | The three-digit number in a response that says how the request went: `200 OK`, `201 Created`, `204 No Content`, `400 Bad Request`, or `404 Not Found`. |
| **`LIKE`** | A SQL operator for matching text patterns. For example, `WHERE title LIKE '%milk%'` finds every task whose title contains “milk”. |
| **Prompt** | The instructions given to an AI assistant. In Stage 6, the prompt is a mini-specification of the migration. |
| **Diff** | A line-by-line comparison of two code versions showing what was added, removed, or changed. `git diff` produces one. |
| **Git / GitHub / repository / commit** | Git tracks code versions in a repository. A commit is one saved step with a message. GitHub hosts the repository online so others can clone and run it. |
| **README** | The front page of a repository. It explains what the project is, how to run it, and how it works. |

---

*FlyRank Internship · Backend Development Track · Week 3 · Assignment A2 — Connecting your CRUD to the database. All linked resources are free and require no credit card.*
