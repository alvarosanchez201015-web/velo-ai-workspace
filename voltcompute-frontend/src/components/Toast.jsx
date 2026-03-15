import React, { useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Check } from 'lucide-react';

const Toast = ({ message, isVisible, onClose }) => {
    useEffect(() => {
        if (isVisible) {
            const timer = setTimeout(() => {
                onClose();
            }, 3000);
            return () => clearTimeout(timer);
        }
    }, [isVisible, onClose]);

    return (
        <AnimatePresence>
            {isVisible && (
                <motion.div
                    initial={{ opacity: 0, y: 50, scale: 0.9 }}
                    animate={{ opacity: 1, y: 0, scale: 1 }}
                    exit={{ opacity: 0, y: 20, scale: 0.95 }}
                    transition={{ type: "spring", stiffness: 300, damping: 20 }}
                    className="fixed bottom-8 left-1/2 transform -translate-x-1/2 z-50 flex items-center gap-3 px-6 py-3 bg-[#22282F] border border-[#BFFF37]/20 rounded-full shadow-2xl"
                >
                    <div className="w-6 h-6 rounded-full bg-[#BFFF37] flex items-center justify-center">
                        <Check size={14} className="text-[#191C1F] font-bold" strokeWidth={3} />
                    </div>
                    <span className="text-white font-bold text-sm">{message}</span>

                    {/* Pulsing ring effect */}
                    <div className="absolute inset-0 border border-[#BFFF37]/10 rounded-full animate-ping pointer-events-none"></div>
                </motion.div>
            )}
        </AnimatePresence>
    );
};

export default Toast;
