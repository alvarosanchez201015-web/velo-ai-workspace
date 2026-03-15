import React, { useState, useEffect, useRef } from 'react';
import Sidebar from './components/Sidebar';
import WalletCard from './components/WalletCard';
import MarketChart from './components/MarketChart';
import ValueHunterTable from './components/ValueHunterTable';
import AddFundsModal from './components/AddFundsModal';
import DeployModal from './components/DeployModal';
import WalletView from './components/WalletView';
import useLiveBurn from './hooks/useLiveBurn';
import VeloMarketplaceGrid from './components/VeloMarketplaceGrid';
import ActiveLeaseCard from './components/ActiveLeaseCard';
import Workspace from './components/Workspace';
import VeloWorkspace from './components/VeloWorkspace';
import GlobalNetworkMap from './components/GlobalNetworkMap';

import LandingPage from './components/LandingPage';
import VeloLanding from './pages/VeloLanding';
import FeaturesPage from './components/FeaturesPage';
import ModelsPage from './components/ModelsPage';
import PricingPage from './components/PricingPage';
import AuthModal from './components/AuthModal';

import Toast from './components/Toast';

function App() {
  const [activeTab, setActiveTab] = useState('marketplace');
  const mainContentRef = useRef(null);

  // Scroll to top when activeTab changes
  useEffect(() => {
    if (mainContentRef.current) {
      mainContentRef.current.scrollTo(0, 0);
    }
  }, [activeTab]);

  // Currency State with Live Fetch
  const [rates, setRates] = useState({ USD: 1, EUR: 0.92, GBP: 0.79, JPY: 148, KRW: 1340 });
  const currencies = [
    { code: 'USD', symbol: '$' },
    { code: 'EUR', symbol: '€' },
    { code: 'GBP', symbol: '£' },
    { code: 'JPY', symbol: '¥' },
    { code: 'KRW', symbol: '₩' },
  ];
  const [currency, setCurrency] = useState('USD');
  const currentRate = rates[currency] || 1; // Safeguard
  const currencySymbol = currencies.find(c => c.code === currency)?.symbol || '$';

  // Fetch Live Rates
  useEffect(() => {
    const fetchRates = async () => {
      try {
        const res = await fetch('https://api.frankfurter.app/latest?from=USD');
        if (!res.ok) throw new Error('Failed to fetch rates');
        const data = await res.json();
        // Update rates, keeping USD: 1 and merging others
        // Frankfurter returns { rates: { EUR: ..., GBP: ... } }
        setRates(prev => ({
          ...prev,
          ...data.rates
        }));
        console.log('Live currency rates updated:', data.rates);
      } catch (err) {
        console.warn('Currency fetch failed, using fallbacks:', err);
      }
    };

    fetchRates();
  }, []);

  // State for Interactive Features
  const [activeNodes, setActiveNodes] = useState([]);
  const [burnRate, setBurnRate] = useState(0);

  // Use our Hook
  const { balance, addFunds, setBalance } = useLiveBurn(2.00, burnRate);

  // AI Lease State
  const [activeLease, setActiveLease] = useState(null);

  // Modal States
  const [isAddFundsOpen, setIsAddFundsOpen] = useState(false);
  const [isDeployOpen, setIsDeployOpen] = useState(false);
  const [selectedDeal, setSelectedDeal] = useState(null);
  const [toast, setToast] = useState({ show: false, message: '' });
  const [isWorkspaceOpen, setIsWorkspaceOpen] = useState(false);
  const [showLanding, setShowLanding] = useState(true);
  const [publicView, setPublicView] = useState('landing');
  const [isAuthOpen, setIsAuthOpen] = useState(false);
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [user, setUser] = useState(null);

  // ... (rest of simple states)
  // Lease Sync Effect
  useEffect(() => {
    const syncLease = async () => {
      try {
        const res = await fetch('http://localhost:3000/api/ai/active-lease'); // Ensure backend URL is correct
        const data = await res.json();
        if (data.active) {
          console.log("Restoring active session:", data);
          setActiveLease({
            id: data.id,
            modelId: data.model_id,
            modelName: data.modelName,
            startTime: data.start_time,
            endTime: data.end_time,
            active: true,
            token: 'valid-session-token' // Backend should provide this in real impl
          });
        }
      } catch (err) {
        console.warn("Lease sync failed (backend offline?):", err);
      }
    };
    syncLease();
  }, []);


  // ... (inside render)
  if (showLanding) {
    const handleNavigate = (view) => {
      setPublicView(view);
      window.scrollTo(0, 0);
    };

    return (
      <>
        {publicView === 'landing' && <LandingPage onNavigate={handleNavigate} onGetStarted={() => setIsAuthOpen(true)} />}
        {publicView === 'features' && <FeaturesPage onNavigate={handleNavigate} onGetStarted={() => setIsAuthOpen(true)} />}
        {publicView === 'models' && <ModelsPage onNavigate={handleNavigate} onGetStarted={() => setIsAuthOpen(true)} />}
        {publicView === 'pricing' && <PricingPage onNavigate={handleNavigate} onGetStarted={() => setIsAuthOpen(true)} />}

        <AuthModal
          isOpen={isAuthOpen}
          onClose={() => setIsAuthOpen(false)}
          onLogin={(userData) => {
            setIsAuthenticated(true);
            setUser(userData);
            setShowLanding(false);
            setIsAuthOpen(false);
            setToast({ show: true, message: `Welcome, ${userData?.given_name || userData?.name || 'Engineer'}` });
          }}
        />
      </>
    );
  }


  const handleDeployClick = (deal) => {
    setSelectedDeal(deal);
    setIsDeployOpen(true);
  };

  const handleDeployConfirm = async (deal) => {
    // Check if it's a Lease (has pricePerMinute or totalCost from new modal)
    if (deal.pricePerMinute) {
      // --- LEASE LOGIC ---
      const minutes = deal.minutes;
      const totalCost = deal.totalCost;

      if (balance < totalCost) {
        setToast({ show: true, message: 'Insufficient funds for this lease.' });
        return;
      }

      try {
        // Call Backend
        const res = await fetch('http://localhost:3000/api/velo/lease', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ modelId: deal.id, minutes: minutes })
        });
        const data = await res.json();
        if (!res.ok) throw new Error(data.error);

        // Deduct Balance
        setBalance(prev => prev - totalCost);

        // Activate Lease
        setActiveLease({
          id: data.leaseId,
          modelId: deal.id,
          modelName: deal.name,
          startTime: Date.now(),
          endTime: data.endTime,
          active: true,
          credits: { credits_remaining: data.credits, credits_limit: data.credits }
        });

        setToast({ show: true, message: `Access Granted: ${deal.name}` });
        setIsWorkspaceOpen(true); // Auto-open workspace

      } catch (err) {
        console.error("Lease failed", err);
        setToast({ show: true, message: "Lease Failed: " + err.message });
      }

    } else {
      // --- NODE LOGIC ---
      const newNode = { ...deal, id: Date.now(), deployedAt: new Date() };
      setActiveNodes([...activeNodes, newNode]);
      setBurnRate(prev => prev + deal.price); // Increase burn rate
      setToast({ show: true, message: 'Mission Started: Instance Deployed' });
    }
    setIsDeployOpen(false);
  };

  // AI Rent Handler
  const handleRentModel = async (model) => {
    // 1. Check Balance
    if (balance < 0.05) { // Min amount
      alert("Insufficient funds. Please add credits.");
      return;
    }

    // 2. Call Velo Lease API
    try {
      const res = await fetch('http://localhost:3000/api/velo/lease', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ modelId: model.id, minutes: 15 }) // Default 15 minutes
      });

      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Lease failed');

      // Update Balance
      // Cost is pricePerMinute * 15
      setBalance(prev => prev - (model.pricePerMinute * 15));

      // Set Lease
      setActiveLease({
        id: data.leaseId,
        modelId: model.id,
        modelName: model.name,
        startTime: Date.now(),
        endTime: data.endTime,
        active: true,
        credits: { credits_remaining: data.credits, credits_limit: data.credits }
      });

      setToast({ show: true, message: `Access Granted: ${model.name}` });

    } catch (err) {
      console.error("Lease Error", err);
      setToast({ show: true, message: "Lease Failed: " + err.message });
    }
  };

  // Launch Workspace
  const handleLaunchApp = () => {
    setIsWorkspaceOpen(true);
    setToast({ show: true, message: "Establishing Secure Channel..." });
  };

  if (isWorkspaceOpen && activeLease) {
    return <Workspace lease={activeLease} onRenew={() => handleRenewLease(activeLease)} onClose={() => setIsWorkspaceOpen(false)} />;
  }

  if (showLanding) {
    return (
      <>
        <LandingPage onGetStarted={() => setIsAuthOpen(true)} />
        <AuthModal
          isOpen={isAuthOpen}
          onClose={() => setIsAuthOpen(false)}
          onLogin={(userData) => {
            setIsAuthenticated(true);
            setUser(userData);
            setShowLanding(false);
            setIsAuthOpen(false);
            setToast({ show: true, message: `Welcome, ${userData?.given_name || userData?.name || 'Engineer'}` });
          }}
        />
      </>
    );
  }

  // Handle Opening Chat from History
  const handleOpenChat = (chat) => {
    // Construct lease object from history item
    setActiveLease({
      id: chat.id, // Conversation ID
      conversationId: chat.id,
      modelId: chat.model_id,
      modelName: chat.title, // or fetch logic
      // Approximate timestamps if not saved in history-listing (server logic enhances this)
      // For expired view-only, time doesn't matter as much, but we need to know it's expired
      active: chat.isActive,
      token: 'historical-session'
    });
    setIsWorkspaceOpen(true);
    setToast({ show: true, message: chat.isActive ? "Resuming Session..." : "Viewing Archived Session" });
  };

  // Renew Lease Logic
  const handleRenewLease = async (lease) => {
    try {
      const res = await fetch('http://localhost:3000/api/ai/rent', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ modelId: lease.modelId })
      });

      const data = await res.json();

      if (!res.ok) {
        if (res.status === 402) {
          alert("Insufficient funds to renew lease. Please add credits.");
          setIsAddFundsOpen(true);
          return;
        }
        throw new Error(data.error || 'Renewal failed');
      }

      // Update Balance
      // We assume the backend deducted successfully. We should ideally fetch wallet balance to be sure,
      // but for smoother UX we'll deduct an estimated amount or just re-fetch wallet.
      // For now, let's just re-fetch wallet if possible, or manually decrement if we knew the price.
      // Since we don't know the price here easily without looking up the model, let's trusting useLiveBurn's effect 
      // or just force a balance update if we can. 
      // Actually, let's just update the lease state to be active.

      setActiveLease(prev => ({
        ...prev,
        id: data.leaseId,
        startTime: Date.now(),
        endTime: data.endTime,
        active: true,
        token: 'valid-session-token' // New valid token
      }));
      setToast({ show: true, message: "Session Renewed Successfully" });

    } catch (err) {
      console.error("Renew error:", err);
      setToast({ show: true, message: "Renewal Failed: " + err.message });
    }
  };

  return (
    <div className="flex h-screen bg-[#191C1F] overflow-hidden font-sans text-white">
      {/* Sidebar - Fixed Left */}
      <Sidebar activeTab={activeTab} onTabChange={setActiveTab} onOpenChat={handleOpenChat} />

      {/* Main Content Area */}
      <main ref={mainContentRef} className="flex-1 overflow-y-auto relative custom-scrollbar">

        <div className="p-8 md:p-12 max-w-[1600px] mx-auto space-y-8">

          {/* Header */}
          <header className="mb-10 flex justify-between items-end">
            <div>
              <h1 className="text-4xl font-bold tracking-tight text-white mb-2 capitalize">
                {activeTab === 'marketplace' ? 'Command Center' :
                  activeTab === 'aimodels' ? 'Neural Link' : activeTab}
              </h1>
              <p className="text-gray-400 font-medium">Welcome back, {user?.given_name || 'Admin'}</p>
            </div>
            <div className="flex items-center gap-4">
              {/* Currency Selector */}
              <div className="relative group">
                <select
                  value={currency}
                  onChange={(e) => setCurrency(e.target.value)}
                  className="appearance-none bg-[#22282F] text-white text-xs font-bold py-2 pl-4 pr-8 rounded-full border border-white/10 hover:border-[#7F84F6]/50 transition-colors cursor-pointer outline-none focus:ring-1 focus:ring-[#7F84F6]"
                >
                  {currencies.map(c => (
                    <option key={c.code} value={c.code}>{c.code} ({c.symbol})</option>
                  ))}
                </select>
                <div className="absolute right-3 top-1/2 -translate-y-1/2 pointer-events-none text-gray-400">
                  <svg width="10" height="6" viewBox="0 0 10 6" fill="none" xmlns="http://www.w3.org/2000/svg">
                    <path d="M1 1L5 5L9 1" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
                  </svg>
                </div>
              </div>

              <div className="flex items-center gap-2 px-4 py-2 bg-[#22282F] rounded-full border border-white/10">
                <div className="w-2 h-2 rounded-full bg-[#BFFF37]"></div>
                <span className="text-sm font-bold text-white">System Optimal</span>
              </div>
            </div>
          </header>

          {/* Active Lease Card (Global Visibility or just Dashboard?) */}
          {/* Let's show it globally whenever active */}
          {activeLease && activeLease.active && (
            <ActiveLeaseCard lease={activeLease} onLaunch={handleLaunchApp} />
          )}

          {/* Views */}
          {activeTab === 'marketplace' && (
            <>
              <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
                <div className="lg:col-span-1 space-y-8">
                  <div className="h-[320px]">
                    <WalletCard
                      balance={balance}
                      burnRate={burnRate}
                      onAddFunds={() => setIsAddFundsOpen(true)}
                    />
                  </div>
                </div>
                <div className="lg:col-span-2">
                  <MarketChart currency={currencySymbol} rate={currentRate} />
                </div>
              </div>
              <ValueHunterTable onDeploy={handleDeployClick} currency={currencySymbol} rate={currentRate} />
            </>
          )}

          {activeTab === 'aimodels' && (
            <VeloMarketplaceGrid
              onDeploy={handleDeployClick} // Reuse the deploy modal trigger
              currency={currencySymbol}
              rate={currentRate}
              walletBalance={balance}
            />
          )}

          {activeTab === 'wallet' && (
            <WalletView
              balance={balance}
              burnRate={burnRate}
              onAddFunds={() => addFunds(1000)} // Quick action simulates $1000 add
            />
          )}

          {activeTab === 'nodes' && (
            <div className="bg-[#22282F] rounded-3xl p-8 border border-[#273140] min-h-[400px]">
              <h3 className="text-2xl font-bold mb-6">Active Nodes</h3>
              {activeNodes.length === 0 ? (
                <div className="text-center py-12">
                  <p className="text-gray-400">No active compute instances deployed.</p>
                  <button
                    onClick={() => setActiveTab('marketplace')}
                    className="mt-6 px-6 py-3 bg-[#7F84F6] text-white rounded-2xl font-bold hover:opacity-90 transition-opacity active:scale-[0.98] transform"
                  >
                    Deploy New Instance
                  </button>
                </div>
              ) : (
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                  {activeNodes.map(node => (
                    <div key={node.id} className="p-4 bg-[#191C1F] border border-[#273140] rounded-2xl flex justify-between items-center">
                      <div>
                        <p className="font-bold text-white">{node.gpu}</p>
                        <p className="text-xs text-gray-500">{node.provider} • {node.region}</p>
                      </div>
                      <div className="text-right">
                        <div className="inline-block px-2 py-1 bg-[#BFFF37]/10 text-[#BFFF37] rounded text-xs font-bold mb-1">
                          RUNNING
                        </div>
                        <p className="text-sm font-bold text-white">${(node.price / 60).toFixed(4)}/min</p>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}

          {activeTab === 'settings' && (
            <div className="bg-[#22282F] rounded-3xl p-8 border border-[#273140] min-h-[400px]">
              <h3 className="text-xl font-bold mb-6">Global Configuration</h3>
              <div className="space-y-4 max-w-md">
                <div className="flex justify-between items-center p-4 bg-[#191C1F] rounded-xl">
                  <span>Dark Mode</span>
                  <div className="w-10 h-6 bg-[#7F84F6] rounded-full relative">
                    <div className="absolute right-1 top-1 w-4 h-4 bg-white rounded-full"></div>
                  </div>
                </div>
              </div>
            </div>
          )}

        </div>

        {/* Modals */}
        <AddFundsModal
          isOpen={isAddFundsOpen}
          onClose={() => setIsAddFundsOpen(false)}
          onAddFunds={addFunds}
        />

        <DeployModal
          isOpen={isDeployOpen}
          onClose={() => setIsDeployOpen(false)}
          deal={selectedDeal}
          onDeployConfirm={handleDeployConfirm}
        />

        <Toast
          message={toast.message}
          isVisible={toast.show}
          onClose={() => setToast({ ...toast, show: false })}
        />

      </main>
    </div>
  );
}

export default App;
