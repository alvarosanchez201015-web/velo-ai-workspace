import React from 'react';

const VeloLogo = ({ className = "w-10 h-10", iconClassName = "w-full h-full" }) => {
    return (
        <div className={`relative flex items-center justify-center ${className}`}>
            <svg
                viewBox="0 0 100 100"
                fill="none"
                xmlns="http://www.w3.org/2000/svg"
                className={iconClassName}
            >
                <defs>
                    <linearGradient id="velo-gradient" x1="0%" y1="0%" x2="100%" y2="100%">
                        <stop offset="0%" stopColor="#7F84F6" />
                        <stop offset="100%" stopColor="#4F46E5" />
                    </linearGradient>
                    <filter id="glow" x="-20%" y="-20%" width="140%" height="140%">
                        <feGaussianBlur stdDeviation="4" result="coloredBlur" />
                        <feMerge>
                            <feMergeNode in="coloredBlur" />
                            <feMergeNode in="SourceGraphic" />
                        </feMerge>
                    </filter>
                </defs>

                {/* Main V Shape */}
                <path
                    d="M30 20 L50 80 L70 20"
                    stroke="url(#velo-gradient)"
                    strokeWidth="12"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    filter="url(#glow)"
                    className="animate-pulse-slow"
                />

                {/* Architectural Accent */}
                <circle cx="50" cy="80" r="4" fill="#fff" />
            </svg>
        </div>
    );
};

export default VeloLogo;
