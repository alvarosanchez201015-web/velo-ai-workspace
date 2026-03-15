import React, { useEffect, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { AlertTriangle, CheckCircle, Info, X } from 'lucide-react';

/**
 * NotificationToast
 * Displays a temporary alert toast, specifically styled for Velo Overage warnings.
 * 
 * Props:
 * - message: string (Text to display)
 * - type: 'warning' | 'success' | 'info' | 'error' (Default: 'warning' for overage)
 * - isVisible: boolean (Control visibility)
 * - onClose: function (Callback to close)
 * - duration: number (Auto-dismiss time in ms, default 4000)
 */
const NotificationToast = ({
    message,
    type = 'warning',
    isVisible,
    onClose,
    duration = 4000
}) => {

    useEffect(() => {
        if (isVisible && duration > 0) {
            const timer = setTimeout(() => {
                onClose();
            }, duration);
            return () => clearTimeout(timer);
        }
    }, [isVisible, duration, onClose]);

    const getStyles = () => {
        switch (type) {
            case 'warning':
                return {
                    bg: 'bg-yellow-500/10',
                    border: 'border-yellow-500/50',
                    text: 'text-yellow-200',
                    icon: <AlertTriangle size={20} className="text-yellow-400" />
                };
            case 'error':
                return {
                    bg: 'bg-red-500/10',
                    border: 'border-red-500/50',
                    text: 'text-red-200',
                    icon: <X size={20} className="text-red-400" />
                };
            case 'success':
                return {
                    bg: 'bg-green-500/10',
                    border: 'border-green-500/50',
                    text: 'text-green-200',
                    icon: <CheckCircle size={20} className="text-green-400" />
                };
            default: // info
                return {
                    bg: 'bg-blue-500/10',
                    border: 'border-blue-500/50',
                    text: 'text-blue-200',
                    icon: <Info size={20} className="text-blue-400" />
                };
        }
    };

    const style = getStyles();

    return (
        <AnimatePresence>
            {isVisible && (
                <motion.div
                    initial={{ opacity: 0, y: -20, scale: 0.95 }}
                    animate={{ opacity: 1, y: 0, scale: 1 }}
                    exit={{ opacity: 0, y: -20, scale: 0.95 }}
                    className="fixed top-24 right-6 z-[100] flex items-start gap-4 p-4 rounded-xl backdrop-blur-md shadow-2xl border max-w-sm w-full"
                // Inline styles for specificity if needed, but Tailwind classes below handle it
                >
                    {/* Glassmorphism Background Layer */}
                    <div className={`absolute inset-0 ${style.bg} rounded-xl -z-10`} />
                    <div className={`absolute inset-0 border ${style.border} rounded-xl pointer-events-none`} />

                    <div className="shrink-0 pt-0.5">
                        {style.icon}
                    </div>

                    <div className="flex-1">
                        <p className={`text-sm font-medium ${style.text} leading-relaxed`}>
                            {message}
                        </p>
                    </div>

                    <button
                        onClick={onClose}
                        className="shrink-0 p-1 rounded-lg hover:bg-white/10 transition-colors text-white/50 hover:text-white"
                    >
                        <X size={16} />
                    </button>
                </motion.div>
            )}
        </AnimatePresence>
    );
};

export default NotificationToast;
