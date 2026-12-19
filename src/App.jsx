import { useState, useRef, useEffect } from "react";
import Form from "./components/Form";
import FilterButton from "./components/FilterButton";
import Todo from "./components/Todo";
import { nanoid } from "nanoid";
import {
  normalizeTask,
  addSubtask as addSubtaskToTask,
  renameSubtask as renameSubtaskInTask,
  deleteSubtask as deleteSubtaskFromTask,
  toggleSubtask as toggleSubtaskInTask,
  toggleTaskCompleted as toggleTaskCompletedInList,
} from "./utils/subtasks.js";

function usePrevious(value) {
  const ref = useRef(null);
  useEffect(() => {
    ref.current = value;
  });
  return ref.current;
}

const FILTER_MAP = {
  All: () => true,
  Active: (task) => !task.completed,
  Completed: (task) => task.completed,
};

const FILTER_NAMES = Object.keys(FILTER_MAP);

function App(props) {
  const [tasks, setTasks] = useState(() => props.tasks.map(normalizeTask));
  const [filter, setFilter] = useState("All");

  function toggleTaskCompleted(id) {
    setTasks((prevTasks) => toggleTaskCompletedInList(prevTasks, id));
  }

  function deleteTask(id) {
    const remainingTasks = tasks.filter((task) => id !== task.id);
    setTasks(remainingTasks);
  }

  function editTask(id, newName) {
    const editedTaskList = tasks.map((task) => {
      // if this task has the same ID as the edited task
      if (id === task.id) {
        // Copy the task and update its name
        return { ...task, name: newName };
      }
      // Return the original task if it's not the edited task
      return task;
    });
    setTasks(editedTaskList);
  }

  function addSubtask(taskId, name) {
    setTasks((prevTasks) =>
      addSubtaskToTask(prevTasks, taskId, name, "subtask-" + nanoid()),
    );
  }

  function renameSubtask(taskId, subtaskId, name) {
    setTasks((prevTasks) =>
      renameSubtaskInTask(prevTasks, taskId, subtaskId, name),
    );
  }

  function deleteSubtask(taskId, subtaskId) {
    setTasks((prevTasks) =>
      deleteSubtaskFromTask(prevTasks, taskId, subtaskId),
    );
  }

  function toggleSubtask(taskId, subtaskId) {
    setTasks((prevTasks) =>
      toggleSubtaskInTask(prevTasks, taskId, subtaskId),
    );
  }

  const taskList = tasks
    ?.filter(FILTER_MAP[filter])
    .map((task) => (
      <Todo
        id={task.id}
        name={task.name}
        completed={task.completed}
        subtasks={task.subtasks}
        key={task.id}
        toggleTaskCompleted={toggleTaskCompleted}
        deleteTask={deleteTask}
        editTask={editTask}
        addSubtask={addSubtask}
        renameSubtask={renameSubtask}
        deleteSubtask={deleteSubtask}
        toggleSubtask={toggleSubtask}
      />
    ));

  const filterList = FILTER_NAMES.map((name) => (
    <FilterButton
      key={name}
      name={name}
      isPressed={name === filter}
      setFilter={setFilter}
    />
  ));

  function addTask(name) {
    const newTask = {
      id: "todo-" + nanoid(),
      name: name,
      completed: false,
      subtasks: [],
    };
    setTasks([...tasks, newTask]);
  }

  const tasksNoun = taskList.length !== 1 ? "tasks" : "task";
  const headingText = `${taskList.length} ${tasksNoun} remaining`;

  const listHeadingRef = useRef(null);
  const prevTaskLength = usePrevious(tasks.length);

  useEffect(() => {
    if (tasks.length < prevTaskLength) {
      listHeadingRef.current.focus();
    }
  }, [tasks.length, prevTaskLength]);

  return (
    <div className="todoapp stack-large">
      <h1>TodoMatic</h1>
      <Form addTask={addTask} />
      <div className="filters btn-group stack-exception">{filterList}</div>
      <h2 id="list-heading" tabIndex="-1" ref={listHeadingRef}>
        {headingText}
      </h2>
      <ul
        aria-labelledby="list-heading"
        className="todo-list stack-large stack-exception"
        role="list"
      >
        {taskList}
      </ul>
    </div>
  );
}

export default App;
