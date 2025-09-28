const todoInput = document.getElementById('todoUserInput');
const addBtn = document.getElementById('addTodoButton');
const todoContainer = document.getElementById('todoItemsContainer');

// Function to render a single task
function renderTask(task) {
  const li = document.createElement('li');
  li.className = 'todo-item-container';

  li.innerHTML = `
    <div class="label-container">
      <input type="checkbox" class="checkbox-input" data-id="${task.id}">
      <p class="checkbox-label">${task.text}</p>
      <i class="fas fa-trash delete-icon" data-id="${task.id}"></i>
    </div>
  `;

  todoContainer.appendChild(li);

  // Checkbox: mark as completed
  li.querySelector('.checkbox-input').addEventListener('change', async (e) => {
    const id = e.target.dataset.id;
    const isChecked = e.target.checked;

    // Update MySQL: mark task as completed
    await fetch(`/api/tasks/${id}`, {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ isChecked })
    });

    // Remove task from page
    li.remove();
  });

  // Trash icon: delete task permanently
  li.querySelector('.delete-icon').addEventListener('click', async (e) => {
    const id = e.target.dataset.id;
    await fetch(`/api/tasks/${id}`, { method: 'DELETE' });
    li.remove();
  });
}

// Add new task instantly
addBtn.addEventListener('click', async () => {
  const text = todoInput.value.trim();
  if (!text) return alert('Enter a task!');

  // Send POST request to MySQL
  const res = await fetch('/api/tasks', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ text })
  });

  const task = await res.json();

  // Render task immediately on the page
  renderTask(task);

  // Clear input
  todoInput.value = '';
});

// Fetch active tasks on page load
async function fetchTasks() {
  const res = await fetch('/api/tasks');
  const tasks = await res.json();

  // Only render tasks that are NOT completed
  tasks.filter(task => !task.isChecked).forEach(task => renderTask(task));
}

// Initial load
fetchTasks();
