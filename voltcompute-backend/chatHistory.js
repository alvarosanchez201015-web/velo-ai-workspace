const Database = require('better-sqlite3');
const path = require('path');

const dbPath = path.join(__dirname, 'leases.db'); // Reusing the same DB file for simplicity, or could be 'chat.db'
const db = new Database(dbPath);

// Initialize Tables
db.exec(`
    CREATE TABLE IF NOT EXISTS conversations (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        user_id INTEGER NOT NULL,
        model_id TEXT NOT NULL,
        title TEXT,
        created_at INTEGER NOT NULL,
        updated_at INTEGER NOT NULL
    );

    CREATE TABLE IF NOT EXISTS messages (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        conversation_id INTEGER NOT NULL,
        role TEXT NOT NULL,
        content TEXT NOT NULL,
        timestamp INTEGER NOT NULL,
        FOREIGN KEY(conversation_id) REFERENCES conversations(id) ON DELETE CASCADE
    );
`);

const ChatHistory = {
    // Create a new conversation
    createConversation: (userId, modelId, title) => {
        const now = Date.now();
        const stmt = db.prepare('INSERT INTO conversations (user_id, model_id, title, created_at, updated_at) VALUES (?, ?, ?, ?, ?)');
        const info = stmt.run(userId, modelId, title || `Chat with ${modelId}`, now, now);
        return { id: info.lastInsertRowid, userId, modelId, title, createdAt: now };
    },

    // Get all conversations for a user
    getUserConversations: (userId) => {
        const stmt = db.prepare('SELECT * FROM conversations WHERE user_id = ? ORDER BY updated_at DESC');
        return stmt.all(userId);
    },

    // Get a specific conversation
    getConversation: (id) => {
        const stmt = db.prepare('SELECT * FROM conversations WHERE id = ?');
        return stmt.get(id);
    },

    // Add a message to a conversation
    addMessage: (conversationId, role, content) => {
        const now = Date.now();
        const stmt = db.prepare('INSERT INTO messages (conversation_id, role, content, timestamp) VALUES (?, ?, ?, ?)');
        const info = stmt.run(conversationId, role, content, now);

        // Update conversation timestamp
        const updateStmt = db.prepare('UPDATE conversations SET updated_at = ? WHERE id = ?');
        updateStmt.run(now, conversationId);

        return { id: info.lastInsertRowid, conversationId, role, content, timestamp: now };
    },

    // Get full history for a conversation
    getMessages: (conversationId) => {
        const stmt = db.prepare('SELECT * FROM messages WHERE conversation_id = ? ORDER BY timestamp ASC');
        return stmt.all(conversationId);
    },

    // Delete a conversation
    deleteConversation: (id) => {
        const stmt = db.prepare('DELETE FROM conversations WHERE id = ?');
        stmt.run(id);
    }
};

module.exports = ChatHistory;
