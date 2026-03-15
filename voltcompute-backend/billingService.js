const pool = require('./db');
const cron = require('node-cron');

const BillingService = {
    // Add funds to user balance
    async addFunds(userId, amount, description = 'Deposit via Stripe') {
        const client = await pool.connect();
        try {
            await client.query('BEGIN');

            // Update Balance
            const res = await client.query(
                'UPDATE users SET balance = balance + $1 WHERE id = $2 RETURNING balance',
                [amount, userId]
            );

            // Log Transaction
            await client.query(
                'INSERT INTO billing_logs (user_id, amount, description, transaction_type) VALUES ($1, $2, $3, $4)',
                [userId, amount, description, 'DEPOSIT']
            );

            await client.query('COMMIT');
            console.log(`[Billing] Added $${amount} to User ${userId}. New Balance: $${res.rows[0].balance}`);
            return res.rows[0].balance;
        } catch (e) {
            await client.query('ROLLBACK');
            throw e;
        } finally {
            client.release();
        }
    },

    // Metered Deduction Loop (Run every 60s)
    async deductUsage() {
        console.log('[Billing] Starting metered deduction cycle...');
        const client = await pool.connect();
        try {
            // Get all active nodes
            const { rows: nodes } = await client.query(
                "SELECT * FROM active_nodes WHERE status = 'ACTIVE'"
            );

            if (nodes.length === 0) {
                console.log('[Billing] No active nodes.');
                return;
            }

            for (const node of nodes) {
                // Calculate per-minute cost: Price / 60
                const costPerMinute = node.price_per_hour / 60;

                await client.query('BEGIN');

                // Deduct from User
                const userRes = await client.query(
                    'UPDATE users SET balance = balance - $1 WHERE id = $2 RETURNING balance',
                    [costPerMinute, node.user_id]
                );

                const newBalance = parseFloat(userRes.rows[0].balance);

                // Log Usage
                await client.query(
                    'INSERT INTO billing_logs (user_id, amount, description, transaction_type) VALUES ($1, $2, $3, $4)',
                    [node.user_id, -costPerMinute, `Usage: ${node.gpu_model} (${node.provider})`, 'USAGE_DEDUCTION']
                );

                // Check for bankruptcy
                if (newBalance <= 0) {
                    console.warn(`[Billing] User ${node.user_id} insufficient funds. Stopping instance ${node.id}.`);
                    await client.query(
                        "UPDATE active_nodes SET status = 'STOPPED', stopped_at = NOW() WHERE id = $1",
                        [node.id]
                    );
                }

                await client.query('COMMIT');
                console.log(`[Billing] Deducted $${costPerMinute.toFixed(4)} from User ${node.user_id} for Node ${node.id}`);
            }

        } catch (e) {
            console.error('[Billing] Deduction error:', e);
            await client.query('ROLLBACK');
        } finally {
            client.release();
        }
    },

    startCron() {
        // Run every minute
        cron.schedule('* * * * *', () => {
            this.deductUsage();
        });
        console.log('[Billing] Metered billing cron started.');
    }
};

module.exports = BillingService;
