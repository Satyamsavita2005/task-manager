// Frontend logic: talks to the Express API with fetch()
const $ = (id) => document.getElementById(id);
let currentFilter = 'all';

async function loadAll() {
  const query = currentFilter === 'all' ? '' : `?status=${currentFilter}`;
  const [tasks, stats] = await Promise.all([
    fetch(`/api/tasks${query}`).then((r) => r.json()),
    fetch('/api/stats').then((r) => r.json()),
  ]);

  $('pending').textContent = stats.pending;
  $('done').textContent = stats.done;
  $('overdue').textContent = stats.overdue;

  const today = new Date().toISOString().slice(0, 10);
  $('taskList').innerHTML = tasks.length
    ? tasks.map((t) => {
        const isOverdue = !t.done && t.dueDate && t.dueDate < today;
        return `
        <li class="${t.done ? 'done' : ''}">
          <div>
            <b>${t.title}</b> <span class="badge ${t.priority}">${t.priority}</span>
            ${t.description ? `<small>${t.description}</small>` : ''}
            ${t.dueDate ? `<small class="${isOverdue ? 'overdue-text' : ''}">
              Due: ${t.dueDate}${isOverdue ? ' (overdue)' : ''}</small>` : ''}
          </div>
          <div class="actions">
            <button onclick="toggleTask('${t.id}', ${!t.done})">${t.done ? 'Undo' : 'Done'}</button>
            <button class="delete" onclick="deleteTask('${t.id}')">Delete</button>
          </div>
        </li>`;
      }).join('')
    : '<li>No tasks here. Add your first task above.</li>';
}

$('taskForm').addEventListener('submit', async (event) => {
  event.preventDefault();
  const response = await fetch('/api/tasks', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      title: $('title').value,
      description: $('description').value,
      priority: $('priority').value,
      dueDate: $('dueDate').value || null,
    }),
  });
  if (!response.ok) {
    const data = await response.json();
    alert(data.error || 'Something went wrong');
    return;
  }
  $('title').value = '';
  $('description').value = '';
  loadAll();
});

document.querySelectorAll('.filters button').forEach((button) => {
  button.addEventListener('click', () => {
    document.querySelectorAll('.filters button')
      .forEach((b) => b.classList.remove('active'));
    button.classList.add('active');
    currentFilter = button.dataset.filter;
    loadAll();
  });
});

async function toggleTask(id, done) {
  await fetch(`/api/tasks/${id}`, {
    method: 'PATCH',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ done }),
  });
  loadAll();
}

async function deleteTask(id) {
  await fetch(`/api/tasks/${id}`, { method: 'DELETE' });
  loadAll();
}

loadAll();
