import React, { useState } from 'react';
import { LayoutDashboard, Wallet, Server, Settings, ChevronLeft, ChevronRight, Zap } from 'lucide-react';
import clsx from 'clsx';
import { twMerge } from 'tailwind-merge';
import VeloLogo from './VeloLogo';

const Sidebar = ({ activeTab, onTabChange, onOpenChat }) => {
    const [collapsed, setCollapsed] = useState(false);
    const [history, setHistory] = useState([]);

    // Fetch History
    React.useEffect(() => {
        const fetchHistory = async () => {
            try {
                const res = await fetch('http://localhost:3000/api/chat/history');
                if (res.ok) {
                    const data = await res.json();
                    setHistory(data);
                }
            } catch (err) {
                console.error("Failed to load history", err);
            }
        };
        fetchHistory();
        // Poll every 10s for updates
        const interval = setInterval(fetchHistory, 10000);
        return () => clearInterval(interval);
    }, []);

    const navItems = [
        { id: 'marketplace', icon: LayoutDashboard, label: 'Marketplace' },
        { id: 'aimodels', icon: Zap, label: 'AI Models' },
        { id: 'wallet', icon: Wallet, label: 'Wallet' },
        { id: 'nodes', icon: Server, label: 'Nodes' },
        { id: 'settings', icon: Settings, label: 'Settings' },
    ];

    return (
        <div
            className={twMerge(
                "h-screen bg-[#191C1F]/80 backdrop-blur-lg border-r border-white/10 transition-all duration-300 flex flex-col relative z-20",
                collapsed ? "w-24" : "w-72"
            )}
        >
            {/* Logo Area */}
            <div className="h-24 flex items-center px-8 cursor-pointer" onClick={() => setCollapsed(!collapsed)}>
                <VeloLogo className="w-10 h-10" />
                <span
                    className={twMerge(
                        "ml-4 font-bold text-xl tracking-wide text-white transition-opacity duration-200 whitespace-nowrap overflow-hidden",
                        collapsed ? "opacity-0 w-0" : "opacity-100"
                    )}
                >
                    Volt
                </span>
            </div>

            {/* Navigation */}
            <div className="flex-1 py-8 space-y-3 px-4 overflow-y-auto custom-scrollbar">
                <div className="mb-8">
                    {navItems.map((item) => (
                        <button
                            key={item.id}
                            onClick={() => onTabChange(item.id)}
                            className={twMerge(
                                "w-full flex items-center p-4 rounded-3xl transition-all duration-200 group relative active:scale-95 mb-2",
                                activeTab === item.id
                                    ? "bg-[#7F84F6] text-white shadow-soft"
                                    : "text-gray-400 hover:bg-white/5 hover:text-white"
                            )}
                        >
                            <item.icon className="w-6 h-6 shrink-0" strokeWidth={2} />
                            <span
                                className={twMerge(
                                    "ml-4 font-semibold text-sm transition-all duration-200 whitespace-nowrap",
                                    collapsed ? "opacity-0 w-0 translate-x-4" : "opacity-100 translate-x-0"
                                )}
                            >
                                {item.label}
                            </span>
                        </button>
                    ))}
                </div>

                {/* Chat History Section */}
                {!collapsed && (
                    <div className="mt-8">
                        <div className="px-4 mb-4 text-xs font-bold text-gray-500 uppercase tracking-widest flex items-center justify-between">
                            <span>Recent Sessions</span>
                        </div>
                        <div className="space-y-1">
                            {history.length === 0 ? (
                                <div className="px-4 text-sm text-gray-600 italic">No history yet</div>
                            ) : (
                                history.map((chat) => (
                                    <button
                                        key={chat.id}
                                        onClick={() => onOpenChat(chat)}
                                        className="w-full flex items-center p-3 rounded-2xl hover:bg-white/5 group transition-colors text-left"
                                    >
                                        <div className={twMerge(
                                            "w-2 h-2 rounded-full shrink-0 mr-3",
                                            chat.isActive ? "bg-[#BFFF37]" : "bg-gray-600"
                                        )}></div>
                                        <div className="flex-1 overflow-hidden">
                                            <div className={twMerge("text-sm font-medium truncate", chat.isActive ? "text-white" : "text-gray-400")}>
                                                {chat.title}
                                            </div>
                                            <div className="text-[10px] text-gray-500 truncate flex items-center gap-1">
                                                {chat.model_id} • {chat.isActive ? 'Active' : 'Expired'}
                                            </div>
                                        </div>
                                    </button>
                                ))
                            )}
                        </div>
                    </div>
                )}
            </div>

            {/* User/Footer */}
            <div className="p-6">
                <div className={twMerge("flex items-center bg-[#22282F] p-3 rounded-2xl border border-white/10", collapsed ? "justify-center p-2" : "")}>
                    <div className="w-10 h-10 rounded-xl bg-gradient-to-tr from-[#7F84F6] to-[#9539F2] p-[2px] shrink-0">
                        <div className="w-full h-full rounded-[10px] bg-[#191C1F] flex items-center justify-center font-bold text-xs text-white">
                            AI
                        </div>
                    </div>
                    <div
                        className={twMerge(
                            "ml-3 transition-all duration-200 overflow-hidden",
                            collapsed ? "w-0 opacity-0 ml-0" : "w-auto opacity-100"
                        )}
                    >
                        <p className="text-sm font-bold text-white leading-tight">Admin</p>
                        <p className="text-xs text-gray-400 font-medium">Pro Plan</p>
                    </div>
                </div>
            </div>
        </div>
    );
};

export default Sidebar;
