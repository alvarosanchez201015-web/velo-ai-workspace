const Database = require('better-sqlite3');
const path = require('path');
const fs = require('fs');

const dbPath = path.join(__dirname, 'voltcompute.db');
const db = new Database(dbPath);

console.log('Initializing SQLite Database...');

db.exec(`
    CREATE TABLE IF NOT EXISTS users (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        email TEXT UNIQUE,
        balance REAL DEFAULT 0.00,
        created_at DATETIME DEFAULT CURRENT_TIMESTAMP
    );

    CREATE TABLE IF NOT EXISTS active_nodes (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        user_id INTEGER,
        gpu_model TEXT,
        provider TEXT,
        price_per_hour REAL,
        status TEXT DEFAULT 'ACTIVE',
        started_at DATETIME DEFAULT CURRENT_TIMESTAMP,
        stopped_at DATETIME
    );

    CREATE TABLE IF NOT EXISTS billing_logs (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        user_id INTEGER,
        amount REAL,
        description TEXT,
        transaction_type TEXT,
        created_at DATETIME DEFAULT CURRENT_TIMESTAMP
    );
`);

// Seed Admin
const row = db.prepare("SELECT * FROM users WHERE email = ?").get('admin@voltcompute.com');
if (!row) {
    db.prepare("INSERT INTO users (email, balance) VALUES (?, ?)").run('admin@voltcompute.com', 50.00);
    console.log('Seed: Admin user created with $50 balance.');
}

console.log('SQLite Database Initialized.');
process.exit(0);
