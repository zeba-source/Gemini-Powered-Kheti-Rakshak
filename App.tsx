import React, { useState } from 'react';
import { UserRole } from './types';
import Dashboard from './components/Dashboard';
import AlertSystemView from './components/AlertSystemView';
import PredictiveAnalyticsView from './components/PredictiveAnalyticsView';
import CertificationView from './components/CertificationView';

interface TabBtnProps {
  active: boolean;
  onClick: () => void;
  label: string;
}

const TabBtn: React.FC<TabBtnProps> = ({ active, onClick, label }) => {
  return (
    <button 
      onClick={onClick}
      className={`px-4 py-2 rounded-xl text-[10px] font-black uppercase tracking-widest transition-all ${
        active 
          ? "bg-slate-900 text-white shadow-lg" 
          : "text-slate-500 hover:text-slate-700 bg-white shadow-sm border border-slate-100"
      }`}
    >
      {label}
    </button>
  );
};

const App: React.FC = () => {
  const [currentRole, setCurrentRole] = useState<UserRole>(UserRole.FARMER);
  const [activeTab, setActiveTab] = useState<'dashboard' | 'forecast' | 'alerts' | 'certification'>('dashboard');

  const renderContent = () => {
    switch (activeTab) {
      case 'dashboard':
        return <Dashboard role={currentRole} />;
      case 'alerts':
        return <AlertSystemView />;
      case 'forecast':
        return <PredictiveAnalyticsView />;
      case 'certification':
        return <CertificationView />;
      default:
        return <Dashboard role={currentRole} />;
    }
  };

  return (
    <div className="min-h-screen bg-slate-50">
      <nav className="sticky top-0 z-50 bg-white/80 backdrop-blur-md border-b border-slate-200 px-4 py-3">
        <div className="max-w-7xl mx-auto flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div 
            onClick={() => setActiveTab('dashboard')} 
            className="cursor-pointer flex items-center gap-3"
          >
            <div className="w-10 h-10 bg-emerald-600 rounded-2xl flex items-center justify-center text-white shadow-lg shadow-emerald-200">
              🛡️
            </div>
            <div>
              <h1 className="text-xl font-black text-slate-900 leading-none tracking-tighter uppercase italic">Kheti-Rakshak</h1>
              <p className="text-[9px] text-emerald-600 font-black uppercase tracking-[0.25em] mt-1 italic">Biosecurity V3</p>
            </div>
          </div>

          <div className="flex items-center gap-2 overflow-x-auto whitespace-nowrap p-1">
            <TabBtn active={activeTab === 'dashboard'} onClick={() => setActiveTab('dashboard')} label="Platform" />
            {currentRole === UserRole.FARMER && (
              <>
                <TabBtn active={activeTab === 'certification'} onClick={() => setActiveTab('certification')} label="Certification" />
              </>
            )}
            <TabBtn active={activeTab === 'forecast'} onClick={() => setActiveTab('forecast')} label="Forecast" />
            <TabBtn active={activeTab === 'alerts'} onClick={() => setActiveTab('alerts')} label="Alerts" />
          </div>

          <div className="flex flex-col items-end">
            <span className="text-[8px] font-black text-slate-400 uppercase tracking-widest mb-0.5">Stakeholder Context</span>
            <select 
              value={currentRole} 
              onChange={(e) => setCurrentRole(e.target.value as UserRole)}
              className="bg-slate-900 text-white rounded-xl px-4 py-2 text-[10px] font-black uppercase tracking-widest appearance-none cursor-pointer outline-none shadow-xl shadow-slate-200"
            >
              <option value={UserRole.FARMER}>Farmer UI</option>
              <option value={UserRole.VET}>Vet Admin</option>
              <option value={UserRole.GOV}>Analytics</option>
            </select>
          </div>
        </div>
      </nav>

      <main className="max-w-7xl mx-auto px-4 py-12">
        {renderContent()}
      </main>

      <footer className="max-w-7xl mx-auto px-4 py-12 border-t border-slate-200 flex justify-between items-center text-[10px] font-black uppercase text-slate-400 tracking-widest">
        <span>© 2024 Kheti-Rakshak • Biosecurity Platform</span>
        <div className="flex gap-6">
          <span className="hover:text-emerald-600 cursor-pointer">Submission Bundle</span>
          <span className="hover:text-emerald-600 cursor-pointer">API Docs</span>
        </div>
      </footer>
    </div>
  );
};

export default App;