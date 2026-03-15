import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { CreditCard, Zap, ChevronDown, Check, ScanLine, Filter, ArrowUpRight, ArrowDownLeft } from 'lucide-react';
import clsx from 'clsx';
import useLiveBurn from '../hooks/useLiveBurn'; // Re-use the hook logic if possible or pass props

// --- Sub-Components ---

const MarqueeBar = () => {
    return (
        <div className="w-full bg-[#22282F]/50 backdrop-blur-md border-y border-white/5 overflow-hidden py-2 whitespace-nowrap relative flex items-center">
            <div className="absolute left-0 w-20 h-full bg-gradient-to-r from-[#191C1F] to-transparent z-10"></div>
            <div className="absolute right-0 w-20 h-full bg-gradient-to-l from-[#191C1F] to-transparent z-10"></div>

            <motion.div
                className="flex gap-16 text-sm font-medium text-gray-400"
                animate={{ x: [0, -1000] }}
                transition={{ repeat: Infinity, duration: 40, ease: "linear" }}
            >
                <span className="flex items-center gap-2"><Zap size={14} className="text-[#BFFF37]" /> H100 prices hitting 30-day low on Vast.ai — Add funds to save $400 today</span>
                <span className="flex items-center gap-2"><Zap size={14} className="text-[#7F84F6]" /> New "Spot" instances available in EU-West-1 (Latency: 12ms)</span>
                <span className="flex items-center gap-2"><Zap size={14} className="text-[#BFFF37]" /> Your burn rate is optimal. Projected runway: 145 hours.</span>
                <span className="flex items-center gap-2"><Zap size={14} className="text-[#7F84F6]" /> GPU availability spike in Asia Pacific — Deploy now for massive scaling.</span>
            </motion.div>
        </div>
    );
};

