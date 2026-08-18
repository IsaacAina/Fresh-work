/**
 * Todo App Dashboard Logic
 * Persistent Storage using localStorage
 */

const STORAGE_KEY = 'todo_dashboard_tasks_v1';

// Seed Initial Data if empty
const INITIAL_TASKS = [
  {
    id: 'task-1',
    title: 'Complete Project Roadmap Presentation',
    description: 'Finalize the slide deck and review key deliverables with the team.',
    category: 'Work',
    priority: 'high',
    dueDate: new Date(Date.now() + 86400000 * 2).toISOString().split('T')[0], // 2 days from now
    completed: false,
    createdAt: new Date(Date.now() - 86400000 * 2).toISOString()
  },
  {
    id: 'task-2',
    title: 'Buy Groceries & Weekly Essentials',
    description: 'Fresh vegetables, fruits, milk, and coffee beans.',
    category: 'Shopping',
    priority: 'medium',
    dueDate: new Date().toISOString().split('T')[0],
    completed: true,
    createdAt: new Date(Date.now() - 86400000).toISOString()
  },
  {
    id: 'task-3',
    title: 'Schedule Doctor Appointment',
    description: 'Annual health checkup and consultation.',
    category: 'Health',
    priority: 'low',
    dueDate: '',
    completed: false,
    createdAt: new Date().toISOString()
  }
];

// App State
let tasks = [];
let searchQuery = '';
let statusFilter = 'all';
let priorityFilter = 'all';
let categoryFilter = 'all';
let sortBy = 'created-desc';

// DOM Element References
const taskListEl = document.getElementById('task-list');
const emptyStateEl = document.getElementById('empty-state');
const showingCountEl = document.getElementById('showing-count');
const searchInputEl = document.getElementById('search-input');
const filterStatusEl = document.getElementById('filter-status');
const filterPriorityEl = document.getElementById('filter-priority');
const filterCategoryEl = document.getElementById('filter-category');
const sortByEl = document.getElementById('sort-by');
const clearCompletedBtn = document.getElementById('clear-completed-btn');

// Modal Elements
const openAddModalBtn = document.getElementById('open-add-modal-btn');
const taskModalEl = document.getElementById('task-modal');
const closeModalBtn = document.getElementById('close-modal-btn');
const cancelModalBtn = document.getElementById('cancel-modal-btn');
const taskFormEl = document.getElementById('task-form');
const modalTitleEl = document.getElementById('modal-title');

// Form Input Elements
const taskIdInput = document.getElementById('task-id');
const taskTitleInput = document.getElementById('task-title-input');
const taskCategoryInput = document.getElementById('task-category-input');
const taskPriorityInput = document.getElementById('task-priority-input');
const taskDuedateInput = document.getElementById('task-duedate-input');
const taskDescInput = document.getElementById('task-desc-input');

// Stat Elements
const statTotalEl = document.getElementById('stat-total');
const statPendingEl = document.getElementById('stat-pending');
const statCompletedEl = document.getElementById('stat-completed');
const statRateEl = document.getElementById('stat-rate');

// Initialize App
function initApp() {
  loadTasks();
  setupEventListeners();
  renderDashboard();
}

// Load Tasks from WebStorage (localStorage)
function loadTasks() {
  try {
    const data = localStorage.getItem(STORAGE_KEY);
    if (data) {
      tasks = JSON.parse(data);
    } else {
      tasks = [...INITIAL_TASKS];
      saveTasks();
    }
  } catch (err) {
    console.error('Error reading from WebStorage:', err);
    tasks = [...INITIAL_TASKS];
  }
}

// Save Tasks to WebStorage
function saveTasks() {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(tasks));
  } catch (err) {
    console.error('Error saving to WebStorage:', err);
  }
}

