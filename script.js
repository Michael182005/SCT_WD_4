// To-Do List App JavaScript

// DOM Elements
const taskInput = document.getElementById('task-input');
const addBtn = document.getElementById('add-btn');
const taskList = document.getElementById('task-list');
const pendingBtn = document.getElementById('pending-btn');
const completedBtn = document.getElementById('completed-btn');
const pendingCount = document.getElementById('pending-count');
const completedCount = document.getElementById('completed-count');
const clearAllBtn = document.getElementById('clear-all-btn');
const editModal = document.getElementById('edit-modal');
const editInput = document.getElementById('edit-input');
const saveEditBtn = document.getElementById('save-edit-btn');
const cancelEditBtn = document.getElementById('cancel-edit-btn');
const closeModalBtn = document.querySelector('.close-modal');

// Global Variables
let tasks = JSON.parse(localStorage.getItem('tasks')) || []; // Array to store all tasks
let currentCategory = 'pending'; // Current category being displayed ('pending' or 'completed')
let editingTaskId = null; // ID of the task being edited

// Function to generate unique ID for each task
function generateId() {
    return Date.now().toString() + Math.random().toString(36).substr(2, 9);
}

// Function to format date and time
function formatDateTime(date) {
    const options = {
        year: 'numeric',
        month: 'short',
        day: 'numeric',
        hour: '2-digit',
        minute: '2-digit'
    };
    return date.toLocaleDateString('en-US', options);
}

// Function to save tasks to localStorage
function saveTasks() {
    localStorage.setItem('tasks', JSON.stringify(tasks));
}

// Function to update task counts
function updateCounts() {
    const pendingTasks = tasks.filter(task => !task.completed).length;
    const completedTasks = tasks.filter(task => task.completed).length;

    pendingCount.textContent = pendingTasks;
    completedCount.textContent = completedTasks;

    // Show/hide clear all button
    clearAllBtn.style.display = completedTasks > 0 ? 'block' : 'none';
}

// Function to render tasks based on current category
function renderTasks() {
    taskList.innerHTML = '';

    const filteredTasks = tasks.filter(task => {
        if (currentCategory === 'pending') {
            return !task.completed;
        } else {
            return task.completed;
        }
    });

    if (filteredTasks.length === 0) {
        // Show empty state
        const emptyState = document.createElement('div');
        emptyState.className = 'empty-state';
        emptyState.innerHTML = `
            <i class="fas fa-clipboard-list"></i>
            <p>No ${currentCategory} tasks yet. ${currentCategory === 'pending' ? 'Add a new task to get started!' : 'Complete some tasks to see them here!'}</p>
        `;
        taskList.appendChild(emptyState);
        return;
    }

    filteredTasks.forEach(task => {
        const taskItem = document.createElement('div');
        taskItem.className = `task-item ${task.completed ? 'completed' : ''}`;
        taskItem.dataset.id = task.id;

        taskItem.innerHTML = `
            <input type="checkbox" class="task-checkbox" ${task.completed ? 'checked' : ''}>
            <div class="task-content">
                <div class="task-text ${task.completed ? 'completed' : ''}">${task.text}</div>
                <div class="task-time">${formatDateTime(new Date(task.createdAt))}</div>
            </div>
            <div class="task-actions">
                <button class="task-btn edit-btn" title="Edit task">
                    <i class="fas fa-edit"></i>
                </button>
                <button class="task-btn delete-btn" title="Delete task">
                    <i class="fas fa-trash"></i>
                </button>
            </div>
        `;

        taskList.appendChild(taskItem);
    });

    updateCounts();
}

// Function to add a new task
function addTask() {
    const taskText = taskInput.value.trim();

    if (taskText === '') {
        alert('Please enter a task!');
        return;
    }

    const newTask = {
        id: generateId(),
        text: taskText,
        completed: false,
        createdAt: new Date().toISOString()
    };

    tasks.push(newTask);
    saveTasks();
    renderTasks();

    // Clear input and focus
    taskInput.value = '';
    taskInput.focus();
}

// Function to toggle task completion
function toggleTaskCompletion(taskId) {
    const task = tasks.find(t => t.id === taskId);
    if (task) {
        task.completed = !task.completed;
        saveTasks();
        renderTasks();
    }
}

// Function to delete a task
function deleteTask(taskId) {
    tasks = tasks.filter(task => task.id !== taskId);
    saveTasks();
    renderTasks();
}

// Function to edit a task
function editTask(taskId) {
    const task = tasks.find(t => t.id === taskId);
    if (task) {
        editingTaskId = taskId;
        editInput.value = task.text;
        editModal.style.display = 'block';
        editInput.focus();
    }
}

// Function to save edited task
function saveEditedTask() {
    const newText = editInput.value.trim();

    if (newText === '') {
        alert('Task cannot be empty!');
        return;
    }

    const task = tasks.find(t => t.id === editingTaskId);
    if (task) {
        task.text = newText;
        saveTasks();
        renderTasks();
    }

    closeModal();
}

// Function to close edit modal
function closeModal() {
    editModal.style.display = 'none';
    editingTaskId = null;
    editInput.value = '';
}

// Function to clear all completed tasks
function clearAllCompleted() {
    if (confirm('Are you sure you want to delete all completed tasks?')) {
        tasks = tasks.filter(task => !task.completed);
        saveTasks();
        renderTasks();
    }
}

// Function to change category
function changeCategory(category) {
    currentCategory = category;

    // Update button states
    pendingBtn.classList.toggle('active', category === 'pending');
    completedBtn.classList.toggle('active', category === 'completed');

    renderTasks();
}

// Event Listeners
addBtn.addEventListener('click', addTask);
taskInput.addEventListener('keypress', (e) => {
    if (e.key === 'Enter') {
        addTask();
    }
});

pendingBtn.addEventListener('click', () => changeCategory('pending'));
completedBtn.addEventListener('click', () => changeCategory('completed'));

clearAllBtn.addEventListener('click', clearAllCompleted);

// Event delegation for task actions
taskList.addEventListener('click', (e) => {
    const taskItem = e.target.closest('.task-item');
    if (!taskItem) return;

    const taskId = taskItem.dataset.id;

    if (e.target.classList.contains('task-checkbox')) {
        toggleTaskCompletion(taskId);
    } else if (e.target.closest('.edit-btn')) {
        editTask(taskId);
    } else if (e.target.closest('.delete-btn')) {
        if (confirm('Are you sure you want to delete this task?')) {
            deleteTask(taskId);
        }
    }
});

// Modal event listeners
saveEditBtn.addEventListener('click', saveEditedTask);
cancelEditBtn.addEventListener('click', closeModal);
closeModalBtn.addEventListener('click', closeModal);

// Close modal when clicking outside
window.addEventListener('click', (e) => {
    if (e.target === editModal) {
        closeModal();
    }
});

// Close modal with Escape key
document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && editModal.style.display === 'block') {
        closeModal();
    }
});

// Initialize app
renderTasks();
