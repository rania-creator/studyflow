const {
  createExampleTasks,
  createStudyPlan,
  getDaysUntilDeadline,
  getLocalDateString,
  validateTaskInput
} = window.StudyFlowLogic;

const STORAGE_KEY = "studyflow.tasks";
const AVAILABLE_HOURS_STORAGE_KEY = "studyflow.availableHours";
const DEFAULT_AVAILABLE_HOURS = 4;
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
const taskFormHeading = document.querySelector("#task-form-heading");
const saveTaskButton = document.querySelector("#save-task-button");
const cancelEditButton = document.querySelector("#cancel-edit-button");
const taskList = document.querySelector("#task-list");
const formMessage = document.querySelector("#form-message");
const availabilityForm = document.querySelector("#availability-form");
const availableHoursInput = document.querySelector("#available-hours");
const availabilityMessage = document.querySelector("#availability-message");
const planTimeline = document.querySelector("#plan-timeline");
const planSummary = document.querySelector("#plan-summary");
const postponedCount = document.querySelector("#postponed-count");
const postponedList = document.querySelector("#postponed-list");

let tasks = [];
let storageReady = true;
let availableStudyHours = DEFAULT_AVAILABLE_HOURS;
let editingTaskId = null;

function showMessage(message, isError = false) {
  formMessage.textContent = message;
  formMessage.classList.toggle("error", isError);
}

function showAvailabilityMessage(message, isError = false) {
  availabilityMessage.textContent = message;
  availabilityMessage.classList.toggle("error", isError);
}

function setTaskFormMode(isEditing) {
  taskFormHeading.textContent = isEditing ? "Taak bewerken" : "Taak toevoegen";
  saveTaskButton.textContent = isEditing ? "Wijzigingen opslaan" : "＋ Taak toevoegen";
  cancelEditButton.hidden = !isEditing;
}

function cancelTaskEdit() {
  editingTaskId = null;
  taskForm.reset();
  setTaskFormMode(false);
  showMessage("Bewerken geannuleerd.");
}

function loadAvailableStudyHours() {
  try {
    const storedHours = localStorage.getItem(AVAILABLE_HOURS_STORAGE_KEY);
    if (storedHours === null) {
      return DEFAULT_AVAILABLE_HOURS;
    }

    const hours = Number(storedHours);
    if (storedHours.trim() === "" || !Number.isFinite(hours) || hours < 0) {
      throw new Error("Ongeldige beschikbare studietijd.");
    }

    return hours;
  } catch (error) {
    showAvailabilityMessage(
      "Je opgeslagen beschikbare tijd kon niet worden gelezen. De standaardinstelling is 4 uur.",
      true
    );
    return DEFAULT_AVAILABLE_HOURS;
  }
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
      const exampleTasks = createExampleTasks();
      try {
        localStorage.setItem(STORAGE_KEY, JSON.stringify(exampleTasks));
        return exampleTasks;
      } catch (error) {
        storageReady = false;
        showMessage("Voorbeeldtaken konden niet worden opgeslagen.", true);
        return [];
      }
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
  const daysUntilDeadline = getDaysUntilDeadline(deadline);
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

  return { label, urgent: daysUntilDeadline <= 2, daysUntilDeadline };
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

  const editButton = createTaskButton("edit-task", `Bewerk taak: ${task.name}`, "edit", task.id);
  editButton.textContent = "Bewerken";

  const taskActions = document.createElement("div");
  taskActions.className = "task-actions";
  taskActions.append(editButton, deleteButton);

  row.append(completionButton, taskInfo, priority, deadline, taskActions);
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
  updateStudyPlan();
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
  document.querySelector("#plan-date-title").textContent =
    `Vandaag, ${new Intl.DateTimeFormat("nl-NL", { day: "numeric", month: "long" }).format(today)}`;
  deadlineInput.min = dateString;
}

function renderPlannedTask({ task, deadlineInfo }, index) {
  const priorityClass = {
    laag: "plan-mint",
    gemiddeld: "plan-lilac",
    hoog: "plan-peach"
  }[task.priority];
  const dotClass = {
    laag: "dot-mint",
    gemiddeld: "dot-lilac",
    hoog: "dot-peach"
  }[task.priority];

  const item = document.createElement("article");
  item.className = "plan-item";

  const sequence = document.createElement("span");
  sequence.className = "plan-time";
  sequence.textContent = `${index + 1}e`;

  const dot = document.createElement("span");
  dot.className = `timeline-dot ${dotClass}`;

  const details = document.createElement("div");
  details.className = `plan-task ${priorityClass}`;

  const meta = document.createElement("span");
  meta.textContent = `${deadlineInfo.urgent ? "URGENT · " : ""}PRIORITEIT ${priorityLabels[task.priority].toUpperCase()}`;

  const name = document.createElement("strong");
  name.textContent = task.name;

  const deadline = document.createElement("small");
  deadline.textContent = `Deadline ${getDeadlineInfo(task.deadline).label} · ${formatStudyTime(task.studyTime)}`;

  details.append(meta, name, deadline);
  item.append(sequence, dot, details);
  return item;
}

function renderPostponedTask({ task, deadlineInfo }) {
  const item = document.createElement("article");
  item.className = "postponed-task";

  const name = document.createElement("strong");
  name.textContent = task.name;

  const duration = document.createElement("span");
  duration.textContent = formatStudyTime(task.studyTime);

  const reason = document.createElement("small");
  reason.textContent = `Doorgeschoven · deadline ${getDeadlineInfo(task.deadline).label} · prioriteit ${priorityLabels[task.priority].toLowerCase()}`;

  item.append(name, duration, reason);
  return item;
}

