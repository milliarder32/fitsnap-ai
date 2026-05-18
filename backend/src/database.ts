import sqlite3 from 'sqlite3';
import { promisify } from 'util';

let db: sqlite3.Database;

export async function initDatabase(): Promise<void> {
  return new Promise((resolve, reject) => {
    db = new sqlite3.Database(process.env.DATABASE_URL || './fitsnap.db', (err) => {
      if (err) {
        reject(err);
        return;
      }
      
      console.log('✅ Database connected');
      createTables().then(resolve).catch(reject);
    });
  });
}

async function createTables(): Promise<void> {
  const run = promisify(db.run.bind(db));
  
  // Users table
  await run(`
    CREATE TABLE IF NOT EXISTS users (
      telegram_id INTEGER PRIMARY KEY,
      first_name TEXT NOT NULL,
      age INTEGER,
      weight REAL,
      height REAL,
      activity_level TEXT DEFAULT 'moderate',
      goal TEXT DEFAULT 'maintain',
      daily_calories INTEGER DEFAULT 2000,
      created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
      updated_at DATETIME DEFAULT CURRENT_TIMESTAMP
    )
  `);

  // Food entries table
  await run(`
    CREATE TABLE IF NOT EXISTS food_entries (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      telegram_id INTEGER NOT NULL,
      food_name TEXT NOT NULL,
      calories REAL NOT NULL,
      protein REAL DEFAULT 0,
      carbs REAL DEFAULT 0,
      fat REAL DEFAULT 0,
      photo_url TEXT,
      confidence REAL DEFAULT 0,
      created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
      FOREIGN KEY (telegram_id) REFERENCES users (telegram_id)
    )
  `);

  // Subscriptions table
  await run(`
    CREATE TABLE IF NOT EXISTS subscriptions (
      telegram_id INTEGER PRIMARY KEY,
      is_premium BOOLEAN DEFAULT FALSE,
      stars_paid INTEGER DEFAULT 0,
      expires_at DATETIME,
      created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
      FOREIGN KEY (telegram_id) REFERENCES users (telegram_id)
    )
  `);

  // Indexes for performance
  await run(`CREATE INDEX IF NOT EXISTS idx_food_entries_user_date 
             ON food_entries (telegram_id, created_at)`);
  
  console.log('✅ Database tables created');
}

export function getDb(): sqlite3.Database {
  return db;
}

export function dbAll(sql: string, params: any[] = []): Promise<any[]> {
  return new Promise((resolve, reject) => {
    db.all(sql, params, (err, rows) => {
      if (err) reject(err);
      else resolve(rows);
    });
  });
}

export function dbGet(sql: string, params: any[] = []): Promise<any> {
  return new Promise((resolve, reject) => {
    db.get(sql, params, (err, row) => {
      if (err) reject(err);
      else resolve(row);
    });
  });
}

export function dbRun(sql: string, params: any[] = []): Promise<void> {
  return new Promise((resolve, reject) => {
    db.run(sql, params, function (err) {
      if (err) reject(err);
      else resolve();
    });
  });
}
