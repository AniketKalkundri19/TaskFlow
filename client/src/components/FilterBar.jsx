import React from 'react';

function FilterBar({ selectedPriority, onPriorityChange }) {
  return (
    <div className="filter-bar">
      <label htmlFor="priority-filter">Priority:</label>
      <select
        id="priority-filter"
        value={selectedPriority}
        onChange={(e) => onPriorityChange(e.target.value)}
        className="priority-filter"
      >
        <option value="All">All</option>
        <option value="Low">Low</option>
        <option value="Medium">Medium</option>
        <option value="High">High</option>
      </select>
    </div>
  );
}

export default FilterBar;
