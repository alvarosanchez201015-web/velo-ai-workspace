import React, { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { Clock, ExternalLink, Zap, Activity } from 'lucide-react';

const ActiveLeaseCard = ({ lease, onLaunch }) => {
    const [timeLeft, setTimeLeft] = useState('');
    const [progress, setProgress] = useState(100);

    useEffect(() => {
        const interval = setInterval(() => {
            const now = Date.now();
            const totalDuration = lease.endTime - lease.startTime;
            const remaining = lease.endTime - now;

            if (remaining <= 0) {
                setTimeLeft('00:00:00');
                setProgress(0);
                clearInterval(interval);
            } else {
                const h = Math.floor(remaining / (1000 * 60 * 60));
                const m = Math.floor((remaining % (1000 * 60 * 60)) / (1000 * 60));
                const s = Math.floor((remaining % (1000 * 60)) / 1000);
                setTimeLeft(`${h.toString().padStart(2, '0')}:${m.toString().padStart(2, '0')}:${s.toString().padStart(2, '0')}`);

                // Progress Bar
                const pct = (remaining / totalDuration) * 100;
                setProgress(pct);
            }
        }, 1000);
        return () => clearInterval(interval);
    }, [lease]);

    return (
        <motion.div
            initial={{ opacity: 0, y: -20 }}
            animate={{ opacity: 1, y: 0 }}
            className="mb-8 relative w-full overflow-hidden rounded-2xl border border-[#BFFF37]/30 bg-[#1D2126]/80 backdrop-blur-xl shadow-[0_0_30px_-10px_rgba(191,255,55,0.15)]"
        >
            <div className="flex flex-col md:flex-row items-center justify-between p-4 px-6 gap-6 relative z-10">

                {/* Left Side: Model Info */}
                <div className="flex items-center gap-4 w-full md:w-auto">
                    <div className="relative shrink-0">
                        <div className="w-12 h-12 rounded-xl bg-[#2C3440] flex items-center justify-center border border-white/5">
                            <Activity className="text-[#BFFF37]" size={20} />
                        </div>
                        <div className="absolute -top-1 -right-1 w-3 h-3 bg-[#BFFF37] border-[2px] border-[#1D2126] rounded-full animate-pulse shadow-[0_0_8px_#BFFF37]"></div>
                    </div>

                    <div>
                        <h3 className="text-white text-lg font-bold tracking-tight leading-tight">
                            {lease.modelName}
                        </h3>
                        <div className="flex items-center gap-2 mt-0.5">
                            <div className="w-1.5 h-1.5 rounded-full bg-[#BFFF37]"></div>
                            <span className="text-[#BFFF37] text-xs font-bold uppercase tracking-wider">Session Active</span>
                            <span className="text-gray-600 text-[10px]">•</span>
                            <span className="text-gray-500 text-xs font-medium font-mono">RCT:2491</span>
                        </div>
                    </div>
                </div>

                {/* Right Side: Timer & Action */}
                <div className="flex items-center gap-6 w-full md:w-auto justify-between md:justify-end">
                    <div className="text-right hidden sm:block">
                        <div className="text-[9px] text-gray-500 font-bold uppercase tracking-widest mb-0.5">Time Remaining</div>
                        <div className="text-2xl font-mono font-medium text-white tabular-nums tracking-wider leading-none flex items-center gap-2">
                            <Clock size={14} className="text-[#7F84F6]" />
                            {timeLeft}
                        </div>
                    </div>

                    <button
                        onClick={onLaunch}
                        className="group bg-white text-black pl-5 pr-4 py-2.5 rounded-lg font-bold text-sm transition-all hover:bg-gray-100 active:scale-95 flex items-center gap-2 shadow-lg shadow-white/5 whitespace-nowrap"
                    >
                        <span>Launch App</span>
                        <ExternalLink size={14} className="group-hover:translate-x-0.5 group-hover:-translate-y-0.5 transition-transform" />
                    </button>
                </div>
            </div>

            {/* Bottom Progress Line */}
            <div className="absolute bottom-0 left-0 w-full h-[2px] bg-[#2C3440]">
                <motion.div
                    className="h-full bg-[#BFFF37] shadow-[0_0_10px_#BFFF37]"
                    initial={{ width: '100%' }}
                    animate={{ width: `${progress}%` }}
                    transition={{ ease: "linear", duration: 1 }}
                />
            </div>
        </motion.div>
    );
};

export default ActiveLeaseCard;
