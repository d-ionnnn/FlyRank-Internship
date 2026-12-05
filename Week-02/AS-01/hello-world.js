const express = require('express');
const app = express();
const port = 3000;

const apiInfo = require('./data/api-info.json');

app.use(express.json());

const tasks = [
  { id: 1, title: 'Learn Express', done: true},
  { id: 2, title: 'Learn Javascript', done: true},
  { id: 3, title: 'Learn Syntax', done: false}
];

app.get('/', (req, res) => {
  res.json(apiInfo);
});

app.get('/tasks/:id', (req, res) => {
  const id = Number(req.params.id);
  const task = tasks.find(task => task.id === id);

  if (!task) {
    return res.status(404).json({ error:`Task ${id} not found` });
  }

  res.json(task);
});

app.get('/health', (req, res) => {
  res.json({
    'status': 'ok'
  });
});

app.get('/tasks', (req, res) => {
  res.json(tasks);
});

app.post('/tasks', (req, res) => {
  const title = req.body && req.body.title;

  if (typeof title !== 'string' || title.trim() === '') {
    return res.status(400).json({
      error: 'title is required and must not be empty'
    });
  }

  const nextId = tasks.reduce(
    (maxId, task) =>  Math.max(maxId, task.id), 0) + 1;

  const newTask = {
    id: nextId,
    title: title.trim(),
    done: false
  };

  tasks.push(newTask);
  res.status(201).json(newTask);
});


app.listen(port, () => {
  console.log(`App is listening on port ${port}`);
});