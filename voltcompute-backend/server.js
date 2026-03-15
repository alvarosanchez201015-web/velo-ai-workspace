console.log('Requiring express...');
const express = require('express');
console.log('Requiring cors...');
const cors = require('cors');
console.log('Requiring db...');
const pool = require('./db');
console.log('Requiring billingService...');
const BillingService = require('./billingService');
console.log('Requiring node-cron...');
const cron = require('node-cron');
console.log('Requiring better-sqlite3...');
const Database = require('better-sqlite3');
console.log('All dependencies required.');
const app = express();

require('dotenv').config();
console.log('Starting backend server...');

app.use(cors());
app.use(express.json());

const PORT = process.env.PORT || 3000;
const VeloProxy = require('./VeloProxy');

// --- SQLite Setup for Leases ---
const leaseDb = new Database('leases.db');
console.log('Opened leases.db');
leaseDb.exec(`
    CREATE TABLE IF NOT EXISTS leases (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        user_id INTEGER NOT NULL,
        model_id TEXT NOT NULL,
        start_time INTEGER NOT NULL,
        end_time INTEGER NOT NULL,
        active INTEGER DEFAULT 1
    )
`);

const velo = new VeloProxy(pool, leaseDb);
console.log('Initialized VeloProxy');

// --- Constants ---
const AI_MODELS = [
    { id: 'gpt-4o', name: 'GPT-4o', provider: 'OpenAI', price: 1.50, icon: 'openai' },
    { id: 'claude-3-5-sonnet', name: 'Claude 3.5 Sonnet', provider: 'Anthropic', price: 1.20, icon: 'anthropic' },
    { id: 'gemini-1-5-pro', name: 'Gemini 1.5 Pro', provider: 'Google', price: 1.00, icon: 'google' },
    { id: 'midjourney', name: 'Midjourney', provider: 'Midjourney', price: 2.00, icon: 'midjourney' },
    { id: 'dall-e-3', name: 'DALL-E 3', provider: 'OpenAI', price: 1.80, icon: 'openai' },
    { id: 'perplexity-pro', name: 'Perplexity Pro', provider: 'Perplexity', price: 0.80, icon: 'perplexity' },
    { id: 'llama-3-70b', name: 'Llama 3 (70B)', provider: 'Meta', price: 0.50, icon: 'meta' },
    { id: 'grok-1', name: 'Grok-1', provider: 'xAI', price: 1.10, icon: 'xai' },
    { id: 'stable-diffusion-xl', name: 'Stable Diffusion XL', provider: 'Stability AI', price: 0.90, icon: 'stability' },
    { id: 'mistral-large', name: 'Mistral Large', provider: 'Mistral', price: 0.70, icon: 'mistral' },
    { id: 'sora', name: 'Sora (Waitlist)', provider: 'OpenAI', price: 5.00, icon: 'openai' },
    { id: 'suno', name: 'Suno', provider: 'Suno', price: 1.50, icon: 'suno' },
    { id: 'elevenlabs', name: 'ElevenLabs', provider: 'ElevenLabs', price: 1.30, icon: 'elevenlabs' },
    { id: 'poe', name: 'Poe', provider: 'Quora', price: 0.60, icon: 'poe' },
    { id: 'deepseek', name: 'DeepSeek', provider: 'DeepSeek', price: 0.40, icon: 'deepseek' }
];

// Health Check
app.get('/health', (req, res) => {
    res.status(200).json({ status: 'ok', timestamp: Date.now() });
});

// --- Middleware ---
const mockAuth = (req, res, next) => {
    req.userId = 1; // Mock User 1
    next();
};

const sessionValidator = (req, res, next) => {
    const { modelId } = req.body; // Or params, depending on route
    const userId = req.userId;

    // Check if valid lease exists
    const lease = leaseDb.prepare(`
        SELECT * FROM leases 
        WHERE user_id = ? AND model_id = ? AND active = 1 AND end_time > ?
    `).get(userId, modelId, Date.now());

    if (!lease) {
        return res.status(403).json({ error: 'No active lease for this model.' });
    }

    req.lease = lease;
    next();
};

// --- Cron Jobs ---
console.log('Starting BillingService cron...');
BillingService.startCron();
console.log('BillingService cron started');

// Auto-Kill Expired Leases (Runs every minute)
cron.schedule('* * * * *', () => {
    const now = Date.now();
    const info = leaseDb.prepare('UPDATE leases SET active = 0 WHERE end_time < ? AND active = 1').run(now);
    if (info.changes > 0) {
        console.log(`[Cron] Expired ${info.changes} AI leases.`);
    }
});

