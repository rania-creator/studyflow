const STORAGE_KEY = "studyflow.tasks";
const priorityLabels = {
  laag: "Laag",
  gemiddeld: "Gemiddeld",
  hoog: "Hoog"
};
const priorityClasses = {
  laag: "priority-low",
  gemiddeld: "priority-medium",
  hoog: "priority-high"
};

function hasPriority(priority) {
  return Object.prototype.hasOwnProperty.call(priorityLabels, priority);
}

const taskForm = document.querySelector("#task-form");
const taskNameInput = document.querySelector("#task-name");
const deadlineInput = document.querySelector("#deadline");
const priorityInput = document.querySelector("#priority");
const studyTimeInput = document.querySelector("#study-time");
const taskList = document.querySelector("#task-list");
const formMessage = document.querySelector("#form-message");

let tasks = [];
let storageReady = true;

function getLocalDateString(date = new Date()) {
  // Gebruik de lokale kalenderdatum, zodat deadlines niet door UTC verschuiven.
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");
  return `${year}-${month}-${day}`;
}

function showMessage(message, isError = false) {
  formMessage.textContent = message;
  formMessage.classList.toggle("error", isError);
}

function isValidStoredTask(task) {
  const deadlineDate = typeof task?.deadline === "string"
    ? new Date(`${task.deadline}T00:00:00`)
    : null;

  return task !== null
    && typeof task === "object"
    && typeof task.id === "string"
    && typeof task.name === "string"
    && task.name.trim().length > 0
    && typeof task.deadline === "string"
    && /^\d{4}-\d{2}-\d{2}$/.test(task.deadline)
    && deadlineDate !== null
    && getLocalDateString(deadlineDate) === task.deadline
    && hasPriority(task.priority)
    && Number.isFinite(task.studyTime)
    && task.studyTime > 0
    && typeof task.completed === "boolean";
}

function loadTasks() {
  try {
    const storedTasks = localStorage.getItem(STORAGE_KEY);
    if (storedTasks === null) {
      return [];
    }

    const parsedTasks = JSON.parse(storedTasks);
    if (!Array.isArray(parsedTasks) || !parsedTasks.every(isValidStoredTask)) {
      throw new Error("Ongeldige opgeslagen taken.");
    }

    return parsedTasks;
  } catch (error) {
    storageReady = false;
    showMessage("Opgeslagen taken konden niet worden gelezen. Je gegevens zijn niet gewijzigd.", true);
    return [];
  }
}

function saveTasks(updatedTasks) {
  if (!storageReady) {
    showMessage("Taken kunnen niet worden aangepast zolang opgeslagen gegevens niet leesbaar zijn.", true);
    return false;
  }

  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(updatedTasks));
  } catch (error) {
    showMessage("Je taak kon niet worden opgeslagen. Controleer de opslagruimte in je browser.", true);
    return false;
  }

  // Werk de interface pas bij nadat de opslag is gelukt.
  tasks = updatedTasks;
  renderTasks();
  updateDashboard();
  return true;
}

function formatNumber(number) {
  return new Intl.NumberFormat("nl-NL", { maximumFractionDigits: 1 }).format(number);
}

function formatStudyTime(hours) {
  const minutes = Math.round(hours * 60);
  if (minutes < 60) {
    return `${minutes} min`;
  }

  return `${formatNumber(minutes / 60)} uur`;
}

function getDeadlineInfo(deadline) {
  const today = getLocalDateString();
  // Vergelijk lokale middernachten om verschuivingen rond zomertijd te vermijden.
  const daysUntilDeadline = Math.round(
    (new Date(`${deadline}T00:00:00`).getTime() - new Date(`${today}T00:00:00`).getTime()) / 86400000
  );
  let label;

  if (daysUntilDeadline < 0) {
    label = "Verlopen";
  } else if (daysUntilDeadline === 0) {
    label = "Vandaag";
  } else if (daysUntilDeadline === 1) {
    label = "Morgen";
  } else {
    label = new Intl.DateTimeFormat("nl-NL", { day: "numeric", month: "short" })
      .format(new Date(`${deadline}T00:00:00`))
      .replace(".", "");
  }

  return { label, urgent: daysUntilDeadline <= 2 };
}

function createTaskButton(className, label, action, taskId, pressed = null) {
  const button = document.createElement("button");
  button.type = "button";
  button.className = className;
  button.setAttribute("aria-label", label);
  button.dataset.action = action;
  button.dataset.taskId = taskId;
  if (pressed !== null) {
    button.setAttribute("aria-pressed", String(pressed));
  }
  return button;
}

function renderTask(task) {
  const row = document.createElement("article");
  row.className = "task-row";

  const completionButton = createTaskButton(
    task.completed ? "task-check done" : "task-check",
    task.completed ? "Markeer als niet afgerond" : "Markeer als afgerond",
    "toggle",
    task.id,
    task.completed
  );
  completionButton.textContent = task.completed ? "✓" : "";

  const taskInfo = document.createElement("div");
  taskInfo.className = task.completed ? "task-info is-done" : "task-info";

  const name = document.createElement("strong");
  name.textContent = task.name;
  const details = document.createElement("span");
  details.textContent = `${formatStudyTime(task.studyTime)} studietijd`;
  taskInfo.append(name, details);

  const priority = document.createElement("span");
  priority.className = `priority-pill ${priorityClasses[task.priority]}`;
  priority.textContent = priorityLabels[task.priority];

  const deadline = document.createElement("span");
  const deadlineInfo = getDeadlineInfo(task.deadline);
  deadline.className = deadlineInfo.urgent ? "task-deadline urgent" : "task-deadline";
  deadline.textContent = deadlineInfo.label;

  const deleteButton = createTaskButton("delete-task", `Verwijder taak: ${task.name}`, "delete", task.id);
  deleteButton.textContent = "×";

  row.append(completionButton, taskInfo, priority, deadline, deleteButton);
  return row;
}

