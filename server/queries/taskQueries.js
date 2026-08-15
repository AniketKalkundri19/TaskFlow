import { db } from '../db/database.js';

/**
 * Query 1: Get task count per column
 * Uses GROUP BY and LEFT JOIN to count tasks in each column
 */
export function getTaskCountsByColumn(boardId) {
  const stmt = db.prepare(`
    SELECT
        c.id,
        c.name,
        c.position,
        COUNT(t.id) AS task_count
    FROM columns c
    LEFT JOIN tasks t
        ON t.column_id = c.id
    WHERE c.board_id = ?
    GROUP BY c.id, c.name, c.position
    ORDER BY c.position
  `);
  return stmt.all(boardId);
}

/**
 * Query 2: Get tasks by priority, newest first
 * Uses ORDER BY created_at DESC to show newest tasks first
 */
export function getTasksByPriority(priority) {
  const stmt = db.prepare(`
    SELECT
        id,
        column_id,
        title,
        description,
        priority,
        created_at
    FROM tasks
    WHERE priority = ?
    ORDER BY created_at DESC
  `);
  return stmt.all(priority);
}

/**
 * Helper: Get full board with nested columns and tasks
 */
export function getBoard(boardId) {
  const boardStmt = db.prepare('SELECT * FROM boards WHERE id = ?');
  const board = boardStmt.get(boardId);

  if (!board) return null;

  const columnsStmt = db.prepare(
    'SELECT * FROM columns WHERE board_id = ? ORDER BY position'
  );
  const columns = columnsStmt.all(boardId);

  const tasksStmt = db.prepare(
    'SELECT * FROM tasks WHERE column_id = ? ORDER BY created_at DESC'
  );

  board.columns = columns.map((col) => ({
    ...col,
    tasks: tasksStmt.all(col.id),
  }));

  return board;
}

/**
 * Helper: Get task by ID
 */
export function getTaskById(taskId) {
  const stmt = db.prepare('SELECT * FROM tasks WHERE id = ?');
  return stmt.get(taskId);
}

/**
 * Helper: Create a new task
 */
export function createTask(columnId, title, description, priority) {
  const stmt = db.prepare(
    'INSERT INTO tasks (column_id, title, description, priority) VALUES (?, ?, ?, ?)'
  );
  const result = stmt.run(columnId, title, description, priority);
  return getTaskById(result.lastInsertRowid);
}

/**
 * Helper: Update a task
 */
export function updateTask(taskId, updates) {
  const task = getTaskById(taskId);
  if (!task) return null;

  const updatedTask = {
    ...task,
    ...updates,
    id: task.id, // Prevent ID from being changed
    column_id: task.column_id, // Prevent column from being changed
  };

  const stmt = db.prepare(
    'UPDATE tasks SET title = ?, description = ?, priority = ? WHERE id = ?'
  );
  stmt.run(updatedTask.title, updatedTask.description, updatedTask.priority, taskId);
  return getTaskById(taskId);
}

/**
 * Helper: Delete a task
 */
export function deleteTask(taskId) {
  const stmt = db.prepare('DELETE FROM tasks WHERE id = ?');
  const result = stmt.run(taskId);
  return result.changes > 0;
}

/**
 * Helper: Move task to a different column
 */
export function moveTask(taskId, newColumnId) {
  const stmt = db.prepare('UPDATE tasks SET column_id = ? WHERE id = ?');
  stmt.run(newColumnId, taskId);
  return getTaskById(taskId);
}

/**
 * Helper: Check if column exists
 */
export function columnExists(columnId) {
  const stmt = db.prepare('SELECT id FROM columns WHERE id = ?');
  return stmt.get(columnId) !== undefined;
}
