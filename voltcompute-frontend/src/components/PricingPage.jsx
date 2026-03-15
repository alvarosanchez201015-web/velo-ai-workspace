import React from 'react';
import { motion } from 'framer-motion';
import LandingNav from './LandingNav';
import { Check } from 'lucide-react';

const PricingPage = ({ onNavigate, onGetStarted }) => {
    return (
        <div className="min-h-screen bg-[#191C1F] text-white font-sans selection:bg-[#7F84F6] selection:text-white overflow-x-hidden">
            <LandingNav onNavigate={onNavigate} onGetStarted={onGetStarted} activePage="pricing" />

            <div className="pt-32 pb-20 px-6 max-w-7xl mx-auto">
                <div className="text-center mb-16">
                    <h1 className="text-5xl font-bold mb-6">Pay Only For What You Use</h1>
                    <p className="text-xl text-gray-400 max-w-2xl mx-auto">
                        No monthly subscriptions. No "use it or lose it" credits. Just pure, on-demand compute.
                    </p>
                </div>

                <div className="grid md:grid-cols-2 gap-8 max-w-4xl mx-auto">
                    {/* Standard Card */}
                    <div className="p-8 rounded-[32px] bg-[#22282F] border border-white/5">
                        <h3 className="text-2xl font-bold mb-2">Competitors</h3>
                        <div className="text-sm text-gray-400 mb-8">OpenAI, Anthropic, Perplexity Pro</div>
                        <div className="text-5xl font-bold mb-2 text-gray-400 line-through decoration-red-500/50">$60+<span className="text-lg text-gray-500 font-normal">/mo</span></div>
                        <p className="text-gray-400 mb-8">For 3 separate subscriptions you might not use every day.</p>
                        <ul className="space-y-4 mb-8">
                            <li className="flex items-center gap-3 text-gray-400"><Check size={18} /> Monthly commitment</li>
                            <li className="flex items-center gap-3 text-gray-400"><Check size={18} /> Credits expire</li>
                            <li className="flex items-center gap-3 text-gray-400"><Check size={18} /> Vendor lock-in</li>
                        </ul>
                    </div>

                    {/* Velo Card */}
                    <div className="p-8 rounded-[32px] bg-[#1d2126] border border-[#7F84F6] relative overflow-hidden">
                        <div className="absolute top-0 right-0 bg-[#7F84F6] text-white text-xs font-bold px-3 py-1 rounded-bl-xl">BEST VALUE</div>
                        <h3 className="text-2xl font-bold mb-2 text-[#7F84F6]">Velo</h3>
                        <div className="text-sm text-gray-400 mb-8">Universal Access</div>
                        <div className="text-5xl font-bold mb-2 text-white">$0<span className="text-lg text-gray-500 font-normal">/mo</span></div>
                        <p className="text-gray-400 mb-8">Pay-as-you-go. Prices start at $0.28/hr for premium models.</p>
                        <ul className="space-y-4 mb-8">
                            <li className="flex items-center gap-3 text-white"><Check size={18} className="text-[#7F84F6]" /> No commitments</li>
                            <li className="flex items-center gap-3 text-white"><Check size={18} className="text-[#7F84F6]" /> Credits never expire</li>
                            <li className="flex items-center gap-3 text-white"><Check size={18} className="text-[#7F84F6]" /> Access 15+ models</li>
                        </ul>
                        <button onClick={onGetStarted} className="w-full py-4 bg-[#7F84F6] hover:bg-[#686de0] text-white rounded-xl font-bold transition-colors">
                            Start Free
                        </button>
                    </div>
                </div>

                {/* FAQ */}
                <div className="mt-24 max-w-3xl mx-auto">
                    <h2 className="text-3xl font-bold mb-12 text-center">Frequently Asked Questions</h2>
                    <div className="space-y-8">
                        {[
                            { q: "Do my credits expire?", a: "Never. If you buy $10 of credits today and don't use them for a year, they will still be there waiting for you." },
                            { q: "Can I switch models instantly?", a: "Yes. You can end a GPT-4 session and start a Claude 3 session in seconds. You are only billed for the minutes you used." },
                            { q: "Is there an API?", a: "Absolutely. Velo is API-first. You can manage your wallet, deploy models, and stream responses entirely programmatically." }
                        ].map((faq, i) => (
                            <div key={i} className="border-b border-white/5 pb-8">
                                <h4 className="text-xl font-bold mb-3">{faq.q}</h4>
                                <p className="text-gray-400 leading-relaxed">{faq.a}</p>
                            </div>
                        ))}
                    </div>
                </div>
            </div>
        </div>
    );
};

export default PricingPage;