// --- Routes ---

// 1. List Models
app.get('/api/ai/models', mockAuth, (req, res) => {
    res.json(AI_MODELS);
});

// 2. Rent Model (1 Hour)
app.post('/api/ai/rent', mockAuth, async (req, res) => {
    const { modelId } = req.body;
    const model = AI_MODELS.find(m => m.id === modelId);

    if (!model) return res.status(404).json({ error: 'Model not found' });

    // Deduct Funds (Postgres)
    try {
        const userRes = await pool.query('SELECT balance FROM users WHERE id = $1', [req.userId]);
        const balance = parseFloat(userRes.rows[0].balance);

        if (balance < model.price) {
            return res.status(402).json({ error: 'Insufficient funds' });
        }

        // Transaction: Deduct & Create Lease
        await pool.query('UPDATE users SET balance = balance - $1 WHERE id = $2', [model.price, req.userId]);

        const startTime = Date.now();
        const endTime = startTime + (60 * 60 * 1000); // 1 Hour

        const info = leaseDb.prepare(`
            INSERT INTO leases (user_id, model_id, start_time, end_time, active)
            VALUES (?, ?, ?, ?, 1)
        `).run(req.userId, modelId, startTime, endTime);

        res.json({ success: true, leaseId: info.lastInsertRowid, endTime });

    } catch (err) {
        console.error(err);
        res.status(500).json({ error: 'Transaction failed' });
    }
});

