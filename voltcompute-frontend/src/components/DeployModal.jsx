import React, { useState, useEffect } from 'react';
import { X, Server, CheckCircle, Loader2 } from 'lucide-react';

const DeployModal = ({ isOpen, onClose, deal, onDeployConfirm }) => {
    const [step, setStep] = useState('confirm'); // confirm, provisioning, success
    const [progress, setProgress] = useState(0);
    const [minutes, setMinutes] = useState(15);
    const [cost, setCost] = useState(0);

    // Initialize defaults when modal opens
    useEffect(() => {
        if (isOpen && deal) {
            setStep('confirm');
            setProgress(0);

            // Set default minutes based on guard
            if (deal.guard === 'cinema') {
                setMinutes(15);
            } else {
                setMinutes(15);
            }
        }
    }, [isOpen, deal]);

    useEffect(() => {
        if (deal && deal.pricePerMinute) {
            setCost(minutes * deal.pricePerMinute);
        }
    }, [minutes, deal]);

    useEffect(() => {
        if (step === 'provisioning') {
            const timer = setInterval(() => {
                setProgress(prev => {
                    if (prev >= 100) {
                        clearInterval(timer);
                        setStep('success');
                        return 100;
                    }
                    return prev + 2; // finish in ~2.5s (50 ticks * 50ms)
                });
            }, 50);
            return () => clearInterval(timer);
        }
    }, [step]);

    if (!isOpen || !deal) return null;

    const isLease = !!deal.pricePerMinute; // Check if it's an AI Lease deal

    const handleDeploy = () => {
        setStep('provisioning');
        // Webhook simulation (could be actual API call in App.jsx)
    };

    const handleFinish = () => {
        onDeployConfirm({ ...deal, minutes, totalCost: cost });
        onClose();
    };

    return (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 backdrop-blur-md p-4 animate-fade-in">
            <div className="bg-[#191C1F] border border-[#273140] w-full max-w-lg rounded-3xl overflow-hidden shadow-2xl">

                {/* Header */}
                <div className="p-6 border-b border-[#273140] flex justify-between items-center">
                    <h3 className="text-xl font-bold text-white flex items-center gap-2">
                        {step === 'success' ? <CheckCircle className="text-[#BFFF37]" /> : <Server className="text-[#7F84F6]" />}
                        {step === 'success' ? 'Deployment Complete' : (isLease ? 'Configure Lease' : 'Deploy Instance')}
                    </h3>
                    {step !== 'provisioning' && (
                        <button onClick={onClose} className="text-gray-400 hover:text-white transition-colors">
                            <X size={20} />
                        </button>
                    )}
                </div>

                <div className="p-8">
                    {step === 'confirm' && (
                        <div className="space-y-6">

                            {/* Product Info */}
                            <div className="flex items-center gap-4 p-4 bg-[#22282F] rounded-2xl border border-[#273140]">
                                <div className={`w-12 h-12 rounded-xl flex items-center justify-center text-white font-bold text-lg
                                    ${isLease ? `bg-gradient-to-br ${deal.color}` : 'bg-[#7F84F6]/20 text-[#7F84F6]'}`}>
                                    {isLease ? deal.name.charAt(0) : <Server size={24} />}
                                </div>
                                <div>
                                    <h4 className="text-white font-bold text-lg">{deal.name || deal.gpu}</h4>
                                    <p className="text-gray-400 text-sm">
                                        {isLease ? `${deal.provider} • ${deal.type}` : `${deal.provider} • ${deal.region}`}
                                    </p>
                                </div>
                            </div>

                            {/* Lease Configuration (Slider) */}
                            {isLease ? (
                                <div className="space-y-4">
                                    <div className="flex justify-between items-center text-sm font-bold text-gray-300">
                                        <span>Duration</span>
                                        <span className="text-[#BFFF37]">{minutes} Minutes</span>
                                    </div>
                                    <input
                                        type="range"
                                        min="1"
                                        max="120"
                                        value={minutes}
                                        onChange={(e) => setMinutes(Number(e.target.value))}
                                        className="w-full h-2 bg-[#2C3440] rounded-lg appearance-none cursor-pointer accent-[#7F84F6]"
                                    />
                                    <div className="flex justify-between text-xs text-gray-500 font-medium">
                                        <span>1 min</span>
                                        <span>2 Hours</span>
                                    </div>

                                    {/* Credit Cap Info */}
                                    <div className="p-3 bg-blue-500/10 border border-blue-500/20 rounded-xl flex gap-3 text-xs text-blue-300">
                                        <div className="shrink-0 pt-0.5"><CheckCircle size={14} /></div>
                                        <div>
                                            <span className="font-bold">Deep Reasoning Included</span>
                                            <p className="opacity-80 mt-0.5">
                                                Includes up to <strong className="text-white">${(cost * 0.85).toFixed(2)}</strong> of deep reasoning tokens.
                                            </p>
                                        </div>
                                    </div>

                                    {/* Cinema Guard Warning */}
                                    {deal.guard === 'cinema' && minutes < 15 && (
                                        <div className="p-3 bg-red-500/10 border border-red-500/20 rounded-xl flex gap-3 text-xs text-red-400 animate-pulse">
                                            <div className="shrink-0 pt-0.5"><X size={14} /></div>
                                            <div>
                                                <span className="font-bold">Minimum Lease Requirement</span>
                                                <p className="opacity-80 mt-0.5">
                                                    Cinema-grade models require a minimum of 15 minutes to initialize.
                                                </p>
                                            </div>
                                        </div>
                                    )}
                                </div>
                            ) : (
                                /* Standard Node Info */
                                <div className="space-y-2">
                                    <div className="flex justify-between text-sm">
                                        <span className="text-gray-400">Hourly Rate</span>
                                        <span className="text-white font-bold">${(deal.price / 60).toFixed(4)}/min</span>
                                    </div>
                                    <div className="h-px bg-[#273140] my-2"></div>
                                    <div className="flex justify-between text-base">
                                        <span className="text-gray-300">Est. Daily Cost</span>
                                        <span className="text-[#7F84F6] font-bold">${(deal.price * 24).toFixed(2)}</span>
                                    </div>
                                </div>
                            )}

                            {/* Cost Summary & Action */}
                            <div className="pt-4 border-t border-white/5">
                                <div className="flex justify-between items-end mb-4">
                                    <span className="text-gray-400 text-sm font-bold uppercase tracking-wider">Total</span>
                                    <span className="text-white font-bold text-2xl">
                                        ${isLease ? cost.toFixed(2) : deal.price.toFixed(2)}
                                        {isLease && <span className="text-sm text-gray-500 font-normal ml-1">USD</span>}
                                        {!isLease && <span className="text-sm text-gray-500 font-normal ml-1">/min</span>}
                                    </span>
                                </div>

                                <button
                                    onClick={handleDeploy}
                                    disabled={isLease && deal.guard === 'cinema' && minutes < 15}
                                    className="w-full py-4 bg-[#7F84F6] hover:bg-[#6f74ea] disabled:bg-[#2C3440] disabled:text-gray-500 text-white rounded-2xl font-bold text-lg shadow-soft transition-all active:scale-[0.98] flex items-center justify-center gap-2"
                                >
                                    {isLease && deal.guard === 'cinema' && minutes < 15 ? 'Increase Duration' : 'Confirm & Deploy'}
                                </button>
                            </div>
                        </div>
                    )}

                    {step === 'provisioning' && (
                        <div className="py-8 text-center space-y-6">
                            <div className="relative w-20 h-20 mx-auto">
                                <Loader2 className="w-full h-full text-[#7F84F6] animate-spin" />
                            </div>
                            <div>
                                <h4 className="text-white font-bold text-lg mb-2">{isLease ? 'Initializing secure channel...' : 'Provisioning Instance...'}</h4>
                                <p className="text-gray-400 text-sm">
                                    {isLease ? `Allocating ${deal.name} resources` : `Allocating ${deal.gpu} on ${deal.provider}`}
                                </p>
                            </div>
                            <div className="w-full h-2 bg-[#22282F] rounded-full overflow-hidden">
                                <div
                                    className="h-full bg-[#7F84F6] transition-all duration-75 ease-linear"
                                    style={{ width: `${progress}%` }}
                                ></div>
                            </div>
                        </div>
                    )}

                    {step === 'success' && (
                        <div className="py-4 text-center space-y-6">
                            <p className="text-gray-300">
                                {isLease
                                    ? `Your ${minutes}-minute session with ${deal.name} is ready.`
                                    : 'Your instance is now active and accessible via the Nodes tab.'}
                            </p>
                            <button
                                onClick={handleFinish}
                                className="w-full py-4 bg-[#BFFF37] hover:bg-[#aee632] text-[#191C1F] rounded-2xl font-bold text-lg shadow-soft transition-all"
                            >
                                {isLease ? 'Enter Workspace' : 'Go to Dashboard'}
                            </button>
                        </div>
                    )}
                </div>

            </div>
        </div>
    );
};

export default DeployModal;
