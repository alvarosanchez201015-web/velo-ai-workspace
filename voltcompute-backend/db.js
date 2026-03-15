const Database = require('better-sqlite3');
const path = require('path');

// Use a local SQLite file for portability
const dbPath = path.join(__dirname, 'voltcompute.db');
const db = new Database(dbPath);

const pool = {
    query: async (text, params = []) => {
        // Convert $1, $2... to ? for SQLite
        const sqliteQuery = text.replace(/\$\d+/g, '?');
        // Handle postgresisms like RETURNING or NOW()
        const cleanedQuery = sqliteQuery
            .replace(/RETURNING .+/gi, '')
            .replace(/NOW\(\)/gi, "datetime('now')");

        try {
            if (cleanedQuery.trim().toUpperCase().startsWith('SELECT')) {
                const rows = db.prepare(cleanedQuery).all(...params);
                return { rows };
            } else {
                const info = db.prepare(cleanedQuery).run(...params);
                return { rows: [], rowCount: info.changes, lastInsertRowid: info.lastInsertRowid };
            }
        } catch (err) {
            console.error('SQLite Query Error:', err);
            throw err;
        }
    },
    connect: async () => {
        return {
            query: pool.query,
            release: () => {},
        };
    },
    on: () => {}
};

module.exports = pool;