const VirtualCard = ({ balance }) => {
    return (
        <div className="perspective-1000 w-full h-[260px]">
            <motion.div
                className="relative w-full h-full rounded-2xl overflow-hidden shadow-2xl transition-all"
                style={{
                    background: "linear-gradient(135deg, rgba(35,40,50,0.8), rgba(25,28,31,0.95))",
                    backdropFilter: "blur(20px)",
                    border: "1px solid rgba(255,255,255,0.08)",
                    boxShadow: "0 25px 50px -12px rgba(0, 0, 0, 0.5)"
                }}
                whileHover={{ rotateX: 2, rotateY: 2, scale: 1.02 }}
                transition={{ type: "spring", stiffness: 300, damping: 20 }}
            >
                {/* Holographic Mesh Effect */}
                <div className="absolute inset-0 bg-gradient-to-br from-[#7F84F6]/10 to-[#BFFF37]/5 mix-blend-overlay pointer-events-none"></div>
                <div className="absolute -top-24 -right-24 w-64 h-64 bg-[#7F84F6]/20 blur-[80px] rounded-full"></div>
                <div className="absolute -bottom-24 -left-24 w-64 h-64 bg-[#BFFF37]/10 blur-[80px] rounded-full"></div>

                <div className="relative z-10 p-8 flex flex-col justify-between h-full">
                    <div className="flex justify-between items-start">
                        <div className="w-12 h-8 rounded bg-gradient-to-r from-yellow-200 to-yellow-400 opacity-80 shadow-sm flex items-center justify-center">
                            <div className="w-8 h-5 border border-black/10 rounded-[2px] flex flex-col justify-between p-[2px]">
                                <div className="h-[1px] w-full bg-black/20"></div>
                                <div className="h-[1px] w-full bg-black/20"></div>
                                <div className="h-[1px] w-full bg-black/20"></div>
                            </div>
                        </div>
                        <ScanLine className="text-white/30" />
                    </div>

                    <div>
                        <p className="text-gray-400 font-medium mb-1 tracking-wide text-sm">Compute Credits</p>
                        <div
                            className="text-5xl font-sans font-semibold text-white tabular-nums"
                        >
                            ${balance.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
                        </div>
                    </div>

                    <div className="flex justify-between items-end">
                        <div className="flex gap-3">
                            <div className="text-white/40 text-lg tracking-widest font-mono">•••• 4291</div>
                        </div>
                        <div className="text-white font-bold tracking-tight">VELO<span className="text-[#BFFF37]">.PAY</span></div>
                    </div>
                </div>
            </motion.div>
        </div>
    );
};

const SpendRadar = ({ burnRate }) => {
    // 0 to 100 based on 'max' expected burn of say $50/hr
    const percentage = Math.min(100, (burnRate / 50) * 100);
    const radius = 60;
    const circumference = 2 * Math.PI * radius;
    const strokeDashoffset = circumference - (percentage / 100) * circumference;

    return (
        <div className="bg-[#22282F]/40 border border-white/5 backdrop-blur-xl rounded-2xl p-8 h-[260px] flex flex-col items-center justify-center relative overflow-hidden">

            {/* Text Stats */}
            <div className="absolute z-10 text-center">
                <p className="text-gray-400 text-xs font-bold uppercase tracking-wider mb-1">Burn Rate</p>
                <div className="text-3xl font-bold text-white">${burnRate.toFixed(2)}<span className="text-sm text-gray-500 font-normal">/hr</span></div>
            </div>

            {/* SVG Ring */}
            <div className="relative w-48 h-48 flex items-center justify-center">
                <svg className="transform -rotate-90 w-full h-full">
                    {/* Track */}
                    <circle
                        cx="96"
                        cy="96"
                        r={radius}
                        stroke="#273140"
                        strokeWidth="12"
                        fill="transparent"
                    />
                    {/* Progress */}
                    <motion.circle
                        cx="96"
                        cy="96"
                        r={radius}
                        stroke="#BFFF37"
                        strokeWidth="12"
                        fill="transparent"
                        strokeDasharray={circumference}
                        strokeLinecap="round"
                        initial={{ strokeDashoffset: circumference }}
                        animate={{ strokeDashoffset }}
                        transition={{ duration: 1, ease: "easeOut" }}
                    />
                </svg>
                {/* Pulsing Glow behind ring */}
                <motion.div
                    className="absolute inset-0 rounded-full bg-[#BFFF37]/20 blur-2xl"
                    animate={{ scale: [0.8, 1.1, 0.8], opacity: [0.3, 0.6, 0.3] }}
                    transition={{ duration: burnRate > 20 ? 1 : 3, repeat: Infinity }}
                ></motion.div>
            </div>
        </div>
    );
};

const OneTapRefill = ({ onAddFunds }) => {
    const [scanning, setScanning] = useState(false);

    const handleClick = () => {
        setScanning(true);
        setTimeout(() => {
            setScanning(false);
            onAddFunds();
        }, 2000);
    };

    return (
        <button
            onClick={handleClick}
            className="w-full h-[80px] bg-[#7F84F6] hover:bg-[#6c71e0] active:scale-[0.98] transition-all rounded-2xl flex items-center justify-center relative overflow-hidden shadow-soft group"
        >
            <AnimatePresence mode='wait'>
                {scanning ? (
                    <motion.div
                        key="scanning"
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        exit={{ opacity: 0 }}
                        className="absolute inset-0 flex items-center justify-center bg-[#191C1F]"
                    >
                        <motion.div
                            className="w-full h-1 bg-[#BFFF37] absolute top-0 shadow-[0_0_20px_#BFFF37]"
                            animate={{ top: ["0%", "100%", "0%"] }}
                            transition={{ duration: 1.5, repeat: Infinity, ease: "linear" }}
                        />
                        <div className="text-[#BFFF37] font-mono font-bold tracking-widest text-lg">VERIFYING BIOMETRICS</div>
                    </motion.div>
                ) : (
                    <motion.div
                        key="idle"
                        className="flex items-center gap-3 text-white"
                    >
                        <div className="p-2 bg-white/20 rounded-xl">
                            <ArrowDownLeft size={24} />
                        </div>
                        <div className="text-left">
                            <p className="font-bold text-lg leading-none">Auto-Refill</p>
                            <p className="text-white/60 text-xs font-medium">Add $1,000 instantly</p>
                        </div>
                    </motion.div>
                )}
            </AnimatePresence>
        </button>
    );
};

// --- Main View ---

const processedTxns = [
    { id: 1, provider: 'Lambda Labs', type: 'Deduction', amount: -45.20, date: 'Today, 2:30 PM', logo: 'L' },
    { id: 2, provider: 'Stripe', type: 'Refill', amount: 5000.00, date: 'Today, 10:00 AM', logo: 'S' },
    { id: 3, provider: 'AWS', type: 'Deduction', amount: -12.50, date: 'Yesterday, 8:15 PM', logo: 'A' },
    { id: 4, provider: 'RunPod', type: 'Deduction', amount: -8.90, date: 'Yesterday, 6:00 PM', logo: 'R' },
];

const WalletView = ({ balance, burnRate, onAddFunds }) => {
    const [filter, setFilter] = useState('All');

    return (
        <div className="h-full flex flex-col">
            {/* Header / Marquee */}
            <div className="mb-8">
                <MarqueeBar />
            </div>

            <div className="px-8 pb-8 flex-1 overflow-y-auto custom-scrollbar">
                <motion.div
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ duration: 0.5 }}
                    className="grid grid-cols-1 lg:grid-cols-12 gap-8 mb-10"
                >
                    {/* Left Column: Card & Refill */}
                    <div className="lg:col-span-5 space-y-6">
                        <VirtualCard balance={balance} />
                        <OneTapRefill onAddFunds={() => onAddFunds(1000)} />
                    </div>

                    {/* Right Column: Radar & Stats */}
                    <div className="lg:col-span-7 grid grid-cols-1 md:grid-cols-2 gap-6">
                        <SpendRadar burnRate={burnRate} />

                        <div className="bg-[#22282F]/40 border border-white/5 backdrop-blur-xl rounded-2xl p-8 h-[260px] flex flex-col justify-between">
                            <div>
                                <p className="text-gray-400 text-xs font-bold uppercase tracking-wider mb-2">Efficiency Score</p>
                                <div className="text-4xl font-bold text-white mb-1">98.5<span className="text-[#BFFF37] text-lg">%</span></div>
                                <p className="text-gray-500 text-sm">Top 1% of optimizers</p>
                            </div>

                            <div className="space-y-3">
                                <div className="flex justify-between text-sm">
                                    <span className="text-gray-400">Spot Usage</span>
                                    <span className="text-white font-bold">85%</span>
                                </div>
                                <div className="w-full h-1.5 bg-gray-800 rounded-full overflow-hidden">
                                    <div className="h-full bg-[#7F84F6] w-[85%]"></div>
                                </div>
                            </div>
                        </div>
                    </div>
                </motion.div>

                {/* Transactions Section */}
                <div className="bg-[#22282F]/40 border border-white/5 backdrop-blur-xl rounded-2xl overflow-hidden min-h-[400px]">
                    <div className="p-8 border-b border-white/5 flex justify-between items-center">
                        <h3 className="text-xl font-bold text-white">Recent Activity</h3>

                        {/* Smart Filter */}
                        <div className="flex gap-2 bg-[#191C1F]/50 p-1 rounded-2xl border border-white/5">
                            {['All', 'Training', 'Inference', 'Refills'].map(f => (
                                <button
                                    key={f}
                                    onClick={() => setFilter(f)}
                                    className={clsx(
                                        "px-4 py-2 rounded-2xl text-sm font-bold transition-all",
                                        filter === f ? "bg-[#7F84F6] text-white shadow-lg" : "text-gray-500 hover:text-white"
                                    )}
                                >
                                    {f}
                                </button>
                            ))}
                        </div>
                    </div>

                    <div className="p-4">
                        {processedTxns.map((txn) => (
                            <motion.div
                                key={txn.id}
                                whileHover={{ scale: 0.995, backgroundColor: "rgba(255,255,255,0.02)" }}
                                className="flex items-center justify-between p-4 rounded-2xl transition-colors cursor-pointer group"
                            >
                                <div className="flex items-center gap-4">
                                    <div className={clsx(
                                        "w-12 h-12 rounded-2xl flex items-center justify-center font-bold text-lg",
                                        txn.amount > 0 ? "bg-[#BFFF37]/10 text-[#BFFF37]" : "bg-[#2C3440] text-white"
                                    )}>
                                        {txn.logo}
                                    </div>
                                    <div>
                                        <p className="text-white font-bold text-base">{txn.provider}</p>
                                        <p className="text-gray-500 text-xs font-medium">{txn.date} • {txn.type}</p>
                                    </div>
                                </div>
                                <div className="text-right">
                                    <p className={clsx(
                                        "font-bold text-lg",
                                        txn.amount > 0 ? "text-[#BFFF37]" : "text-white"
                                    )}>
                                        {txn.amount > 0 ? '+' : ''}${Math.abs(txn.amount).toFixed(2)}
                                    </p>
                                    <button className="text-[#7F84F6] text-xs font-bold opacity-0 group-hover:opacity-100 transition-opacity">
                                        Download Invoice
                                    </button>
                                </div>
                            </motion.div>
                        ))}
                    </div>
                </div>
            </div>
        </div>
    );
};

export default WalletView;
