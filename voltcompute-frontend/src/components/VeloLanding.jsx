import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { ArrowRight, Zap, Play, Terminal, Cpu } from 'lucide-react';
import { AI_MODELS } from '../data/aiRegistry';

const VeloLanding = ({ onEnter }) => {
    const [introComplete, setIntroComplete] = useState(false);
    const [hoveredCard, setHoveredCard] = useState(null);

    // Filter top models for Bento
    const featuredModels = AI_MODELS.slice(0, 6);

    useEffect(() => {
        const timer = setTimeout(() => {
            setIntroComplete(true);
        }, 3500); // 3.5s Intro
        return () => clearTimeout(timer);
    }, []);

    const letterVariants = {
        hidden: { opacity: 0, y: 50 },
        visible: (i) => ({
            opacity: 1,
            y: 0,
            transition: {
                delay: 1.5 + (i * 0.05),
                type: "spring",
                damping: 10,
                stiffness: 100
            }
        })
    };

    const headline = "Intelligence at Velocity".split("");

    if (!introComplete) {
        return (
            <div className="fixed inset-0 z-50 bg-[#151719] flex flex-col items-center justify-center font-sans">
                <div className="relative">
                    {/* Glowing V Pulse */}
                    <div className="absolute inset-0 bg-[#7F84F6] blur-[60px] opacity-20 animate-pulse rounded-full"></div>
                    <motion.div
                        initial={{ scale: 0.8, opacity: 0 }}
                        animate={{ scale: 1, opacity: 1 }}
                        className="relative z-10 w-24 h-24 bg-gradient-to-br from-[#191C1F] to-[#2C3440] border border-[#7F84F6]/30 rounded-3xl flex items-center justify-center shadow-2xl"
                    >
                        <span className="text-5xl font-bold bg-clip-text text-transparent bg-gradient-to-tr from-white to-[#7F84F6]">V</span>
                    </motion.div>
                </div>

                <div className="mt-12 flex overflow-hidden">
                    {headline.map((char, i) => (
                        <motion.span
                            key={i}
                            custom={i}
                            variants={letterVariants}
                            initial="hidden"
                            animate="visible"
                            className="text-2xl md:text-4xl font-bold text-white tracking-tight"
                        >
                            {char === " " ? "\u00A0" : char}
                        </motion.span>
                    ))}
                </div>
            </div>
        );
    }

    return (
        <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ duration: 1 }}
            className="min-h-screen bg-[#191C1F] text-white font-sans overflow-x-hidden selection:bg-[#BFFF37] selection:text-black"
        >
            {/* Nav */}
            <nav className="fixed top-0 w-full z-40 px-8 py-6 flex justify-between items-center backdrop-blur-sm bg-[#191C1F]/50">
                <div className="flex items-center gap-3">
                    <div className="w-8 h-8 rounded-lg bg-[#7F84F6] flex items-center justify-center font-bold text-white shadow-lg shadow-[#7F84F6]/20">
                        V
                    </div>
                    <span className="font-bold tracking-tight text-lg">Velo AI</span>
                </div>
                <div className="flex gap-4">
                    <button className="text-sm font-medium text-gray-400 hover:text-white transition-colors">Docs</button>
                    <button className="text-sm font-medium text-gray-400 hover:text-white transition-colors">Pricing</button>
                    <button
                        onClick={onEnter}
                        className="bg-white text-black px-5 py-2 rounded-full font-bold text-sm hover:bg-gray-100 transition-colors shadow-lg shadow-white/5 active:scale-95"
                    >
                        Access Terminal
                    </button>
                </div>
            </nav>

            {/* Hero Section */}
            <main className="pt-32 pb-16 px-6 md:px-12 max-w-7xl mx-auto">
                <div className="text-center max-w-4xl mx-auto mb-24">
                    <motion.div
                        initial={{ opacity: 0, y: 20 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ delay: 0.2 }}
                        className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-[#BFFF37]/10 border border-[#BFFF37]/20 text-[#BFFF37] text-xs font-bold uppercase tracking-widest mb-8"
                    >
                        <Zap size={12} />
                        <span>System Online • v2.4 Active</span>
                    </motion.div>

                    <motion.h1
                        initial={{ opacity: 0, y: 30 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ delay: 0.3 }}
                        className="text-6xl md:text-8xl font-bold tracking-tighter mb-8 leading-[0.9]"
                    >
                        Intelligence at <br />
                        <span className="text-transparent bg-clip-text bg-gradient-to-r from-[#7F84F6] via-[#9d9ff7] to-white">Velocity</span>
                    </motion.h1>

                    <motion.p
                        initial={{ opacity: 0, y: 30 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ delay: 0.4 }}
                        className="text-xl text-gray-400 max-w-2xl mx-auto leading-relaxed mb-10"
                    >
                        Instant access to the world's most powerful AI models.
                        Rent compute by the minute. No subscriptions. No limits.
                    </motion.p>

                    <motion.div
                        initial={{ opacity: 0, y: 20 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ delay: 0.5 }}
                        className="flex justify-center gap-4"
                    >
                        <button
                            onClick={onEnter}
                            className="group relative px-8 py-4 bg-[#7F84F6] text-white rounded-2xl font-bold text-lg hover:bg-[#6c71e0] transition-all shadow-[0_0_40px_-5px_#7F84F6] hover:shadow-[0_0_60px_-10px_#7F84F6] active:scale-95 flex items-center gap-3 overflow-hidden"
                        >
                            <span className="relative z-10">Start Session</span>
                            <ArrowRight className="relative z-10 group-hover:translate-x-1 transition-transform" />
                            <div className="absolute inset-0 bg-gradient-to-r from-transparent via-white/20 to-transparent skew-x-12 translate-x-[-200%] group-hover:animate-shine"></div>
                        </button>

                        <button className="px-8 py-4 bg-[#2C3440] text-gray-300 rounded-2xl font-bold text-lg hover:bg-[#363f4d] hover:text-white transition-all flex items-center gap-3 border border-white/5">
                            <Terminal size={20} />
                            <span>API Docs</span>
                        </button>
                    </motion.div>
                </div>

                {/* 3D Bento Grid */}
                <div className="grid grid-cols-1 md:grid-cols-3 gap-6 auto-rows-[240px]">
                    {featuredModels.map((model, idx) => (
                        <motion.div
                            key={model.id}
                            initial={{ opacity: 0, y: 50 }}
                            animate={{ opacity: 1, y: 0 }}
                            whileHover={{ scale: 1.02, rotateX: 2, rotateY: 2, zIndex: 10 }}
                            transition={{ delay: 0.6 + (idx * 0.1) }}
                            onHoverStart={() => setHoveredCard(model.id)}
                            onHoverEnd={() => setHoveredCard(null)}
                            className={`
                                group relative p-8 rounded-3xl bg-[#1D2126] border border-white/5 overflow-hidden cursor-pointer
                                ${idx === 0 || idx === 3 ? 'md:col-span-2' : ''}
                                transition-colors hover:border-[#7F84F6]/30
                            `}
                        >
                            {/* Hover Gradient */}
                            <div className="absolute inset-0 bg-gradient-to-br from-[#7F84F6]/5 to-transparent opacity-0 group-hover:opacity-100 transition-opacity"></div>

                            <div className="relative z-10 h-full flex flex-col justify-between">
                                <div className="flex justify-between items-start">
                                    <div className="w-12 h-12 rounded-2xl bg-[#2C3440] flex items-center justify-center border border-white/5 group-hover:border-[#7F84F6]/50 transition-colors">
                                        <Cpu size={24} className="text-gray-400 group-hover:text-[#7F84F6] transition-colors" />
                                    </div>
                                    <div className="px-3 py-1 rounded-full bg-white/5 border border-white/10 text-xs font-bold text-gray-400 group-hover:text-white transition-colors">
                                        Active
                                    </div>
                                </div>

                                <div>
                                    <h3 className="text-2xl font-bold text-white mb-2">{model.name}</h3>
                                    <p className="text-sm text-gray-500 line-clamp-2">{model.provider} • High Performance</p>
                                </div>

                                <div className="absolute bottom-6 right-6 opacity-0 group-hover:opacity-100 transform translate-y-4 group-hover:translate-y-0 transition-all duration-300">
                                    <div className="w-10 h-10 rounded-full bg-[#BFFF37] flex items-center justify-center text-black">
                                        <ArrowRight size={20} />
                                    </div>
                                </div>
                            </div>
                        </motion.div>
                    ))}
                </div>
            </main>
        </motion.div>
    );
};

export default VeloLanding;
