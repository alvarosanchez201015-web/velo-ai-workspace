import React, { useState, useEffect, useRef } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Send, Paperclip, X, Clock, Zap, Cpu, MoreVertical, Image, FileCode, Check } from 'lucide-react';

const Workspace = ({ lease, onClose, onRenew }) => {
    const [messages, setMessages] = useState([]);
    const [input, setInput] = useState('');
    const [isTyping, setIsTyping] = useState(false);
    const [timeLeft, setTimeLeft] = useState('');
    const [toolsOpen, setToolsOpen] = useState(false);
    const messagesEndRef = useRef(null);

    // Velo Logic
    const [credits, setCredits] = useState(lease.credits || { credits_remaining: 5.0, credits_limit: 5.0 });
    const usagePercent = (credits.credits_remaining / credits.credits_limit) * 100;

    // Timer Logic for Header
    useEffect(() => {
        if (!lease.active) {
            setTimeLeft('SESSION EXPIRED');
            return;
        }
        const interval = setInterval(() => {
            const now = Date.now();
            const remaining = lease.endTime - now;
            if (remaining <= 0) {
                setTimeLeft('00:00:00');
                clearInterval(interval);
            } else {
                const h = Math.floor(remaining / (1000 * 60 * 60));
                const m = Math.floor((remaining % (1000 * 60 * 60)) / (1000 * 60));
                const s = Math.floor((remaining % (1000 * 60)) / 1000);
                setTimeLeft(`${h.toString().padStart(2, '0')}:${m.toString().padStart(2, '0')}:${s.toString().padStart(2, '0')}`);
            }
        }, 1000);
        return () => clearInterval(interval);
    }, [lease]);
    // Load History or Init
    useEffect(() => {
        if (lease.conversationId) {
            fetch(`http://localhost:3000/api/chat/${lease.conversationId}`)
                .then(res => res.json())
                .then(data => {
                    if (data.messages && data.messages.length > 0) {
                        setMessages(data.messages.map(m => ({ role: m.role, content: m.content })));
                    }
                })
                .catch(err => console.error("Failed to load chat history:", err));
        } else {
            // New Session Default
            setMessages([
                { role: 'system', content: `Session Initialized. Access granted to ${lease.modelName}. Secure channel established.` }
            ]);
        }
    }, [lease.conversationId, lease.modelName]);

    const handleSend = async () => {
        if (!input.trim() || !lease.active) return; // Block sending if inactive

        const userMsg = { role: 'user', content: input };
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
            // Streaming API Call
            const response = await fetch('http://localhost:3000/api/ai/chat', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json', 'Authorization': `Bearer ${lease.token || 'mock-token'}` },
                body: JSON.stringify({
                    modelId: lease.modelId,
                    conversationId: lease.conversationId, // Pass ID for persistence
                    messages: [...messages.filter(m => m.role !== 'system'), userMsg]
                })
            });

            const reader = response.body.getReader();
            const decoder = new TextDecoder();
            let aiContent = '';
            let buffer = '';

            // Optimistic AI Message
            setMessages(prev => [...prev, { role: 'assistant', content: '' }]);

            while (true) {
                const { done, value } = await reader.read();
                if (done) break;

                const chunk = decoder.decode(value, { stream: true });
                buffer += chunk;
                const lines = buffer.split('\n');

                // Keep the last part in buffer (it might be incomplete)
                buffer = lines.pop();

                for (const line of lines) {
                    const trimmedLine = line.trim();
                    if (!trimmedLine || !trimmedLine.startsWith('data: ')) continue;

                    const dataStr = trimmedLine.replace('data: ', '');
                    if (dataStr === '[DONE]') break;

                    try {
                        const data = JSON.parse(dataStr);
                        // Update Conversation ID if newly created
                        if (data.conversationId && !lease.conversationId) {
                            lease.conversationId = data.conversationId;
                        }

                        if (data.content) {
                            aiContent += data.content;
                            // Update last message
                            setMessages(prev => {
                                const newMsgs = [...prev];
                                const lastMsg = newMsgs[newMsgs.length - 1];
                                if (lastMsg.role === 'assistant') {
                                    lastMsg.content = aiContent;
                                } else {
                                    // Should not happen if optimistic message added, but safeguard
                                    newMsgs.push({ role: 'assistant', content: aiContent });
                                }
                                return newMsgs;
                            });
                        }
                    } catch (e) {
                        console.warn('Stream parse warning:', e);
                    }
                }
            }

        } catch (err) {
            setMessages(prev => [...prev, { role: 'system', content: 'Connection Lost: ' + err.message }]);
        } finally {
            setIsTyping(false);
        }
    };

    return (
        <motion.div
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0, scale: 0.95 }}
            className="fixed inset-0 z-50 bg-[#191C1F] flex flex-col font-sans"
        >
            {/* Header */}
            <header className="h-16 border-b border-white/5 flex items-center justify-between px-6 bg-[#22282F]/50 backdrop-blur-md">
                <div className="flex items-center gap-4">
                    <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-blue-500 to-indigo-600 flex items-center justify-center text-white font-bold shadow-lg shadow-blue-500/20">
                        {lease.modelName ? lease.modelName.charAt(0) : 'A'}
                    </div>
                    <div>
                        <h2 className="text-white font-bold leading-none">{lease.modelName}</h2>
                        <div className="flex items-center gap-2 mt-1">
                            {lease.active ? (
                                <>
                                    <span className="w-2 h-2 rounded-full bg-[#BFFF37] animate-pulse"></span>
                                    <span className="text-[#BFFF37] text-xs font-mono font-medium tracking-wide">SECURE CONNECTION</span>
                                </>
                            ) : (
                                <>
                                    <span className="w-2 h-2 rounded-full bg-gray-500"></span>
                                    <span className="text-gray-500 text-xs font-mono font-medium tracking-wide">SESSION EXPIRED</span>
                                </>
                            )}
                        </div>
                    </div>
                </div>

                <div className="flex items-center gap-6">
                    <div className="hidden md:flex flex-col items-end">
                        <span className="text-[10px] text-gray-500 uppercase font-bold tracking-widest">Lease Status</span>
                        <div className={`text-white font-mono text-xl font-medium tabular-nums ${!lease.active && 'opacity-50'}`}>
                            {lease.active ? timeLeft : '00:00:00'}
                        </div>
                    </div>

                    <button onClick={onClose} className="p-2 text-gray-400 hover:text-white hover:bg-white/5 rounded-full transition-colors">
                        <X size={24} />
                    </button>
                </div>
            </header>

            {/* Chat Area */}
            <div className="flex-1 overflow-y-auto p-6 space-y-6 custom-scrollbar relative">
                {messages.map((msg, idx) => (
                    <div key={idx} className={`flex ${msg.role === 'user' ? 'justify-end' : 'justify-start'}`}>
                        <div className={`max-w-[80%] rounded-2xl p-4 text-sm leading-relaxed shadow-sm
                            ${msg.role === 'user'
                                ? 'bg-[#7F84F6] text-white rounded-br-none'
                                : msg.role === 'system'
                                    ? 'bg-transparent border border-[#BFFF37]/20 text-[#BFFF37] text-xs font-mono py-2 text-center w-full max-w-none'
                                    : 'bg-[#22282F] text-gray-200 border border-white/5 rounded-bl-none'
                            }`}>
                            {msg.role === 'system' && <div className="flex justify-center mb-1"><Cpu size={14} className="mr-2" /> SYSTEM MESSAGE</div>}
                            <div className="whitespace-pre-wrap">{msg.content}</div>
                        </div>
                    </div>
                ))}
                {isTyping && (
                    <div className="flex justify-start">
                        <div className="bg-[#22282F] border border-white/5 rounded-2xl rounded-bl-none p-4 flex gap-1">
                            <span className="w-2 h-2 bg-gray-500 rounded-full animate-bounce"></span>
                            <span className="w-2 h-2 bg-gray-500 rounded-full animate-bounce" style={{ animationDelay: '0.2s' }}></span>
                            <span className="w-2 h-2 bg-gray-500 rounded-full animate-bounce" style={{ animationDelay: '0.4s' }}></span>
                        </div>
                    </div>
                )}
                <div ref={messagesEndRef} />
            </div>

            {/* Input Area */}
            <div className="p-6 bg-[#191C1F]">
                <div className="max-w-4xl mx-auto relative bg-[#22282F] rounded-2xl border border-white/10 focus-within:border-[#7F84F6]/50 transition-colors shadow-2xl overflow-hidden">

                    {/* Locked Overlay for Expired Sessions */}
                    {!lease.active && (
                        <div className="absolute inset-0 z-20 bg-black/60 backdrop-blur-sm flex items-center justify-center flex-col gap-4">
                            <div className="text-gray-300 font-medium">Session Expired. View-only mode active.</div>
                            <button
                                onClick={onRenew}
                                className="px-6 py-2 bg-[#BFFF37] text-black font-bold rounded-full hover:bg-[#aee634] transition-colors flex items-center gap-2"
                            >
                                <Zap size={16} /> Renew Session (1 Hour)
                            </button>
                        </div>
                    )}

                    <textarea
                        value={input}
                        onChange={(e) => setInput(e.target.value)}
                        onKeyDown={(e) => {
                            if (e.key === 'Enter' && !e.shiftKey) {
                                e.preventDefault();
                                handleSend();
                            }
                        }}
                        disabled={!lease.active}
                        placeholder="Type your instruction..."
                        className="w-full bg-transparent text-white p-4 pr-32 min-h-[60px] max-h-[200px] resize-none focus:outline-none custom-scrollbar disabled:opacity-50"
                    />

                    <div className="absolute bottom-3 left-4 flex gap-2">
                        <button disabled={!lease.active} onClick={() => setToolsOpen(!toolsOpen)} className="p-2 text-gray-400 hover:text-[#7F84F6] hover:bg-white/5 rounded-full transition-colors relative group disabled:opacity-30">
                            <Paperclip size={20} />
                            {/* Tooltip */}
                            <span className="absolute bottom-full mb-2 left-1/2 -translate-x-1/2 bg-black text-white text-[10px] px-2 py-1 rounded opacity-0 group-hover:opacity-100 transition-opacity whitespace-nowrap">Attach</span>
                        </button>

                        <AnimatePresence>
                            {toolsOpen && lease.active && (
                                <motion.div
                                    initial={{ opacity: 0, y: 10, scale: 0.9 }}
                                    animate={{ opacity: 1, y: 0, scale: 1 }}
                                    exit={{ opacity: 0, y: 10, scale: 0.9 }}
                                    className="absolute bottom-full mb-4 left-0 bg-[#2C3440] border border-white/10 rounded-xl p-2 flex gap-2 shadow-xl"
                                >
                                    <button className="flex flex-col items-center gap-1 p-2 hover:bg-white/5 rounded-lg text-gray-300 hover:text-white transition-colors">
                                        <Image size={20} className="text-purple-400" />
                                        <span className="text-[10px]">Vision</span>
                                    </button>
                                    <button className="flex flex-col items-center gap-1 p-2 hover:bg-white/5 rounded-lg text-gray-300 hover:text-white transition-colors">
                                        <FileCode size={20} className="text-green-400" />
                                        <span className="text-[10px]">Code</span>
                                    </button>
                                </motion.div>
                            )}
                        </AnimatePresence>
                    </div>

                    <div className="absolute bottom-3 right-3">
                        <button
                            onClick={handleSend}
                            disabled={!input.trim() || !lease.active}
                            className="p-3 bg-[#7F84F6] hover:bg-[#6c71e0] disabled:bg-white/5 disabled:text-gray-500 text-white rounded-xl transition-all active:scale-95 flex items-center justify-center shadow-lg shadow-[#7F84F6]/20"
                        >
                            <Send size={18} />
                        </button>
                    </div>
                </div>
                <div className="p-4 border-t border-white/5 text-center text-xs text-gray-500 font-mono uppercase tracking-widest">
                    Protected by Velo Secure Enclave™ • {lease.active ? '1-Hour Lease Active' : 'Session Expired'}
                </div>
            </div>
        </motion.div>
    );
};

export default Workspace;
