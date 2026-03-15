import React from 'react';
import { Trophy, Globe, Activity, TrendingUp, Zap, ChevronRight, ArrowUpRight, ArrowDownRight } from 'lucide-react';
import { AI_MODELS } from '../data/aiRegistry';

const MarketChart = ({ currency = '$', rate = 1 }) => {
    // 1. Logic for Intelligence Leader (Tile 1)
    // Find active model with highest Value Score (Benchmark / Price)
    // Use BASE PRICE for selection logic to remain stable
    const activeModels = AI_MODELS.filter(m => m.isEnabled);

    // SAFEGUARD: Ensure we have active models
    if (activeModels.length === 0) {
        return (
            <div className="h-full w-full flex items-center justify-center bg-[#191C1F] border border-white/5 rounded-3xl">
                <span className="text-gray-500 font-medium">System Offline: No Active Nodes</span>
            </div>
        );
    }

    const leader = activeModels.reduce((prev, current) => {
        const prevScore = prev.intelligence / prev.pricePerMinute;
        const currScore = current.intelligence / current.pricePerMinute;
        return (prevScore > currScore) ? prev : current;
    }, activeModels[0]);

    const leaderScore = (leader.intelligence / (leader.pricePerMinute * 10 || 1)).toFixed(2); // Prevent divide by zero
    // Convert Price for Display
    const leaderDisplayPrice = (leader.pricePerMinute * rate).toFixed(2);

    // 2. Logic for Global Pulse (Tile 2) - Mock Data
    const globalPulse = [
        { region: 'US West', delta: -4.5, trend: 'down' },
        { region: 'EU North', delta: -2.1, trend: 'down' },
        { region: 'Asia East', delta: +0.8, trend: 'up' },
    ];

    // 3. Logic for System Health (Tile 3)
    const activeCount = activeModels.length;

    // 4. Logic for Savings (Tile 4) - Mock Data
    const dailySavingsUSD = 124.50;
    const activeSavings = (dailySavingsUSD * rate).toFixed(2);

    return (
        <div className="h-full w-full grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 grid-rows-2 gap-4">

            {/* TILE 1: Intelligence Leader (Large) */}
            <div className="md:col-span-2 lg:col-span-2 row-span-2 bg-[#191C1F] backdrop-blur-xl border border-white/5 rounded-3xl p-6 relative group hover:-translate-y-[2px] transition-all duration-300 overflow-hidden">
                <div className={`absolute top-0 right-0 w-64 h-64 bg-gradient-to-br ${leader.color} opacity-10 blur-[80px] rounded-full group-hover:opacity-20 transition-duration-500`}></div>

                <div className="flex justify-between items-start mb-6 relative z-10">
                    <div className="bg-white/5 p-2 rounded-xl text-white border border-white/10">
                        <Trophy size={20} className="text-[#BFFF37]" />
                    </div>
                    <div className="px-3 py-1 bg-[#BFFF37]/10 border border-[#BFFF37]/20 rounded-full text-[#BFFF37] text-xs font-bold uppercase tracking-wider flex items-center gap-1">
                        <Zap size={10} fill="#BFFF37" /> Top Value
                    </div>
                </div>

                <div className="relative z-10">
                    <h3 className="text-gray-400 text-sm font-medium uppercase tracking-widest mb-1">Intelligence Leader</h3>
                    <div className="text-4xl font-bold text-white mb-2">{leader.name}</div>
                    <div className="flex items-end gap-3 mb-6">
                        <div className="text-2xl text-gray-300 font-mono">{currency}{leaderDisplayPrice}<span className="text-sm text-gray-500">/min</span></div>
                        <div className="text-[#BFFF37] font-bold text-sm bg-[#BFFF37]/10 px-2 py-1 rounded mb-1">Score: {leaderScore}</div>
                    </div>

                    <button className="w-full py-3 bg-[#7F84F6] hover:bg-[#6c71e0] text-white rounded-xl font-bold text-sm transition-all shadow-lg shadow-[#7F84F6]/20 flex items-center justify-center gap-2 group-hover:shadow-[#7F84F6]/40">
                        Switch Now <ChevronRight size={16} />
                    </button>
                </div>
            </div>

            {/* TILE 2: Global Pulse (Medium) */}
            <div className="md:col-span-1 lg:col-span-2 row-span-1 bg-[#191C1F] backdrop-blur-xl border border-white/5 rounded-3xl p-5 relative group hover:-translate-y-[2px] transition-all duration-300">
                <div className="flex justify-between items-center mb-4">
                    <h3 className="text-gray-400 text-xs font-bold uppercase tracking-widest flex items-center gap-2">
                        <Globe size={14} /> Global Pulse
                    </h3>
                </div>
                <div className="grid grid-cols-3 gap-2">
                    {globalPulse.map((region, idx) => (
                        <div key={idx} className="bg-white/5 rounded-xl p-3 border border-white/5 text-center">
                            <div className="text-gray-400 text-xs font-bold uppercase mb-1">{region.region}</div>
                            <div className={`text-sm font-bold flex items-center justify-center gap-1 ${region.trend === 'down' ? 'text-[#BFFF37]' : 'text-red-400'}`}>
                                {region.delta}%
                                {region.trend === 'down' ? <ArrowDownRight size={12} /> : <ArrowUpRight size={12} />}
                            </div>
                        </div>
                    ))}
                </div>
            </div>

            {/* TILE 3: System Health (Small) */}
            <div className="md:col-span-1 lg:col-start-3 row-start-2 bg-[#191C1F] backdrop-blur-xl border border-white/5 rounded-3xl p-5 relative group hover:-translate-y-[2px] transition-all duration-300 flex flex-col justify-between">
                <div className="flex justify-between items-start">
                    <h3 className="text-gray-400 text-xs font-bold uppercase tracking-widest">Health</h3>
                    <Activity size={16} className="text-[#7F84F6]" />
                </div>
                <div className="flex items-center gap-3">
                    <div className="relative">
                        <div className="w-3 h-3 bg-[#BFFF37] rounded-full animate-ping absolute"></div>
                        <div className="w-3 h-3 bg-[#BFFF37] rounded-full relative"></div>
                    </div>
                    <div>
                        <div className="text-xl font-bold text-white leading-none">{activeCount}</div>
                        <div className="text-[10px] text-gray-500 font-medium mt-1">Active Nodes</div>
                    </div>
                </div>
            </div>

            {/* TILE 4: Savings Alert (Small) */}
            <div className="md:col-span-1 lg:col-start-4 row-start-2 bg-[#191C1F] backdrop-blur-xl border border-white/5 rounded-3xl p-5 relative group hover:-translate-y-[2px] transition-all duration-300 flex flex-col justify-between">
                <div className="flex justify-between items-start">
                    <h3 className="text-gray-400 text-xs font-bold uppercase tracking-widest">Savings</h3>
                    <TrendingUp size={16} className="text-[#BFFF37]" />
                </div>
                <div>
                    <div className="text-xl font-bold text-white leading-none">{currency}{activeSavings}</div>
                    <div className="text-[10px] text-gray-500 font-medium mt-1">Saved Today</div>
                </div>
            </div>

        </div>
    );
};

export default MarketChart;
