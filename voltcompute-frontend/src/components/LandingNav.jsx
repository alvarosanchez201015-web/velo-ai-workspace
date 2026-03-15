import React, { useState, useEffect } from 'react';
import VeloLogo from './VeloLogo';

const LandingNav = ({ onNavigate, onGetStarted, activePage = 'landing' }) => {
    // Add scroll listener for glass effect opacity if needed, 
    // or just keep it fixed relative to the page.
    const [scrolled, setScrolled] = useState(false);

    useEffect(() => {
        const handleScroll = () => setScrolled(window.scrollY > 20);
        window.addEventListener('scroll', handleScroll);
        return () => window.removeEventListener('scroll', handleScroll);
    }, []);

    const navLinks = [
        { id: 'features', label: 'Features' },
        { id: 'models', label: 'Models' },
        { id: 'pricing', label: 'Pricing' },
    ];

    return (
        <nav className={`fixed top-0 inset-x-0 z-50 transition-all duration-300 border-b ${scrolled ? 'bg-[#191C1F]/90 backdrop-blur-md border-white/5' : 'bg-transparent border-transparent'}`}>
            <div className="max-w-7xl mx-auto px-6 h-20 flex items-center justify-between">
                <button
                    onClick={() => onNavigate('landing')}
                    className="flex items-center gap-3 hover:opacity-80 transition-opacity"
                >
                    <VeloLogo className="w-10 h-10" />
                    <span className="font-bold text-xl tracking-tight text-white">Velo</span>
                </button>

                <div className="hidden md:flex items-center gap-8 text-sm font-medium text-gray-400">
                    {navLinks.map(link => (
                        <button
                            key={link.id}
                            onClick={() => onNavigate(link.id)}
                            className={`transition-colors ${activePage === link.id ? 'text-white font-bold' : 'hover:text-white'}`}
                        >
                            {link.label}
                        </button>
                    ))}
                </div>

                <div className="flex items-center gap-4">
                    <button
                        onClick={onGetStarted}
                        className="px-5 py-2.5 bg-white/5 hover:bg-white/10 text-white rounded-xl text-sm font-bold border border-white/10 transition-all"
                    >
                        Sign In
                    </button>
                </div>
            </div>
        </nav>
    );
};

export default LandingNav;