// 2a. Rent Velo Minute Bundle
app.post('/api/velo/lease', mockAuth, async (req, res) => {
    const { modelId, minutes } = req.body;
    try {
        const result = await velo.createMinuteLease(req.userId, modelId, minutes || 15);
        res.json(result);
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
});

// 3. Get Active Lease
app.get('/api/ai/active-lease', mockAuth, (req, res) => {
    const lease = leaseDb.prepare(`
        SELECT * FROM leases 
        WHERE user_id = ? AND active = 1 AND end_time > ?
        ORDER BY end_time DESC LIMIT 1
    `).get(req.userId, Date.now());

    if (!lease) return res.json({ active: false });

    // Attach model details
    const model = AI_MODELS.find(m => m.id === lease.model_id);

    // Get Credits
    const credits = leaseDb.prepare('SELECT credits_remaining, credits_limit FROM lease_credits WHERE lease_id = ?').get(lease.id);

    res.json({
        active: true,
        ...lease,
        modelName: model?.name,
        modelIcon: model?.icon,
        credits: credits || { credits_remaining: 0, credits_limit: 0 }
    });
});

// 4. Proxy Gateway (Streaming)
const ChatHistory = require('./chatHistory');

// ... (existing imports)

// 4. Proxy Gateway (Streaming & Persistence)
app.post('/api/ai/chat', mockAuth, velo.middleware(), async (req, res) => {
    let { messages, conversationId } = req.body;
    const modelId = req.lease.model_id;
    const userId = req.userId;

    // 1. Create Conversation if new
    if (!conversationId) {
        const title = messages[messages.length - 1].content.substring(0, 30) + '...';
        const convo = ChatHistory.createConversation(userId, modelId, title);
        conversationId = convo.id;
    }

    // 2. Persist User Message
    const lastUserMsg = messages[messages.length - 1];
    ChatHistory.addMessage(conversationId, lastUserMsg.role, lastUserMsg.content);

    // Initialize Provider (Simulated Unified Hub)
    if (!process.env.OPENAI_API_KEY) {
        // Fallback Mock Stream if no key configured
        res.setHeader('Content-Type', 'text/event-stream');
        res.setHeader('Cache-Control', 'no-cache');
        res.setHeader('Connection', 'keep-alive');

        // Send conversation ID first so frontend knows
        res.write(`data: ${JSON.stringify({ conversationId })}\n\n`);

        const mockResponse = `[${modelId} via Proxy] This is a simulated streaming response. The server validated your lease (ID: ${req.lease.id}). To get real AI responses, configure OPENAI_API_KEY in .env.`;

        let i = 0;
        let aiFullContent = '';

        const interval = setInterval(() => {
            if (i >= mockResponse.length) {
                clearInterval(interval);
                // Persist AI Message on completion
                ChatHistory.addMessage(conversationId, 'assistant', aiFullContent);
                res.write('data: [DONE]\n\n');
                res.end();
                return;
            }
            const chunk = mockResponse.slice(i, i + 3);
            aiFullContent += chunk;
            i += 3;
            res.write(`data: ${JSON.stringify({ content: chunk })}\n\n`);
        }, 50);
        return;
    }

    try {
        const OpenAI = require('openai');
        const openai = new OpenAI({ apiKey: process.env.OPENAI_API_KEY });

        const stream = await openai.chat.completions.create({
            model: 'gpt-4o', // Force gpt-4o for demo
            messages: messages,
            stream: true,
        });

        res.setHeader('Content-Type', 'text/event-stream');
        res.setHeader('Cache-Control', 'no-cache');
        res.setHeader('Connection', 'keep-alive');

        // Send conversation ID
        res.write(`data: ${JSON.stringify({ conversationId })}\n\n`);

        let aiFullContent = '';

        for await (const chunk of stream) {
            const content = chunk.choices[0]?.delta?.content || '';
            if (content) {
                aiFullContent += content;
                res.write(`data: ${JSON.stringify({ content })}\n\n`);
            }
        }

        // Persist AI Message
        ChatHistory.addMessage(conversationId, 'assistant', aiFullContent);

        res.write('data: [DONE]\n\n');
        res.end();

    } catch (err) {
        console.error('Proxy Error:', err);
        res.write(`data: ${JSON.stringify({ error: 'Upstream Provider Error' })}\n\n`);
        res.end();
    }
});

// 5. Chat History Endpoints
app.get('/api/chat/history', mockAuth, (req, res) => {
    try {
        const conversations = ChatHistory.getUserConversations(req.userId);

        // Check active status (View-Only Logic)
        // We need to see if there is an active lease for this model for this user
        // Simplified: We'll attach the 'active' status if the user has ANY active lease for that model
        // In a real app, we might link specific leases to specific conversations, but loosely coupling is fine here

        const activeLeases = leaseDb.prepare('SELECT model_id FROM leases WHERE user_id = ? AND active = 1 AND end_time > ?').all(req.userId, Date.now());
        const activeModelIds = new Set(activeLeases.map(l => l.model_id));

        const enhancedConversations = conversations.map(c => ({
            ...c,
            isActive: activeModelIds.has(c.model_id),
            leaseStatus: activeModelIds.has(c.model_id) ? 'active' : 'expired'
        }));

        res.json(enhancedConversations);
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
});

app.get('/api/chat/:id', mockAuth, (req, res) => {
    try {
        const conversation = ChatHistory.getConversation(req.params.id);
        if (!conversation || conversation.user_id !== req.userId) {
            return res.status(403).json({ error: 'Access denied' });
        }
        const messages = ChatHistory.getMessages(req.params.id);
        res.json({ conversation, messages });
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
});

app.delete('/api/chat/:id', mockAuth, (req, res) => {
    try {
        const conversation = ChatHistory.getConversation(req.params.id);
        if (!conversation || conversation.user_id !== req.userId) {
            return res.status(403).json({ error: 'Access denied' });
        }
        ChatHistory.deleteConversation(req.params.id);
        res.json({ success: true });
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
});

// --- Existing Routes (Wallet/Nodes) ---
app.get('/api/wallet', mockAuth, async (req, res) => {
    try {
        const { rows } = await pool.query('SELECT balance FROM users WHERE id = $1', [req.userId]);
        if (rows.length === 0) return res.status(404).json({ error: 'User not found' });
        res.json({ balance: parseFloat(rows[0].balance) });
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
});

app.get('/api/nodes', mockAuth, async (req, res) => {
    try {
        const { rows } = await pool.query("SELECT * FROM active_nodes WHERE user_id = $1 AND status = 'ACTIVE'", [req.userId]);
        res.json(rows);
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
});

app.post('/api/deploy', mockAuth, async (req, res) => {
    const { gpu_model, provider, price_per_hour } = req.body;
    const userRes = await pool.query('SELECT balance FROM users WHERE id = $1', [req.userId]);
    if (parseFloat(userRes.rows[0].balance) <= 0) {
        return res.status(402).json({ error: 'Insufficient funds. Please add credit.' });
    }
    try {
        const { rows } = await pool.query(
            "INSERT INTO active_nodes (user_id, gpu_model, provider, price_per_hour, status) VALUES ($1, $2, $3, $4, 'ACTIVE') RETURNING *",
            [req.userId, gpu_model, provider, price_per_hour]
        );
        res.json(rows[0]);
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
});

app.post('/api/funds/add', mockAuth, async (req, res) => {
    const { amount, paymentMethodId } = req.body;
    try {
        const newBalance = await BillingService.addFunds(req.userId, amount, `Stripe Charge: ${paymentMethodId}`);
        res.json({ success: true, newBalance });
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
});

app.listen(PORT, () => {
    console.log(`Server running on http://localhost:${PORT}`);
});