// Setup Event Listeners
function setupEventListeners() {
  // Search & Filters
  searchInputEl.addEventListener('input', (e) => {
    searchQuery = e.target.value.toLowerCase().trim();
    renderDashboard();
  });

  filterStatusEl.addEventListener('change', (e) => {
    statusFilter = e.target.value;
    renderDashboard();
  });

  filterPriorityEl.addEventListener('change', (e) => {
    priorityFilter = e.target.value;
    renderDashboard();
  });

  filterCategoryEl.addEventListener('change', (e) => {
    categoryFilter = e.target.value;
    renderDashboard();
  });

  sortByEl.addEventListener('change', (e) => {
    sortBy = e.target.value;
    renderDashboard();
  });

  clearCompletedBtn.addEventListener('click', () => {
    if (confirm('Are you sure you want to clear all completed tasks?')) {
      tasks = tasks.filter(task => !task.completed);
      saveTasks();
      renderDashboard();
    }
  });

  // Modal Actions
  openAddModalBtn.addEventListener('click', () => openTaskModal());
  closeModalBtn.addEventListener('click', closeTaskModal);
  cancelModalBtn.addEventListener('click', closeTaskModal);

  taskModalEl.addEventListener('click', (e) => {
    if (e.target === taskModalEl) {
      closeTaskModal();
    }
  });

  window.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && !taskModalEl.classList.contains('hidden')) {
      closeTaskModal();
    }
  });

  // Form Submit
  taskFormEl.addEventListener('submit', handleTaskFormSubmit);
}

// Modal Controllers
function openTaskModal(taskToEdit = null) {
  taskFormEl.reset();

  if (taskToEdit) {
    modalTitleEl.textContent = 'Edit Task';
    taskIdInput.value = taskToEdit.id;
    taskTitleInput.value = taskToEdit.title;
    taskCategoryInput.value = taskToEdit.category || 'Work';
    taskPriorityInput.value = taskToEdit.priority || 'medium';
    taskDuedateInput.value = taskToEdit.dueDate || '';
    taskDescInput.value = taskToEdit.description || '';
  } else {
    modalTitleEl.textContent = 'Add New Task';
    taskIdInput.value = '';
  }

  taskModalEl.classList.remove('hidden');
  taskTitleInput.focus();
}

function closeTaskModal() {
  taskModalEl.classList.add('hidden');
  taskFormEl.reset();
  taskIdInput.value = '';
}

// Form Submission Handler
function handleTaskFormSubmit(e) {
  e.preventDefault();

  const title = taskTitleInput.value.trim();
  if (!title) return;

  const id = taskIdInput.value;
  const category = taskCategoryInput.value;
  const priority = taskPriorityInput.value;
  const dueDate = taskDuedateInput.value;
  const description = taskDescInput.value.trim();

  if (id) {
    // Update existing task
    const index = tasks.findIndex(t => t.id === id);
    if (index !== -1) {
      tasks[index] = {
        ...tasks[index],
        title,
        category,
        priority,
        dueDate,
        description
      };
    }
  } else {
    // Create new task
    const newTask = {
      id: 'task-' + Date.now(),
      title,
      description,
      category,
      priority,
      dueDate,
      completed: false,
      createdAt: new Date().toISOString()
    };
    tasks.unshift(newTask);
  }

  saveTasks();
  closeTaskModal();
  renderDashboard();
}

// Toggle Task Completion
function toggleTaskComplete(id) {
  const task = tasks.find(t => t.id === id);
  if (task) {
    task.completed = !task.completed;
    saveTasks();
    renderDashboard();
  }
}

// Delete Single Task
function deleteTask(id) {
  if (confirm('Delete this task?')) {
    tasks = tasks.filter(t => t.id !== id);
    saveTasks();
    renderDashboard();
  }
}

// Render Dashboard (Stats & Task List)
function renderDashboard() {
  updateStats();

  // Filter Tasks
  let filtered = tasks.filter(task => {
    // Search Filter
    if (searchQuery) {
      const matchTitle = task.title.toLowerCase().includes(searchQuery);
      const matchDesc = task.description && task.description.toLowerCase().includes(searchQuery);
      if (!matchTitle && !matchDesc) return false;
    }

    // Status Filter
    if (statusFilter === 'pending' && task.completed) return false;
    if (statusFilter === 'completed' && !task.completed) return false;

    // Priority Filter
    if (priorityFilter !== 'all' && task.priority !== priorityFilter) return false;

    // Category Filter
    if (categoryFilter !== 'all' && task.category !== categoryFilter) return false;

    return true;
  });

  // Sort Tasks
  filtered.sort((a, b) => {
    if (sortBy === 'created-desc') {
      return new Date(b.createdAt) - new Date(a.createdAt);
    }
    if (sortBy === 'created-asc') {
      return new Date(a.createdAt) - new Date(b.createdAt);
    }
    if (sortBy === 'due-asc') {
      if (!a.dueDate) return 1;
      if (!b.dueDate) return -1;
      return new Date(a.dueDate) - new Date(b.dueDate);
    }
    if (sortBy === 'priority-desc') {
      const priorityMap = { high: 3, medium: 2, low: 1 };
      return (priorityMap[b.priority] || 0) - (priorityMap[a.priority] || 0);
    }
    return 0;
  });

  // Update List HTML
  showingCountEl.textContent = filtered.length;
  taskListEl.innerHTML = '';

  if (filtered.length === 0) {
    emptyStateEl.classList.remove('hidden');
  } else {
    emptyStateEl.classList.add('hidden');
    filtered.forEach(task => {
      taskListEl.appendChild(createTaskElement(task));
    });
  }
}

