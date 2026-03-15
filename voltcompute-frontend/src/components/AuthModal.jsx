import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { X, Mail, Lock, ArrowRight, Github, Chrome } from 'lucide-react';
import { useGoogleLogin } from '@react-oauth/google';
import VeloLogo from './VeloLogo';

const AuthModal = ({ isOpen, onClose, onLogin }) => {
    const [isLogin, setIsLogin] = useState(false);
    const [isLoading, setIsLoading] = useState(false);

    const googleLogin = useGoogleLogin({
        onSuccess: async (tokenResponse) => {
            setIsLoading(true);
            try {
                const res = await fetch('https://www.googleapis.com/oauth2/v3/userinfo', {
                    headers: { Authorization: `Bearer ${tokenResponse.access_token}` },
                });
                const user = await res.json();
                onLogin(user);
            } catch (err) {
                console.error("Google Login Failed", err);
                setIsLoading(false);
            }
        },
        onError: () => setIsLoading(false),
    });

    const handleSubmit = (e) => {
        e.preventDefault();
        setIsLoading(true);
        // Simulate API call
        setTimeout(() => {
            setIsLoading(false);
            onLogin({ name: 'Demo User', email: 'demo@velo.com' });
        }, 1500);
    };

    if (!isOpen) return null;

    return (
        <AnimatePresence>
            <div className="fixed inset-0 z-[60] flex items-center justify-center p-4">
                <motion.div
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    exit={{ opacity: 0 }}
                    onClick={onClose}
                    className="absolute inset-0 bg-black/60 backdrop-blur-sm"
                />

                <motion.div
                    initial={{ opacity: 0, scale: 0.95, y: 20 }}
                    animate={{ opacity: 1, scale: 1, y: 0 }}
                    exit={{ opacity: 0, scale: 0.95, y: 20 }}
                    className="relative w-full max-w-md bg-[#191C1F] border border-white/10 rounded-[32px] shadow-2xl overflow-hidden"
                >
                    {/* Header Graphic */}
                    <div className="absolute top-0 inset-x-0 h-32 bg-gradient-to-b from-[#7F84F6]/20 to-transparent pointer-events-none"></div>

                    <button
                        onClick={onClose}
                        className="absolute top-6 right-6 p-2 text-gray-400 hover:text-white hover:bg-white/5 rounded-full transition-colors z-10"
                    >
                        <X size={20} />
                    </button>

                    <div className="p-8 pt-10 relative z-0">
                        <div className="text-center mb-8">
                            <VeloLogo className="w-12 h-12 mx-auto mb-4" />
                            <h2 className="text-3xl font-bold text-white mb-2 font-inter-tight">
                                {isLogin ? 'Welcome Back' : 'Create Account'}
                            </h2>
                            {!isLogin && (
                                <div className="inline-block px-3 py-1 mb-2 rounded-full bg-[#BFFF37]/10 text-[#BFFF37] text-xs font-bold uppercase tracking-wider border border-[#BFFF37]/20">
                                    Get $2.00 Free Credit
                                </div>
                            )}
                            <p className="text-gray-400 text-sm">
                                {isLogin ? 'Enter your credentials to access the grid.' : 'Join to claim your starting balance.'}
                            </p>
                        </div>

                        {/* Social Auth */}
                        <div className="grid grid-cols-2 gap-4 mb-8">
                            <button className="flex items-center justify-center gap-2 p-3 rounded-xl bg-[#22282F] hover:bg-[#2C3440] border border-white/5 hover:border-white/10 transition-all text-white font-medium text-sm group">
                                <Github size={18} className="text-gray-400 group-hover:text-white transition-colors" />
                                GitHub
                            </button>
                            <button
                                onClick={() => googleLogin()}
                                className="flex items-center justify-center gap-2 p-3 rounded-xl bg-[#22282F] hover:bg-[#2C3440] border border-white/5 hover:border-white/10 transition-all text-white font-medium text-sm group"
                            >
                                <div className="w-4 h-4 rounded-full border-2 border-current text-white flex items-center justify-center text-[8px] font-bold">G</div>
                                Google
                            </button>
                        </div>

                        <div className="relative mb-8">
                            <div className="absolute inset-0 flex items-center">
                                <div className="w-full border-t border-white/5"></div>
                            </div>
                            <div className="relative flex justify-center text-xs uppercase">
                                <span className="bg-[#191C1F] px-4 text-gray-500 font-medium tracking-widest">Or continue with</span>
                            </div>
                        </div>

                        <form onSubmit={handleSubmit} className="space-y-5">
                            <div className="space-y-2">
                                <label className="text-xs font-bold text-gray-500 uppercase tracking-wider ml-1">Email Address</label>
                                <div className="relative">
                                    <Mail className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-500" size={18} />
                                    <input
                                        type="email"
                                        required
                                        placeholder="name@company.com"
                                        className="w-full bg-[#0F1113] border border-white/10 focus:border-[#7F84F6] rounded-xl py-3.5 pl-12 pr-4 text-white placeholder-gray-600 focus:outline-none focus:ring-1 focus:ring-[#7F84F6] transition-all"
                                    />
                                </div>
                            </div>

                            <div className="space-y-2">
                                <label className="text-xs font-bold text-gray-500 uppercase tracking-wider ml-1">Password</label>
                                <div className="relative">
                                    <Lock className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-500" size={18} />
                                    <input
                                        type="password"
                                        required
                                        placeholder="••••••••••••"
                                        className="w-full bg-[#0F1113] border border-white/10 focus:border-[#7F84F6] rounded-xl py-3.5 pl-12 pr-4 text-white placeholder-gray-600 focus:outline-none focus:ring-1 focus:ring-[#7F84F6] transition-all"
                                    />
                                </div>
                            </div>

                            <button
                                type="submit"
                                disabled={isLoading}
                                className="w-full bg-[#7F84F6] hover:bg-[#6c71e0] disabled:bg-[#7F84F6]/50 text-white font-bold py-4 rounded-xl transition-all active:scale-[0.98] shadow-lg shadow-[#7F84F6]/25 flex items-center justify-center gap-2 mt-2"
                            >
                                {isLoading ? (
                                    <div className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                                ) : (
                                    <>
                                        {isLogin ? 'Sign In' : 'Create Account'}
                                        <ArrowRight size={18} />
                                    </>
                                )}
                            </button>
                        </form>

                        <div className="mt-8 text-center">
                            <p className="text-gray-400 text-sm">
                                {isLogin ? "Don't have an account? " : "Already have an account? "}
                                <button
                                    onClick={() => setIsLogin(!isLogin)}
                                    className="text-[#7F84F6] hover:text-[#9EA2FF] font-bold transition-colors"
                                >
                                    {isLogin ? 'Sign Up' : 'Log In'}
                                </button>
                            </p>
                        </div>
                    </div>
                </motion.div>
            </div>
        </AnimatePresence>
    );
};

export default AuthModal;
