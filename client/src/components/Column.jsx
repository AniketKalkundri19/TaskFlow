import React from 'react';
import TaskCard from './TaskCard';

function Column({ column, tasks, onAddTask, onTaskUpdate }) {
  const taskCount = tasks.length;

  return (
    <div className="column">
      <div className="column-header">
        <h2>{column.name} ({taskCount})</h2>
      </div>
      
      <div className="tasks-list">
        {tasks.map((task) => (
          <TaskCard
            key={task.id}
            task={task}
            columns={column.id}
            onTaskUpdate={onTaskUpdate}
          />
        ))}
        {tasks.length === 0 && <p className="empty-column">No tasks</p>}
      </div>

      <button className="add-task-btn" onClick={onAddTask}>
        + New Task
      </button>
    </div>
  );
}

export default Column;
