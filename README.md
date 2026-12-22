# Task Manager

A task / to-do manager with priorities (low / medium / high), due dates,
overdue highlighting, and filters (all / pending / done). Tasks are
automatically sorted so pending, high-priority, soon-due work comes first.

## Tech stack

- **Frontend:** HTML, CSS, vanilla JavaScript (no build step)
- **Backend:** Node.js + Express (REST API)
- **Storage:** a local `data.json` file (simple JSON-file storage, no database needed)

## How to run

```bash
npm install
npm start
```

Then open http://localhost:3003 in your browser.
(Set a different port with `PORT=4000 npm start`.)

## API endpoints

| Method | Endpoint                              | Description                          |
|--------|---------------------------------------|--------------------------------------|
| GET    | `/api/tasks?status=pending&priority=high` | List tasks with optional filters |
| POST   | `/api/tasks`                          | Create a task (JSON body, validated) |
| PATCH  | `/api/tasks/:id`                      | Update a task, e.g. `{ "done": true }` |
| DELETE | `/api/tasks/:id`                      | Delete one task                      |
| GET    | `/api/stats`                          | Total / done / pending / overdue     |

Example request body for `POST /api/tasks`:

```json
{ "title": "Revise DSA notes", "description": "Trees chapter", "priority": "high", "dueDate": "2026-12-25" }
```

## Project structure

```
task-manager/
├── server.js        # Express server + REST API
├── package.json
├── data.json        # created automatically on first task
└── public/          # frontend (index.html, style.css, app.js)
```

## What I learned

- Full CRUD with Express, including `PATCH` for partial updates
- Sorting and filtering data on the server
- Working with dates (due dates, overdue detection)
- Updating the UI from API responses without page reloads
