# TaskFlow

A lightweight, full-stack task management board built with React, Node.js, Express, and SQLite. Similar to a minimal Trello, TaskFlow enables users to organize tasks across multiple columns with priorities and filtering.
 
## Features

- **Relational database** with SQLite and foreign keys
- **Task management**: Create, read, update, and delete tasks
- **Column-based organization**: Organize tasks across multiple columns (To Do, In Progress, Done)
- **Priority levels**: Assign Low, Medium, or High priority to tasks
- **Task movement**: Move tasks between columns using a dropdown
- **Priority filtering**: Filter tasks by priority level
- **Task counts**: Display the number of tasks in each column
- **Validation**: Backend validation ensures data integrity
- **Error handling**: User-friendly error messages and loading states
- **Responsive UI**: Clean, simple design that works on desktop and mobile

## Tech Stack

- **Frontend**: React, Vite, JavaScript, CSS
- **Backend**: Node.js, Express.js
- **Database**: SQLite, better-sqlite3
- **Testing**: Jest, Supertest

## Project Structure

```
taskflow/
├── client/
│   ├── src/
│   │   ├── components/
│   │   │   ├── Board.jsx          # Main board component
│   │   │   ├── Column.jsx         # Column container
│   │   │   ├── TaskCard.jsx       # Individual task display
│   │   │   ├── TaskForm.jsx       # Create/edit task modal
│   │   │   └── FilterBar.jsx      # Priority filter
│   │   ├── App.jsx                # Root component
│   │   ├── main.jsx               # React entry point
│   │   ├── styles.css             # Global styles
│   │   └── api.js                 # API utilities
│   ├── index.html                 # HTML template
│   ├── package.json
│   └── vite.config.js
│
├── server/
│   ├── db/
│   │   ├── database.js            # Database initialization
│   │   ├── schema.sql             # SQLite schema
│   │   └── seed.js                # Seed script
│   ├── queries/
│   │   └── taskQueries.js         # Database query helpers
│   ├── tests/
│   │   └── task.test.js           # Backend tests
│   ├── app.js                     # Express app
│   ├── server.js                  # Server entry point
│   └── package.json
│
├── package.json                   # Root package.json
├── .gitignore
├── .env.example
└── README.md
```

## Database Schema

### Relational Structure
```
Board (1)
  ↓ (1:N)
Columns (1:N)
  ↓ (1:N)
Tasks
```

### Tables

**boards**
```sql
CREATE TABLE boards (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    name TEXT NOT NULL
);
```

**columns**
```sql
CREATE TABLE columns (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    board_id INTEGER NOT NULL,
    name TEXT NOT NULL,
    position INTEGER NOT NULL,
    FOREIGN KEY (board_id) REFERENCES boards(id) ON DELETE CASCADE
);
```

**tasks**
```sql
CREATE TABLE tasks (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    column_id INTEGER NOT NULL,
    title TEXT NOT NULL,
    description TEXT,
    priority TEXT NOT NULL DEFAULT 'Medium',
    created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (column_id) REFERENCES columns(id) ON DELETE CASCADE,
    CHECK (priority IN ('Low', 'Medium', 'High'))
);
```

## SQL Queries

### Query 1: Task Count Per Column (GROUP BY with LEFT JOIN)
```sql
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
ORDER BY c.position;
```
**Purpose**: Aggregates task counts per column, showing empty columns.

### Query 2: Tasks by Priority, Newest First (ORDER BY)
```sql
SELECT
    id,
    column_id,
    title,
    description,
    priority,
    created_at
FROM tasks
WHERE priority = ?
ORDER BY created_at DESC;
```
**Purpose**: Retrieves tasks filtered by priority, ordered by newest first.

## API Endpoints

| Method | Endpoint | Purpose |
|--------|----------|---------|
| GET | `/api/boards/:boardId` | Get board with nested columns and tasks |
| POST | `/api/tasks` | Create a new task |
| PUT | `/api/tasks/:id` | Update task (title, description, priority) |
| DELETE | `/api/tasks/:id` | Delete a task |
| PATCH | `/api/tasks/:id/move` | Move task to a different column |

### Request/Response Examples

**GET /api/boards/1**
```json
{
  "id": 1,
  "name": "TaskFlow Demo",
  "columns": [
    {
      "id": 1,
      "name": "To Do",
      "position": 1,
      "tasks": [
        {
          "id": 1,
          "column_id": 1,
          "title": "Example Task",
          "description": "Task description",
          "priority": "High",
          "created_at": "2026-08-15T10:30:00.000Z"
        }
      ]
    }
  ]
}
```

**POST /api/tasks**
```json
{
  "columnId": 1,
  "title": "Build dashboard",
  "description": "Create the main dashboard",
  "priority": "High"
}
```

**PUT /api/tasks/:id**
```json
{
  "title": "Updated title",
  "description": "Updated description",
  "priority": "Medium"
}
```

**PATCH /api/tasks/:id/move**
```json
{
  "columnId": 3
}
```

## Local Setup

### Prerequisites
- Node.js 14+ 
- npm 6+

### Installation

1. **Clone or download the repository**
   ```bash
   cd taskflow
   ```

