const express = require('express');

const app = express();
const port = 3000;

const swaggerUi = require('swagger-ui-express');

const apiInfo = require('./data/api-info.json');
const openapiSpec = require('./openapi.json');

const Database = require('better-sqlite3');
const path = require('node:path');

const db = new Database(path.join(__dirname, 'tasks.db'));


// Creates a table 'tasks' if not exists yet
db.exec(`
  CREATE TABLE IF NOT EXISTS tasks (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    title TEXT NOT NULL,
    done INTEGER NOT NULL DEFAULT 0
  )
`)

// Get the number of rows currently in the tasks table
const taskCount = db.prepare('SELECT COUNT(*) AS count FROM tasks').get().count;

// Validates the taskCount, if equates to 0 then the tasks will be seeded with a template
if (taskCount === 0) {
  const insertTask = db.prepare(
    'INSERT INTO tasks (title, done) VALUES (?, ?)'
  );

  const seedTasks = db.transaction(() => {
    insertTask.run('Learn SQlite', 0);
    insertTask.run('Connect the API to the database', 0);
    insertTask.run('Test that tasks persist', 0);
  });

  seedTasks();
}

app.use('/docs', swaggerUi.serve, swaggerUi.setup(openapiSpec));

// A middleware to parse incoming request from client to server then be avaialble as req.body
app.use(express.json());


// Handles GET requests to the root endpoint by returning apiInfo as json
app.get('/', (req, res) => {
  res.json(apiInfo);
});

// Handles GET requests to the /health endpoint that return a status message 
app.get('/health', (req, res) => {
  res.json({
    'status': 'ok'
  });
});

// Handles GET requests to the endpoint /tasks that returns existing tasks as json
app.get('/tasks', (req, res) => {
  const getTasks = db.prepare(
    'SELECT * FROM tasks'
  ).all();

  res.json(getTasks);
});


function validateID (digitID) {
  const checkID = db.prepare(
      'SELECT * FROM tasks WHERE id = ?'
    ).get(digitID);  

    if (!checkID) {
        return res.status(404).json({
            message: 'Unknown id'
        });
    }
}

// Handles GET requests to the /tasks/id enpoint by returning found id as json 
app.get('/tasks/:id', (req, res) => {
  const id = Number(req.params.id);
  
  if (!Number.isInteger(id) || id <= 0) {
    return res.status(400).json('Invalid task ID');
  };
 
  const task = db.prepare(
    'SELECT * FROM tasks WHERE id = ?'
  ).get(id);

  if (!task) {
    return res.status(404).json({error: 'Task not found'})
  };

  res.json(task);
});




// Handles POST requests to the endpoint /tasks that pushes a new task to the 
// array in memory and responds with a status along with the newly created task
app.post('/tasks', (req, res) => {
  const title = req.body?.title;

  if (typeof title !== 'string' || title.trim() === '') {
    return res.status(400).json({
      error: 'title is required and must not be empty'
    });
  }

  initialDone = 0;

  const postTask = db.prepare(
    `INSERT INTO tasks (title, done) VALUES (?, ?)`
  ).run(title, initialDone);

  const recentTask = db.prepare(
    `SELECT * FROM tasks WHERE id = ?`
  ).get(postTask.lastInsertRowid);

  res.status(201).json({
    message: 'Created',
    task: recentTask
  });

  
});




// Handles PUT requests to the endpoint /tasks/id by updating a task 
// and returns the recent task as json
app.put('/tasks/:id', (req, res) => {
    const id = Number(req.params.id);
    const title = req.body?.title;
    const done = req.body?.done; 
    
    validateID(id);

    if (!Number.isInteger(id) || id <= 0 ) {
      return res.status(404).json({ error: 'Unknown id' })
    }

    if (
        title === undefined && done === undefined ||
        title !== undefined && typeof title !== 'string' ||
        done !== undefined && typeof done !== 'integer' && done !== 0 && done !== 1
        
    ) {
        return res.status(400).json({
            message: 'Invalid request body'
        });
    }

    if (title !== undefined) {
      const newTitle = title.trim();

      if (newTitle !== "") {
        db.prepare(`
          UPDATE tasks
          SET title = ?
          WHERE id = ?

          `).run(newTitle, id)
      }
    } 

    if (done !== undefined) {
      const newDone = done
        db.prepare(`
          UPDATE tasks
          SET done = ?
          WHERE id = ?

          `).run(newDone, id)
    }

    const newTask = db.prepare(`
      SELECT * FROM tasks
      WHERE id = ?
      `).get(id)

    res.status(200).json(newTask);
});




app.delete('/tasks/:id', (req, res) => {
  const id = Number(req.params.id);
  
  validateID(id);

  db.prepare(`
    DELETE FROM tasks
    WHERE id =?
    `).run(id)

  res.status(204).send();
});



// Starts the server and listens to the port for incoming requests from the client
app.listen(port, () => {
  console.log(`App is listening on port ${port}`);
});