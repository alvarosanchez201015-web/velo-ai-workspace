import React, { useState } from 'react';
import { motion } from 'framer-motion';
import { Layers, Zap, Clock, Star, Lock, Sparkles, Bell, TrendingUp, Trophy } from 'lucide-react';
import { AI_MODELS } from '../data/aiRegistry';

const AIMarketplace = ({ onRent, currency = '$', rate = 1 }) => {
    const [loadingId, setLoadingId] = useState(null);

    const activeModels = (AI_MODELS || []).filter(m => m.isEnabled);
    const inactiveModels = (AI_MODELS || []).filter(m => !m.isEnabled);

    // Score based on Intelligence / Price Ratio
    const calculateValueScore = (pricePerMin, intelligence) => {
        if (!pricePerMin || pricePerMin <= 0) return 0;
        // Normalize price to hourly for a relatable score, or just use a multiplier
        // Using (Intelligence^2) / (PricePerMinute * 1000) for a readable score
        // Example: 99^2 / (0.08 * 1000) = 9801 / 80 = 122
        // Let's try simple: Intelligence / (PricePerMinute * 100)
        // 99 / 8 = 12. 
        // Let's stick to the previous logic but adapted: Intelligence / (Price per Hour approx)
        const pricePerHour = pricePerMin * 60;
        return (intelligence / pricePerHour) * 5; // Multiplier to boost score to 0-100 range approx
    };

    const handleRent = async (model) => {
        if (!model.isEnabled) return;
        setLoadingId(model.id);

        // Simulate Network Delay & then call parent handler
        setTimeout(() => {
            onRent(model);
            setLoadingId(null);
        }, 1000);
    };

    const ModelCard = ({ model }) => {
        const isEnabled = model.isEnabled;
        // Calculate Value Score
        const valueScore = model.intelligence / (model.pricePerMinute * 1000) * 100 || 0;
        // Let's just use raw intelligence for the visual badge logic mostly

        const isElite = model.intelligence > 95;
        const isBestVal = model.resourceBadge === 'Best Value' || (model.intelligence > 90 && model.pricePerMinute < 0.05);

        // Currency Conversion for Display
        const displayPrice = (model.pricePerMinute * rate).toFixed(2);

        // Display Score (just use Intelligence relative to price vaguely, or just raw Intel)
        // The user liked the "Score" field. Let's make it looks nice.
        const displayScore = (model.intelligence / (model.pricePerMinute * 100)).toFixed(2);

        return (
            <motion.div
                whileHover={isEnabled ? { y: -5 } : {}}
                className={`relative group overflow-hidden rounded-3xl border p-5 flex flex-col justify-between h-[300px] transition-all duration-500
                    ${isEnabled
                        ? 'bg-[#22282F] border-[#273140] hover:border-[#7F84F6]/50 shadow-lg'
                        : 'bg-[#191C1F]/40 border-white/5 grayscale opacity-50 backdrop-blur-md hover:opacity-75'
                    }`}
            >
                {/* Active Background Glow */}
                {isEnabled && (
                    <div className={`absolute top-0 right-0 w-40 h-40 bg-gradient-to-br ${model.color} opacity-10 blur-[60px] rounded-full group-hover:opacity-25 transition-opacity duration-500`}></div>
                )}

                <div className="relative z-10">
                    <div className="flex justify-between items-start mb-5">
                        <div className={`w-14 h-14 rounded-2xl flex items-center justify-center shadow-lg overflow-hidden ${model.logo ? 'bg-white p-2' : `bg-gradient-to-br ${model.color} text-white font-bold text-2xl`}`}>
                            {model.logo ? (
                                <img
                                    src={model.logo}
                                    alt={model.name}
                                    className="w-full h-full object-contain"
                                    onError={(e) => {
                                        e.target.style.display = 'none';
                                        e.target.parentNode.className = `w-14 h-14 rounded-2xl flex items-center justify-center shadow-lg overflow-hidden bg-gradient-to-br ${model.color} text-white font-bold text-2xl`;
                                        e.target.parentNode.innerText = model.name.charAt(0);
                                    }}
                                />
                            ) : (
                                model.name.charAt(0)
                            )}
                        </div>
                        {isEnabled ? (
                            <div className={`text-[10px] uppercase font-bold px-3 py-1.5 rounded-full flex items-center gap-1 border shadow-sm
                                ${isElite
                                    ? 'bg-[#BFFF37]/10 text-[#BFFF37] border-[#BFFF37]/20 shadow-[0_0_10px_rgba(191,255,55,0.2)]'
                                    : isBestVal
                                        ? 'bg-[#BFFF37]/10 text-[#BFFF37] border-[#BFFF37]/20'
                                        : 'bg-slate-800 text-slate-300 border-white/10'
                                }`}>
                                {isElite ? <Trophy size={10} /> : isBestVal ? <Sparkles size={10} /> : <TrendingUp size={10} />}
                                {isElite ? 'Elite Value' : isBestVal ? 'Best Val' : 'Standard'}
                            </div>
                        ) : (
                            <div className="bg-white/5 text-gray-400 text-[10px] uppercase font-bold px-3 py-1.5 rounded-full flex items-center gap-1 border border-white/5 backdrop-blur-md">
                                <Lock size={10} /> Locked
                            </div>
                        )}
                    </div>

                    <h3 className="text-white font-bold text-lg leading-tight mb-1 truncate">{model.name}</h3>
                    <div className="flex items-center gap-2 text-xs font-medium uppercase tracking-wider text-gray-500">
                        <span>{model.provider}</span>
                        <span className="w-1 h-1 rounded-full bg-gray-600"></span>
                        <span>{model.type}</span>
                    </div>
                </div>

                <div className="relative z-10 pt-5 border-t border-white/5">
                    <div className="flex justify-between items-end mb-4">
                        {isEnabled ? (
                            <>
                                <div>
                                    <div className="flex items-baseline gap-1">
                                        <span className="text-white font-bold text-2xl tracking-tight">{currency}{displayPrice}</span>
                                        <span className="text-gray-500 text-xs font-medium">/min</span>
                                    </div>
                                    <div className="flex flex-col mt-1">
                                        <span className="text-[10px] text-gray-500 font-mono flex items-center gap-1">
                                            Intel: <span className="text-white">{model.intelligence}</span>
                                        </span>
                                        {/* Optional: Score Display - or remove if not relevant for this dataset */}
                                        {/* <span className="text-[10px] text-gray-500 font-mono flex items-center gap-1">
                                            Score: <span className={isElite || isBestVal ? 'text-[#BFFF37]' : 'text-gray-300'}>{displayScore}</span>
                                        </span> */}
                                    </div>
                                </div>
                            </>
                        ) : (
                            <div>
                                <div className="text-gray-500 text-xs font-bold tracking-widest uppercase mb-1">Coming Soon</div>
                                <div className="text-[10px] text-gray-600 font-mono">Target: {currency}{displayPrice}/min</div>
                            </div>
                        )}
                    </div>

                    <button
                        onClick={() => handleRent(model)}
                        disabled={!isEnabled || loadingId === model.id}
                        className={`w-full py-3.5 rounded-2xl text-xs font-bold transition-all duration-300 active:scale-[0.98] flex items-center justify-center gap-2
                            ${isEnabled
                                ? 'bg-[#7F84F6] hover:bg-[#6c71e0] text-white shadow-[#7F84F6]/20 shadow-lg hover:shadow-[#7F84F6]/40'
                                : 'bg-white/5 border border-white/5 text-gray-400 hover:bg-white/10 cursor-not-allowed'
                            }`}
                    >
                        {loadingId === model.id ? (
                            <span className="animate-pulse">Deploying...</span>
                        ) : isEnabled ? (
                            <>Deploy <Zap size={14} /></>
                        ) : (
                            'COMING SOON'
                        )}
                    </button>
                </div>
            </motion.div>
        );
    };

    return (
        <div className="space-y-12 animate-fade-in-up pb-20">
            {/* Header */}
            <div className="flex items-center justify-between">
                <div>
                    <h2 className="text-2xl font-bold text-white flex items-center gap-2">Intelligence Hub <Sparkles className="text-[#BFFF37]" size={20} /></h2>
                    <p className="text-gray-400 text-sm mt-1">Deploy high-performance AI models ranked by intelligence-to-price ratio.</p>
                </div>
                <div className="bg-[#22282F] px-5 py-2.5 rounded-full border border-white/5 flex items-center gap-3">
                    <span className="text-white text-xs font-bold flex items-center gap-2">
                        <div className="w-2 h-2 rounded-full bg-[#BFFF37] animate-pulse"></div>
                        {activeModels.length} Active
                    </span>
                    <span className="text-gray-700">|</span>
                    <span className="text-gray-500 text-xs font-medium">
                        {inactiveModels.length} Pipeline
                    </span>
                </div>
            </div>

            {/* Active Models */}
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-5 gap-6">
                {activeModels.map((model) => (
                    <ModelCard key={model.id} model={model} />
                ))}
            </div>

            {/* Inactive Models (Glassmorphism) */}
            <div className="space-y-6 pt-8">
                <div className="flex items-center gap-4">
                    <h3 className="text-lg font-bold text-white/40 uppercase tracking-widest">Future Pipeline</h3>
                    <div className="h-[1px] flex-1 bg-gradient-to-r from-white/10 to-transparent"></div>
                </div>
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-5 gap-6">
                    {inactiveModels.map((model) => (
                        <ModelCard key={model.id} model={model} />
                    ))}
                </div>
            </div>
        </div>
    );
};

export default AIMarketplace;
