const test = require("node:test");
const assert = require("node:assert/strict");
const {
  createExampleTasks,
  createStudyPlan,
  validateTaskInput
} = require("../studyflow-logic.js");

const TODAY = "2027-01-01";

function makeTask(id, { daysUntilDeadline, priority = "gemiddeld", studyTime = 1, completed = false } = {}) {
  const date = new Date(`${TODAY}T00:00:00.000Z`);
  date.setUTCDate(date.getUTCDate() + daysUntilDeadline);

  return {
    id,
    name: `Taak ${id}`,
    deadline: date.toISOString().slice(0, 10),
    priority,
    studyTime,
    completed
  };
}

test("sorteert urgente taken eerst, daarna op prioriteit en deadline", () => {
  const tasks = [
    makeTask("later-hoog", { daysUntilDeadline: 3, priority: "hoog" }),
    makeTask("urgent-laag", { daysUntilDeadline: 0, priority: "laag" }),
    makeTask("urgent-hoog-morgen", { daysUntilDeadline: 1, priority: "hoog" }),
    makeTask("urgent-hoog-overmorgen", { daysUntilDeadline: 2, priority: "hoog" }),
    makeTask("urgent-hoog-vandaag", { daysUntilDeadline: 0, priority: "hoog" }),
    makeTask("urgent-gemiddeld", { daysUntilDeadline: 0, priority: "gemiddeld" })
  ];

  const plan = createStudyPlan(tasks, 10, TODAY);

  assert.deepEqual(
    plan.planned.map(({ task }) => task.id),
    ["urgent-hoog-vandaag", "urgent-hoog-morgen", "urgent-hoog-overmorgen", "urgent-gemiddeld", "urgent-laag", "later-hoog"]
  );
});

test("plant taken zonder de beschikbare studietijd te overschrijden", () => {
  const plan = createStudyPlan([
    makeTask("eerste", { daysUntilDeadline: 0, priority: "hoog", studyTime: 1.5 }),
    makeTask("tweede", { daysUntilDeadline: 3, priority: "laag", studyTime: 1 })
  ], 3, TODAY);

  assert.equal(plan.planned.length, 2);
  assert.equal(plan.postponed.length, 0);
  assert.equal(plan.remainingHours, 0.5);
  assert.ok(plan.planned.reduce((sum, item) => sum + item.task.studyTime, 0) <= 3);
});

test("schuift taken door als ze niet binnen de beschikbare tijd passen", () => {
  const plan = createStudyPlan([
    makeTask("urgent-lang", { daysUntilDeadline: 0, priority: "hoog", studyTime: 2 }),
    makeTask("urgent-kort", { daysUntilDeadline: 1, priority: "laag", studyTime: 1 })
  ], 1, TODAY);

  assert.deepEqual(plan.planned.map(({ task }) => task.id), ["urgent-kort"]);
  assert.deepEqual(plan.postponed.map(({ task }) => task.id), ["urgent-lang"]);
  assert.equal(plan.remainingHours, 0);
});

test("sluit afgeronde taken uit van de planning", () => {
  const plan = createStudyPlan([
    makeTask("open", { daysUntilDeadline: 0 }),
    makeTask("afgerond", { daysUntilDeadline: 0, completed: true })
  ], 2, TODAY);

  assert.deepEqual(plan.planned.map(({ task }) => task.id), ["open"]);
  assert.equal(plan.postponed.length, 0);
});

test("weigert een lege taaknaam", () => {
  assert.equal(validateTaskInput({
    name: "   ",
    deadline: "2027-01-02",
    priority: "hoog",
    studyTime: 1
  }, TODAY), "empty-name");
});

test("weigert een deadline in het verleden", () => {
  assert.equal(validateTaskInput({
    name: "Taak",
    deadline: "2026-12-31",
    priority: "hoog",
    studyTime: 1
  }, TODAY), "past-deadline");
});

test("weigert negatieve studietijd", () => {
  assert.equal(validateTaskInput({
    name: "Taak",
    deadline: "2027-01-02",
    priority: "hoog",
    studyTime: -0.5
  }, TODAY), "invalid-study-time");
});

test("valideert prioriteit zonder Object.hasOwn", () => {
  const originalHasOwn = Object.hasOwn;

  try {
    Object.hasOwn = undefined;

    assert.equal(validateTaskInput({
      name: "Taak",
      deadline: "2027-01-02",
      priority: "hoog",
      studyTime: 1
    }, TODAY), null);
    assert.equal(validateTaskInput({
      name: "Taak",
      deadline: "2027-01-02",
      priority: "onbekend",
      studyTime: 1
    }, TODAY), "invalid-priority");
  } finally {
    if (originalHasOwn === undefined) {
      delete Object.hasOwn;
    } else {
      Object.hasOwn = originalHasOwn;
    }
  }
});

test("schuift alle taken door als er nul studie-uren beschikbaar zijn", () => {
  const plan = createStudyPlan([
    makeTask("taak-een", { daysUntilDeadline: 0 }),
    makeTask("taak-twee", { daysUntilDeadline: 3 })
  ], 0, TODAY);

  assert.equal(plan.planned.length, 0);
  assert.equal(plan.postponed.length, 2);
  assert.equal(plan.remainingHours, 0);
});

test("geeft een lege planning terug voor een lege takenlijst", () => {
  assert.deepEqual(createStudyPlan([], 4, TODAY), {
    planned: [],
    postponed: [],
    remainingHours: 4
  });
});

test("maakt drie voorbeeldtaken met dynamische deadlines in de toekomst", () => {
  const exampleTasks = createExampleTasks(TODAY);

  assert.deepEqual(exampleTasks.map((task) => ({
    name: task.name,
    priority: task.priority,
    studyTime: task.studyTime,
    completed: task.completed
  })), [
    { name: "Java studeren", priority: "hoog", studyTime: 1, completed: false },
    { name: "Database oefeningen maken", priority: "gemiddeld", studyTime: 2, completed: false },
    { name: "Webproject voorbereiden", priority: "laag", studyTime: 1, completed: false }
  ]);

  exampleTasks.forEach((task) => {
    assert.ok(task.deadline > TODAY);
  });
});
