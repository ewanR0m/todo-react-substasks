import { test } from "node:test";
import assert from "node:assert/strict";

import {
  normalizeTask,
  addSubtask,
  renameSubtask,
  deleteSubtask,
  toggleSubtask,
  subtaskStats,
  canComplete,
  isCompletionBlocked,
  toggleTaskCompleted,
} from "./subtasks.js";

// A task list as produced by the original application: no `subtasks` field.
const ORIGINAL_TASKS = [
  { id: "todo-0", name: "Eat", completed: true },
  { id: "todo-1", name: "Sleep", completed: false },
];

// The same list after normalization, with one subtask added to "Sleep".
function tasksWithSubtasks() {
  let tasks = ORIGINAL_TASKS.map(normalizeTask);
  tasks = addSubtask(tasks, "todo-1", "Brush teeth", "sub-1");
  tasks = addSubtask(tasks, "todo-1", "Go to bed", "sub-2");
  tasks = addSubtask(tasks, "todo-1", "Set alarm", "sub-3");
  return tasks;
}

test("normalizeTask adds an empty subtask list to a legacy task", () => {
  const task = normalizeTask(ORIGINAL_TASKS[0]);
  assert.deepEqual(task.subtasks, []);
  // the original object is not modified
  assert.equal("subtasks" in ORIGINAL_TASKS[0], false);
});

test("addSubtask appends a subtask with an empty completion mark", () => {
  const tasks = addSubtask(ORIGINAL_TASKS.map(normalizeTask), "todo-1", "Brush teeth", "sub-1");
  const subtask = tasks[1].subtasks[0];
  assert.equal(subtask.id, "sub-1");
  assert.equal(subtask.name, "Brush teeth");
  assert.equal(subtask.completed, false);
});

test("addSubtask rejects an empty or whitespace-only name", () => {
  const tasks = ORIGINAL_TASKS.map(normalizeTask);
  assert.equal(addSubtask(tasks, "todo-1", "", "sub-1"), tasks);
  assert.equal(addSubtask(tasks, "todo-1", "   ", "sub-1"), tasks);
});

test("renameSubtask changes the name and keeps id and completion mark", () => {
  const tasks = toggleSubtask(tasksWithSubtasks(), "todo-1", "sub-2");
  const renamed = renameSubtask(tasks, "todo-1", "sub-2", "Go to bed early");
  const subtask = renamed[1].subtasks[1];
  assert.equal(subtask.name, "Go to bed early");
  assert.equal(subtask.id, "sub-2");
  assert.equal(subtask.completed, true);
});

test("renameSubtask rejects an empty new name", () => {
  const tasks = tasksWithSubtasks();
  assert.equal(renameSubtask(tasks, "todo-1", "sub-2", "  "), tasks);
});

test("deleteSubtask removes only the given subtask", () => {
  const tasks = deleteSubtask(tasksWithSubtasks(), "todo-1", "sub-2");
  assert.deepEqual(
    tasks[1].subtasks.map((subtask) => subtask.id),
    ["sub-1", "sub-3"],
  );
});

test("toggleSubtask flips the completion mark", () => {
  const tasks = toggleSubtask(tasksWithSubtasks(), "todo-1", "sub-1");
  assert.equal(tasks[1].subtasks[0].completed, true);
  const back = toggleSubtask(tasks, "todo-1", "sub-1");
  assert.equal(back[1].subtasks[0].completed, false);
});

test("subtaskStats counts completed subtasks and rounds the percent", () => {
  let tasks = tasksWithSubtasks();
  tasks = toggleSubtask(tasks, "todo-1", "sub-1");
  assert.deepEqual(subtaskStats(tasks[1].subtasks), {
    total: 3,
    completed: 1,
    percent: 33,
  });
});

test("subtaskStats of an empty list is zero", () => {
  assert.deepEqual(subtaskStats([]), { total: 0, completed: 0, percent: 0 });
});

