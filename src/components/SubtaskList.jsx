import { useState } from "react";
import { subtaskStats } from "../utils/subtasks.js";

function SubtaskList(props) {
  const [newName, setNewName] = useState("");
  const [editingId, setEditingId] = useState(null);
  const [draftName, setDraftName] = useState("");

  const stats = subtaskStats(props.subtasks);

  function handleSubmit(event) {
    event.preventDefault();
    if (newName.trim() === "") {
      return;
    }
    props.addSubtask(props.taskId, newName);
    setNewName("");
  }

  function handleRenameSubmit(event, subtaskId) {
    event.preventDefault();
    if (draftName.trim() !== "") {
      props.renameSubtask(props.taskId, subtaskId, draftName);
    }
    setEditingId(null);
    setDraftName("");
  }

  const subtaskList = props.subtasks.map((subtask) => (
    <li className="subtask" key={subtask.id}>
      {editingId === subtask.id ? (
        <form
          className="subtask-edit"
          onSubmit={(event) => handleRenameSubmit(event, subtask.id)}
        >
          <input
            type="text"
            className="todo-text"
            value={draftName}
            onChange={(event) => setDraftName(event.target.value)}
            aria-label={`Rename subtask ${subtask.name}`}
          />
          <button type="submit" className="btn btn__primary">
            Save
          </button>
          <button type="button" className="btn" onClick={() => setEditingId(null)}>
            Cancel
          </button>
        </form>
      ) : (
        <div className="subtask-view">
          <div className="c-cb">
            <input
              id={`subtask-${subtask.id}`}
              type="checkbox"
              checked={subtask.completed}
              onChange={() => props.toggleSubtask(props.taskId, subtask.id)}
            />
            <label className="todo-label" htmlFor={`subtask-${subtask.id}`}>
              {subtask.name}
            </label>
          </div>
          <div className="btn-group">
            <button
              type="button"
              className="btn"
              onClick={() => {
                setEditingId(subtask.id);
                setDraftName(subtask.name);
              }}
            >
              Edit
            </button>
            <button
              type="button"
              className="btn btn__danger"
              onClick={() => props.deleteSubtask(props.taskId, subtask.id)}
            >
              Delete
            </button>
          </div>
        </div>
      )}
    </li>
  ));

  return (
    <div className="subtask-list stack-small">
      <form className="subtask-add" onSubmit={handleSubmit}>
        <input
          type="text"
          className="todo-text"
          placeholder="Add a subtask…"
          value={newName}
          onChange={(event) => setNewName(event.target.value)}
          aria-label="New subtask name"
        />
        <button type="submit" className="btn">
          Add subtask
        </button>
      </form>
      {stats.total > 0 && (
        <>
          <div className="subtask-progress">
            <progress value={stats.percent} max="100" />
            <span>
              {stats.completed} of {stats.total} subtasks ({stats.percent}%)
            </span>
          </div>
          <ul role="list">{subtaskList}</ul>
        </>
      )}
    </div>
  );
}

export default SubtaskList;
