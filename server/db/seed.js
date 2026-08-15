import { db, initializeDatabase, clearDatabase } from './database.js';
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

// Clear existing database and initialize fresh schema
clearDatabase();
initializeDatabase();

// Insert seed data
const boardInsert = db.prepare('INSERT INTO boards (name) VALUES (?)');
const boardResult = boardInsert.run('TaskFlow Demo');
const boardId = boardResult.lastInsertRowid;

const columnInsert = db.prepare(
  'INSERT INTO columns (board_id, name, position) VALUES (?, ?, ?)'
);

const todoCol = columnInsert.run(boardId, 'To Do', 1);
const inProgressCol = columnInsert.run(boardId, 'In Progress', 2);
const doneCol = columnInsert.run(boardId, 'Done', 3);

const taskInsert = db.prepare(
  'INSERT INTO tasks (column_id, title, description, priority) VALUES (?, ?, ?, ?)'
);

// Seed tasks
taskInsert.run(todoCol.lastInsertRowid, 'Create database schema', 'Design and implement SQLite tables', 'High');
taskInsert.run(todoCol.lastInsertRowid, 'Build task form', 'Create React form component for new tasks', 'Medium');
taskInsert.run(inProgressCol.lastInsertRowid, 'Implement REST API', 'Build Express endpoints for CRUD operations', 'High');
taskInsert.run(doneCol.lastInsertRowid, 'Initialize React application', 'Set up Vite and React project structure', 'Low');
taskInsert.run(doneCol.lastInsertRowid, 'Configure backend server', 'Set up Express and middleware', 'Medium');

console.log('✓ Database seeded successfully');
