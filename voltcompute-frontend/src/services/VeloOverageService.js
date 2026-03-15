
/**
 * VeloOverageService
 * Handles the "Hybrid Billing" logic for VoltCompute:
 * 1. Calculates Session Credit Cap (85% of Lease Price).
 * 2. Manages "Burn" deduction from Session Cap.
 * 3. Handles auto-failover to Main Wallet (Overage).
 * 4. Logs usage analytics.
 */

class VeloOverageService {
    constructor() {
        this.sessionCap = 0;       // The 85% limit (e.g., $4.08)
        this.burnedAmount = 0;     // Amount used from Session Cap
        this.walletBalance = 0;    // User's main wallet balance (synced)
        this.sessionHistory = [];  // Usage logs
    }

    /**
     * Initialize a new session.
     * @param {number} leasePrice - Total cost user paid for the lease (e.g., $4.80)
     * @param {number} currentWalletBalance - Current main wallet balance
     */
    initializeSession(leasePrice, currentWalletBalance) {
        this.sessionCap = leasePrice * 0.85;
        this.burnedAmount = 0;
        this.walletBalance = currentWalletBalance;
        this.sessionHistory = [];

        console.log(`[VeloOverage] Session Initialized. Cap: $${this.sessionCap.toFixed(2)} (85% of $${leasePrice.toFixed(2)})`);
        return this.sessionCap;
    }

    /**
     * Sync wallet balance if it changes externally.
     */
    updateWalletBalance(newBalance) {
        this.walletBalance = newBalance;
    }

    /**
     * Check if an action can be afforded.
     * Performs automatic failover logic.
     * 
     * @param {number} costPerAction - Cost of the requested action (e.g., $0.10)
     * @returns {object} Result - { approved: boolean, source: 'SESSION' | 'WALLET' | 'NONE', alert: string | null, deduction: number }
     */
    checkGenerationBudget(costPerAction) {
        const remainingSession = this.sessionCap - this.burnedAmount;

        // 1. Try Session Credit Cap
        if (remainingSession >= costPerAction) {
            this.burnedAmount += costPerAction;
            this.logUsage('GENERATION', costPerAction, 'SESSION');
            return {
                approved: true,
                source: 'SESSION',
                alert: null,
                deduction: costPerAction
            };
        }

        // 2. Try Main Wallet (Overage)
        if (this.walletBalance >= costPerAction) {
            // "Minute credits depleted. Charging $X.XX from Velo Wallet at-cost."
            // NOTE: The actual wallet deduction must be handled by the caller (or we'd need a callback).
            // This service just tracks "Budget Logic".

            this.logUsage('GENERATION_OVERAGE', costPerAction, 'WALLET');
            return {
                approved: true,
                source: 'WALLET',
                alert: `Minute credits depleted. Charging $${costPerAction.toFixed(2)} from Velo Wallet at-cost.`,
                deduction: costPerAction
            };
        }

        // 3. Insufficient Funds
        this.logUsage('FAILED_INSUFFICIENT', 0, 'NONE');
        return {
            approved: false,
            source: 'NONE',
            alert: 'Insufficient funds. Please top up your wallet.',
            deduction: 0
        };
    }

    /**
     * Log usage for analytics.
     */
    logUsage(action, cost, source) {
        const entry = {
            timestamp: new Date().toISOString(),
            action,
            cost,
            source,
            profitMargin: source === 'WALLET' ? '0%' : '15%' // Mock profit logic: Overage is "at-cost"
        };
        this.sessionHistory.push(entry);
        // In a real app, this would persist to backend
        // console.log('[VeloOverage] Usage Logged:', entry);
    }

    /**
     * Get current stats.
     */
    getStats() {
        return {
            sessionCap: this.sessionCap,
            burned: this.burnedAmount,
            remainingSession: Math.max(0, this.sessionCap - this.burnedAmount),
            totalBurned: this.burnedAmount
        };
    }
}

// Export as Singleton
export const veloOverageService = new VeloOverageService();
