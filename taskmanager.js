const taskForm = document.getElementById('taskForm');
const taskList = document.getElementById('taskList');
const filterCategory = document.getElementById('filterCategory');
const filterStatus = document.getElementById('filterStatus');
const searchTasks = document.getElementById('searchTasks');
const themeToggleBtn = document.getElementById('themeToggleBtn');
const editTaskModal = new bootstrap.Modal(document.getElementById('editTaskModal'));
const editTaskForm = document.getElementById('editTaskForm');
const editTaskId = document.getElementById('editTaskId');
const editTaskTitle = document.getElementById('editTaskTitle');
const editTaskCategory = document.getElementById('editTaskCategory');
const editTaskDeadline = document.getElementById('editTaskDeadline');

let tasks = JSON.parse(localStorage.getItem('tasks')) || [];
let darkMode = localStorage.getItem('darkMode') === 'enabled';

function saveTasks() {
  localStorage.setItem('tasks', JSON.stringify(tasks));
}

function renderTasks() {
  taskList.innerHTML = '';
  let filteredTasks = tasks.filter(task => {
    return (filterCategory.value === 'all' || task.category === filterCategory.value) &&
           (filterStatus.value === 'all' || (filterStatus.value === 'completed' ? task.completed : !task.completed)) &&
           task.title.toLowerCase().includes(searchTasks.value.toLowerCase());
  });
  filteredTasks.forEach(task => {
    const card = document.createElement('div');
    card.className = 'col';
    card.innerHTML = `
      <div class="card task-card ${task.completed ? 'completed' : ''}" data-id="${task.id}">
        <div class="card-body">
          <h5 class="card-title">${task.title} <span class="badge badge-category ${task.category.toLowerCase()}">${task.category}</span></h5>
          <p class="card-text">Due: ${task.deadline}</p>
          <div class="d-flex justify-content-between">
            <button class="btn btn-sm btn-outline-primary action-btn edit-btn">Edit</button>
            <button class="btn btn-sm btn-outline-success action-btn complete-btn">${task.completed ? 'Undo' : 'Complete'}</button>
            <button class="btn btn-sm btn-outline-danger action-btn delete-btn">Delete</button>
          </div>
        </div>
      </div>`;
    taskList.appendChild(card);
  });
  attachCardEvents();
}

function attachCardEvents() {
  document.querySelectorAll('.edit-btn').forEach(btn => {
    btn.onclick = e => {
      const id = e.target.closest('.task-card').dataset.id;
      openEditModal(id);
    };
  });
  document.querySelectorAll('.complete-btn').forEach(btn => {
    btn.onclick = e => {
      const id = e.target.closest('.task-card').dataset.id;
      toggleComplete(id);
    };
  });
  document.querySelectorAll('.delete-btn').forEach(btn => {
    btn.onclick = e => {
      const colElement = e.target.closest('.col');
      const id = e.target.closest('.task-card').dataset.id;
      colElement.classList.add('fade-out');
      colElement.addEventListener('animationend', () => {
        tasks = tasks.filter(t => t.id !== id);
        saveTasks();
        renderTasks();
      }, { once: true });
    };
  });
}

function openEditModal(id) {
  const task = tasks.find(t => t.id === id);
  if (!task) return;
  editTaskId.value = task.id;
  editTaskTitle.value = task.title;
  editTaskCategory.value = task.category;
  editTaskDeadline.value = task.deadline;
  editTaskModal.show();
}

function toggleComplete(id) {
  const task = tasks.find(t => t.id === id);
  if (task) {
    task.completed = !task.completed;
    saveTasks();
    renderTasks();
  }
}

function setDarkMode(enabled) {
  if (enabled) {
    document.body.classList.add('dark-mode');
    themeToggleBtn.textContent = '☀️ Light Mode';
    localStorage.setItem('darkMode', 'enabled');
  } else {
    document.body.classList.remove('dark-mode');
    themeToggleBtn.textContent = '🌙 Dark Mode';
    localStorage.setItem('darkMode', 'disabled');
  }
  darkMode = enabled;
}

taskForm.onsubmit = e => {
  e.preventDefault();
  if (!taskForm.checkValidity()) {
    taskForm.classList.add('was-validated');
    return;
  }
  const newTask = {
    id: Date.now().toString(),
    title: taskForm.taskTitle.value.trim(),
    category: taskForm.taskCategory.value,
    deadline: taskForm.taskDeadline.value,
    completed: false,
  };
  tasks.push(newTask);
  saveTasks();
  renderTasks();
  taskForm.reset();
  taskForm.classList.remove('was-validated');
};

editTaskForm.onsubmit = e => {
  e.preventDefault();
  if (!editTaskForm.checkValidity()) {
    editTaskForm.classList.add('was-validated');
    return;
  }
  const id = editTaskId.value;
  const task = tasks.find(t => t.id === id);
  if (task) {
    task.title = editTaskTitle.value.trim();
    task.category = editTaskCategory.value;
    task.deadline = editTaskDeadline.value;
    saveTasks();
    renderTasks();
    editTaskModal.hide();
    editTaskForm.classList.remove('was-validated');
  }
};

filterCategory.onchange = renderTasks;
filterStatus.onchange = renderTasks;
searchTasks.oninput = renderTasks;
themeToggleBtn.onclick = () => setDarkMode(!darkMode);

setDarkMode(darkMode);
renderTasks();
