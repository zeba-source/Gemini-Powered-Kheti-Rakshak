
import React, { useState, useEffect } from 'react';
import { ResponsiveContainer, AreaChart, Area } from 'recharts';
import { UserRole, RiskDataPoint, Incident } from '../types';
import { 
  runBiosecurityCheck, 
  analyzeDiseaseSymptoms, 
  BiosecurityModelType, 
  checkBackendHealth,
  analyzeDiseaseViaBackend,
  calculateRiskViaBackend
} from '../services/geminiService';
import { translations } from '../i18n';
import VetDashboard from './VetDashboard';
import GovDashboard from './GovDashboard';
import AssistantChat from './AssistantChat';

const MOCK_RISK_DATA: RiskDataPoint[] = [
  { date: 'Mon', score: 12 },
  { date: 'Tue', score: 15 },
  { date: 'Wed', score: 45 },
  { date: 'Thu', score: 38 },
  { date: 'Fri', score: 20 },
  { date: 'Sat', score: 18 },
  { date: 'Sun', score: 22 }
];

interface ChecklistItemProps {
  label: string;
  icon: string;
  onFile: (e: React.ChangeEvent<HTMLInputElement>) => void;
  photoRequired?: boolean;
  photoOptional?: boolean;
  result?: any;
  isAnalyzing?: boolean;
  showDetails?: boolean;
  details?: string;
  setDetails?: (val: string) => void;
}

const ChecklistItem: React.FC<ChecklistItemProps> = ({ 
  label, 
  icon, 
  onFile, 
  photoRequired, 
  photoOptional,
  result,
  isAnalyzing,
  showDetails,
  details,
  setDetails
}) => {
  const showIcon = photoRequired || photoOptional;
  return (
    <div className="flex flex-col gap-2">
      <div className="bg-slate-50 p-4 rounded-3xl flex items-center justify-between group hover:bg-white hover:shadow-lg transition-all duration-300">
        <div className="flex items-center gap-4">
          <span className="text-2xl">{icon}</span>
          <div className="flex flex-col">
            <h4 className="font-black text-slate-800 text-xs uppercase tracking-tight">{label}</h4>
            {photoRequired && (
              <span className="text-[8px] font-black text-red-500 uppercase tracking-widest mt-0.5">
                Photo Required ❗
              </span>
            )}
            {photoOptional && (
              <span className="text-[8px] font-black text-slate-400 uppercase tracking-widest mt-0.5">
                Photo Optional
              </span>
            )}
          </div>
        </div>
        {showIcon && (
          <label className="cursor-pointer bg-white p-2 rounded-xl border border-slate-200 shadow-sm hover:scale-110 transition flex items-center justify-center w-10 h-10">
            <input type="file" className="hidden" onChange={onFile} />
            <span className="text-lg">{photoRequired ? "❗" : "📷"}</span>
          </label>
        )}
      </div>

      {showDetails && setDetails && (
        <div className="mx-2 mb-2">
          <textarea 
            value={details}
            onChange={(e) => setDetails(e.target.value)}
            placeholder="Describe symptoms here... (e.g. lethargy, drooping wings)"
            className="w-full bg-slate-100 p-3 rounded-2xl text-[10px] font-medium outline-none focus:ring-2 focus:ring-emerald-500/20 transition-all min-h-[60px]"
          />
        </div>
      )}

      {isAnalyzing && (
        <div className="bg-emerald-600 text-white p-3 rounded-2xl flex items-center justify-center gap-3 animate-pulse mx-2">
          <span className="font-black text-[9px] italic tracking-widest uppercase">AI Sahayak is checking...</span>
        </div>
      )}

      {result && (
        <div className={`p-4 rounded-3xl border-2 animate-in slide-in-from-top-2 mx-2 ${result.confidence > 0.8 || result.urgency_level === 'Low' || result.severity === 'LOW' ? "bg-emerald-50 border-emerald-200 text-emerald-900" : "bg-amber-50 border-amber-200 text-amber-900"}`}>
          <div className="flex justify-between items-start mb-1">
            <div className="font-black text-[10px] uppercase tracking-tighter">
              AI Assessment: {result.health_status || result.severity || (result.ppe_worn !== undefined ? (result.ppe_worn ? 'COMPLIANT' : 'NON-COMPLIANT') : 'REVIEW')}
            </div>
            <div className={`text-[10px] font-black ${result.confidence > 0.8 ? 'text-emerald-600' : 'text-amber-600'}`}>
              {((result.confidence || 0.95) * 100).toFixed(0)}% Confidence
            </div>
          </div>
          <p className="text-[10px] leading-tight opacity-90 italic">"{result.reasoning || result.summary || result.urgency_reason || result.suspected_issue}"</p>
          {result.immediate_actions && (
            <div className="mt-2 space-y-1">
              <span className="text-[8px] font-black uppercase tracking-widest opacity-60">Actions:</span>
              <ul className="text-[9px] list-disc list-inside">
                {result.immediate_actions.slice(0, 2).map((a: string, i: number) => <li key={i}>{a}</li>)}
              </ul>
            </div>
          )}
        </div>
      )}
    </div>
  );
};

