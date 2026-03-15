import React from 'react';
import { motion } from 'framer-motion';
import LandingNav from './LandingNav';
import GlobalNetworkMap from './GlobalNetworkMap';
import { ArrowRight, CheckCircle, Zap, Shield, Cpu, Globe, Server, Network } from 'lucide-react';

const FeaturesPage = ({ onNavigate, onGetStarted }) => {
    return (
        <div className="min-h-screen bg-[#191C1F] text-white font-sans selection:bg-[#7F84F6] selection:text-white overflow-x-hidden">
            <LandingNav onNavigate={onNavigate} onGetStarted={onGetStarted} activePage="features" />

            {/* Header */}
            <div className="pt-32 pb-16 px-6 max-w-7xl mx-auto text-center">
                <motion.h1
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    className="text-5xl md:text-7xl font-bold mb-6 tracking-tight"
                >
                    The Velo <span className="text-[#7F84F6]">Global Network</span>
                </motion.h1>
                <motion.p
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: 0.1 }}
                    className="text-xl text-gray-400 max-w-2xl mx-auto"
                >
                    Connect to the world's most powerful AI instantly. No setup, no latency, just intelligence.
                </motion.p>
            </div>

            {/* Architecture Visualization (The "Diagram") */}
            <div className="max-w-6xl mx-auto px-6 mb-32">
                <div className="relative bg-[#0F1113] border border-white/5 rounded-[32px] p-8 md:p-16 overflow-hidden">
                    <div className="absolute inset-0 bg-[url('https://grainy-gradients.vercel.app/noise.svg')] opacity-10"></div>

                    {/* Animated Connection Lines (SVG) */}
                    <div className="absolute inset-0 pointer-events-none">
                        <svg className="w-full h-full">
                            <defs>
                                <linearGradient id="line-gradient" x1="0" y1="0" x2="1" y2="0">
                                    <stop offset="0%" stopColor="#7F84F6" stopOpacity="0" />
                                    <stop offset="50%" stopColor="#7F84F6" stopOpacity="0.5" />
                                    <stop offset="100%" stopColor="#7F84F6" stopOpacity="0" />
                                </linearGradient>
                            </defs>
                            {/* Horizontal Flow Line */}
                            <motion.path
                                d="M0,50% L100%,50%"
                                stroke="url(#line-gradient)"
                                strokeWidth="2"
                                fill="none"
                                animate={{ strokeDasharray: ["0,1000", "1000,0"] }}
                                transition={{ duration: 3, repeat: Infinity, ease: "linear" }}
                            />
                        </svg>
                    </div>

                    <div className="relative z-10 grid grid-cols-1 md:grid-cols-3 gap-8 items-center text-center">
                        {/* Client Node */}
                        <div className="flex flex-col items-center">
                            <div className="w-20 h-20 rounded-2xl bg-[#22282F] border border-white/10 flex items-center justify-center mb-4">
                                <div className="w-10 h-10 rounded-full bg-blue-500/20 flex items-center justify-center">
                                    <span className="text-blue-500 font-bold">You</span>
                                </div>
                            </div>
                            <h3 className="text-lg font-bold">Your Device</h3>
                            <p className="text-xs text-gray-500">Any Browser</p>
                        </div>

                        {/* Velo Core */}
                        <div className="flex flex-col items-center relative">
                            <div className="w-32 h-32 rounded-full bg-[#7F84F6]/10 border border-[#7F84F6] flex items-center justify-center mb-4 shadow-[0_0_50px_rgba(127,132,246,0.3)] backdrop-blur-sm">
                                <Globe size={64} className="text-[#7F84F6] animate-pulse" />
                            </div>
                            <h3 className="text-xl font-bold text-[#7F84F6]">Velo Cloud</h3>
                            <p className="text-xs text-gray-500">Instant Access • Secure</p>
                        </div>

                        {/* Provider Node */}
                        <div className="flex flex-col items-center">
                            <div className="flex gap-2 mb-4">
                                <div className="w-16 h-16 rounded-2xl bg-gradient-to-br from-green-500/20 to-green-900/20 border border-green-500/30 flex items-center justify-center">
                                    <span className="font-bold text-green-500 text-xs">OpenAI</span>
                                </div>
                                <div className="w-16 h-16 rounded-2xl bg-gradient-to-br from-orange-500/20 to-orange-900/20 border border-orange-500/30 flex items-center justify-center">
                                    <span className="font-bold text-orange-500 text-xs">Claude</span>
                                </div>
                            </div>
                            <h3 className="text-lg font-bold">Intelligence</h3>
                            <p className="text-xs text-gray-500">All Top Models</p>
                        </div>
                    </div>
                </div>
            </div>

            {/* Bento Grid Features */}
            <div className="max-w-7xl mx-auto px-6 pb-32">
                <div className="grid grid-cols-1 md:grid-cols-6 lg:grid-cols-6 gap-6 auto-rows-[minmax(180px,auto)]">

                    {/* Main Feature - Large */}
                    <motion.div
                        whileHover={{ y: -5 }}
                        className="md:col-span-4 p-8 rounded-[32px] bg-[#22282F] border border-white/5 relative overflow-hidden group"
                    >
                        <div className="relative z-10">
                            <div className="w-12 h-12 rounded-xl bg-[#7F84F6] flex items-center justify-center mb-6">
                                <Zap className="text-white" />
                            </div>
                            <h3 className="text-2xl font-bold mb-2">Micro-Leasing Engine</h3>
                            <p className="text-gray-400 max-w-sm">We broke the monthly subscription model. Rent compute for 1 minute, 1 hour, or 1 day. Unused time is refunded automatically.</p>
                        </div>
                        <div className="absolute right-0 bottom-0 top-0 w-1/3 bg-gradient-to-l from-[#7F84F6]/10 to-transparent pointer-events-none"></div>
                    </motion.div>

                    {/* Secondary Feature - Tall */}
                    <motion.div
                        whileHover={{ y: -5 }}
                        className="md:col-span-2 md:row-span-2 p-8 rounded-[32px] bg-[#1d2126] border border-white/5 flex flex-col justify-end relative overflow-hidden group"
                    >
                        <div className="absolute top-0 right-0 p-8 opacity-20 group-hover:opacity-40 transition-opacity">
                            <Network size={120} />
                        </div>
                        <h3 className="text-2xl font-bold mb-2">Global Edge Mesh</h3>
                        <p className="text-gray-400">Nodes in NYC, London, Tokyo, and Singapore ensure compliance and speed.</p>
                    </motion.div>

                    {/* Third Feature - Medium */}
                    <motion.div
                        whileHover={{ y: -5 }}
                        className="md:col-span-2 p-8 rounded-[32px] bg-[#1d2126] border border-white/5"
                    >
                        <Shield className="text-[#7F84F6] mb-4" size={32} />
                        <h3 className="text-xl font-bold mb-2">Zero-Log Privacy</h3>
                        <p className="text-sm text-gray-400">Ephemeral keys. No data retention.</p>
                    </motion.div>

                    {/* Fourth Feature - Medium */}
                    <motion.div
                        whileHover={{ y: -5 }}
                        className="md:col-span-2 p-8 rounded-[32px] bg-[#1d2126] border border-white/5"
                    >
                        <Server className="text-[#7F84F6] mb-4" size={32} />
                        <h3 className="text-xl font-bold mb-2">Failsafe Switch</h3>
                        <p className="text-sm text-gray-400">Auto-routes to backup provider if primary fails.</p>
                    </motion.div>

                </div>
            </div>

            {/* Global Map Visual */}
            <div className="bg-[#0B0E14] py-24 border-t border-white/5">
                <div className="max-w-7xl mx-auto px-6 text-center">
                    <h2 className="text-3xl font-bold mb-12">Deployed Globally</h2>
                    <div className="max-w-5xl mx-auto">
                        <GlobalNetworkMap />
                        <p className="mt-8 text-sm text-gray-500">Live Global Fabric • 99.99% Uptime</p>
                    </div>
                </div>
            </div>
        </div>
    );
};

export default FeaturesPage;
