
import React, { useState, useEffect, useRef } from 'react';
import {
    X, Send, Paperclip, Image as ImageIcon, Video,
    MoreHorizontal, Clock, Zap, ShieldAlert, CreditCard
} from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';

const VeloWorkspace = ({ lease, onClose, onRenew }) => {
    const [messages, setMessages] = useState([]);
    const [input, setInput] = useState('');
    const [isTyping, setIsTyping] = useState(false);
    const messagesEndRef = useRef(null);
    const [toolsOpen, setToolsOpen] = useState(false);

    // Velo Logic
    const [credits, setCredits] = useState(lease.credits || { credits_remaining: 5.0, credits_limit: 5.0 });
    const isExpired = !lease.active;

    useEffect(() => {
        if (messagesEndRef.current) {
            messagesEndRef.current.scrollIntoView({ behavior: 'smooth' });
        }
    }, [messages]);

    // Initial Fetch (History)
    useEffect(() => {
        if (lease.conversationId) {
            fetch(`http://localhost:3000/api/chat/${lease.conversationId}`)
                .then(res => res.json())
                .then(data => {
                    if (data.messages) setMessages(data.messages);
                });
        }
    }, [lease.conversationId]);

    const handleSend = async () => {
        if (!input.trim()) return;

        const userMsg = { role: 'user', content: input, timestamp: Date.now() };
        setMessages(prev => [...prev, userMsg]);
        setInput('');
        setIsTyping(true);

        // Optimistic Credit Deduction
        let cost = 0.002;
        if (input.includes('/imagine')) cost = 0.10;
        if (input.includes('/video')) cost = 0.50;

        setCredits(prev => ({
            ...prev,
            credits_remaining: Math.max(0, prev.credits_remaining - cost)
        }));

        try {
            const res = await fetch('http://localhost:3000/api/ai/chat', {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                    'Authorization': 'Bearer active-session'
                },
                body: JSON.stringify({
                    messages: [...messages, userMsg],
                    conversationId: lease.conversationId
                })
            });

            const reader = res.body.getReader();
            const decoder = new TextDecoder();
            let aiContent = '';

            setMessages(prev => [...prev, { role: 'assistant', content: '', timestamp: Date.now() }]);

            while (true) {
                const { done, value } = await reader.read();
                if (done) break;

                const chunk = decoder.decode(value);
                const lines = chunk.split('\n\n');

                for (const line of lines) {
                    if (line.startsWith('data: ')) {
                        const dataStr = line.replace('data: ', '');
                        if (dataStr === '[DONE]') {
                            setIsTyping(false);
                            continue;
                        }
                        try {
                            const data = JSON.parse(dataStr);
                            if (data.content) {
                                aiContent += data.content;
                                setMessages(prev => {
                                    const newMsgs = [...prev];
                                    newMsgs[newMsgs.length - 1].content = aiContent;
                                    return newMsgs;
                                });
                            }
                        } catch (e) {
                            console.error("Stream Parse Error", e);
                        }
                    }
                }
            }
        } catch (err) {
            console.error("Chat Error", err);
            setIsTyping(false);
            setMessages(prev => [...prev, { role: 'assistant', content: "Connection Interrupted. Please check connectivity.", isError: true }]);
        }
    };

    // Calculate Progress Bar Color
    const usagePercent = (credits.credits_remaining / credits.credits_limit) * 100;
    let barColor = 'bg-[#BFFF37]';
    if (usagePercent < 50) barColor = 'bg-yellow-400';
    if (usagePercent < 20) barColor = 'bg-red-500';

    return (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-[#0A0C0F]/90 backdrop-blur-sm p-4 md:p-8">
            <motion.div
                initial={{ opacity: 0, scale: 0.95 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0, scale: 0.95 }}
                className="w-full h-full max-w-6xl bg-[#191C1F] rounded-3xl border border-[#273140] shadow-2xl flex flex-col relative overflow-hidden"
            >
                {/* Header with Fair Usage Bar */}
                <header className="h-16 border-b border-[#273140] flex items-center justify-between px-6 bg-[#1D2126]">
                    <div className="flex items-center gap-4">
                        <div className="w-10 h-10 rounded-xl bg-[#2C3440] flex items-center justify-center border border-white/5">
                            <Zap className="text-[#BFFF37]" size={20} />
                        </div>
                        <div>
                            <h3 className="text-white font-bold text-sm leading-tight">{lease.modelName}</h3>
                            <div className="flex items-center gap-2 mt-0.5">
                                <span className="text-[#BFFF37] text-[10px] font-bold uppercase tracking-wider">
                                    {isExpired ? 'SESSION ARCHIVED' : 'LIVE UPLINK'}
                                </span>
                            </div>
                        </div>
                    </div>

                    <div className="flex-1 max-w-md mx-8">
                        <div className="flex justify-between text-[10px] uppercase font-bold tracking-wider text-gray-500 mb-1">
                            <span>Fair Usage Credits</span>
                            <span>${credits.credits_remaining.toFixed(2)} / ${credits.credits_limit.toFixed(2)}</span>
                        </div>
                        <div className="h-1.5 w-full bg-[#2C3440] rounded-full overflow-hidden">
                            <motion.div
                                className={`h-full ${barColor}`}
                                initial={{ width: '100%' }}
                                animate={{ width: `${usagePercent}%` }}
                                transition={{ duration: 0.5 }}
                            />
                        </div>
                    </div>

                    <button onClick={onClose} className="p-2 hover:bg-white/5 rounded-full text-gray-400 hover:text-white transition-colors">
                        <X size={20} />
                    </button>
                </header>

                {/* Chat Area */}
                <div className="flex-1 overflow-y-auto p-6 space-y-6 custom-scrollbar relative">
                    {messages.length === 0 && (
                        <div className="absolute inset-0 flex items-center justify-center opacity-20 pointer-events-none">
                            <Zap size={120} />
                        </div>
                    )}

                    {messages.map((msg, idx) => (
                        <div key={idx} className={`flex ${msg.role === 'user' ? 'justify-end' : 'justify-start'}`}>
                            <div className={`
                                max-w-[80%] rounded-2xl p-4 text-sm leading-relaxed
                                ${msg.role === 'user'
                                    ? 'bg-[#BFFF37] text-black rounded-tr-sm font-medium'
                                    : 'bg-[#2C3440] text-gray-100 rounded-tl-sm border border-white/5'}
                            `}>
                                {msg.content}
                            </div>
                        </div>
                    ))}
                    {isTyping && (
                        <div className="flex justify-start">
                            <div className="bg-[#2C3440] rounded-2xl p-4 rounded-tl-sm flex gap-1">
                                <span className="w-2 h-2 bg-gray-500 rounded-full animate-bounce"></span>
                                <span className="w-2 h-2 bg-gray-500 rounded-full animate-bounce [animation-delay:0.2s]"></span>
                                <span className="w-2 h-2 bg-gray-500 rounded-full animate-bounce [animation-delay:0.4s]"></span>
                            </div>
                        </div>
                    )}
                    <div ref={messagesEndRef} />
                </div>

                {/* Input Area */}
                <div className="p-6 pt-2 bg-[#191C1F] relative">

                    {/* View Only Overlay */}
                    <AnimatePresence>
                        {isExpired && (
                            <motion.div
                                initial={{ opacity: 0, y: 10 }}
                                animate={{ opacity: 1, y: 0 }}
                                className="absolute inset-0 z-10 bg-[#191C1F]/95 backdrop-blur-sm flex items-center justify-center border-t border-[#273140]"
                            >
                                <div className="text-center">
                                    <div className="bg-red-500/10 text-red-500 inline-flex items-center gap-2 px-4 py-2 rounded-full text-xs font-bold uppercase tracking-widest mb-3 border border-red-500/20">
                                        <ShieldAlert size={14} />
                                        <span>Connection Terminated</span>
                                    </div>
                                    <h3 className="text-white text-lg font-bold mb-1">Lease Expired</h3>
                                    <p className="text-gray-400 text-sm mb-4">Renew your credentials to continue this session.</p>

                                    <button
                                        onClick={onRenew}
                                        className="flex items-center gap-2 px-6 py-3 bg-[#BFFF37] text-black font-bold rounded-xl hover:scale-105 transition-transform"
                                    >
                                        <CreditCard size={18} />
                                        <span>Add 15 Minutes ($0.75)</span>
                                    </button>
                                </div>
                            </motion.div>
                        )}
                    </AnimatePresence>

                    <div className="relative bg-[#22282F] rounded-2xl border border-[#273140] focus-within:border-[#BFFF37]/50 transition-colors shadow-lg">
                        <textarea
                            value={input}
                            onChange={(e) => setInput(e.target.value)}
                            onKeyDown={(e) => {
                                if (e.key === 'Enter' && !e.shiftKey) {
                                    e.preventDefault();
                                    handleSend();
                                }
                            }}
                            placeholder={isExpired ? "Session Locked" : "Enter command or prompt..."}
                            disabled={isExpired}
                            className="w-full bg-transparent text-white p-4 pr-32 resize-none h-[120px] focus:outline-none placeholder-gray-500 font-mono text-sm"
                        />

                        {/* Tools */}
                        <div className="absolute bottom-3 left-3 flex gap-2">
                            <div className="relative">
                                <button
                                    onClick={() => setToolsOpen(!toolsOpen)}
                                    className="p-2 hover:bg-white/10 rounded-lg text-gray-400 transition-colors"
                                >
                                    <Paperclip size={18} />
                                </button>
                                {toolsOpen && (
                                    <motion.div
                                        initial={{ opacity: 0, y: 10 }}
                                        animate={{ opacity: 1, y: 0 }}
                                        className="absolute bottom-full left-0 mb-2 p-2 bg-[#2C3440] border border-white/10 rounded-xl flex flex-col gap-1 shadow-xl min-w-[140px]"
                                    >
                                        <button className="flex items-center gap-2 px-3 py-2 hover:bg-white/5 rounded-lg text-xs text-gray-300">
                                            <ImageIcon size={14} /> Upload Image
                                        </button>
                                        <button className="flex items-center gap-2 px-3 py-2 hover:bg-white/5 rounded-lg text-xs text-gray-300">
                                            <Video size={14} /> Upload Video
                                        </button>
                                    </motion.div>
                                )}
                            </div>
                        </div>

                        {/* Send Button */}
                        <div className="absolute bottom-3 right-3">
                            <button
                                onClick={handleSend}
                                disabled={!input.trim() || isTyping || isExpired}
                                className="bg-[#BFFF37] hover:bg-[#aee630] disabled:opacity-50 disabled:cursor-not-allowed text-black p-3 rounded-xl transition-all shadow-[0_0_20px_rgba(191,255,55,0.2)] hover:shadow-[0_0_30px_rgba(191,255,55,0.4)]"
                            >
                                <Send size={20} />
                            </button>
                        </div>
                    </div>
                </div>
            </motion.div>
        </div>
    );
};

export default VeloWorkspace;
