import React, { useState } from 'react';

function TaskCard({ task, onTaskUpdate }) {
  const [showDeleteConfirm, setShowDeleteConfirm] = useState(false);
  const [error, setError] = useState(null);
  const [isDeleting, setIsDeleting] = useState(false);
  const [newColumnId, setNewColumnId] = useState(task.column_id);

  const handleEdit = async () => {
    const newTitle = prompt('Edit task title:', task.title);
    if (newTitle === null) return;

    if (newTitle.trim() === '') {
      alert('Task title cannot be empty');
      return;
    }

    try {
      const response = await fetch(`/api/tasks/${task.id}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          title: newTitle,
          description: task.description,
          priority: task.priority,
        }),
      });

      if (!response.ok) {
        const data = await response.json();
        setError(data.error || 'Failed to update task');
        return;
      }

      onTaskUpdate();
    } catch (err) {
      console.error('Error updating task:', err);
      setError('Failed to update task');
    }
  };

  const handleDelete = async () => {
    setIsDeleting(true);
    setError(null);

    try {
      const response = await fetch(`/api/tasks/${task.id}`, {
        method: 'DELETE',
      });

      if (!response.ok) {
        const data = await response.json();
        setError(data.error || 'Failed to delete task');
        setIsDeleting(false);
        return;
      }

      onTaskUpdate();
    } catch (err) {
      console.error('Error deleting task:', err);
      setError('Failed to delete task');
      setIsDeleting(false);
    }
  };

  const handleMove = async (e) => {
    const columnId = parseInt(e.target.value);
    setNewColumnId(columnId);
    setError(null);

    try {
      const response = await fetch(`/api/tasks/${task.id}/move`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ columnId }),
      });

      if (!response.ok) {
        const data = await response.json();
        setError(data.error || 'Failed to move task');
        setNewColumnId(task.column_id);
        return;
      }

      onTaskUpdate();
    } catch (err) {
      console.error('Error moving task:', err);
      setError('Failed to move task');
      setNewColumnId(task.column_id);
    }
  };

  const formatDate = (dateString) => {
    const date = new Date(dateString);
    return date.toLocaleDateString();
  };

  const getPriorityClass = (priority) => {
    return `priority-${priority.toLowerCase()}`;
  };

  return (
    <div className={`task-card ${getPriorityClass(task.priority)}`}>
      <div className="task-header">
        <h3>{task.title}</h3>
      </div>

      {task.description && (
        <p className="task-description">{task.description}</p>
      )}

      <div className="task-meta">
        <span className={`priority-badge ${getPriorityClass(task.priority)}`}>
          {task.priority.toUpperCase()}
        </span>
        <span className="task-date">Created: {formatDate(task.created_at)}</span>
      </div>

      <div className="task-controls">
        <div className="move-dropdown">
          <label htmlFor={`move-${task.id}`}>Move to:</label>
          <select
            id={`move-${task.id}`}
            value={newColumnId}
            onChange={handleMove}
            className="column-select"
          >
            <option value="1">To Do</option>
            <option value="2">In Progress</option>
            <option value="3">Done</option>
          </select>
        </div>

        <div className="action-buttons">
          <button className="edit-btn" onClick={handleEdit}>
            Edit
          </button>
          <button
            className="delete-btn"
            onClick={() => setShowDeleteConfirm(true)}
            disabled={isDeleting}
          >
            Delete
          </button>
        </div>
      </div>

      {error && <p className="error-small">{error}</p>}

      {showDeleteConfirm && (
        <div className="confirmation-dialog">
          <p>Are you sure you want to delete this task?</p>
          <div className="confirmation-buttons">
            <button
              className="confirm-btn"
              onClick={handleDelete}
              disabled={isDeleting}
            >
              {isDeleting ? 'Deleting...' : 'Yes, Delete'}
            </button>
            <button
              className="cancel-btn"
              onClick={() => setShowDeleteConfirm(false)}
              disabled={isDeleting}
            >
              Cancel
            </button>
          </div>
        </div>
      )}
    </div>
  );
}

export default TaskCard;
