import app from './app.js';
import { initializeDatabase } from './db/database.js';
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const PORT = process.env.PORT || 5000;

// Ensure process.cwd() is set correctly
process.chdir(__dirname);

// Initialize database if it doesn't exist
const dbPath = process.env.DATABASE_PATH || path.join(__dirname, 'taskflow.db');
try {
  initializeDatabase();
  console.log('Database initialized');
} catch (error) {
  if (!error.message.includes('already exists')) {
    console.error('Database initialization error:', error);
  }
}

app.listen(PORT, () => {
  console.log(`✓ TaskFlow backend running on http://localhost:${PORT}`);
});
