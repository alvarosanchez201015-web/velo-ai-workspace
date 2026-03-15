import React, { useState, useCallback } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { ArrowRight, Zap, Globe, TrendingUp, ShieldCheck, Lock, Code } from 'lucide-react';
import AIMarketplace from './AIMarketplace';
import VeloIntro from './VeloIntro';
import VeloLogo from './VeloLogo';
import LandingNav from './LandingNav';

const LandingPage = ({ onGetStarted, onNavigate }) => {
    const [showIntro, setShowIntro] = useState(true);
    const handleIntroComplete = useCallback(() => setShowIntro(false), []);

    return (
        <div className="min-h-screen bg-[#191C1F] text-white font-sans selection:bg-[#7F84F6] selection:text-white overflow-x-hidden">
            <AnimatePresence mode='wait'>
                {showIntro && <VeloIntro onComplete={handleIntroComplete} />}
            </AnimatePresence>

            <LandingNav onGetStarted={onGetStarted} onNavigate={onNavigate} activePage="landing" />

            {/* Hero Section */}
            <header className="relative pt-32 pb-20 lg:pt-48 lg:pb-32 px-6">
                <div className="max-w-4xl mx-auto text-center relative z-10">
                    <motion.div
                        initial={{ opacity: 0, y: 20 }}
                        animate={!showIntro ? { opacity: 1, y: 0 } : { opacity: 0, y: 20 }}
                        transition={{ duration: 0.8, ease: [0.16, 1, 0.3, 1], delay: 0.2 }}
                    >
                        <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full bg-[#7F84F6]/10 border border-[#7F84F6]/20 text-[#7F84F6] text-xs font-bold uppercase tracking-wider mb-8">
                            <span className="w-2 h-2 rounded-full bg-[#7F84F6] animate-pulse"></span>
                            Live: GPT-5.2 Now Available
                        </div>
                        <h1 className="text-5xl md:text-7xl font-bold tracking-tight mb-6 leading-tight">
                            Master Every AI.<br />
                            <span className="text-transparent bg-clip-text bg-gradient-to-r from-white to-gray-500">Rent by the Minute.</span>
                        </h1>
                        <p className="text-xl text-gray-400 mb-10 max-w-2xl mx-auto leading-relaxed">
                            Access top-tier models like GPT-5, Gemini 3, and Claude 4.5 in one unified workspace.
                            Start with <span className="text-white font-semibold">$2.00 Free Credit</span>.
                            <span className="block mt-2 text-sm text-gray-500">No subscriptions. No commitments.</span>
                        </p>

                        <div className="flex flex-col sm:flex-row items-center justify-center gap-4">
                            <motion.button
                                onClick={onGetStarted}
                                initial={{ scale: 1 }}
                                animate={!showIntro ? { scale: [1, 1.05, 1] } : {}}
                                transition={{ delay: 1.5, duration: 1.2, ease: "easeInOut" }}
                                className="group w-full sm:w-auto px-8 py-4 bg-[#7F84F6] hover:bg-[#6c71e0] text-white rounded-[24px] font-bold text-lg transition-all active:scale-95 shadow-xl shadow-[#7F84F6]/25 flex items-center justify-center gap-2"
                            >
                                Get Started Free
                                <ArrowRight size={20} className="group-hover:translate-x-1 transition-transform" />
                            </motion.button>
                            <button className="w-full sm:w-auto px-8 py-4 bg-white/5 hover:bg-white/10 text-white rounded-[24px] font-bold text-lg transition-all border border-white/10">
                                View Demo
                            </button>
                        </div>
                    </motion.div>
                </div>

                {/* Live Dashboard Preview */}
                <motion.div
                    initial={{ opacity: 0, y: 40 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: 0.3, duration: 0.8 }}
                    className="mt-16 relative perspective-1000" // Add perspective for 3D effect if desired, or keep flat
                >
                    {/* Glow Effect */}
                    <div className="absolute inset-0 bg-[#7F84F6] opacity-10 blur-[100px] rounded-full pointer-events-none"></div>

                    {/* Window Frame */}
                    <div className="relative bg-[#0F1113] border border-white/10 rounded-[24px] shadow-2xl overflow-hidden ring-1 ring-white/5 mx-auto max-w-[1200px]">
                        {/* Mock Title Bar */}
                        <div className="h-10 bg-[#191C1F] border-b border-white/5 flex items-center px-4 gap-2">
                            <div className="flex gap-2">
                                <div className="w-3 h-3 rounded-full bg-red-500/20"></div>
                                <div className="w-3 h-3 rounded-full bg-yellow-500/20"></div>
                                <div className="w-3 h-3 rounded-full bg-green-500/20"></div>
                            </div>
                            <div className="flex-1 text-center text-[10px] text-gray-500 font-mono">velo.app — Neural Link</div>
                        </div>

                        {/* Content */}
                        <div className="p-1 h-[600px] overflow-hidden relative">
                            {/* Overlay to prevent full interaction but allow clicks?
                                Actually, user might want to click.
                                I passed onGetStarted to onRent.
                                But AIMarketplace might be too tall. I'll mask it or scale it.
                                I'll set a fixed height and gradient fade at bottom.
                             */}
                            <div className="transform scale-[0.8] origin-top md:scale-100">
                                <AIMarketplace onRent={onGetStarted} currency="$" rate={1} />
                            </div>

                            {/* Vignette/Fade at bottom to blend into page */}
                            <div className="absolute bottom-0 inset-x-0 h-32 bg-gradient-to-t from-[#191C1F] to-transparent pointer-events-none"></div>
                        </div>
                    </div>
                </motion.div>
            </header>

            {/* Why Volt? */}
            <section id="features" className="py-24 bg-[#141619]">
                <div className="max-w-7xl mx-auto px-6">
                    <div className="text-center mb-16">
                        <h2 className="text-3xl md:text-4xl font-bold mb-4">Why Everyone Chooses Velo</h2>
                        <p className="text-gray-400">Built for performance, designed for you.</p>
                    </div>

                    <div className="grid md:grid-cols-3 gap-8">
                        {[
                            {
                                icon: <ClockIcon />,
                                title: "Pure Pay-As-You-Go",
                                desc: "No monthly fees. No wasted subscriptions. Just top up your wallet and pay only for the intelligence you use."
                            },
                            {
                                icon: <GlobeIcon />,
                                title: "All Models, One Login",
                                desc: "Stop juggling accounts. Switch between OpenAI, Google, and Anthropic seamlessly in a single secure workspace."
                            },
                            {
                                icon: <TrendingUpIcon />,
                                title: "Smart Comparison",
                                desc: "Not sure which model is best? Our system helps you find the perfect balance of intelligence and cost for any task."
                            }
                        ].map((feature, idx) => (
                            <motion.div
                                key={idx}
                                whileHover={{ y: -5 }}
                                className="p-8 rounded-[32px] bg-[#1d2126] border border-white/5 hover:border-[#7F84F6]/30 transition-colors group"
                            >
                                <div className="w-14 h-14 rounded-2xl bg-[#2C3440] flex items-center justify-center mb-6 text-white group-hover:bg-[#7F84F6] group-hover:scale-110 transition-all duration-300">
                                    {feature.icon}
                                </div>
                                <h3 className="text-xl font-bold mb-3">{feature.title}</h3>
                                <p className="text-gray-400 leading-relaxed">{feature.desc}</p>
                            </motion.div>
                        ))}
                    </div>
                </div>
            </section>

            {/* Trust Section */}
            <section className="py-24 border-t border-white/5">
                <div className="max-w-7xl mx-auto px-6 text-center">
                    <p className="text-sm font-semibold text-gray-500 uppercase tracking-widest mb-10">Powered by Industry Giants</p>
                    <div className="flex flex-wrap justify-center gap-12 md:gap-20 opacity-50 grayscale hover:grayscale-0 transition-all duration-500">
                        {/* Logos (using text/svg placeholders for simplicity or simple-icons if available) */}
                        <span className="text-2xl font-bold text-white flex items-center gap-2"><div className="w-6 h-6 bg-white rounded-full"></div> OpenAI</span>
                        <span className="text-2xl font-bold text-white flex items-center gap-2"><div className="w-6 h-6 bg-white rounded-sm"></div> Google</span>
                        <span className="text-2xl font-bold text-white flex items-center gap-2"><div className="w-6 h-6 bg-white rounded-tr-lg"></div> Anthropic</span>
                        <span className="text-2xl font-bold text-white flex items-center gap-2"><div className="w-6 h-6 bg-white rounded-full"></div> Meta</span>
                    </div>

                    <div className="mt-20 max-w-4xl mx-auto">
                        <div className="bg-[#22282F] rounded-[32px] p-10 md:p-14 relative border border-white/5">
                            <div className="absolute top-10 left-10 text-[#7F84F6] opacity-30">
                                <QuoteIcon size={48} />
                            </div>
                            <p className="text-2xl md:text-3xl font-medium leading-relaxed relative z-10 mb-8">
                                "I used to pay $100/month for five different AI subscriptions. With Velo, I spend maybe $12. It's the only way I use AI now."
                            </p>
                            <div className="flex items-center justify-center gap-4">
                                <div className="w-12 h-12 rounded-full bg-gray-600"></div>
                                <div className="text-left">
                                    <div className="font-bold text-white">Alex M.</div>
                                    <div className="text-sm text-gray-400">Content Creator</div>
                                </div>
                            </div>
                        </div>
                    </div>
                </div>
            </section>

            {/* How It Works */}
            <section id="how-it-works" className="py-24 bg-[#0F1113] relative overflow-hidden">
                <div className="absolute top-0 left-0 w-full h-px bg-gradient-to-r from-transparent via-white/10 to-transparent"></div>
                <div className="max-w-7xl mx-auto px-6 relative z-10">
                    <div className="text-center mb-16">
                        <h2 className="text-3xl md:text-4xl font-bold mb-4">How Velo Works</h2>
                        <p className="text-gray-400">Zero friction. Access intelligence in seconds.</p>
                    </div>

                    <div className="grid md:grid-cols-3 gap-12 relative">
                        {/* Connecting Line (Desktop) */}
                        <div className="hidden md:block absolute top-12 left-[20%] right-[20%] h-0.5 bg-gradient-to-r from-[#7F84F6]/20 via-[#7F84F6] to-[#7F84F6]/20 border-t border-dashed border-white/20"></div>

                        {[
                            { step: "01", title: "Create Account", desc: "Sign up in seconds and get $2.00 free credit to start exploring." },
                            { step: "02", title: "Choose Your Model", desc: "Select the perfect AI for your task from our curated value registry." },
                            { step: "03", title: "Start Solving", desc: "Chat, generate, and create immediately. No APIs or setup required." }
                        ].map((item, i) => (
                            <div key={i} className="relative z-10 flex flex-col items-center text-center">
                                <div className="w-24 h-24 rounded-[24px] bg-[#191C1F] border border-white/10 flex items-center justify-center mb-6 shadow-xl relative group">
                                    <div className="absolute inset-0 bg-[#7F84F6] opacity-0 group-hover:opacity-10 rounded-[24px] transition-opacity"></div>
                                    <span className="text-3xl font-bold text-[#7F84F6] font-mono">{item.step}</span>
                                </div>
                                <h3 className="text-xl font-bold mb-2">{item.title}</h3>
                                <p className="text-gray-400 max-w-xs">{item.desc}</p>
                            </div>
                        ))}
                    </div>
                </div>
            </section>

            {/* Pricing Comparison */}
            <section id="pricing" className="py-24 bg-[#141619]">
                <div className="max-w-7xl mx-auto px-6">
                    <div className="grid lg:grid-cols-2 gap-12 items-center">
                        <div className="space-y-8">
                            <h2 className="text-3xl md:text-4xl font-bold leading-tight">
                                Stop Paying for <br />
                                <span className="text-transparent bg-clip-text bg-gradient-to-r from-red-400 to-orange-400">Idle Subscriptions</span>
                            </h2>
                            <p className="text-lg text-gray-400">
                                Most developers subscribe to GPT-4 ($20), Claude ($20), and Midjourney ($30). That's <strong>$70/month</strong> just to have access.
                            </p>
                            <p className="text-lg text-gray-400">
                                With Velo, creating an account is <strong>100% Free</strong>. You only pay for the specific <strong>minutes</strong> you rent a model. No monthly subscriptions.
                            </p>
                            <div className="flex gap-4 pt-4">
                                <div className="flex flex-col gap-1">
                                    <span className="text-4xl font-bold text-white tabular-nums">100%</span>
                                    <span className="text-sm text-gray-500 uppercase tracking-wider">Commitment Free</span>
                                </div>
                                <div className="w-px h-16 bg-white/10 mx-6"></div>
                                <div className="flex flex-col gap-1">
                                    <span className="text-4xl font-bold text-[#7F84F6] tabular-nums">15+</span>
                                    <span className="text-sm text-gray-500 uppercase tracking-wider">Models Included</span>
                                </div>
                            </div>
                        </div>

                        {/* Comparison Card */}
                        <div className="relative">
                            <div className="absolute inset-0 bg-gradient-to-r from-[#7F84F6] to-cyan-500 rounded-[32px] blur-2xl opacity-20"></div>
                            <div className="relative bg-[#191C1F] border border-white/10 rounded-[32px] p-8 overflow-hidden">
                                <div className="grid grid-cols-2 gap-px bg-white/5 border border-white/5 rounded-2xl overflow-hidden mb-8">
                                    <div className="bg-[#22282F] p-6 text-center opacity-50">
                                        <div className="text-sm font-bold text-gray-400 mb-1">Traditional Stack</div>
                                        <div className="text-2xl font-bold text-gray-300 line-through decoration-red-500/50">$70<span className="text-sm font-normal text-gray-500">/mo</span></div>
                                    </div>
                                    <div className="bg-[#1C2025] p-6 text-center relative overflow-hidden">
                                        <div className="absolute inset-0 bg-[#7F84F6]/10"></div>
                                        <div className="relative z-10">
                                            <div className="text-sm font-bold text-[#7F84F6] mb-1">Velo Account</div>
                                            <div className="text-3xl font-bold text-white">$0<span className="text-sm font-normal text-gray-400">/mo</span></div>
                                            <div className="text-[10px] text-gray-500 font-medium uppercase tracking-wider mt-1">Pay-as-you-go</div>
                                        </div>
                                    </div>
                                </div>

                                <ul className="space-y-4">
                                    {[
                                        { text: "No monthly commitments", check: true },
                                        { text: "Access all 15 models instantly", check: true },
                                        { text: "Share wallet across teams", check: true },
                                        { text: "Detailed usage analytics", check: true },
                                        { text: "Unused credits rollover forever", check: true },
                                    ].map((item, i) => (
                                        <li key={i} className="flex items-center gap-3">
                                            <div className={`w-6 h-6 rounded-full flex items-center justify-center ${item.check ? 'bg-[#7F84F6]/20 text-[#7F84F6]' : 'bg-red-500/20 text-red-500'}`}>
                                                {item.check ? <ShieldCheck size={14} /> : <div className="w-2 h-2 bg-current rounded-full"></div>}
                                            </div>
                                            <span className="text-gray-300">{item.text}</span>
                                        </li>
                                    ))}
                                </ul>

                                <button
                                    onClick={onGetStarted}
                                    className="w-full mt-8 py-4 bg-white text-[#191C1F] hover:bg-gray-100 rounded-xl font-bold text-lg transition-colors"
                                >
                                    Start Saving Now
                                </button>
                            </div>
                        </div>
                    </div>
                </div>
            </section>





            {/* Final CTA */}
            <section className="py-32 relative overflow-hidden">
                <div className="absolute inset-0 bg-[#7F84F6] opacity-5"></div>
                <div className="absolute inset-0 bg-[url('https://grainy-gradients.vercel.app/noise.svg')] opacity-20 brightness-100 contrast-150"></div>
                <div className="max-w-4xl mx-auto px-6 text-center relative z-10">
                    <h2 className="text-5xl md:text-6xl font-bold mb-8 tracking-tight">
                        Ready to join the <br />
                        <span className="text-[#7F84F6]">Future of Compute?</span>
                    </h2>
                    <p className="text-xl text-gray-400 mb-12 max-w-2xl mx-auto">
                        Create your account today and get <span className="text-white font-bold">$2.00</span> in free credits to test drive GPT-5.2 and Claude Opus.
                    </p>
                    <button
                        onClick={onGetStarted}
                        className="px-10 py-5 bg-[#7F84F6] hover:bg-[#6c71e0] text-white rounded-[24px] font-bold text-xl transition-all active:scale-95 shadow-2xl shadow-[#7F84F6]/30"
                    >
                        Launch Console
                    </button>
                    <p className="mt-6 text-sm text-gray-500">No credit card required for demo.</p>
                </div>
            </section>

            {/* Footer */}
            <footer className="py-12 border-t border-white/5 bg-[#141619]">
                <div className="max-w-7xl mx-auto px-6 flex flex-col md:flex-row justify-between items-center gap-6">
                    <div className="flex items-center gap-2">
                        <VeloLogo className="w-6 h-6" />
                        <span className="font-bold text-lg tracking-tight">Velo</span>
                    </div>

                    <div className="flex gap-8 text-sm text-gray-500">
                        <a href="#" className="hover:text-white transition-colors">Terms</a>
                        <a href="#" className="hover:text-white transition-colors">Privacy</a>
                        <a href="#" className="hover:text-white transition-colors">Status</a>
                        <a href="#" className="hover:text-white transition-colors">API Docs</a>
                    </div>

                    <p className="text-gray-600 text-sm">&copy; 2026 Velo Inc. All systems operational.</p>
                </div>
            </footer>
        </div>
    );
};

// Icons
const ClockIcon = () => <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><circle cx="12" cy="12" r="10" /><polyline points="12 6 12 12 16 14" /></svg>;
const GlobeIcon = () => <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><circle cx="12" cy="12" r="10" /><line x1="2" y1="12" x2="22" y2="12" /><path d="M12 2a15.3 15.3 0 0 1 4 10 15.3 15.3 0 0 1-4 10 15.3 15.3 0 0 1-4-10 15.3 15.3 0 0 1 4-10z" /></svg>;
const TrendingUpIcon = () => <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><polyline points="23 6 13.5 15.5 8.5 10.5 1 18" /><polyline points="17 6 23 6 23 12" /></svg>;
const QuoteIcon = ({ size }) => <svg width={size} height={size} viewBox="0 0 24 24" fill="currentColor"><path d="M14.017 21L14.017 18C14.017 16.896 14.383 15.906 15.093 15.114C15.823 14.322 16.713 13.926 17.763 13.926C18.423 13.926 18.963 14.124 19.383 14.52C19.823 14.916 20.043 15.426 20.043 16.05C20.043 17.07 19.503 17.844 18.423 18.27C18.663 18.906 19.233 19.224 20.133 19.224C20.943 19.224 21.603 18.846 22.113 18.09C22.643 17.316 22.908 16.356 22.908 15.21C22.908 13.122 22.143 11.232 20.613 9.54C19.103 7.824 17.163 6.966 14.793 6.966L14.793 4C17.763 4 20.253 5.096 22.213 7.29C24.193 9.492 25.183 12.306 25.183 16C25.183 19.668 24.193 22.428 22.213 24L14.017 24L14.017 21ZM3.01705 21L3.01705 18C3.01705 16.896 3.41705 15.906 4.21705 15.114C5.01705 14.322 5.91705 13.926 6.91705 13.926C7.57705 13.926 8.11705 14.124 8.53705 14.52C8.97705 14.916 9.19705 15.426 9.19705 16.05C9.19705 17.07 8.61705 17.844 7.45705 18.27C7.69705 18.906 8.27705 19.224 9.19705 19.224C10.0071 19.224 10.667 18.846 11.177 18.09C11.707 17.316 11.9721 16.356 11.9721 15.21C11.9721 13.122 11.2071 11.232 9.67705 9.54C8.16705 7.824 6.22705 6.966 3.85705 6.966L3.85705 4C6.82705 4 9.31705 5.096 11.277 7.29C13.257 9.492 14.247 12.306 14.247 16C14.247 19.668 13.257 22.428 11.277 24L3.01705 24L3.01705 21Z" /></svg>;

export default LandingPage;
