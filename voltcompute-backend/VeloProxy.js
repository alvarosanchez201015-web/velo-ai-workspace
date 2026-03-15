
const AI_MODELS = [
    { id: 'gpt-4o', name: 'GPT-4o', price: 0.05 }, // Price per minute for base lease
    { id: 'claude-3-5-sonnet', name: 'Claude 3.5 Sonnet', price: 0.05 },
    // Simplified model list for Velo
];

class VeloProxy {
    constructor(postgresPool, sqliteDb) {
        this.pool = postgresPool;
        this.leaseDb = sqliteDb;
    }

    /**
     * Create a minute-based lease.
     * Price: $0.05/min.
     * Credit Cap: 85% of total lease value (e.g. 15min = $0.75 -> $0.63 credits).
     */
    async createMinuteLease(userId, modelId, minutes) {
        const costPerMinute = 0.05;
        const totalCost = minutes * costPerMinute;
        const creditCap = totalCost * 0.85;

        // 1. Deduct Funds
        try {
            const userRes = await this.pool.query('SELECT balance FROM users WHERE id = $1', [userId]);
            const balance = parseFloat(userRes.rows[0].balance);

            if (balance < totalCost) {
                throw new Error('Insufficient funds');
            }

            await this.pool.query('UPDATE users SET balance = balance - $1 WHERE id = $2', [totalCost, userId]);

            // 2. Create Lease
            const startTime = Date.now();
            const endTime = startTime + (minutes * 60 * 1000);

            const info = this.leaseDb.prepare(`
                INSERT INTO leases (user_id, model_id, start_time, end_time, active)
                VALUES (?, ?, ?, ?, 1)
            `).run(userId, modelId, startTime, endTime);

            // 3. Initialize Credits for this Session/Lease 
            // We'll store this in a new table `lease_credits` or just in memory/redis for now?
            // Let's create a SQLite table for it.
            this.leaseDb.prepare(`
                CREATE TABLE IF NOT EXISTS lease_credits (
                    lease_id INTEGER PRIMARY KEY,
                    credits_remaining REAL,
                    credits_limit REAL
                )
            `).run();

            this.leaseDb.prepare(`
                INSERT INTO lease_credits (lease_id, credits_remaining, credits_limit)
                VALUES (?, ?, ?)
            `).run(info.lastInsertRowid, creditCap, creditCap);

            return {
                success: true,
                leaseId: info.lastInsertRowid,
                endTime,
                credits: creditCap
            };

        } catch (err) {
            console.error("Velo Lease Error:", err);
            throw err;
        }
    }

    /**
     * Middleware to valid lease AND check/deduct credits.
     */
    middleware() {
        return (req, res, next) => {
            const userId = req.userId;
            // req.body might not have modelId if it's a chat request, but we need to find the active lease.
            // Assumption: User can only have ONE active lease per Model (or globally?)
            // Velo V1: Single Active Session.

            const lease = this.leaseDb.prepare(`
                SELECT * FROM leases 
                WHERE user_id = ? AND active = 1 AND end_time > ?
                ORDER BY end_time DESC LIMIT 1
            `).get(userId, Date.now());

            if (!lease) {
                return res.status(403).json({ error: 'No active Velo lease found.' });
            }

            // Check Credits
            const creditInfo = this.leaseDb.prepare('SELECT * FROM lease_credits WHERE lease_id = ?').get(lease.id);

            // Default Cost (Text)
            let actionCost = 0.002; // Minimal cost for text to start

            // Check for Extras (Video/Image)
            const { messages } = req.body;
            if (messages) {
                const lastMsg = messages[messages.length - 1]?.content?.toLowerCase() || '';
                if (lastMsg.includes('/imagine') || lastMsg.includes('generate image')) {
                    actionCost = 0.10;
                } else if (lastMsg.includes('/video') || lastMsg.includes('generate video')) {
                    actionCost = 0.50;
                }
            }

            if (creditInfo && creditInfo.credits_remaining < actionCost) {
                return res.status(402).json({
                    error: 'Fair Usage Limit Reached',
                    code: 'CREDIT_LIMIT',
                    required: actionCost,
                    remaining: creditInfo.credits_remaining
                });
            }

            // Deduct
            if (creditInfo) {
                this.leaseDb.prepare('UPDATE lease_credits SET credits_remaining = credits_remaining - ? WHERE lease_id = ?')
                    .run(actionCost, lease.id);
            }

            // Attach lease to req
            req.lease = lease;
            req.leaseCredits = creditInfo ? creditInfo.credits_remaining - actionCost : 0;

            next();
        };
    }
}

module.exports = VeloProxy;
