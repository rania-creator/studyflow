(function (root, factory) {
  const logic = factory();
  if (typeof module === "object" && module.exports) {
    module.exports = logic;
  } else {
    root.StudyFlowLogic = logic;
  }
}(typeof globalThis === "object" ? globalThis : this, function () {
  const priorityOrder = { laag: 1, gemiddeld: 2, hoog: 3 };
  const DAY_IN_MILLISECONDS = 24 * 60 * 60 * 1000;

  function getLocalDateString(date = new Date()) {
    const year = date.getFullYear();
    const month = String(date.getMonth() + 1).padStart(2, "0");
    const day = String(date.getDate()).padStart(2, "0");
    return `${year}-${month}-${day}`;
  }

  function isValidDateString(value) {
    if (typeof value !== "string" || !/^\d{4}-\d{2}-\d{2}$/.test(value)) {
      return false;
    }

    const date = new Date(`${value}T00:00:00.000Z`);
    return !Number.isNaN(date.getTime()) && date.toISOString().slice(0, 10) === value;
  }

  function getDaysUntilDeadline(deadline, today = getLocalDateString()) {
    if (!isValidDateString(deadline) || !isValidDateString(today)) {
      throw new RangeError("De deadline en huidige datum moeten geldige datums zijn.");
    }

    const deadlineTime = Date.parse(`${deadline}T00:00:00.000Z`);
    const todayTime = Date.parse(`${today}T00:00:00.000Z`);
    return Math.round((deadlineTime - todayTime) / DAY_IN_MILLISECONDS);
  }

  function isValidPriority(priority) {
    return Object.prototype.hasOwnProperty.call(priorityOrder, priority);
  }

  function validateTaskInput({ name, deadline, priority, studyTime }, today = getLocalDateString()) {
    if (typeof name !== "string" || name.trim().length === 0) {
      return "empty-name";
    }
    if (typeof deadline !== "string" || deadline.length === 0) {
      return "missing-deadline";
    }
    if (!isValidDateString(deadline)) {
      return "invalid-deadline";
    }
    if (getDaysUntilDeadline(deadline, today) < 0) {
      return "past-deadline";
    }
    if (!isValidPriority(priority)) {
      return "invalid-priority";
    }
    if (!Number.isFinite(studyTime) || studyTime <= 0) {
      return "invalid-study-time";
    }

    return null;
  }

  function createStudyPlan(tasks, availableHours, today = getLocalDateString()) {
    if (!Array.isArray(tasks)) {
      throw new TypeError("Taken moeten als een lijst worden aangeleverd.");
    }
    if (!Number.isFinite(availableHours) || availableHours < 0) {
      throw new RangeError("Beschikbare studietijd moet nul of hoger zijn.");
    }
    if (!isValidDateString(today)) {
      throw new RangeError("De huidige datum moet een geldige datum zijn.");
    }

    const orderedTasks = tasks
      .filter((task) => !task.completed)
      .map((task, index) => {
        const daysUntilDeadline = getDaysUntilDeadline(task.deadline, today);
        return {
          task,
          index,
          deadlineInfo: {
            daysUntilDeadline,
            urgent: daysUntilDeadline <= 2
          }
        };
      })
      .sort((first, second) => (
        Number(second.deadlineInfo.urgent) - Number(first.deadlineInfo.urgent)
        || priorityOrder[second.task.priority] - priorityOrder[first.task.priority]
        || first.task.deadline.localeCompare(second.task.deadline)
        || first.index - second.index
      ));

    const planned = [];
    const postponed = [];
    let remainingHours = availableHours;

    // Sla een taak over als die niet past; kleinere taken kunnen de resterende tijd vullen.
    orderedTasks.forEach(({ task, deadlineInfo }) => {
      if (task.studyTime <= remainingHours + Number.EPSILON) {
        planned.push({ task, deadlineInfo });
        remainingHours = Math.max(0, remainingHours - task.studyTime);
      } else {
        postponed.push({ task, deadlineInfo });
      }
    });

    return { planned, postponed, remainingHours };
  }

  function createExampleTasks(today = getLocalDateString()) {
    if (!isValidDateString(today)) {
      throw new RangeError("De huidige datum moet een geldige datum zijn.");
    }

    function getFutureDeadline(days) {
      const date = new Date(`${today}T00:00:00.000Z`);
      date.setUTCDate(date.getUTCDate() + days);
      return date.toISOString().slice(0, 10);
    }

    return [
      {
        id: "voorbeeld-java",
        name: "Java studeren",
        deadline: getFutureDeadline(7),
        priority: "hoog",
        studyTime: 1,
        completed: false
      },
      {
        id: "voorbeeld-database",
        name: "Database oefeningen maken",
        deadline: getFutureDeadline(10),
        priority: "gemiddeld",
        studyTime: 2,
        completed: false
      },
      {
        id: "voorbeeld-webproject",
        name: "Webproject voorbereiden",
        deadline: getFutureDeadline(14),
        priority: "laag",
        studyTime: 1,
        completed: false
      }
    ];
  }

  return {
    createStudyPlan,
    createExampleTasks,
    getDaysUntilDeadline,
    getLocalDateString,
    isValidDateString,
    isValidPriority,
    validateTaskInput
  };
}));