function renderTasks() {
  taskList.replaceChildren();

  if (tasks.length === 0) {
    const emptyMessage = document.createElement("p");
    emptyMessage.className = "empty-state";
    emptyMessage.textContent = "Je hebt nog geen taken. Voeg hierboven je eerste taak toe.";
    taskList.append(emptyMessage);
    return;
  }

  tasks.forEach((task) => taskList.append(renderTask(task)));
}

function updateDashboard() {
  const completedTasks = tasks.filter((task) => task.completed);
  const openTasks = tasks.filter((task) => !task.completed);
  const totalStudyTime = tasks.reduce((total, task) => total + task.studyTime, 0);
  const openStudyTime = openTasks.reduce((total, task) => total + task.studyTime, 0);
  const completionRate = tasks.length === 0
    ? 0
    : Math.round((completedTasks.length / tasks.length) * 100);

  document.querySelector("#total-task-count").textContent = String(tasks.length);
  document.querySelector("#completed-task-count").textContent = String(completedTasks.length);
  document.querySelector("#remaining-study-time").textContent = formatNumber(openStudyTime);
  document.querySelector("#completion-rate").textContent = String(completionRate);
  document.querySelector(".nav-count").textContent = String(openTasks.length);

  const progressBars = document.querySelectorAll(".stat-card .mini-progress span");
  progressBars[0].style.width = `${completionRate}%`;
  progressBars[1].style.width = totalStudyTime === 0
    ? "0%"
    : `${Math.round((openStudyTime / totalStudyTime) * 100)}%`;
  progressBars[2].style.width = `${completionRate}%`;

  const taskHeadingCount = document.querySelector(".heading-count");
  taskHeadingCount.textContent = String(tasks.length);
}

function updateCurrentDate() {
  const today = new Date();
  const dateString = getLocalDateString(today);
  const dateLabel = new Intl.DateTimeFormat("nl-NL", {
    weekday: "long",
    day: "numeric",
    month: "long"
  }).format(today);
  const weekday = new Intl.DateTimeFormat("nl-NL", { weekday: "long" }).format(today);

  document.querySelector("#current-date").setAttribute("datetime", dateString);
  document.querySelector("#current-date-text").textContent =
    `${dateLabel.charAt(0).toUpperCase()}${dateLabel.slice(1)}`;
  document.querySelector("#current-date-summary").textContent =
    `JOUW ${weekday.toUpperCase()} IN ÉÉN OOGOPSLAG`;
  deadlineInput.min = dateString;
}

taskForm.addEventListener("submit", (event) => {
  event.preventDefault();

  const name = taskNameInput.value.trim();
  const deadline = deadlineInput.value;
  const priority = priorityInput.value;
  const studyTime = Number(studyTimeInput.value);

  if (name.length === 0) {
    showMessage("Vul een taaknaam in.", true);
    taskNameInput.focus();
    return;
  }
  if (deadline.length === 0) {
    showMessage("Kies een deadline.", true);
    deadlineInput.focus();
    return;
  }
  if (deadline < getLocalDateString()) {
    showMessage("De deadline mag niet in het verleden liggen.", true);
    deadlineInput.focus();
    return;
  }
  if (!hasPriority(priority)) {
    showMessage("Kies een geldige prioriteit.", true);
    priorityInput.focus();
    return;
  }
  if (studyTimeInput.value.trim() === "" || !Number.isFinite(studyTime) || studyTime <= 0) {
    showMessage("De geschatte studietijd moet groter zijn dan 0 uur.", true);
    studyTimeInput.focus();
    return;
  }
  if (studyTimeInput.validity.stepMismatch) {
    showMessage("Vul de studietijd in stappen van een half uur in.", true);
    studyTimeInput.focus();
    return;
  }

  const newTask = {
    id: `${Date.now()}-${Math.random().toString(36).slice(2, 9)}`,
    name,
    deadline,
    priority,
    studyTime,
    completed: false
  };

  if (saveTasks([...tasks, newTask])) {
    taskForm.reset();
    showMessage("Taak toegevoegd.");
  }
});

taskList.addEventListener("click", (event) => {
  const button = event.target.closest("button[data-action]");
  if (!button || !taskList.contains(button)) {
    return;
  }

  const task = tasks.find((item) => item.id === button.dataset.taskId);
  if (!task) {
    return;
  }

  if (button.dataset.action === "delete") {
    if (saveTasks(tasks.filter((item) => item.id !== task.id))) {
      showMessage("Taak verwijderd.");
    }
    return;
  }

  if (button.dataset.action === "toggle") {
    const updatedTasks = tasks.map((item) => (
      item.id === task.id ? { ...item, completed: !item.completed } : item
    ));
    if (saveTasks(updatedTasks)) {
      showMessage(task.completed ? "Taak weer geopend." : "Taak afgerond.");
    }
  }
});

tasks = loadTasks();
updateCurrentDate();
renderTasks();
updateDashboard();