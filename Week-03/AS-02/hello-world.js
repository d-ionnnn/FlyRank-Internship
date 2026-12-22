const express = require('express');
const { Pool } = require('pg');
const swaggerUi = require('swagger-ui-express');

const app = express();
const port = 3000;
const apiInfo = require('./data/api-info.json');
const openapiSpec = require('./openapi.json');

if (!process.env.DATABASE_URL) {
  throw new Error('DATABASE_URL is not set');
}

const pool = new Pool({
  connectionString: process.env.DATABASE_URL
});

async function initializeDatabase() {
  await pool.query(`
    CREATE TABLE IF NOT EXISTS tasks (
      id SERIAL PRIMARY KEY,
      title TEXT NOT NULL,
      done BOOLEAN NOT NULL DEFAULT FALSE
    )
  `);

  const { rows } = await pool.query(
    'SELECT COUNT(*)::int AS count FROM tasks'
  );

  if (rows[0].count === 0) {
    await pool.query(
      `INSERT INTO tasks (title, done)
       VALUES ($1, FALSE), ($2, FALSE), ($3, FALSE)`,
      [
        'Learn PostgreSQL',
        'Connect the API to the database',
        'Test that tasks persist'
      ]
    );
  }
}

app.use('/docs', swaggerUi.serve, swaggerUi.setup(openapiSpec));
app.use(express.json());

app.get('/', (req, res) => {
  res.json(apiInfo);
});

app.get('/health', (req, res) => {
  res.json({ status: 'ok' });
});

app.get('/tasks', async (req, res) => {
  const { rows } = await pool.query('SELECT * FROM tasks ORDER BY id');
  res.json(rows);
});



app.get('/tasks/:id', async (req, res) => {
  const id = Number(req.params.id);

  if (!Number.isInteger(id) || id <= 0) {
    return res.status(400).json('Invalid task ID');
  }

  const { rows } = await pool.query(
    'SELECT * FROM tasks WHERE id = $1',
    [id]
  );

  if (rows.length === 0) {
    return res.status(404).json({ error: 'Task not found' });
  }

  res.json(rows[0]);
});



app.post('/tasks', async (req, res) => {
  const title = req.body?.title;

  if (typeof title !== 'string' || title.trim() === '') {
    return res.status(400).json({
      error: 'title is required and must not be empty'
    });
  }

  const { rows } = await pool.query(
    'INSERT INTO tasks (title, done) VALUES ($1, FALSE) RETURNING *',
    [title]
  );

  res.status(201).json({
    message: 'Created',
    task: rows[0]
  });
});



app.put('/tasks/:id', async (req, res) => {
  const id = Number(req.params.id);
  const title = req.body?.title;
  const done = req.body?.done;

  if (!Number.isInteger(id) || id <= 0) {
    return res.status(400).json({ error: 'Invalid task ID' });
  }

  if (
    (title === undefined && done === undefined) ||
    (title !== undefined && typeof title !== 'string') ||
    (done !== undefined && typeof done !== 'boolean')
  ) {
    return res.status(400).json({
      message: 'Invalid request body'
    });
  }

  const updatedTitle =
    title !== undefined && title.trim() !== '' ? title.trim() : null;
  const updatedDone = done === undefined ? null : done;

  const { rows } = await pool.query(
    `UPDATE tasks
     SET title = COALESCE($1, title),
         done = COALESCE($2, done)
     WHERE id = $3
     RETURNING *`,
    [updatedTitle, updatedDone, id]
  );

  if (rows.length === 0) {
    return res.status(404).json({ error: 'Task not found' });
  }

  res.status(200).json(rows[0]);
});



app.delete('/tasks/:id', async (req, res) => {
  const id = Number(req.params.id);

  if (!Number.isInteger(id) || id <= 0) {
    return res.status(400).json({ error: 'Invalid task ID' });
  }

  const result = await pool.query(
    'DELETE FROM tasks WHERE id = $1',
    [id]
  );

  if (result.rowCount === 0) {
    return res.status(404).json({ error: 'Task not found' });
  }

  res.status(204).send();
});



app.use((error, req, res, next) => {
  console.error(error);

  if (res.headersSent) {
    return next(error);
  }

  res.status(500).json({ error: 'Internal server error' });
});

async function startServer() {
  try {
    await initializeDatabase();
  } catch (error) {
    console.error('Failed to initialize PostgreSQL:', error);
    await pool.end();
    process.exitCode = 1;
    return;
  }

  app.listen(port, () => {
    console.log(`App is listening on port ${port}`);
  });
}

startServer();