// Update Dashboard Summary Stats
function updateStats() {
  const total = tasks.length;
  const completed = tasks.filter(t => t.completed).length;
  const pending = total - completed;
  const rate = total > 0 ? Math.round((completed / total) * 100) : 0;

  statTotalEl.textContent = total;
  statPendingEl.textContent = pending;
  statCompletedEl.textContent = completed;
  statRateEl.textContent = `${rate}%`;
}

// Create Task Item DOM Element
function createTaskElement(task) {
  const li = document.createElement('li');
  li.className = `task-item ${task.completed ? 'completed-item' : ''}`;

  // Checkbox
  const checkbox = document.createElement('input');
  checkbox.type = 'checkbox';
  checkbox.className = 'task-checkbox';
  checkbox.checked = task.completed;
  checkbox.addEventListener('change', () => toggleTaskComplete(task.id));

  // Task Content Container
  const contentDiv = document.createElement('div');
  contentDiv.className = 'task-content';

  // Title
  const titleEl = document.createElement('span');
  titleEl.className = 'task-title';
  titleEl.textContent = task.title;
  contentDiv.appendChild(titleEl);

  // Description
  if (task.description) {
    const descEl = document.createElement('p');
    descEl.className = 'task-description';
    descEl.textContent = task.description;
    contentDiv.appendChild(descEl);
  }

  // Meta Tags (Priority, Category, Due Date)
  const metaDiv = document.createElement('div');
  metaDiv.className = 'task-meta';

  // Priority Badge
  const priorityBadge = document.createElement('span');
  priorityBadge.className = `badge badge-priority-${task.priority}`;
  priorityBadge.textContent = task.priority;
  metaDiv.appendChild(priorityBadge);

  // Category Badge
  if (task.category) {
    const catBadge = document.createElement('span');
    catBadge.className = 'badge badge-category';
    catBadge.textContent = task.category;
    metaDiv.appendChild(catBadge);
  }

  // Due Date
  if (task.dueDate) {
    const dueDateSpan = document.createElement('span');
    const today = new Date().toISOString().split('T')[0];
    const isOverdue = !task.completed && task.dueDate < today;

    dueDateSpan.className = `due-date-text ${isOverdue ? 'overdue' : ''}`;
    dueDateSpan.textContent = isOverdue ? `Overdue: ${task.dueDate}` : `Due: ${task.dueDate}`;
    metaDiv.appendChild(dueDateSpan);
  }

  contentDiv.appendChild(metaDiv);

  // Task Actions (Edit & Delete)
  const actionsDiv = document.createElement('div');
  actionsDiv.className = 'task-actions';

  const editBtn = document.createElement('button');
  editBtn.className = 'btn-icon';
  editBtn.innerHTML = '&#9998;';
  editBtn.title = 'Edit Task';
  editBtn.addEventListener('click', () => openTaskModal(task));

  const deleteBtn = document.createElement('button');
  deleteBtn.className = 'btn-icon btn-icon-danger';
  deleteBtn.innerHTML = '&#128465;';
  deleteBtn.title = 'Delete Task';
  deleteBtn.addEventListener('click', () => deleteTask(task.id));

  actionsDiv.appendChild(editBtn);
  actionsDiv.appendChild(deleteBtn);

  // Assemble Task Item
  const leftDiv = document.createElement('div');
  leftDiv.className = 'task-left';
  leftDiv.appendChild(checkbox);
  leftDiv.appendChild(contentDiv);

  li.appendChild(leftDiv);
  li.appendChild(actionsDiv);

  return li;
}

// Run App on DOM Ready
document.addEventListener('DOMContentLoaded', initApp);
