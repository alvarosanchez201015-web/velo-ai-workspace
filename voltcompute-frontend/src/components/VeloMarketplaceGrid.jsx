
import React, { useState } from 'react';
import { motion } from 'framer-motion';
import { Zap, Lock, Info, AlertTriangle, PlayCircle, Image as ImageIcon, Music, Code } from 'lucide-react';
import { AI_MODELS } from '../data/aiRegistry';

const VeloMarketplaceGrid = ({ onDeploy, currency = '$', rate = 1, walletBalance = 20.00 }) => {

    // Helper for Type Icons
    const getTypeIcon = (type) => {
        switch (type) {
            case 'Video': return <PlayCircle size={14} className="text-pink-400" />;
            case 'Image': return <ImageIcon size={14} className="text-purple-400" />;
            case 'Audio': return <Music size={14} className="text-red-400" />;
            case 'Real-time': return <Zap size={14} className="text-yellow-400" />;
            default: return <Code size={14} className="text-blue-400" />;
        }
    };

    return (
        <div className="space-y-8 pb-20 animate-fade-in-up">

            {/* Header with Wallet Balance */}
            <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
                <div>
                    <h2 className="text-2xl font-bold text-white tracking-tight">Intelligence Marketplace</h2>
                    <p className="text-gray-400 text-sm mt-1">Deploy 2026 Elite Models. Minute-based leasing.</p>
                </div>

                <div className="flex items-center gap-4">
                    <div className="bg-[#22282F] px-5 py-3 rounded-2xl border border-white/5 flex items-center gap-3 shadow-lg">
                        <div className="text-right">
                            <div className="text-[10px] text-gray-500 font-bold uppercase tracking-wider">Wallet Balance</div>
                            <div className="text-white font-mono font-bold text-xl leading-none">
                                {currency}{(walletBalance * rate).toFixed(2)}
                            </div>
                        </div>
                        <div className="w-10 h-10 rounded-xl bg-[#2C3440] flex items-center justify-center border border-white/5 text-gray-400">
                            <Zap size={20} className={walletBalance > 5 ? "text-[#BFFF37]" : "text-yellow-500"} />
                        </div>
                    </div>
                </div>
            </div>

            {/* Grid */}
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
                {AI_MODELS.map((model) => (
                    <div
                        key={model.id}
                        className={`group relative border rounded-3xl p-6 transition-all duration-300 flex flex-col justify-between h-[340px]
                            ${model.isEnabled
                                ? 'bg-[#191C1F] border-[#273140] hover:border-[#7F84F6]/50 hover:shadow-2xl hover:bg-[#1E2226]'
                                : 'bg-[#141619] border-[#1F252E] opacity-70 cursor-not-allowed'
                            }`}
                    >
                        {/* Glow Effect (Only if Enabled) */}
                        {model.isEnabled && (
                            <div className={`absolute top-0 right-0 w-32 h-32 bg-gradient-to-br ${model.color} opacity-0 group-hover:opacity-10 blur-[50px] rounded-full transition-opacity duration-500 pointer-events-none`} />
                        )}

                        <div>
                            {/* Card Header */}
                            <div className="flex justify-between items-start mb-4">
                                {/* Logo Container */}
                                <div className={`w-12 h-12 rounded-full flex items-center justify-center shadow-lg relative z-10 overflow-hidden ring-2 
                                    ${model.isEnabled ? 'bg-white ring-white/10' : 'bg-[#2C3440] ring-[#1F252E] opacity-50'}`}>
                                    {model.logo ? (
                                        <img src={model.logo} alt={model.name} className={`w-8 h-8 object-contain ${!model.isEnabled && 'grayscale contrast-50'}`} />
                                    ) : (
                                        <span className="text-xl font-bold text-gray-500">{model.name.charAt(0)}</span>
                                    )}
                                </div>

                                {/* Resource Badge or Lock */}
                                <div className={`px-3 py-1.5 rounded-lg border flex items-center gap-2
                                    ${model.isEnabled
                                        ? 'bg-[#2C3440]/80 border-white/5'
                                        : 'bg-[#1F252E] border-transparent'}`}>

                                    {model.isEnabled ? (
                                        <>
                                            {getTypeIcon(model.type)}
                                            <span className="text-[10px] font-mono font-bold text-gray-300 uppercase tracking-wide">
                                                {model.resourceBadge}
                                            </span>
                                        </>
                                    ) : (
                                        <>
                                            <Lock size={12} className="text-gray-600" />
                                            <span className="text-[10px] font-mono font-bold text-gray-600 uppercase tracking-wide">
                                                Coming Soon
                                            </span>
                                        </>
                                    )}
                                </div>
                            </div>

                            {/* Info */}
                            <h3 className={`font-bold text-lg mb-1 transition-colors ${model.isEnabled ? 'text-white group-hover:text-[#7F84F6]' : 'text-gray-500'}`}>
                                {model.name}
                            </h3>
                            <div className="flex items-center gap-2 text-xs text-gray-600 font-medium mb-3">
                                <span>{model.provider}</span>
                                <span className="w-1 h-1 bg-gray-700 rounded-full" />
                                <span>{model.type}</span>
                            </div>

                            <p className="text-gray-500 text-xs leading-relaxed line-clamp-2">
                                {model.description}
                            </p>
                        </div>

                        {/* Footer */}
                        <div className={`mt-4 pt-4 border-t ${model.isEnabled ? 'border-white/5' : 'border-[#1F252E]'}`}>
                            <div className="flex justify-between items-end mb-4">
                                <div>
                                    <div className="text-[10px] text-gray-600 uppercase font-bold tracking-wider mb-0.5">Lease Price</div>
                                    <div className="flex items-baseline gap-1">
                                        <span className={`font-bold text-xl ${model.isEnabled ? 'text-white' : 'text-gray-600'}`}>
                                            {model.isEnabled ? `${currency}${model.pricePerMinute.toFixed(2)}` : '---'}
                                        </span>
                                        {model.isEnabled && <span className="text-gray-600 text-xs">/min</span>}
                                    </div>
                                </div>

                                {/* Intelligence Score Circle */}
                                <div className="relative w-10 h-10 flex items-center justify-center">
                                    <svg className="absolute inset-0 w-full h-full -rotate-90">
                                        <circle cx="20" cy="20" r="16" stroke={model.isEnabled ? "#2C3440" : "#1F252E"} strokeWidth="3" fill="none" />
                                        {model.isEnabled && (
                                            <circle
                                                cx="20" cy="20" r="16"
                                                stroke={model.intelligence > 95 ? "#BFFF37" : "#7F84F6"}
                                                strokeWidth="3"
                                                fill="none"
                                                strokeDasharray="100"
                                                strokeDashoffset={100 - model.intelligence}
                                                strokeLinecap="round"
                                            />
                                        )}
                                    </svg>
                                    <span className={`text-[10px] font-bold relative z-10 ${model.isEnabled ? 'text-white' : 'text-gray-600'}`}>
                                        {model.isEnabled ? model.intelligence : '-'}
                                    </span>
                                </div>
                            </div>

                            <button
                                onClick={() => model.isEnabled && onDeploy(model)}
                                disabled={!model.isEnabled}
                                className={`w-full py-3 text-xs font-bold rounded-xl transition-all flex items-center justify-center gap-2
                                    ${model.isEnabled
                                        ? 'bg-[#7F84F6] hover:bg-[#6c71e0] text-white active:scale-[0.98] shadow-lg shadow-[#7F84F6]/20'
                                        : 'bg-[#1F252E] text-gray-600 cursor-not-allowed'}`}
                            >
                                {model.isEnabled ? (
                                    <>Deploy <Zap size={14} /></>
                                ) : (
                                    <>Locked <Lock size={12} /></>
                                )}
                            </button>
                        </div>

                    </div>
                ))}
            </div>
        </div>
    );
};

export default VeloMarketplaceGrid;