test("canComplete is true for no subtasks and for all completed", () => {
  assert.equal(canComplete([]), true);
  const done = tasksWithSubtasks().map((task) => ({
    ...task,
    subtasks: task.subtasks.map((subtask) => ({ ...subtask, completed: true })),
  }));
  assert.equal(canComplete(done[1].subtasks), true);
  assert.equal(canComplete(tasksWithSubtasks()[1].subtasks), false);
});

test("toggleTaskCompleted works as before for a task without subtasks", () => {
  const tasks = ORIGINAL_TASKS.map(normalizeTask);
  const toggled = toggleTaskCompleted(tasks, "todo-1");
  assert.equal(toggled[1].completed, true);
  // and it can be toggled back
  assert.equal(toggleTaskCompleted(toggled, "todo-1")[1].completed, false);
});

test("toggleTaskCompleted blocks completing a task with unfinished subtasks", () => {
  const tasks = tasksWithSubtasks();
  const result = toggleTaskCompleted(tasks, "todo-1");
  assert.equal(result[1].completed, false);
  // nothing changed at all
  assert.deepEqual(result, tasks);
});

test("un-completing a task is always allowed, even with unfinished subtasks", () => {
  let tasks = ORIGINAL_TASKS.map(normalizeTask);
  tasks = toggleTaskCompleted(tasks, "todo-1"); // completed
  tasks = addSubtask(tasks, "todo-1", "Brush teeth", "sub-1"); // unfinished subtask
  const result = toggleTaskCompleted(tasks, "todo-1");
  assert.equal(result[1].completed, false);
});

test("toggleTaskCompleted allows completing after all subtasks are done", () => {
  let tasks = tasksWithSubtasks();
  tasks = toggleSubtask(tasks, "todo-1", "sub-1");
  tasks = toggleSubtask(tasks, "todo-1", "sub-2");
  tasks = toggleSubtask(tasks, "todo-1", "sub-3");
  assert.equal(isCompletionBlocked(tasks[1]), false);
  assert.equal(toggleTaskCompleted(tasks, "todo-1")[1].completed, true);
});

test("subtask operations of one task never touch another task", () => {
  let tasks = tasksWithSubtasks();
  const otherSubtasksBefore = tasks[0].subtasks;
  tasks = addSubtask(tasks, "todo-1", "One more", "sub-4");
  tasks = renameSubtask(tasks, "todo-1", "sub-4", "One more thing");
  tasks = toggleSubtask(tasks, "todo-1", "sub-4");
  tasks = deleteSubtask(tasks, "todo-1", "sub-4");
  assert.deepEqual(tasks[0], { ...ORIGINAL_TASKS[0], subtasks: [] });
  assert.equal(tasks[0].subtasks, otherSubtasksBefore);
});

test("operations with an unknown task or subtask id change nothing", () => {
  const tasks = tasksWithSubtasks();
  assert.deepEqual(addSubtask(tasks, "todo-99", "X", "sub-9"), tasks);
  assert.deepEqual(renameSubtask(tasks, "todo-1", "sub-99", "X"), tasks);
  assert.deepEqual(deleteSubtask(tasks, "todo-1", "sub-99"), tasks);
  assert.deepEqual(toggleSubtask(tasks, "todo-1", "sub-99"), tasks);
  assert.deepEqual(toggleTaskCompleted(tasks, "todo-99"), tasks);
});

test("module functions never mutate the passed task list", () => {
  const tasks = tasksWithSubtasks();
  const snapshot = structuredClone(tasks);
  addSubtask(tasks, "todo-1", "X", "sub-9");
  renameSubtask(tasks, "todo-1", "sub-1", "Y");
  deleteSubtask(tasks, "todo-1", "sub-1");
  toggleSubtask(tasks, "todo-1", "sub-1");
  toggleTaskCompleted(tasks, "todo-1");
  assert.deepEqual(tasks, snapshot);
});
