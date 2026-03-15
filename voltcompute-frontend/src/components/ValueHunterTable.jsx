import React, { useState, useMemo } from 'react';
import { motion } from 'framer-motion';
import { Search, Filter, ArrowUpRight, ArrowDown, ChevronDown, Sparkles } from 'lucide-react';
import { AI_MODELS } from '../data/aiRegistry';

const ValueHunterTable = ({ onDeploy, currency = '$', rate = 1 }) => {
    // SAFEGUARD: Transform data inside component to catch errors in ErrorBoundary
    // Prevents top-level white screen crash if AI_MODELS fails to load
    const initialDeals = useMemo(() => {
        if (!AI_MODELS || !Array.isArray(AI_MODELS)) return [];

        return AI_MODELS.map(model => {
            // Pricing Model: Per Minute (User Request)
            const pricePerMinute = model.pricePerMinute;

            // Value Score = Intelligence (Direct Raw Score)
            const score = model.intelligence;

            return {
                provider: model.provider,
                gpu: model.name, // Display Name
                region: 'Global',
                price: pricePerMinute, // Per Minute Price
                tflops: model.intelligence, // Intelligence Score
                score: score,
                type: model.type,
                isEnabled: model.isEnabled,
                logo: model.logo,
                resourceBadge: model.resourceBadge
            };
        });
    }, []);

    const [filter, setFilter] = useState('ALL');
    const [deals, setDeals] = useState(initialDeals);
    const [isLoading, setIsLoading] = useState(false);

    // Sorting State
    const [sortConfig, setSortConfig] = useState({ key: 'score', direction: 'desc' });

    const handleSort = (key) => {
        let direction = 'desc';
        if (sortConfig.key === key && sortConfig.direction === 'desc') {
            direction = 'asc';
        }
        setSortConfig({ key, direction });
    };

    const sortedDeals = useMemo(() => {
        let sortableDeals = [...deals];
        if (sortConfig.key) {
            sortableDeals.sort((a, b) => {
                if (a[sortConfig.key] < b[sortConfig.key]) {
                    return sortConfig.direction === 'asc' ? -1 : 1;
                }
                if (a[sortConfig.key] > b[sortConfig.key]) {
                    return sortConfig.direction === 'asc' ? 1 : -1;
                }
                return 0;
            });
        }
        return sortableDeals;
    }, [deals, sortConfig]);

    const handleDeployClick = (deal, idx) => {
        setIsLoading(true);
        setTimeout(() => {
            setIsLoading(false);
            onDeploy(deal);
        }, 1500);
    };

    return (
        <div className="bg-[#22282F] border border-[#273140] rounded-3xl overflow-hidden shadow-xl">
            {/* Header Toolbar */}
            <div className="p-6 border-b border-white/5 flex flex-col md:flex-row justify-between items-center gap-4">
                <div className="flex items-center gap-3">
                    <div className="bg-[#7F84F6]/10 p-2.5 rounded-xl text-[#7F84F6]">
                        <Filter size={18} />
                    </div>
                    <div>
                        <h3 className="text-white font-bold text-lg">Live Market</h3>
                        <p className="text-gray-400 text-xs">Real-time intelligence auctions</p>
                    </div>
                </div>

                <div className="flex items-center gap-3 w-full md:w-auto">
                    <div className="relative flex-1 md:w-64">
                        <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-500" size={14} />
                        <input
                            type="text"
                            placeholder="Search providers or models..."
                            className="w-full bg-[#191C1F] border border-white/5 rounded-xl pl-9 pr-4 py-2.5 text-sm text-gray-300 focus:outline-none focus:border-[#7F84F6]/50 placeholder:text-gray-600"
                        />
                    </div>
                </div>
            </div>

            {/* Table */}
            <div className="overflow-x-auto">
                <table className="w-full text-left">
                    <thead>
                        <tr className="bg-[#191C1F]/50 text-gray-400 text-xs uppercase tracking-wider font-semibold border-b border-white/5">
                            <th className="px-8 py-5 cursor-pointer hover:text-white transition-colors" onClick={() => handleSort('provider')}>
                                Model / Provider
                            </th>
                            <th className="px-8 py-5 cursor-pointer hover:text-white transition-colors" onClick={() => handleSort('price')}>
                                <div className="flex items-center gap-1">
                                    Price ({currency}/min)
                                    {sortConfig.key === 'price' && (
                                        <ArrowDown size={12} className={sortConfig.direction === 'asc' ? 'rotate-180' : ''} />
                                    )}
                                </div>
                            </th>
                            <th className="px-8 py-5">Resource</th>
                            <th className="px-8 py-5 cursor-pointer hover:text-white transition-colors" onClick={() => handleSort('score')}>
                                <div className="flex items-center gap-1">
                                    Value Score
                                    {sortConfig.key === 'score' ? (
                                        <ArrowDown size={12} className={`text-[#BFFF37] ${sortConfig.direction === 'asc' ? 'rotate-180' : ''}`} />
                                    ) : (
                                        <ArrowDown size={12} className="text-gray-600" />
                                    )}
                                </div>
                            </th>
                            <th className="px-8 py-5 text-center">Action</th>
                        </tr>
                    </thead>
                    <tbody className="divide-y divide-white/5">
                        {sortedDeals.map((deal, idx) => {
                            // Convert Price for Display
                            const displayPrice = (deal.price * rate).toFixed(2);

                            return (
                                <tr
                                    key={idx}
                                    className={`group hover:bg-white/[0.02] transition-colors border-b border-white/5 last:border-0 ${!deal.isEnabled ? 'grayscale opacity-50 blur-[0.5px]' : ''}`}
                                >
                                    <td className="px-8 py-5">
                                        <div className="flex items-center gap-4">
                                            <div className="w-10 h-10 rounded-full bg-white flex items-center justify-center border border-white/10 overflow-hidden shadow-sm group-hover:border-[#7F84F6]/50 transition-colors">
                                                {deal.logo ? (
                                                    deal.logo.startsWith('<svg') ? (
                                                        <div className="w-6 h-6 text-black" dangerouslySetInnerHTML={{ __html: deal.logo }} />
                                                    ) : (
                                                        <img src={deal.logo} alt={deal.provider} className="w-6 h-6 object-contain" />
                                                    )
                                                ) : (
                                                    <span className="text-gray-900 font-bold">{deal.provider.charAt(0)}</span>
                                                )}
                                            </div>
                                            <div>
                                                <div className="text-white font-bold text-base flex items-center gap-2">
                                                    {deal.gpu}
                                                    {deal.score > 1000 && <span className="bg-[#BFFF37] text-black text-[10px] px-1.5 py-0.5 rounded font-bold">ELITE</span>}
                                                </div>
                                                <div className="text-gray-500 text-xs">{deal.region} • {deal.type}</div>
                                            </div>
                                        </div>
                                    </td>
                                    <td className="px-8 py-5">
                                        <div className={`text-sm font-bold ${deal.isEnabled ? 'text-white' : 'text-gray-400'}`}>{currency}{displayPrice}<span className="text-gray-600 text-xs font-normal">/min</span></div>
                                    </td>
                                    <td className="px-8 py-5">
                                        <div className="inline-block px-2 py-1 rounded bg-[#2C3440] border border-white/5 text-xs font-mono text-gray-300">
                                            {deal.resourceBadge}
                                        </div>
                                    </td>
                                    <td className="px-8 py-5">
                                        <div className={`text-sm font-bold ${deal.score > 90 ? 'text-[#BFFF37]' : 'text-gray-400'}`}>
                                            {deal.score}
                                        </div>
                                    </td>
                                    <td className="px-8 py-5">
                                        {deal.isEnabled ? (
                                            <button
                                                disabled={true}
                                                className="w-full py-3 rounded-2xl bg-[#2C3440] text-gray-500 text-xs font-bold uppercase tracking-wider border border-white/5 cursor-not-allowed group-hover:bg-[#353d4a] transition-colors"
                                            >
                                                Use in Models Page
                                            </button>
                                        ) : (
                                            <div className="w-full py-3 text-center text-gray-600 text-xs font-bold uppercase tracking-wider bg-white/5 rounded-2xl border border-white/5 cursor-not-allowed">
                                                By Invite Only
                                            </div>
                                        )}
                                    </td>
                                </tr>
                            );
                        })}
                    </tbody>
                </table>
            </div>

            {/* Footer Pagination (Visual Only) */}
            <div className="p-4 border-t border-white/5 flex justify-center text-gray-500 text-xs font-medium">
                Showing {sortedDeals.length} real-time opportunities
            </div>
        </div>
    );
};

export default ValueHunterTable;
