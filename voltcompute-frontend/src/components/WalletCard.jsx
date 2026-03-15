
import React from 'react';
import { Plus, ArrowUpRight, Clock, Zap } from 'lucide-react';

const WalletCard = ({ balance = 2450.00, burnRate = 12.50, onAddFunds, onWithdraw }) => {
    const runwayText = burnRate > 0 ? `${(balance / burnRate).toFixed(0)}h` : 'Standby';

    return (
        <div className="relative overflow-hidden rounded-2xl p-6 bg-[#22282F] border border-[#273140] h-full transition-transform active:scale-[0.99] duration-200">

            {/* Subtle Mesh Gradient Background */}
            <div className="absolute top-0 right-0 w-[300px] h-[300px] bg-gradient-to-br from-[#7F84F6]/20 to-[#9539F2]/10 blur-[80px] rounded-full pointer-events-none -mr-20 -mt-20"></div>

            {/* Status Badge - Absolute Positioned */}
            <div className="absolute top-4 right-4 z-20 bg-[#BFFF37]/10 px-3 py-1.5 rounded-full border border-[#BFFF37]/20 flex items-center gap-1.5">
                <div className="w-1.5 h-1.5 rounded-full bg-[#BFFF37] animate-pulse"></div>
                <span className="text-xs font-bold text-[#BFFF37]">Active</span>
            </div>

            <div className="relative z-10 flex flex-col h-full justify-between">
                {/* Header */}
                <div className="relative">
                    <h3 className="text-gray-400 text-sm font-bold tracking-wide mb-1 uppercase">Total Balance</h3>
                    <div className="flex items-baseline gap-2">
                        <span className="text-4xl md:text-5xl font-bold text-white whitespace-nowrap tabular-nums">
                            ${balance.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
                        </span>
                    </div>
                </div>

                {/* Middle Stats */}
                <div className="flex gap-4 mt-6">
                    <div className="flex-1 bg-white/5 p-4 rounded-2xl border border-white/5">
                        <div className="flex items-center gap-2 mb-2 text-gray-400">
                            <Clock size={16} />
                            <span className="text-xs font-semibold">Runway</span>
                        </div>
                        <p className="text-xl font-bold text-white">{runwayText} <span className="text-sm font-normal text-gray-500">{burnRate > 0 ? 'Left' : ''}</span></p>
                    </div>
                    <div className="flex-1 bg-white/5 p-4 rounded-2xl border border-white/5">
                        <div className="flex items-center gap-2 mb-2 text-gray-400">
                            <Zap size={16} />
                            <span className="text-xs font-semibold">Burn Rate</span>
                        </div>
                        <p className="text-xl font-bold text-white">${burnRate.toFixed(2)}<span className="text-sm font-normal text-gray-500">/hr</span></p>
                    </div>
                </div>

                {/* Actions */}
                <div className="flex gap-3 mt-6">
                    <button
                        onClick={onAddFunds}
                        className="flex-1 flex items-center justify-center gap-2 px-4 py-3 bg-[#7F84F6] hover:bg-[#6f74ea] text-white rounded-2xl transition-all font-bold text-sm shadow-soft hover:-translate-y-0.5 active:translate-y-0 whitespace-nowrap"
                    >
                        <Plus size={18} strokeWidth={2.5} /> Add Funds
                    </button>
                    <button className="flex-1 flex items-center justify-center gap-2 px-4 py-3 bg-[#2C3440] hover:bg-[#343c4a] text-white border border-[#273140] rounded-2xl transition-all font-bold text-sm hover:-translate-y-0.5 active:translate-y-0 whitespace-nowrap"
                    >
                        <ArrowUpRight size={18} strokeWidth={2.5} /> Withdraw
                    </button>
                </div>
            </div>
        </div>
    );
};

export default WalletCard;
