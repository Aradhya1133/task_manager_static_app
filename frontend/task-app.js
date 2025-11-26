// Task Manager Application

let tasks = JSON.parse(localStorage.getItem("tasks")) || [];
let currentFilter = "all";

// DOM Elements
const taskInput = document.getElementById("taskInput");
const addBtn = document.getElementById("addBtn");
const taskList = document.getElementById("taskList");
const filterBtns = document.querySelectorAll(".filter-btn");
const clearCompletedBtn = document.getElementById("clearCompletedBtn");

const totalCountSpan = document.getElementById("totalCount");
const activeCountSpan = document.getElementById("activeCount");
const completedCountSpan = document.getElementById("completedCount");

// ---------- INIT ---------- //

function init() {
  renderTasks();
  updateStats();

  // Add task when clicking button
  addBtn.addEventListener("click", addTask);

  // Add task on Enter key
  taskInput.addEventListener("keydown", (e) => {
    if (e.key === "Enter") {
      addTask();
    }
  });

  // Filter buttons (All / Active / Completed)
  filterBtns.forEach((btn) => {
    btn.addEventListener("click", () => {
      setFilter(btn.dataset.filter);
    });
  });

  // Clear completed tasks
  clearCompletedBtn.addEventListener("click", clearCompleted);
}

init();

// ---------- CORE FUNCTIONS ---------- //

// Add new task
function addTask() {
  const text = taskInput.value.trim();
  if (text === "") {
    alert("Please enter a task!");
    return;
  }

  const task = {
    id: Date.now(),
    text: text,
    completed: false,
    createdAt: new Date().toISOString(),
  };

  tasks.push(task);
  saveTasks();
  taskInput.value = "";
  renderTasks();
  updateStats();
}

// Save tasks to localStorage
function saveTasks() {
  localStorage.setItem("tasks", JSON.stringify(tasks));
}

// Render tasks based on current filter
function renderTasks() {
  let filteredTasks = tasks;

  if (currentFilter === "active") {
    filteredTasks = tasks.filter((task) => !task.completed);
  } else if (currentFilter === "completed") {
    filteredTasks = tasks.filter((task) => task.completed);
  }

  taskList.innerHTML = "";

  filteredTasks.forEach((task) => {
    const li = document.createElement("li");
    li.className = "task-item";
    li.innerHTML = `
        <input type="checkbox" ${task.completed ? "checked" : ""}
               onchange="toggleTask(${task.id})">
        <span class="${task.completed ? "completed" : ""}">${escapeHtml(
      task.text
    )}</span>
        <button class="edit-btn" onclick="editTask(${task.id})">Edit</button>
        <button class="delete-btn" onclick="deleteTask(${task.id})">Delete</button>
    `;
    taskList.appendChild(li);
  });
}

// Escape HTML to avoid issues if user types < >
function escapeHtml(str) {
  return str
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#039;");
}

// Toggle task completion
function toggleTask(id) {
  const task = tasks.find((t) => t.id === id);
  if (!task) return;
  task.completed = !task.completed;
  saveTasks();
  renderTasks();
  updateStats();
}

// Delete task
function deleteTask(id) {
  tasks = tasks.filter((t) => t.id !== id);
  saveTasks();
  renderTasks();
  updateStats();
}

// Edit task text
function editTask(id) {
  const task = tasks.find((t) => t.id === id);
  if (!task) return;

  const newText = prompt("Edit your task:", task.text);
  if (newText === null) return; // user cancelled
  const trimmed = newText.trim();
  if (trimmed === "") {
    alert("Task text cannot be empty.");
    return;
  }

  task.text = trimmed;
  saveTasks();
  renderTasks();
  updateStats();
}

// Set filter (all / active / completed)
function setFilter(filter) {
  currentFilter = filter;

  // Update active button styling
  filterBtns.forEach((btn) => {
    if (btn.dataset.filter === filter) {
      btn.classList.add("active");
    } else {
      btn.classList.remove("active");
    }
  });

  renderTasks();
}

// Clear all completed tasks
function clearCompleted() {
  const hasCompleted = tasks.some((t) => t.completed);
  if (!hasCompleted) {
    alert("No completed tasks to clear.");
    return;
  }

  if (!confirm("Remove all completed tasks?")) return;

  tasks = tasks.filter((t) => !t.completed);
  saveTasks();
  renderTasks();
  updateStats();
}

// Update statistics section
function updateStats() {
  const total = tasks.length;
  const completed = tasks.filter((t) => t.completed).length;
  const active = total - completed;

  totalCountSpan.textContent = total;
  activeCountSpan.textContent = active;
  completedCountSpan.textContent = completed;
}