interface DashboardProps {
  role: UserRole;
}

type Lang = 'en' | 'hi' | 'bn' | 'ta' | 'mr';

const Dashboard: React.FC<DashboardProps> = ({ role }) => {
  const [lang, setLang] = useState<Lang>('en');
  const [analyzing, setAnalyzing] = useState(false);
  const [activeModel, setActiveModel] = useState<BiosecurityModelType | null>(null);
  const [complianceResult, setComplianceResult] = useState<any>(null);
  const [offline, setOffline] = useState(!navigator.onLine);
  const [backendStatus, setBackendStatus] = useState<'online' | 'offline'>('offline');
  const [activeTab, setActiveTab] = useState<'home' | 'checklist' | 'chat'>('home');
  const [animalSymptoms, setAnimalSymptoms] = useState("");
  const [syncQueue, setSyncQueue] = useState<number>(0);
  const [isSubmitting, setIsSubmitting] = useState(false);
  
  const t = translations[lang];

  useEffect(() => {
    const handleStatusChange = () => setOffline(!navigator.onLine);
    window.addEventListener('online', handleStatusChange);
    window.addEventListener('offline', handleStatusChange);
    
    const healthInterval = setInterval(async () => {
      const health = await checkBackendHealth();
      setBackendStatus(health.status === 'active' || health.status === 'healthy' || health.status === 'ok' ? 'online' : 'offline');
    }, 5000);

    return () => {
      window.removeEventListener('online', handleStatusChange);
      window.removeEventListener('offline', handleStatusChange);
      clearInterval(healthInterval);
    };
  }, []);

  const handleModelCheck = async (modelType: BiosecurityModelType, e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    setActiveModel(modelType);
    setAnalyzing(true);
    setComplianceResult(null);

    // If backend is online, try backend analysis
    if (backendStatus === 'online' && modelType === 'ANIMAL_HEALTH') {
      const result = await analyzeDiseaseViaBackend(file, 'poultry', animalSymptoms);
      if (result) {
        setComplianceResult(result.analysis || result);
        setAnalyzing(false);
        return;
      }
    }

    const reader = new FileReader();
    reader.onloadend = async () => {
      const base64String = reader.result as string;
      try {
        let result;
        if (modelType === 'ANIMAL_HEALTH') {
          result = await analyzeDiseaseSymptoms(base64String, 'poultry', animalSymptoms);
        } else {
          result = await runBiosecurityCheck(modelType, base64String);
        }
        setComplianceResult(result);
        if (offline) {
          setSyncQueue(prev => prev + 1);
        }
      } catch (err) {
        console.error("AI Analysis failed:", err);
      } finally {
        setAnalyzing(false);
      }
    };
    reader.readAsDataURL(file);
  };

  const handleSubmitReport = async () => {
    setIsSubmitting(true);
    const mockChecklist = {
      farm_id: "FARM-42",
      footbath_clean: complianceResult?.footbath_filled || true,
      ppe_used: complianceResult?.ppe_worn || true,
      visitors_restricted: true,
      feed_storage_clean: true,
      water_quality_good: true,
      dead_animals_reported: false,
      pest_control_active: true
    };

    if (backendStatus === 'online') {
      await calculateRiskViaBackend(mockChecklist);
    }
    
    setTimeout(() => {
      setIsSubmitting(false);
      setSyncQueue(0);
      alert("Biosecurity report submitted successfully!");
      setActiveTab('home');
    }, 1500);
  };

  if (role === UserRole.VET) return <VetDashboard />;
  if (role === UserRole.GOV) return <GovDashboard />;

  if (role === UserRole.FARMER) {
    return (
      <div className="flex justify-center items-start min-h-[80vh] py-4">
        <div className="relative w-[375px] h-[760px] bg-slate-900 rounded-[3rem] border-[8px] border-slate-800 shadow-2xl overflow-hidden flex flex-col">
          <div className="h-10 bg-slate-900 flex items-center justify-between px-8 text-white text-[10px] font-bold">
            <span>9:41</span>
            <div className="flex gap-2 items-center">
              <span className={`px-2 py-0.5 rounded-full text-[8px] font-black uppercase tracking-widest ${backendStatus === 'online' ? 'bg-emerald-500/20 text-emerald-400' : 'bg-amber-500/20 text-amber-400'}`}>
                {backendStatus === 'online' ? 'API LIVE' : 'DEMO MODE'}
              </span>
              <div className={`w-3 h-3 rounded-full ${backendStatus === 'online' ? 'bg-emerald-500' : 'bg-amber-500 animate-pulse'}`}></div>
            </div>
          </div>

          <div className="flex-1 bg-white overflow-y-auto no-scrollbar pb-24">
            {activeTab === 'home' && (
              <div className="p-5 space-y-6 animate-in fade-in slide-in-from-bottom-4">
                <header className="flex justify-between items-start">
                  <div>
                    <h2 className="text-2xl font-black text-slate-800">{t.welcome}</h2>
                    <p className="text-sm text-slate-500">Rohtak Poultry #42</p>
                  </div>
                  <div className="flex flex-col items-end gap-2">
                    <select 
                      value={lang} 
                      onChange={(e) => setLang(e.target.value as Lang)} 
                      className="text-xs bg-slate-100 px-2 py-1 rounded border-none font-bold outline-none cursor-pointer"
                    >
                      <option value="en">EN</option>
                      <option value="hi">HI</option>
                      <option value="bn">BN</option>
                    </select>
                  </div>
                </header>

                <div className="grid grid-cols-2 gap-3">
                  <div className="bg-emerald-600 p-4 rounded-3xl text-white shadow-lg shadow-emerald-200 relative overflow-hidden">
                    <div className="absolute top-0 right-0 w-8 h-8 bg-white/10 rounded-full -mr-4 -mt-4"></div>
                    <h3 className="text-xl font-black">{t.safe}</h3>
                    <p className="text-[10px] opacity-80 uppercase font-black">Score: 98/100</p>
                  </div>
                  <div className="bg-slate-100 p-4 rounded-3xl text-slate-800">
                    <h3 className="text-xl font-black">2 Due</h3>
                    <p className="text-[10px] opacity-60 uppercase font-black">Checklist items</p>
                  </div>
                </div>

                <div className="bg-slate-50 border border-slate-100 p-4 rounded-3xl flex items-center justify-between">
                   <div className="flex items-center gap-3">
                      <div className={`w-3 h-3 rounded-full ${offline ? 'bg-amber-500' : 'bg-emerald-500'}`}></div>
                      <span className="text-[10px] font-black text-slate-500 uppercase tracking-widest">{t.sync_status}</span>
                   </div>
                   <div className="flex items-center gap-2">
                      {syncQueue > 0 && <span className="bg-amber-100 text-amber-700 text-[8px] px-2 py-0.5 rounded-full font-black uppercase tracking-widest animate-pulse">{syncQueue} Queued</span>}
                      <span className="text-[10px] font-black text-slate-900 uppercase tracking-widest">
                        {offline ? 'Queued' : 'Connected'}
                      </span>
                   </div>
                </div>

                <div 
                  className="bg-slate-900 rounded-[2rem] p-6 text-white relative overflow-hidden cursor-pointer group hover:scale-[1.02] transition-transform" 
                  onClick={() => setActiveTab('checklist')}
                >
                  <div className="absolute top-0 right-0 p-4 opacity-10 group-hover:scale-150 transition-transform">📋</div>
                  <h3 className="text-lg font-bold mb-1">{t.start_check}</h3>
                  <p className="text-xs opacity-70 mb-4">Complete your daily points.</p>
                  <button className="bg-emerald-500 text-white px-6 py-2 rounded-full text-xs font-black group-hover:bg-emerald-400 transition">Open</button>
                </div>

                <div className="bg-emerald-50 border border-emerald-100 p-6 rounded-[2.5rem] flex items-center gap-4 cursor-pointer hover:shadow-lg transition-all" onClick={() => setActiveTab('chat')}>
                  <div className="w-12 h-12 bg-emerald-600 rounded-2xl flex items-center justify-center text-2xl shadow-lg">🤖</div>
                  <div>
                    <h4 className="text-sm font-black text-slate-800 uppercase italic">Ask AI Sahayak</h4>
                    <p className="text-[10px] text-slate-500 font-medium">Real-time voice & text advice</p>
                  </div>
                </div>
              </div>
            )}

            {activeTab === 'checklist' && (
              <div className="p-5 space-y-4">
                <button 
                  onClick={() => setActiveTab('home')} 
                  className="flex items-center gap-1 text-slate-400 font-bold text-[10px] uppercase mb-4 hover:text-slate-600 transition"
                >
                  ← Back
                </button>
                <div className="flex justify-between items-center mb-2">
                  <h2 className="text-xl font-black text-slate-800 uppercase italic">Daily Checklist</h2>
                  {offline && <span className="text-[8px] font-black bg-amber-100 text-amber-700 px-2 py-0.5 rounded-full uppercase tracking-widest">Offline Store Active</span>}
                </div>
                
                <ChecklistItem 
                  label={t.footbath_ppe} 
                  icon="🥾" 
                  onFile={(e) => handleModelCheck('PPE_FOOTBATH', e)} 
                  photoRequired
                  result={activeModel === 'PPE_FOOTBATH' ? complianceResult : null}
                  isAnalyzing={activeModel === 'PPE_FOOTBATH' && analyzing}
                />
                <ChecklistItem 
                  label={t.animal_health} 
                  icon="🐔" 
                  onFile={(e) => handleModelCheck('ANIMAL_HEALTH', e)} 
                  photoRequired
                  showDetails={true}
                  details={animalSymptoms}
                  setDetails={setAnimalSymptoms}
                  result={activeModel === 'ANIMAL_HEALTH' ? complianceResult : null}
                  isAnalyzing={activeModel === 'ANIMAL_HEALTH' && analyzing}
                />
                <ChecklistItem 
                  label={t.feed_water} 
                  icon="🌽" 
                  onFile={(e) => handleModelCheck('FEED_WATER', e)} 
                  photoOptional
                  result={activeModel === 'FEED_WATER' ? complianceResult : null}
                  isAnalyzing={activeModel === 'FEED_WATER' && analyzing}
                />

                <button 
                  onClick={handleSubmitReport}
                  disabled={isSubmitting}
                  className={`w-full bg-slate-900 text-white p-4 rounded-[1.5rem] font-black uppercase text-sm tracking-tight shadow-xl mt-4 active:scale-95 transition-all flex items-center justify-center gap-2 ${isSubmitting ? 'opacity-50' : 'hover:bg-slate-800'}`}
                >
                  {isSubmitting ? (
                    <>
                      <div className="w-4 h-4 border-2 border-white/20 border-t-white rounded-full animate-spin"></div>
                      Syncing Report...
                    </>
                  ) : 'Submit Daily Report'}
                </button>
              </div>
            )}

            {activeTab === 'chat' && (
              <AssistantChat 
                onBack={() => setActiveTab('home')} 
                language={lang} 
                farmContext={{ id: 'F-001', district: 'Rohtak' }} 
              />
            )}
          </div>

          <div className="absolute bottom-6 left-1/2 -translate-x-1/2 w-[90%] bg-slate-900/95 h-16 rounded-[2rem] flex items-center justify-around border border-white/10 shadow-2xl z-[100] backdrop-blur-sm">
            <button 
              onClick={() => setActiveTab('home')} 
              className={`p-3 rounded-2xl transition-all ${activeTab === 'home' ? "text-emerald-500 scale-125 bg-white/5 shadow-inner" : "text-slate-500 hover:text-slate-300"}`}
            >
              🏠
            </button>
            <button 
              onClick={() => setActiveTab('checklist')} 
              className={`p-3 rounded-2xl transition-all ${activeTab === 'checklist' ? "text-emerald-500 scale-125 bg-white/5 shadow-inner" : "text-slate-500 hover:text-slate-300"}`}
            >
              📋
            </button>
            <button 
              onClick={() => setActiveTab('chat')} 
              className={`p-3 rounded-2xl transition-all ${activeTab === 'chat' ? "text-emerald-500 scale-125 bg-white/5 shadow-inner" : "text-slate-500 hover:text-slate-300"}`}
            >
              💬
            </button>
          </div>
        </div>
      </div>
    );
  }

  return null;
};

export default Dashboard;
