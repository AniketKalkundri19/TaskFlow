import request from 'supertest';
import app from '../app.js';
import Database from 'better-sqlite3';
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

// Use a test database
const testDbPath = ':memory:';
let testDb;

function initTestDb() {
  testDb = new Database(testDbPath);
  testDb.pragma('foreign_keys = ON');

  // Read and execute schema
  const schemaPath = path.join(__dirname, '..', 'db', 'schema.sql');
  const schema = fs.readFileSync(schemaPath, 'utf8');
  testDb.exec(schema);
}

function seedTestDb(db) {
  const boardInsert = db.prepare('INSERT INTO boards (name) VALUES (?)');
  const boardResult = boardInsert.run('Test Board');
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

  taskInsert.run(todoCol.lastInsertRowid, 'Test Task 1', 'Description 1', 'High');
  taskInsert.run(inProgressCol.lastInsertRowid, 'Test Task 2', 'Description 2', 'Medium');
}

describe('TaskFlow Backend - Validation Tests', () => {
  describe('POST /api/tasks - Empty Title Validation', () => {
    it('should reject empty title with 400 status', async () => {
      const response = await request(app)
        .post('/api/tasks')
        .send({
          columnId: 1,
          title: '',
          description: 'Some description',
          priority: 'High',
        });

      expect(response.status).toBe(400);
      expect(response.body.error).toBe('Task title is required');
    });

    it('should reject whitespace-only title with 400 status', async () => {
      const response = await request(app)
        .post('/api/tasks')
        .send({
          columnId: 1,
          title: '   ',
          priority: 'High',
        });

      expect(response.status).toBe(400);
      expect(response.body.error).toBe('Task title is required');
    });
  });

  describe('PATCH /api/tasks/:id/move - Task Movement', () => {
    it('should move task to another column and persist changes', async () => {
      // This test uses the seeded database from seed.js
      // Get a task from the To Do column
      const task = { id: 1, column_id: 1 };

      const response = await request(app)
        .patch(`/api/tasks/${task.id}/move`)
        .send({
          columnId: 3,
        });

      expect(response.status).toBe(200);
      expect(response.body.column_id).toBe(3);
    });

    it('should return 404 for non-existent task', async () => {
      const response = await request(app)
        .patch('/api/tasks/99999/move')
        .send({
          columnId: 3,
        });

      expect(response.status).toBe(404);
      expect(response.body.error).toBe('Task not found');
    });
  });
});

describe('Database Queries - Direct SQL Tests', () => {
  beforeAll(() => {
    initTestDb();
  });

  beforeEach(() => {
    // Clear and reseed
    testDb.exec('DELETE FROM tasks;');
    testDb.exec('DELETE FROM columns;');
    testDb.exec('DELETE FROM boards;');
    seedTestDb(testDb);
  });

  afterAll(() => {
    if (testDb) {
      testDb.close();
    }
  });

  it('Query 1: should return task counts per column grouped and ordered', () => {
    const boardId = 1;
    const counts = testDb.prepare(`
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
    `).all(boardId);

    expect(counts.length).toBe(3);
    expect(counts[0].name).toBe('To Do');
    expect(counts[0].task_count).toBe(1);
    expect(counts[1].name).toBe('In Progress');
    expect(counts[1].task_count).toBe(1);
    expect(counts[2].name).toBe('Done');
    expect(counts[2].task_count).toBe(0);
  });

  it('Query 2: should return tasks by priority ordered by created_at DESC', () => {
    const highPriorityTasks = testDb.prepare(`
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
    `).all('High');

    expect(highPriorityTasks.length).toBeGreaterThan(0);
    expect(highPriorityTasks[0].priority).toBe('High');

    // Verify ordering (newest first)
    for (let i = 0; i < highPriorityTasks.length - 1; i++) {
      const current = new Date(highPriorityTasks[i].created_at);
      const next = new Date(highPriorityTasks[i + 1].created_at);
      expect(current.getTime()).toBeGreaterThanOrEqual(next.getTime());
    }
  });
});


