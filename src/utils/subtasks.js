/**
 * Subtask module — pure functions for working with subtasks of tasks.
 *
 * All functions are immutable: they return a new array of tasks and never
 * modify the passed arguments. Every function takes a task id, so the
 * subtasks of one task can never affect another task.
 */

/**
 * Make sure a task has a subtasks array. Tasks created before the module
 * was added (or by the original application) may not have one.
 */
export function normalizeTask(task) {
  return { ...task, subtasks: task.subtasks ?? [] };
}

/**
 * Add a subtask with an empty completion mark to the task.
 * A name that is empty or whitespace only is rejected and nothing changes.
 * The caller generates the subtask id (in the app — via nanoid).
 */
export function addSubtask(tasks, taskId, name, subtaskId) {
  const trimmed = name.trim();
  if (trimmed === "") {
    return tasks;
  }
  return tasks.map((task) =>
    task.id === taskId
      ? {
          ...task,
          subtasks: [
            ...(task.subtasks ?? []),
            { id: subtaskId, name: trimmed, completed: false },
          ],
        }
      : task,
  );
}

/**
 * Rename one subtask of the task. An empty new name is rejected.
 */
export function renameSubtask(tasks, taskId, subtaskId, name) {
  const trimmed = name.trim();
  if (trimmed === "") {
    return tasks;
  }
  return tasks.map((task) =>
    task.id !== taskId
      ? task
      : {
          ...task,
          subtasks: task.subtasks.map((subtask) =>
            subtask.id === subtaskId
              ? { ...subtask, name: trimmed }
              : subtask,
          ),
        },
  );
}

/**
 * Delete one subtask of the task.
 */
export function deleteSubtask(tasks, taskId, subtaskId) {
  return tasks.map((task) =>
    task.id !== taskId
      ? task
      : {
          ...task,
          subtasks: task.subtasks.filter(
            (subtask) => subtask.id !== subtaskId,
          ),
        },
  );
}

/**
 * Toggle the completion mark of one subtask of the task.
 */
export function toggleSubtask(tasks, taskId, subtaskId) {
  return tasks.map((task) =>
    task.id !== taskId
      ? task
      : {
          ...task,
          subtasks: task.subtasks.map((subtask) =>
            subtask.id === subtaskId
              ? { ...subtask, completed: !subtask.completed }
              : subtask,
          ),
        },
  );
}

/**
 * Completion statistics of a subtask list: total count, completed count
 * and percent of completion (0 when there are no subtasks).
 */
export function subtaskStats(subtasks = []) {
  const total = subtasks.length;
  const completed = subtasks.filter((subtask) => subtask.completed).length;
  const percent = total === 0 ? 0 : Math.round((completed / total) * 100);
  return { total, completed, percent };
}

/**
 * A task may be completed only when it has no subtasks at all or every
 * subtask is completed. An empty list passes the check, which preserves
 * the original behaviour for tasks without subtasks.
 */
export function canComplete(subtasks = []) {
  return subtasks.every((subtask) => subtask.completed);
}

/**
 * True when the task's "completed" checkbox must stay blocked: the task is
 * not completed yet and it still has unfinished subtasks.
 */
export function isCompletionBlocked(task) {
  return !task.completed && !canComplete(task.subtasks ?? []);
}

/**
 * Toggle the completion mark of the task itself, taking its subtasks into
 * account. Completing a task with unfinished subtasks is not allowed;
 * un-completing is always allowed.
 */
export function toggleTaskCompleted(tasks, id) {
  return tasks.map((task) => {
    if (task.id !== id) {
      return task;
    }
    if (isCompletionBlocked(task)) {
      return task;
    }
    return { ...task, completed: !task.completed };
  });
}
