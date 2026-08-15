import express from 'express';
import cors from 'cors';
import * as queries from './queries/taskQueries.js';

const app = express();

// Middleware
app.use(cors({
  origin: process.env.CLIENT_URL || 'http://localhost:5173',
}));
app.use(express.json());

// Validation helper
function validateTaskTitle(title) {
  if (typeof title !== 'string' || title.trim() === '') {
    return false;
  }
  return true;
}

function validatePriority(priority) {
  const validPriorities = ['Low', 'Medium', 'High'];
  return validPriorities.includes(priority);
}

// Routes

/**
 * GET /api/boards/:boardId
 * Returns board with nested columns and tasks
 */
app.get('/api/boards/:boardId', (req, res) => {
  try {
    const { boardId } = req.params;
    const board = queries.getBoard(parseInt(boardId));

    if (!board) {
      return res.status(404).json({ error: 'Board not found' });
    }

    res.json(board);
  } catch (error) {
    console.error('Error fetching board:', error);
    res.status(500).json({ error: 'Failed to fetch board' });
  }
});

/**
 * POST /api/tasks
 * Create a new task
 */
app.post('/api/tasks', (req, res) => {
  try {
    const { columnId, title, description, priority = 'Medium' } = req.body;

    // Validation
    if (!columnId) {
      return res.status(400).json({ error: 'Column ID is required' });
    }

    if (!validateTaskTitle(title)) {
      return res.status(400).json({ error: 'Task title is required' });
    }

    if (!validatePriority(priority)) {
      return res.status(400).json({ error: 'Invalid priority value' });
    }

    if (!queries.columnExists(columnId)) {
      return res.status(400).json({ error: 'Column does not exist' });
    }

    const task = queries.createTask(columnId, title.trim(), description || null, priority);
    res.status(201).json(task);
  } catch (error) {
    console.error('Error creating task:', error);
    res.status(500).json({ error: 'Failed to create task' });
  }
});

/**
 * PUT /api/tasks/:id
 * Update a task (title, description, priority)
 */
app.put('/api/tasks/:id', (req, res) => {
  try {
    const { id } = req.params;
    const { title, description, priority } = req.body;

    const task = queries.getTaskById(parseInt(id));
    if (!task) {
      return res.status(404).json({ error: 'Task not found' });
    }

    const updates = {};
    if (title !== undefined) {
      if (!validateTaskTitle(title)) {
        return res.status(400).json({ error: 'Task title is required' });
      }
      updates.title = title.trim();
    }

    if (description !== undefined) {
      updates.description = description || null;
    }

    if (priority !== undefined) {
      if (!validatePriority(priority)) {
        return res.status(400).json({ error: 'Invalid priority value' });
      }
      updates.priority = priority;
    }

    const updatedTask = queries.updateTask(parseInt(id), updates);
    res.json(updatedTask);
  } catch (error) {
    console.error('Error updating task:', error);
    res.status(500).json({ error: 'Failed to update task' });
  }
});

/**
 * DELETE /api/tasks/:id
 * Delete a task
 */
app.delete('/api/tasks/:id', (req, res) => {
  try {
    const { id } = req.params;

    const task = queries.getTaskById(parseInt(id));
    if (!task) {
      return res.status(404).json({ error: 'Task not found' });
    }

    queries.deleteTask(parseInt(id));
    res.json({ success: true, message: 'Task deleted' });
  } catch (error) {
    console.error('Error deleting task:', error);
    res.status(500).json({ error: 'Failed to delete task' });
  }
});

/**
 * PATCH /api/tasks/:id/move
 * Move task to a different column
 */
app.patch('/api/tasks/:id/move', (req, res) => {
  try {
    const { id } = req.params;
    const { columnId } = req.body;

    if (!columnId) {
      return res.status(400).json({ error: 'Column ID is required' });
    }

    const task = queries.getTaskById(parseInt(id));
    if (!task) {
      return res.status(404).json({ error: 'Task not found' });
    }

    if (!queries.columnExists(columnId)) {
      return res.status(400).json({ error: 'Target column does not exist' });
    }

    const updatedTask = queries.moveTask(parseInt(id), columnId);
    res.json(updatedTask);
  } catch (error) {
    console.error('Error moving task:', error);
    res.status(500).json({ error: 'Failed to move task' });
  }
});

/**
 * Error handling middleware
 */
app.use((err, req, res, next) => {
  console.error('Unhandled error:', err);
  res.status(500).json({ error: 'Internal server error' });
});

export default app;
