import React, { useState } from 'react';
import Column from './Column';
import TaskForm from './TaskForm';

function Board({ board, selectedPriority, onTaskUpdate }) {
  const [showTaskForm, setShowTaskForm] = useState(false);
  const [selectedColumn, setSelectedColumn] = useState(null);

  const handleNewTask = (columnId) => {
    setSelectedColumn(columnId);
    setShowTaskForm(true);
  };

  const handleTaskFormClose = () => {
    setShowTaskForm(false);
    setSelectedColumn(null);
  };

  const handleTaskFormSubmit = () => {
    handleTaskFormClose();
    onTaskUpdate();
  };

  const filterTasks = (tasks) => {
    if (selectedPriority === 'All') {
      return tasks;
    }
    return tasks.filter(task => task.priority === selectedPriority);
  };

  return (
    <div className="board-container">
      <div className="board">
        {board.columns.map((col) => (
          <Column
            key={col.id}
            column={col}
            tasks={filterTasks(col.tasks)}
            onAddTask={() => handleNewTask(col.id)}
            onTaskUpdate={onTaskUpdate}
          />
        ))}
      </div>

      {showTaskForm && (
        <TaskForm
          columnId={selectedColumn}
          onClose={handleTaskFormClose}
          onSubmit={handleTaskFormSubmit}
        />
      )}
    </div>
  );
}

export default Board;
