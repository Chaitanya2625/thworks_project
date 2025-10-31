// backend/server.js
const express = require('express');
const bodyParser = require('body-parser');
const cors = require('cors');
const Database = require('better-sqlite3');
const path = require('path');
const fs = require('fs');

// --- Database setup ---
const DB_DIR = path.join(__dirname, 'db');
if (!fs.existsSync(DB_DIR)) fs.mkdirSync(DB_DIR);
const DB_FILE = path.join(DB_DIR, 'tasks.db');

const db = new Database(DB_FILE);
db.exec(`
CREATE TABLE IF NOT EXISTS tasks (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  title TEXT NOT NULL,
  description TEXT,
  due_date TEXT,
  priority TEXT DEFAULT 'medium',
  status TEXT DEFAULT 'todo',
  created_at TEXT,
  updated_at TEXT
);
`);

function nowISO() {
  return new Date().toISOString();
}

// --- Express setup ---
const app = express();
app.use(cors());
app.use(bodyParser.json());

// --- Task Routes ---
app.post('/tasks', (req, res) => {
  try {
    const { title, description, due_date, priority, status } = req.body;
    if (!title || typeof title !== 'string' || title.trim().length === 0)
      return res.status(400).json({ error: 'title is required' });

    const stmt = db.prepare(`
      INSERT INTO tasks (title, description, due_date, priority, status, created_at, updated_at)
      VALUES (?, ?, ?, ?, ?, ?, ?)
    `);

    const now = nowISO();
    const info = stmt.run(
      title.trim(),
      description || null,
      due_date || null,
      priority || 'medium',
      status || 'todo',
      now,
      now
    );

    const row = db.prepare('SELECT * FROM tasks WHERE id = ?').get(info.lastInsertRowid);
    res.status(201).json(row);
  } catch (e) {
    console.error(e);
    res.status(500).json({ error: 'internal' });
  }
});

app.get('/tasks', (req, res) => {
  try {
    const rows = db
      .prepare(
        'SELECT * FROM tasks ORDER BY due_date IS NULL, due_date ASC, priority DESC, created_at ASC'
      )
      .all();
    res.json(rows);
  } catch (e) {
    console.error(e);
    res.status(500).json({ error: 'internal' });
  }
});

app.get('/tasks/:id', (req, res) => {
  const id = Number(req.params.id);
  if (Number.isNaN(id)) return res.status(400).json({ error: 'invalid id' });
  const row = db.prepare('SELECT * FROM tasks WHERE id = ?').get(id);
  if (!row) return res.status(404).json({ error: 'not found' });
  res.json(row);
});

app.put('/tasks/:id', (req, res) => {
  try {
    const id = Number(req.params.id);
    if (Number.isNaN(id)) return res.status(400).json({ error: 'invalid id' });

    const existing = db.prepare('SELECT * FROM tasks WHERE id = ?').get(id);
    if (!existing) return res.status(404).json({ error: 'not found' });

    const allowed = ['title', 'description', 'due_date', 'priority', 'status'];
    const updates = [];
    const params = [];

    for (const k of allowed) {
      if (k in req.body) {
        updates.push(`${k} = ?`);
        params.push(req.body[k]);
      }
    }

    if (updates.length === 0) return res.status(400).json({ error: 'no fields to update' });

    params.push(new Date().toISOString());
    params.push(id);

    const sql = `UPDATE tasks SET ${updates.join(', ')}, updated_at = ? WHERE id = ?`;
    db.prepare(sql).run(...params);

    const updated = db.prepare('SELECT * FROM tasks WHERE id = ?').get(id);
    res.json(updated);
  } catch (e) {
    console.error(e);
    res.status(500).json({ error: 'internal' });
  }
});

app.delete('/tasks/:id', (req, res) => {
  try {
    const id = Number(req.params.id);
    if (Number.isNaN(id)) return res.status(400).json({ error: 'invalid id' });
    const info = db.prepare('DELETE FROM tasks WHERE id = ?').run(id);
    if (info.changes === 0) return res.status(404).json({ error: 'not found' });
    res.json({ success: true });
  } catch (e) {
    console.error(e);
    res.status(500).json({ error: 'internal' });
  }
});

// --- Insights Route ---
app.get('/insights', (req, res) => {
  try {
    const tasks = db.prepare('SELECT * FROM tasks').all();
    const total = tasks.length;
    const byStatus = tasks.reduce((a, t) => {
      a[t.status] = (a[t.status] || 0) + 1;
      return a;
    }, {});
    const byPriority = tasks.reduce((a, t) => {
      a[t.priority] = (a[t.priority] || 0) + 1;
      return a;
    }, {});
    const now = new Date();
    const upcoming = tasks.filter(
      (t) =>
        t.due_date &&
        (new Date(t.due_date) - now) / (1000 * 60 * 60 * 24) >= 0 &&
        (new Date(t.due_date) - now) / (1000 * 60 * 60 * 24) <= 7
    );

    const suggestion = (() => {
      const high = byPriority['high'] || 0;
      const inprog = byStatus['in-progress'] || 0;
      if (high >= 3 && inprog <= 1)
        return 'You have multiple high-priority items but few are in progress — start one.';
      if ((byStatus['todo'] || 0) > (byStatus['in-progress'] || 0))
        return 'More items are TODO than In-Progress — pick one to start.';
      return 'Workflow looks balanced.';
    })();

    res.json({
      total,
      byStatus,
      byPriority,
      upcoming_due_7_days: upcoming.map((t) => ({
        id: t.id,
        title: t.title,
        due_date: t.due_date,
        priority: t.priority
      })),
      suggestion
    });
  } catch (e) {
    console.error(e);
    res.status(500).json({ error: 'internal' });
  }
});

// --- Serve frontend build ---
const frontendPath = path.join(__dirname, '../frontend/dist');
if (fs.existsSync(frontendPath)) {
  app.use(express.static(frontendPath));
  app.get('*', (req, res) => {
    res.sendFile(path.join(frontendPath, 'index.html'));
  });
}

// --- Root Route ---
app.get('/', (req, res) => res.json({ ok: true, now: new Date().toISOString() }));

// --- Start server ---
const PORT = process.env.PORT || 3000;
app.listen(PORT, () => console.log(`✅ Server running on http://localhost:${PORT}`));
