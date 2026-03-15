import { useState, useEffect } from 'react';

const useLiveBurn = (initialBalance = 2450.00, activeHourlyCost = 0) => {
    const [balance, setBalance] = useState(initialBalance);

    useEffect(() => {
        if (activeHourlyCost <= 0) return;

        // Calculate cost per second
        const costPerSecond = activeHourlyCost / 3600;

        // Update frequency (e.g., every 100ms for smooth effect)
        const intervalTime = 100;
        const costPerInterval = costPerSecond * (intervalTime / 1000);

        const interval = setInterval(() => {
            setBalance(prev => Math.max(0, prev - costPerInterval));
        }, intervalTime);

        return () => clearInterval(interval);
    }, [activeHourlyCost]);

    const addFunds = (amount) => {
        setBalance(prev => prev + amount);
    };

    return {
        balance,
        addFunds,
        setBalance,
        formattedBalance: balance.toLocaleString('en-US', { minimumFractionDigits: 4, maximumFractionDigits: 4 })
    };
};

export default useLiveBurn;
