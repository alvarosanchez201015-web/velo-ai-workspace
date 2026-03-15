import React from 'react';
import { motion } from 'framer-motion';
import LandingNav from './LandingNav';
import { Lock, Zap, BarChart3, Cpu, ArrowRight, PlayCircle, Image as ImageIcon, Music, Code } from 'lucide-react';
import { AI_MODELS } from '../data/aiRegistry';

// Helper for Type Icons
const getTypeIcon = (type) => {
    switch (type) {
        case 'Video': return <PlayCircle size={16} className="text-pink-400" />;
        case 'Image': return <ImageIcon size={16} className="text-purple-400" />;
        case 'Audio': return <Music size={16} className="text-red-400" />;
        case 'Real-time': return <Zap size={16} className="text-yellow-400" />;
        default: return <Code size={16} className="text-blue-400" />;
    }
};

const ModelsPage = ({ onNavigate, onGetStarted }) => {
    // Separate Active and Coming Soon
    const activeModels = AI_MODELS.filter(m => m.isEnabled);
    const comingSoonModels = AI_MODELS.filter(m => !m.isEnabled);

    return (
        <div className="min-h-screen bg-[#191C1F] text-white font-sans selection:bg-[#7F84F6] selection:text-white overflow-x-hidden">
            <LandingNav onNavigate={onNavigate} onGetStarted={onGetStarted} activePage="models" />

            {/* Hero Section */}
            <div className="pt-32 pb-12 px-6 max-w-7xl mx-auto text-center">
                <h1 className="text-5xl font-bold mb-6">The Intelligence Matrix</h1>
                <p className="text-xl text-gray-400 max-w-2xl mx-auto">
                    Deploy 2026 Elite Models. Minute-based leasing.
                </p>
            </div>

            {/* Main Registry (Active) */}
            <div className="pb-12 px-6 max-w-6xl mx-auto">
                <div className="flex items-center justify-between mb-8">
                    <h2 className="text-2xl font-bold flex items-center gap-3">
                        <Zap className="text-[#7F84F6]" />
                        Active Registry
                        <span className="text-sm font-normal text-gray-500 ml-2 rounded-full border border-white/10 px-2 py-0.5">{activeModels.length} Models</span>
                    </h2>
                    <div className="text-sm text-gray-400">Live Status: Operational</div>
                </div>

                <div className="grid gap-4">
                    {activeModels.slice(0, 6).map((model, i) => (
                        <motion.div
                            key={model.id}
                            initial={{ opacity: 0, y: 10 }}
                            whileInView={{ opacity: 1, y: 0 }}
                            transition={{ delay: i * 0.05 }}
                            className="group relative p-4 bg-[#1d2126] border border-white/5 rounded-[20px] hover:border-[#7F84F6]/30 transition-all flex flex-col md:flex-row md:items-center gap-6"
                        >
                            {/* Logo & Identity */}
                            <div className="flex items-center gap-4 w-full md:w-[30%]">
                                <div className="w-12 h-12 rounded-full bg-white flex items-center justify-center shadow-lg relative z-10 overflow-hidden ring-2 ring-white/10 shrink-0">
                                    {model.logo ? (
                                        model.logo.startsWith('<svg') ? (
                                            <div className="w-8 h-8 text-black" dangerouslySetInnerHTML={{ __html: model.logo }} />
                                        ) : (
                                            <img src={model.logo} alt={model.name} className="w-8 h-8 object-contain" />
                                        )
                                    ) : (
                                        <span className="text-xl font-bold text-gray-900">{model.name.charAt(0)}</span>
                                    )}
                                </div>
                                <div>
                                    <h3 className="font-bold text-lg leading-tight">{model.name}</h3>
                                    <div className="flex items-center gap-2 text-xs text-gray-500 mt-1">
                                        <span className="uppercase tracking-wider font-semibold">{model.provider}</span>
                                    </div>
                                </div>
                            </div>

                            {/* Context/Capabilities */}
                            <div className="hidden md:flex flex-1 items-center gap-4">
                                <div className="px-3 py-1.5 bg-[#2C3440]/50 rounded-lg flex items-center gap-2 border border-white/5">
                                    {getTypeIcon(model.type)}
                                    <span className="text-xs font-mono text-gray-300">{model.resourceBadge}</span>
                                </div>
                                <p className="text-sm text-gray-400 line-clamp-1 flex-1">{model.description}</p>
                            </div>

                            {/* Price / Action */}
                            <div className="flex items-center gap-6 justify-between md:justify-end w-full md:w-auto mt-4 md:mt-0 pt-4 md:pt-0 border-t md:border-t-0 border-white/5">
                                <div className="text-right">
                                    <div className="text-lg font-bold text-white">${model.pricePerMinute}</div>
                                    <div className="text-[10px] text-gray-500 font-mono uppercase">/ min</div>
                                </div>
                                <button
                                    onClick={onGetStarted}
                                    className="px-5 py-2.5 bg-white text-[#191C1F] hover:bg-gray-200 rounded-xl font-bold text-sm transition-colors"
                                >
                                    Deploy
                                </button>
                            </div>
                        </motion.div>
                    ))}
                </div>

                {/* Unlock CTA */}
                <div className="mt-4 p-8 rounded-[24px] border border-white/5 bg-[#1d2126]/50 backdrop-blur-sm text-center relative overflow-hidden group">
                    <div className="relative z-10 flex flex-col items-center justify-center gap-4">
                        <div className="w-12 h-12 rounded-full bg-[#2C3440] flex items-center justify-center mb-2">
                            <Lock className="text-gray-400" size={20} />
                        </div>
                        <div>
                            <h3 className="text-xl font-bold text-white mb-1">Unlock Full Registry</h3>
                            <p className="text-gray-400 text-sm max-w-sm mx-auto">
                                Sign in to access {activeModels.length - 6}+ more elite models including specialist tools.
                            </p>
                        </div>
                        <button
                            onClick={onGetStarted}
                            className="mt-2 px-8 py-3 bg-[#7F84F6] hover:bg-[#6c71e0] text-white rounded-xl font-bold transition-all shadow-lg hover:shadow-[#7F84F6]/20 active:scale-95"
                        >
                            View All Models
                        </button>
                    </div>
                    {/* Background decoration */}
                    <div className="absolute inset-0 bg-gradient-to-t from-[#191C1F] to-transparent opacity-80 pointer-events-none"></div>
                </div>
            </div>

            {/* Coming Soon Section */}
            <div className="pb-24 px-6 max-w-6xl mx-auto">
                <div className="flex items-center justify-between mb-8 pt-8 border-t border-white/5">
                    <h2 className="text-2xl font-bold flex items-center gap-3 text-gray-400">
                        <Lock className="text-gray-500" />
                        Next Gen (Coming Soon)
                    </h2>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
                    {comingSoonModels.map((model) => (
                        <div key={model.id} className="relative p-6 bg-[#141619] border border-[#1F252E] rounded-[24px] opacity-70 flex flex-col h-[280px] justify-between group hover:opacity-100 transition-opacity">

                            <div>
                                <div className="flex justify-between items-start mb-4">
                                    <div className="w-12 h-12 rounded-full bg-[#2C3440] flex items-center justify-center shadow-lg ring-2 ring-[#1F252E] grayscale opacity-60">
                                        {model.logo ? (
                                            <img src={model.logo} alt={model.name} className="w-8 h-8 object-contain" />
                                        ) : (
                                            <span className="text-xl font-bold text-gray-500">{model.name.charAt(0)}</span>
                                        )}
                                    </div>
                                    <div className="bg-[#1F252E] px-2 py-1 rounded-md border border-white/5">
                                        <Lock size={12} className="text-gray-600" />
                                    </div>
                                </div>

                                <h3 className="text-xl font-bold text-gray-500 mb-1">{model.name}</h3>
                                <p className="text-gray-600 text-xs">{model.provider}</p>
                            </div>

                            <div>
                                <div className="text-xs text-gray-600 mb-4 line-clamp-2">
                                    {model.description}
                                </div>
                                <button disabled className="w-full py-2 bg-[#1F252E] text-gray-600 text-xs font-bold rounded-xl cursor-not-allowed">
                                    Coming Soon
                                </button>
                            </div>

                        </div>
                    ))}
                </div>
            </div>

        </div>
    );
};

export default ModelsPage;
