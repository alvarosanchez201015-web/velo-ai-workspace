
import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Activity, Zap, Cpu, Box, Command, ArrowRight, Grid, Disc } from 'lucide-react';

const VeloLanding = ({ onNavigate, onGetStarted }) => {
    const [loading, setLoading] = useState(true);
    const [mousePosition, setMousePosition] = useState({ x: 0, y: 0 });

    useEffect(() => {
        // Mock loading sequence
        const timer = setTimeout(() => {
            setLoading(false);
        }, 2200);

        const handleMouseMove = (e) => {
            setMousePosition({
                x: (e.clientX / window.innerWidth) * 2 - 1,
                y: (e.clientY / window.innerHeight) * 2 - 1
            });
        };

        window.addEventListener('mousemove', handleMouseMove);
        return () => {
            clearTimeout(timer);
            window.removeEventListener('mousemove', handleMouseMove);
        };
    }, []);

    // Intro Animation Variants
    const containerVariants = {
        hidden: { opacity: 0 },
        visible: {
            opacity: 1,
            transition: { staggerChildren: 0.1, delayChildren: 0.3 }
        },
        exit: { opacity: 0, transition: { duration: 0.5 } }
    };

    const itemVariants = {
        hidden: { y: 20, opacity: 0 },
        visible: {
            y: 0,
            opacity: 1,
            transition: { type: "spring", stiffness: 100, damping: 10 }
        }
    };

    if (loading) {
        return (
            <div className="fixed inset-0 bg-[#0A0C0F] flex items-center justify-center z-50">
                <motion.div
                    initial={{ scale: 0.5, opacity: 0 }}
                    animate={{
                        scale: [0.5, 1.2, 1],
                        opacity: [0, 1, 1],
                        filter: ["blur(10px)", "blur(0px)"]
                    }}
                    transition={{ duration: 1.5, times: [0, 0.6, 1], ease: "anticipate" }}
                    className="relative"
                >
                    <div className="w-24 h-24 rounded-3xl bg-[#BFFF37] flex items-center justify-center shadow-[0_0_100px_rgba(191,255,55,0.3)]">
                        <span className="text-black font-bold text-5xl tracking-tighter">V</span>
                    </div>
                    {/* Heartbeat Rings */}
                    <motion.div
                        initial={{ scale: 1, opacity: 0.5 }}
                        animate={{ scale: 2.5, opacity: 0 }}
                        transition={{ duration: 1.5, repeat: Infinity, repeatDelay: 0.2 }}
                        className="absolute inset-0 rounded-3xl border border-[#BFFF37]"
                    />
                    <motion.div
                        initial={{ scale: 1, opacity: 0.3 }}
                        animate={{ scale: 3.5, opacity: 0 }}
                        transition={{ duration: 1.5, repeat: Infinity, repeatDelay: 0.4 }}
                        className="absolute inset-0 rounded-3xl border border-[#BFFF37]"
                    />
                </motion.div>
            </div>
        );
    }

    return (
        <div className="min-h-screen bg-[#0A0C0F] text-white overflow-hidden font-sans selection:bg-[#BFFF37]/30">
            {/* Ambient Background */}
            <div className="fixed inset-0 z-0 pointer-events-none">
                <motion.div
                    animate={{
                        x: mousePosition.x * -20,
                        y: mousePosition.y * -20
                    }}
                    className="absolute top-[-10%] right-[-10%] w-[800px] h-[800px] bg-blue-500/10 rounded-full blur-[120px]"
                />
                <motion.div
                    animate={{
                        x: mousePosition.x * 20,
                        y: mousePosition.y * 20
                    }}
                    className="absolute bottom-[-10%] left-[-10%] w-[600px] h-[600px] bg-[#BFFF37]/5 rounded-full blur-[100px]"
                />
            </div>

            {/* Navigation */}
            <nav className="relative z-10 px-8 py-6 flex justify-between items-center max-w-7xl mx-auto">
                <div className="flex items-center gap-3">
                    <div className="w-8 h-8 bg-[#BFFF37] rounded-lg flex items-center justify-center">
                        <span className="text-black font-bold text-lg">V</span>
                    </div>
                    <span className="font-semibold text-lg tracking-tight">VELO AI</span>
                </div>
                <div className="flex items-center gap-6 text-sm font-medium text-gray-400">
                    <button onClick={() => onNavigate('features')} className="hover:text-white cursor-pointer transition-colors bg-transparent border-none">Intelligence</button>
                    <button onClick={() => onNavigate('models')} className="hover:text-white cursor-pointer transition-colors bg-transparent border-none">Models</button>
                    <button onClick={() => onNavigate('pricing')} className="hover:text-white cursor-pointer transition-colors bg-transparent border-none">Pricing</button>
                    <button
                        onClick={onGetStarted}
                        className="px-5 py-2 rounded-xl bg-white/5 border border-white/10 text-white hover:bg-white/10 transition-all"
                    >
                        Log In
                    </button>
                </div>
            </nav>

            {/* Hero Section */}
            <main className="relative z-10 max-w-7xl mx-auto px-6 pt-20 pb-32 grid grid-cols-1 lg:grid-cols-2 gap-16 items-center">

                {/* Text Content */}
                <motion.div
                    variants={containerVariants}
                    initial="hidden"
                    animate="visible"
                    className="space-y-8"
                >
                    <motion.div variants={itemVariants} className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-[#BFFF37]/10 border border-[#BFFF37]/20 text-[#BFFF37] text-xs font-bold uppercase tracking-widest">
                        <Activity size={14} />
                        <span>System Operational</span>
                    </motion.div>

                    <motion.h1 variants={itemVariants} className="text-7xl lg:text-8xl font-bold tracking-tighter leading-[0.9]">
                        Compute <br />
                        <span className="text-transparent bg-clip-text bg-gradient-to-r from-white to-gray-500">Without</span> <br />
                        Limits.
                    </motion.h1>

                    <motion.p variants={itemVariants} className="text-xl text-gray-400 max-w-md leading-relaxed">
                        Access a fleet of H100s, A100s, and premium AI models instantly. No subscriptions. Pay only for the minutes you process.
                    </motion.p>

                    <motion.div variants={itemVariants} className="flex flex-col sm:flex-row gap-4 pt-4">
                        <button
                            onClick={onGetStarted}
                            className="group relative px-8 py-4 bg-[#BFFF37] text-black font-bold text-lg rounded-2xl overflow-hidden active:scale-95 transition-all"
                        >
                            <span className="relative z-10 flex items-center gap-2">
                                Initialize Workspace
                                <ArrowRight size={20} className="group-hover:translate-x-1 transition-transform" />
                            </span>
                            <div className="absolute inset-0 bg-white/20 translate-y-full group-hover:translate-y-0 transition-transform duration-300 ease-out" />
                        </button>

                        <button className="px-8 py-4 rounded-2xl bg-white/5 border border-white/10 text-white font-semibold hover:bg-white/10 transition-all flex items-center gap-2">
                            <Command size={20} className="text-gray-400" />
                            <span>View Docs</span>
                        </button>
                    </motion.div>

                    {/* Stats */}
                    <motion.div variants={itemVariants} className="pt-12 grid grid-cols-3 gap-8 border-t border-white/10">
                        <div>
                            <div className="text-3xl font-mono font-light text-white">$0.05</div>
                            <div className="text-xs text-gray-500 uppercase tracking-widest mt-1">Per Minute</div>
                        </div>
                        <div>
                            <div className="text-3xl font-mono font-light text-white">40ms</div>
                            <div className="text-xs text-gray-500 uppercase tracking-widest mt-1">Latency</div>
                        </div>
                        <div>
                            <div className="text-3xl font-mono font-light text-white">15+</div>
                            <div className="text-xs text-gray-500 uppercase tracking-widest mt-1">Models</div>
                        </div>
                    </motion.div>
                </motion.div>

                {/* 3D Bento Grid (Visual) */}
                <motion.div
                    initial={{ opacity: 0, scale: 0.9, rotateX: 10, rotateY: 10 }}
                    animate={{ opacity: 1, scale: 1, rotateX: 0, rotateY: 0 }}
                    transition={{ duration: 1.5, ease: "easeOut" }}
                    className="relative h-[600px] w-full perspective-1000 hidden lg:block"
                >
                    <div className="absolute inset-0 grid grid-cols-2 gap-4 auto-rows-[200px] p-8 transform rotate-6 hover:rotate-0 transition-transform duration-700 ease-out">

                        {/* Card 1: GPT-4o */}
                        <motion.div
                            whileHover={{ scale: 1.02, z: 20 }}
                            className="bg-[#191C1F]/80 backdrop-blur-xl border border-white/10 rounded-3xl p-6 flex flex-col justify-between shadow-2xl relative overflow-hidden group"
                        >
                            <div className="absolute top-0 right-0 p-4 opacity-50 group-hover:opacity-100 transition-opacity">
                                <Cpu size={24} className="text-[#BFFF37]" />
                            </div>
                            <div>
                                <h3 className="text-2xl font-bold">GPT-4o</h3>
                                <p className="text-gray-400 text-sm mt-1">Omni-modal Intelligence</p>
                            </div>
                            <div className="w-full h-1 bg-white/10 rounded-full overflow-hidden">
                                <motion.div
                                    className="h-full bg-[#BFFF37]"
                                    animate={{ width: ["0%", "100%", "0%"] }}
                                    transition={{ duration: 3, repeat: Infinity, ease: "linear" }}
                                />
                            </div>
                        </motion.div>

                        {/* Card 2: Claude 3.5 */}
                        <motion.div
                            whileHover={{ scale: 1.02, z: 20 }}
                            className="bg-[#191C1F]/80 backdrop-blur-xl border border-white/10 rounded-3xl p-6 flex flex-col justify-between shadow-2xl row-span-2 relative overflow-hidden group"
                        >
                            <div className="absolute inset-0 bg-gradient-to-b from-transparent to-[#9539F2]/10" />
                            <div className="relative z-10">
                                <div className="w-12 h-12 rounded-xl bg-[#9539F2]/20 flex items-center justify-center mb-4 text-[#9539F2]">
                                    <Zap size={24} />
                                </div>
                                <h3 className="text-2xl font-bold">Claude 3.5</h3>
                                <div className="flex flex-wrap gap-2 mt-3">
                                    <span className="px-2 py-1 rounded-md bg-white/5 text-xs">Reasoning</span>
                                    <span className="px-2 py-1 rounded-md bg-white/5 text-xs">Coding</span>
                                    <span className="px-2 py-1 rounded-md bg-white/5 text-xs">Creative</span>
                                </div>
                            </div>
                            <div className="relative z-10 mt-auto">
                                <div className="text-4xl font-bold text-white">99.8%</div>
                                <div className="text-sm text-gray-500">Benchmark Accuracy</div>
                            </div>
                        </motion.div>

                        {/* Card 3: Video Gen */}
                        <motion.div
                            whileHover={{ scale: 1.02, z: 20 }}
                            className="bg-white text-black rounded-3xl p-6 flex flex-col justify-between shadow-2xl relative overflow-hidden group"
                        >
                            <div className="relative z-10">
                                <div className="flex justify-between items-start">
                                    <h3 className="text-2xl font-bold">Luma Dream</h3>
                                    <Disc className="animate-spin-slow" />
                                </div>
                                <p className="text-black/60 text-sm mt-1">Video Generation</p>
                            </div>
                            <div className="relative h-20 w-full bg-black/5 rounded-xl overflow-hidden mt-4">
                                <div className="absolute inset-0 flex items-center justify-center text-xs font-mono opacity-50">
                                    RENDERING PREVIEW...
                                </div>
                            </div>
                        </motion.div>

                        {/* Card 4: Stats */}
                        <motion.div
                            whileHover={{ scale: 1.02, z: 20 }}
                            className="bg-[#191C1F]/80 backdrop-blur-xl border border-white/10 rounded-3xl p-6 flex items-center justify-center shadow-2xl"
                        >
                            <div className="text-center">
                                <div className="text-[#BFFF37] mb-2 flex justify-center"><Box size={32} /></div>
                                <div className="text-lg font-bold">Instant Deploy</div>
                                <div className="text-xs text-gray-500 mt-1">No Cold Starts</div>
                            </div>
                        </motion.div>

                    </div>
                </motion.div>
            </main>
        </div>
    );
};

export default VeloLanding;
