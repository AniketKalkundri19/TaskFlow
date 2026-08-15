import React, { useState, useEffect } from 'react';
import Board from './components/Board';
import FilterBar from './components/FilterBar';
import './styles.css';

function App() {
  const [selectedPriority, setSelectedPriority] = useState('All');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [board, setBoard] = useState(null);

  useEffect(() => {
    const fetchBoard = async () => {
      try {
        setLoading(true);
        setError(null);
        const response = await fetch('/api/boards/1');
        if (!response.ok) {
          throw new Error('Failed to load board');
        }
        const data = await response.json();
        setBoard(data);
      } catch (err) {
        console.error('Error fetching board:', err);
        setError('Unable to load the board. Please try again.');
      } finally {
        setLoading(false);
      }
    };

    fetchBoard();
  }, []);

  const handleTaskUpdate = async () => {
    // Refresh the board after any task change
    try {
      const response = await fetch('/api/boards/1');
      if (response.ok) {
        const data = await response.json();
        setBoard(data);
      }
    } catch (err) {
      console.error('Error refreshing board:', err);
    }
  };

  if (loading) {
    return (
      <div className="container">
        <h1>TaskFlow</h1>
        <p className="loading">Loading board...</p>
      </div>
    );
  }

  if (error) {
    return (
      <div className="container">
        <h1>TaskFlow</h1>
        <p className="error">{error}</p>
      </div>
    );
  }

  return (
    <div className="container">
      <h1>TaskFlow</h1>
      <FilterBar 
        selectedPriority={selectedPriority} 
        onPriorityChange={setSelectedPriority}
      />
      {board && (
        <Board 
          board={board} 
          selectedPriority={selectedPriority}
          onTaskUpdate={handleTaskUpdate}
        />
      )}
    </div>
  );
}

export default App;