function updateStudyPlan() {
  const { planned, postponed, remainingHours } =
    createStudyPlan(tasks, availableStudyHours);
  const plannedHours = availableStudyHours - remainingHours;

  availableHoursInput.value = String(availableStudyHours);
  document.querySelector("#plan-availability-label").textContent =
    `${formatStudyTime(availableStudyHours)} beschikbaar vandaag`;
  planSummary.textContent =
    `${formatStudyTime(plannedHours)} ingepland · ${formatStudyTime(remainingHours)} vrij`;

  planTimeline.replaceChildren();
  if (planned.length === 0) {
    const emptyMessage = document.createElement("p");
    emptyMessage.className = "planning-empty";
    emptyMessage.textContent = tasks.some((task) => !task.completed)
      ? "Je hebt vandaag geen beschikbare studietijd. Je open taken zijn doorgeschoven."
      : "Je hebt geen openstaande taken om in te plannen.";
    planTimeline.append(emptyMessage);
  } else {
    planned.forEach((task, index) => planTimeline.append(renderPlannedTask(task, index)));
  }

  postponedCount.textContent = String(postponed.length);
  postponedList.replaceChildren();
  if (postponed.length === 0) {
    const message = document.createElement("p");
    message.className = "planning-empty";
    message.textContent = "Alle openstaande taken passen in de planning.";
    postponedList.append(message);
  } else {
    postponed.forEach((task) => postponedList.append(renderPostponedTask(task)));
  }
}

availabilityForm.addEventListener("submit", (event) => {
  event.preventDefault();

  const value = availableHoursInput.value.trim();
  const hours = Number(value);
  if (value === "" || !Number.isFinite(hours)) {
    showAvailabilityMessage("Vul je beschikbare studietijd in.", true);
    availableHoursInput.focus();
    return;
  }
  if (hours < 0) {
    showAvailabilityMessage("Beschikbare studietijd kan niet negatief zijn.", true);
    availableHoursInput.focus();
    return;
  }
  if (availableHoursInput.validity.stepMismatch) {
    showAvailabilityMessage("Vul de beschikbare tijd in stappen van een half uur in.", true);
    availableHoursInput.focus();
    return;
  }

  try {
    localStorage.setItem(AVAILABLE_HOURS_STORAGE_KEY, String(hours));
  } catch (error) {
    showAvailabilityMessage("Je beschikbare tijd kon niet worden opgeslagen.", true);
    return;
  }

  availableStudyHours = hours;
  updateStudyPlan();
  showAvailabilityMessage("Beschikbare studietijd opgeslagen.");
});

taskForm.addEventListener("submit", (event) => {
  event.preventDefault();

  const name = taskNameInput.value.trim();
  const deadline = deadlineInput.value;
  const priority = priorityInput.value;
  const studyTime = Number(studyTimeInput.value);

  const validationError = validateTaskInput({ name, deadline, priority, studyTime });
  const validationMessages = {
    "empty-name": ["Vul een taaknaam in.", taskNameInput],
    "missing-deadline": ["Kies een deadline.", deadlineInput],
    "invalid-deadline": ["Kies een geldige deadline.", deadlineInput],
    "past-deadline": ["De deadline mag niet in het verleden liggen.", deadlineInput],
    "invalid-priority": ["Kies een geldige prioriteit.", priorityInput],
    "invalid-study-time": ["De geschatte studietijd moet groter zijn dan 0 uur.", studyTimeInput]
  };
  if (validationError) {
    const [message, input] = validationMessages[validationError];
    showMessage(message, true);
    input.focus();
    return;
  }
  if (studyTimeInput.validity.stepMismatch) {
    showMessage("Vul de studietijd in stappen van een half uur in.", true);
    studyTimeInput.focus();
    return;
  }

  const taskFields = {
    name,
    deadline,
    priority,
    studyTime
  };

  if (editingTaskId !== null) {
    const taskIndex = tasks.findIndex((task) => task.id === editingTaskId);
    if (taskIndex === -1) {
      showMessage("Deze taak bestaat niet meer. Je wijzigingen zijn niet opgeslagen.", true);
      return;
    }

    const updatedTasks = tasks.slice();
    updatedTasks[taskIndex] = { ...updatedTasks[taskIndex], ...taskFields };
    if (saveTasks(updatedTasks)) {
      editingTaskId = null;
      taskForm.reset();
      setTaskFormMode(false);
      showMessage("Wijzigingen opgeslagen.");
    }
    return;
  }

  const newTask = {
    id: `${Date.now()}-${Math.random().toString(36).slice(2, 9)}`,
    ...taskFields,
    completed: false
  };

  if (saveTasks([...tasks, newTask])) {
    taskForm.reset();
    showMessage("Taak toegevoegd.");
  }
});

cancelEditButton.addEventListener("click", cancelTaskEdit);

taskList.addEventListener("click", (event) => {
  const button = event.target.closest("button[data-action]");
  if (!button || !taskList.contains(button)) {
    return;
  }

  const task = tasks.find((item) => item.id === button.dataset.taskId);
  if (!task) {
    return;
  }

  if (button.dataset.action === "edit") {
    editingTaskId = task.id;
    taskNameInput.value = task.name;
    deadlineInput.value = task.deadline;
    priorityInput.value = task.priority;
    studyTimeInput.value = String(task.studyTime);
    setTaskFormMode(true);
    showMessage("");
    taskNameInput.focus();
    return;
  }

  if (button.dataset.action === "delete") {
    if (saveTasks(tasks.filter((item) => item.id !== task.id))) {
      if (editingTaskId === task.id) {
        editingTaskId = null;
        taskForm.reset();
        setTaskFormMode(false);
      }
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
availableStudyHours = loadAvailableStudyHours();
updateCurrentDate();
renderTasks();
updateDashboard();