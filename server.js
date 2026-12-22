// Task Manager - backend
// Node.js + Express REST API. Data is stored in a local JSON file
// (data.json) so it survives restarts without needing a database.
const express = require('express');
const fs = require('fs');
const path = require('path');

const app = express();
const PORT = process.env.PORT || 3003;
const DATA_FILE = path.join(__dirname, 'data.json');

app.use(express.json());
app.use(express.static(path.join(__dirname, 'public')));

// ---- tiny JSON-file storage helpers ----
function loadTasks() {
  try {
    return JSON.parse(fs.readFileSync(DATA_FILE, 'utf8'));
  } catch {
    return [];
  }
}

function saveTasks(tasks) {
  fs.writeFileSync(DATA_FILE, JSON.stringify(tasks, null, 2));
}

const PRIORITIES = ['low', 'medium', 'high'];
const priorityRank = { high: 0, medium: 1, low: 2 };

// ---- API routes ----

// GET /api/tasks?status=pending|done&priority=high
// Sorted by: pending first, then priority, then due date
app.get('/api/tasks', (req, res) => {
  let tasks = loadTasks();
  if (req.query.status === 'done') tasks = tasks.filter((t) => t.done);
  if (req.query.status === 'pending') tasks = tasks.filter((t) => !t.done);
  if (PRIORITIES.includes(req.query.priority)) {
    tasks = tasks.filter((t) => t.priority === req.query.priority);
  }
  tasks.sort((a, b) =>
    Number(a.done) - Number(b.done) ||
    priorityRank[a.priority] - priorityRank[b.priority] ||
    String(a.dueDate || '9999').localeCompare(String(b.dueDate || '9999'))
  );
  res.json(tasks);
});

// POST /api/tasks -> create a task
// Body: { title: "Revise DSA", description: "...", priority: "high", dueDate: "2026-12-25" }
app.post('/api/tasks', (req, res) => {
  const { title, description = '', priority = 'medium', dueDate = null } = req.body;

  if (!title || !String(title).trim()) {
    return res.status(400).json({ error: 'title is required' });
  }
  if (!PRIORITIES.includes(priority)) {
    return res.status(400).json({ error: 'priority must be low, medium or high' });
  }
  if (dueDate && !/^\d{4}-\d{2}-\d{2}$/.test(dueDate)) {
    return res.status(400).json({ error: 'dueDate must be in YYYY-MM-DD format' });
  }

  const tasks = loadTasks();
  const task = {
    id: Date.now().toString(),
    title: String(title).trim().slice(0, 120),
    description: String(description).slice(0, 300),
    priority,
    dueDate,
    done: false,
    createdAt: new Date().toISOString(),
  };
  tasks.push(task);
  saveTasks(tasks);
  res.status(201).json(task);
});

// PATCH /api/tasks/:id -> update fields, e.g. { "done": true }
app.patch('/api/tasks/:id', (req, res) => {
  const tasks = loadTasks();
  const task = tasks.find((t) => t.id === req.params.id);
  if (!task) return res.status(404).json({ error: 'Task not found' });

  if (req.body.done !== undefined) task.done = Boolean(req.body.done);
  if (req.body.title !== undefined) task.title = String(req.body.title).trim().slice(0, 120);
  if (req.body.description !== undefined) {
    task.description = String(req.body.description).slice(0, 300);
  }
  if (req.body.priority !== undefined) {
    if (!PRIORITIES.includes(req.body.priority)) {
      return res.status(400).json({ error: 'priority must be low, medium or high' });
    }
    task.priority = req.body.priority;
  }
  if (req.body.dueDate !== undefined) task.dueDate = req.body.dueDate;

  saveTasks(tasks);
  res.json(task);
});

// DELETE /api/tasks/:id -> remove one task
app.delete('/api/tasks/:id', (req, res) => {
  const tasks = loadTasks();
  const remaining = tasks.filter((t) => t.id !== req.params.id);
  if (remaining.length === tasks.length) {
    return res.status(404).json({ error: 'Task not found' });
  }
  saveTasks(remaining);
  res.json({ message: 'Deleted' });
});

// GET /api/stats -> counts: total, done, pending, overdue
app.get('/api/stats', (req, res) => {
  const tasks = loadTasks();
  const today = new Date().toISOString().slice(0, 10);
  res.json({
    total: tasks.length,
    done: tasks.filter((t) => t.done).length,
    pending: tasks.filter((t) => !t.done).length,
    overdue: tasks.filter((t) => !t.done && t.dueDate && t.dueDate < today).length,
  });
});

app.listen(PORT, () => {
  console.log(`Task Manager running at http://localhost:${PORT}`);
});
