# TaskFlow - Quick Start Guide

## ⚡ 30-Second Setup

```bash
# 1. Install everything
npm install && npm run install-all

# 2. Seed the database
npm run seed

# 3. Start both servers
npm run dev
```

**That's it!** Open http://localhost:5173 in your browser.

---

## 📋 Commands Reference

### Root Level
```bash
npm install              # Install root dependencies only
npm run install-all      # Install all (root, client, server)
npm run dev              # Start both frontend and backend
npm test                 # Run backend tests
npm run seed             # Seed the database
```

### Server Only
```bash
cd server
npm install              # Install server dependencies
npm run dev              # Start backend (port 5000)
npm test                 # Run tests
npm run seed             # Seed database
```

### Client Only
```bash
cd client
npm install              # Install client dependencies
npm run dev              # Start frontend (port 5173)
npm run build            # Build for production
```

---

## 🎯 What You Get

After setup, you'll have:

- **Database**: SQLite with 1 board, 3 columns, 5 sample tasks
- **Backend API**: http://localhost:5000/api (5 endpoints)
- **Frontend**: http://localhost:5173 (React app with Vite)
- **Tests**: All passing (6 tests verify core functionality)

---

## ✨ Key Features to Try

1. **Create Task**: Click "+ New Task" button
2. **Edit Task**: Click "Edit" on any task
3. **Move Task**: Use "Move to:" dropdown
4. **Delete Task**: Click "Delete" and confirm
5. **Filter**: Use "Priority:" dropdown at top
6. **See Counts**: Column headers show task counts

---

## 🧪 Run Tests

```bash
npm test
```

Expected output:
```
Tests: 6 passed, 6 total
```

Tests verify:
- ✓ Empty title rejection
- ✓ Whitespace title rejection  
- ✓ Task movement & persistence
- ✓ Error handling
- ✓ Task count query (GROUP BY)
- ✓ Priority query (ORDER BY)

---

## 🔧 Configuration

**Port numbers** (in `.env` or defaults):
- Backend: 5000
- Frontend: 5173

**Database file**:
- Location: `server/taskflow.db`
- Type: SQLite

**Environment variables** (copy `.env.example` to `.env`):
```
PORT=5000
DATABASE_PATH=./taskflow.db
CLIENT_URL=http://localhost:5173
```

---

## 🚨 If Something Goes Wrong

### Tests fail
```bash
cd server && npm test
```
- Ensure Node.js 14+
- Run `npm install` in server directory

### Backend won't start
```bash
cd server
npm run seed              # Reinitialize database
npm run dev              # Start server
```

### Frontend won't connect
- Ensure backend is running on port 5000
- Check browser console for errors
- Refresh the page

### Database issues
```bash
cd server
rm taskflow.db           # Delete old database
npm run seed             # Reinitialize
```

---

## 📚 Documentation

- **README.md** - Full project documentation
- **VERIFICATION.md** - Detailed verification checklist
- **server/db/schema.sql** - Database schema
- **Code** - Well-commented for clarity

---

## 🎓 For Interview

**Key talking points**:

1. **Database Design**: Relational SQLite with foreign keys. Task status is column_id (not a field) - reduces redundancy.

2. **API Design**: 5 RESTful endpoints, all with validation. Backend validates all inputs (empty title, priority values, column existence).

3. **Frontend**: React with hooks only (no Redux). Components: Board → Column → TaskCard. Clean separation of concerns.

4. **Testing**: 6 tests covering validation, persistence, and database queries. Tests use in-memory database for isolation.

5. **Error Handling**: Consistent JSON error format. No stack traces. User-friendly messages.

6. **Simplicity**: Deliberate choices to prioritize core functionality over features. No auth, no drag-drop, no complex state management.

---

## ✅ Verification Steps

Run these in order to verify everything works:

```bash
# 1. Fresh install
rm -rf node_modules server/node_modules client/node_modules
npm install && npm run install-all

# 2. Seed database
npm run seed

# 3. Run tests
npm test
# Should see: ✓ 6 passed

# 4. Start servers
npm run dev

# 5. Open in browser
# http://localhost:5173

# 6. Try creating a task
# Click "+ New Task"
# Enter "Test Task" as title
# Click "Create Task"
# Task should appear in "To Do" column

# 7. Try editing
# Click "Edit" on the task
# Change title to "Updated Task"
# Confirm in prompt
# Title should update

# 8. Try moving
# Use "Move to:" dropdown
# Select "Done"
# Task should move

# 9. Refresh the page
# http://localhost:5173
# All changes should persist
```

---

## 🎉 You're Done!

Everything is set up and ready to demo!

Questions? Check README.md or VERIFICATION.md for details.

Good luck with your interview! 🚀
