
const currentUser = JSON.parse(
    localStorage.getItem("currentUser") || "null"
);

if (!currentUser) {
    window.location.href = "auth/login.html";
}

const tasksStorageKey = currentUser
    ? "tasks_" + currentUser.email
    : "tasks";

let tasks;

if (localStorage.getItem(tasksStorageKey) !== null) {
    tasks = JSON.parse(localStorage.getItem(tasksStorageKey));
} else {
    tasks = JSON.parse(localStorage.getItem("tasks")) || [];

    if (currentUser) {
        localStorage.setItem(tasksStorageKey, JSON.stringify(tasks));
        localStorage.removeItem("tasks");
    }
}

let currentFilter = "All";


const taskInput = document.getElementById("taskInput");
const category = document.getElementById("category");
const priority = document.getElementById("priority");
const dueDate = document.getElementById("dueDate");
const addBtn = document.getElementById("addBtn");
const taskList = document.getElementById("taskList");
const emptyMessage = document.getElementById("emptyMessage");
const searchInput = document.getElementById("searchInput");

function saveTasks() {
    localStorage.setItem(tasksStorageKey, JSON.stringify(tasks));
}

function updateDashboard() {
    const total = tasks.length;
    const completed = tasks.filter(task => task.completed).length;
    const pending = total - completed;
    const progress = total === 0 ? 0 : Math.round((completed / total) * 100);

    document.getElementById("totalTasks").textContent = total;
    document.getElementById("pendingTasks").textContent = pending;
    document.getElementById("completedTasks").textContent = completed;
    document.getElementById("progressPercent").textContent = progress + "%";
    document.getElementById("progressLabel").textContent = progress + "% completed";
    document.getElementById("progressBar").style.width = progress + "%";
}
function updateRecommendation() {
    const recommendationBox = document.getElementById("recommendationText");

    if (!recommendationBox) return;

    const pendingTasks = tasks.filter(task => !task.completed);
    const highPriorityTasks = pendingTasks.filter(
        task => task.priority === "High"
    );

    if (tasks.length === 0) {
        recommendationBox.textContent = "Start by adding your first task!";
    }
    else if (pendingTasks.length === 0) {
        recommendationBox.textContent = "Great job! All tasks completed!";
    }
    else if (highPriorityTasks.length > 0) {
        recommendationBox.textContent =
            "Focus on your High Priority tasks first!";
    }
    else {
        recommendationBox.textContent =
            "Keep going! Complete your pending tasks.";
    }
}

function displayTasks() {
    taskList.innerHTML = "";

    const searchText = searchInput.value.toLowerCase();

    let filteredTasks = tasks.filter(task => {
        const matchesFilter =
            currentFilter === "All" ||
            (currentFilter === "Active" && !task.completed) ||
            (currentFilter === "Completed" && task.completed);

        const matchesSearch = task.name.toLowerCase().includes(searchText);

        return matchesFilter && matchesSearch;
    });

    emptyMessage.style.display = filteredTasks.length === 0 ? "block" : "none";

    filteredTasks.forEach(task => {
        const div = document.createElement("div");
        div.className = "task-item";

        if (task.completed) {
            div.classList.add("completed");
        }

        const info = document.createElement("div");
        info.className = "task-info";

        const title = document.createElement("h3");
        title.textContent = task.name;

        const details = document.createElement("p");
        details.textContent =
            `${task.category} | ${task.priority || "Medium"} Priority | Due: ${task.date || "No date"}`;

        info.append(title, details);

        const checkbox = document.createElement("input");
        checkbox.type = "checkbox";
        checkbox.checked = task.completed;

        checkbox.addEventListener("change", () => {
            task.completed = checkbox.checked;
            saveTasks();
    
            displayTasks();
        });

        const editBtn = document.createElement("button");
        editBtn.textContent = "Edit";
        editBtn.className = "edit-btn";

        editBtn.addEventListener("click", () => {
            const newName = prompt("Edit your task:", task.name);

            if (newName && newName.trim()) {
                task.name = newName.trim();
                saveTasks();
                displayTasks();
            }
        });

        const deleteBtn = document.createElement("button");
        deleteBtn.textContent = "Delete";
        deleteBtn.className = "delete-btn";

        deleteBtn.addEventListener("click", () => {
            tasks = tasks.filter(t => t.id !== task.id);
            saveTasks();
            displayTasks();
        });

        div.append(checkbox, info, editBtn, deleteBtn);
        taskList.appendChild(div);
    });

    updateDashboard();
    updateRecommendation();
}

addBtn.addEventListener("click", () => {
    const name = taskInput.value.trim();

    if (!name) {
        alert("Please enter a task!");
        return;
    }

    tasks.push({
        id: Date.now(),
        name: name,
        category: category.value,
        priority: priority.value,
        date: dueDate.value,
        completed: false
    });

    taskInput.value = "";
    dueDate.value = "";

    saveTasks();
    displayTasks();
});

document.querySelectorAll(".filter").forEach(button => {
    button.addEventListener("click", () => {
        currentFilter = button.dataset.filter;

        document.querySelectorAll(".filter").forEach(btn => {
            btn.classList.remove("active");
        });

        button.classList.add("active");
        displayTasks();
    });
});

searchInput.addEventListener("input", displayTasks);
const logoutBtn = document.getElementById("logoutBtn");

if (logoutBtn) {
    logoutBtn.addEventListener("click", () => {
        localStorage.removeItem("currentUser");
        window.location.href = "auth/login.html";
    });
}

displayTasks();