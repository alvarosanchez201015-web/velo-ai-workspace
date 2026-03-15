import React, { useState } from 'react';
import { X, CreditCard, Check } from 'lucide-react';
import clsx from 'clsx'; // Ensure you have this installed or just use string interp

const AddFundsModal = ({ isOpen, onClose, onAddFunds }) => {
    const [amount, setAmount] = useState(1000);
    const [processing, setProcessing] = useState(false);

    if (!isOpen) return null;

    const handlePayment = () => {
        setProcessing(true);
        setTimeout(() => {
            onAddFunds(amount);
            setProcessing(false);
            onClose();
        }, 1500); // Simulate API call
    };

    const presets = [500, 1000, 2500, 5000];

    return (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm p-4">
            <div className="bg-[#191C1F] border border-[#273140] w-full max-w-md rounded-2xl overflow-hidden shadow-2xl transform transition-all">
                {/* Header */}
                <div className="p-6 border-b border-[#273140] flex justify-between items-center">
                    <h3 className="text-xl font-bold text-white">Add Funds</h3>
                    <button onClick={onClose} className="text-gray-400 hover:text-white transition-colors">
                        <X size={20} />
                    </button>
                </div>

                {/* Body */}
                <div className="p-6 space-y-6">

                    {/* Amount Selector */}
                    <div className="space-y-3">
                        <label className="text-sm font-medium text-gray-400">Select Amount</label>
                        <div className="grid grid-cols-4 gap-2">
                            {presets.map(preset => (
                                <button
                                    key={preset}
                                    onClick={() => setAmount(preset)}
                                    className={clsx(
                                        "py-2 rounded-2xl text-sm font-bold border transition-all active:scale-[0.98]",
                                        amount === preset
                                            ? "bg-[#7F84F6] text-white border-[#7F84F6]"
                                            : "bg-[#22282F] text-gray-400 border-[#273140] hover:border-gray-500"
                                    )}
                                >
                                    ${preset}
                                </button>
                            ))}
                        </div>
                    </div>

                    {/* Amount Display */}
                    <div className="bg-[#22282F] p-4 rounded-2xl border border-[#273140] flex justify-between items-center">
                        <span className="text-gray-400 font-medium">Total to Pay</span>
                        <span className="text-2xl font-bold text-white">${amount.toLocaleString()}</span>
                    </div>

                    {/* Dummy Card */}
                    <div className="p-4 rounded-2xl border border-[#273140] bg-gradient-to-br from-[#22282F] to-[#191C1F] flex items-center gap-4 opacity-80 cursor-not-allowed">
                        <div className="w-10 h-10 bg-[#2C3440] rounded-full flex items-center justify-center">
                            <CreditCard size={20} className="text-gray-400" />
                        </div>
                        <div className="flex-1">
                            <p className="text-sm font-bold text-white">•••• 4242</p>
                            <p className="text-xs text-gray-500">Visa ending in 4242</p>
                        </div>
                        <div className="w-4 h-4 rounded-full border border-gray-600"></div>
                    </div>

                </div>

                {/* Footer */}
                <div className="p-6 border-t border-[#273140] bg-[#191C1F]">
                    <button
                        onClick={handlePayment}
                        disabled={processing}
                        className="w-full py-4 bg-[#7F84F6] hover:bg-[#6f74ea] text-white rounded-2xl font-bold text-lg shadow-soft transition-all active:scale-[0.98] flex items-center justify-center gap-2"
                    >
                        {processing ? (
                            <>Processing...</>
                        ) : (
                            <>Confirm Payment</>
                        )}
                    </button>
                </div>
            </div>
        </div>
    );
};

export default AddFundsModal;