2. **Install all dependencies**
   ```bash
   npm install
   npm run install-all
   ```

3. **Initialize the database with seed data**
   ```bash
   npm run seed
   ```
   This creates a fresh SQLite database and populates it with sample data:
   - 1 board: "TaskFlow Demo"
   - 3 columns: "To Do", "In Progress", "Done"
   - 5 sample tasks with varying priorities

4. **Start both frontend and backend**
   ```bash
   npm run dev
   ```

   Or run them separately:
   ```bash
   # Terminal 1: Backend
   cd server && npm run dev
   
   # Terminal 2: Frontend
   cd client && npm run dev
   ```

5. **Open your browser**
   - Frontend: http://localhost:5173
   - Backend API: http://localhost:5000/api

### Environment Variables

Copy `.env.example` to `.env` and customize if needed:
```
PORT=5000
DATABASE_PATH=./taskflow.db
CLIENT_URL=http://localhost:5173
```

## Running Tests

Run all backend tests:
```bash
npm test
```

Or from the server directory:
```bash
cd server && npm test
```

**Test Coverage:**
- ✓ Empty title validation (400 status)
- ✓ Whitespace-only title rejection (400 status)
- ✓ Task movement between columns with persistence
- ✓ Non-existent task error handling
- ✓ Query 1: Task count per column with GROUP BY
- ✓ Query 2: Tasks by priority ordered by newest first

All tests use Jest with Supertest for API testing and in-memory SQLite databases for query tests.

## Usage

### Creating a Task
1. Click **"+ New Task"** on any column
2. Fill in the task title (required)
3. Add an optional description
4. Select a priority (Low, Medium, High)
5. Click **"Create Task"**

### Editing a Task
1. Click the **"Edit"** button on a task card
2. Update the title in the prompt
3. Changes are saved immediately

### Deleting a Task
1. Click the **"Delete"** button on a task card
2. Confirm the deletion in the confirmation dialog
3. Task is removed immediately

### Moving a Task
1. Use the **"Move to:"** dropdown on any task card
2. Select the target column
3. Task moves immediately and persists

### Filtering by Priority
1. Use the **"Priority:"** filter at the top
2. Select "All", "Low", "Medium", or "High"
3. Only tasks matching the priority are displayed
4. The filter is client-side (no API call)

## Design Decisions

### SQLite for Database
SQLite was chosen because:
- Lightweight, file-based, no server required
- Satisfies relational database requirement
- Sufficient for this assignment scope
- Easy to deploy and test

### Task Status as Column ID
Task status is determined by its `column_id` rather than a separate status column because:
- Reduces redundancy
- Enforces referential integrity via foreign key
- Simplifies schema
- Aligns with board structure

### Dropdown for Moving Tasks
Simple dropdown instead of drag-and-drop because:
- Prioritizes reliability and core functionality
- Works on all devices including touch
- Simpler to implement and test
- No additional libraries needed

### No Authentication
Authentication was intentionally omitted because:
- Explicitly out of scope for assignment
- Adds complexity without core value
- Instructions specifically exclude JWT/Auth

### No Complex State Management
Redux/complex state management avoided because:
- React hooks sufficient for this scope
- Simpler codebase
- Easier to explain in interview
- Assignment prioritizes simplicity

## What I Would Improve (Given More Time)

- **Drag-and-drop**: Implement drag-and-drop for task movement
- **Accessibility**: Add ARIA labels, keyboard navigation
- **Pagination**: Support boards with hundreds of tasks
- **API validation**: Add stricter input validation and rate limiting
- **Production Database**: Switch to PostgreSQL for production
- **Authentication**: Add user accounts and data isolation
- **Real-time Updates**: Implement WebSockets for collaborative editing
- **Performance**: Add caching, optimize queries
- **Deployment**: Docker, cloud deployment (AWS/Vercel)
- **Documentation**: API documentation (Swagger/OpenAPI)

## Assumptions

- Single board display (board ID = 1)
- All users see the same data (no auth)
- Small dataset (fits in memory for sorting)
- Local storage only (no production persistence beyond SQLite)
- Modern browser support

## Development Time

**Estimated implementation**: ~2 hours for core functionality

**Breakdown**:
- Database setup and seeding: 15 minutes
- Backend API: 30 minutes
- Backend tests: 20 minutes
- React frontend: 40 minutes
- Styling and polish: 15 minutes

## What I Learned

**Key Technical Insights:**

1. **SQLite Foreign Key Behavior**: Discovered that `PRAGMA foreign_keys = ON` must be executed on every connection in better-sqlite3, not just during schema creation.

2. **Relational Modeling**: Using column IDs as task status rather than a status field reduces redundancy and leverages referential integrity constraints.

3. **Jest with ES Modules**: Configuring Jest for ES modules requires `node --experimental-vm-modules` flag in Node.js 16+, and careful configuration to avoid duplicate config files.

4. **React Component Composition**: Separating concerns (Board → Column → TaskCard) makes state management simple and components reusable.

## License

Assignment submission. Use for learning purposes.

---

**Last Updated**: August 15, 2026  
**Status**: ✓ Complete - All core requirements met, all tests passing
#   T a s k F l o w 
 
 #   T a s k F l o w 
 
 
