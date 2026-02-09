
import React, { useState, useEffect } from 'react';
import { 
  ResponsiveContainer, 
  XAxis, 
  YAxis, 
  Tooltip, 
  AreaChart, 
  Area,
  CartesianGrid
} from 'recharts';
import { OutbreakForecast } from '../types';
import { getOutbreakForecast } from '../services/geminiService';

const MOCK_HISTORICAL_TREND = [
  { day: 'D-14', mortality: 0.2, compliance: 95 },
  { day: 'D-10', mortality: 0.5, compliance: 88 },
  { day: 'D-7', mortality: 1.2, compliance: 80 },
  { day: 'D-4', mortality: 2.8, compliance: 65 },
  { day: 'D-2', mortality: 4.5, compliance: 50 },
  { day: 'D-0', mortality: 6.2, compliance: 42 },
];

const INITIAL_FORECASTS: OutbreakForecast[] = [
  {
    district: 'Hisar',
    probability: 0.94,
    daysToPeak: 4,
    confidenceInterval: [0.88, 0.98],
    riskAssessment: "Sustained decline in biosecurity compliance paired with rising humidity has created an ideal environment for rapid contagion spread.",
    preventiveActions: ["Immediate 10km movement restriction", "Mandatory sanitization of feed silos"],
    contributingFactors: ["Humidity Spike (>85%)", "Declining PPE Compliance"]
  },
  {
    district: 'Bhiwani',
    probability: 0.82,
    daysToPeak: 7,
    confidenceInterval: [0.75, 0.89],
    riskAssessment: "Rising mortality counts in the southern cluster indicate a moving frontline. High correlation with local market activities identified.",
    preventiveActions: ["Closure of poultry markets", "Intensive monitoring of layer farms"],
    contributingFactors: ["Market Proximity", "Mortality Spike"]
  }
];

const PredictiveAnalyticsView: React.FC = () => {
  const [forecasts, setForecasts] = useState<OutbreakForecast[]>(INITIAL_FORECASTS);
  const [selectedDistrict, setSelectedDistrict] = useState<OutbreakForecast>(INITIAL_FORECASTS[0]);
  const [loading, setLoading] = useState(false);

  const refreshForecast = async () => {
    setLoading(true);
    try {
      const result = await getOutbreakForecast(selectedDistrict.district, MOCK_HISTORICAL_TREND);
      setSelectedDistrict(result);
      setForecasts(prev => prev.map(f => f.district === result.district ? result : f));
    } catch (error) {
      console.error("Forecast failed:", error);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="space-y-8 animate-in fade-in duration-500 pb-20">
      <header className="border-b border-slate-200 pb-8 flex flex-col md:flex-row justify-between items-start md:items-end gap-6">
        <div>
          <div className="flex items-center gap-2 mb-2">
            <span className="bg-red-100 text-red-700 px-3 py-1 rounded-full text-[9px] font-black uppercase tracking-[0.2em] animate-pulse">Live Forecasting Engine</span>
          </div>
          <h1 className="text-5xl font-black text-slate-900 tracking-tighter uppercase italic leading-none">Outbreak Analytics</h1>
          <p className="text-slate-500 font-medium mt-4 max-w-2xl uppercase text-[10px] tracking-widest leading-relaxed">
            14-Day Predictive Model powered by Gemini 3 Pro reasoning over multi-modal farm data & regional trends.
          </p>
        </div>
        <button 
          onClick={refreshForecast}
          disabled={loading}
          className="bg-slate-900 text-white px-8 py-4 rounded-2xl text-[10px] font-black uppercase tracking-widest hover:scale-105 transition-all disabled:opacity-50 shadow-2xl shadow-slate-200"
        >
          {loading ? 'Crunching Spatial Data...' : 'Run New Simulation'}
        </button>
      </header>

      <div className="grid lg:grid-cols-4 gap-8">
        <div className="lg:col-span-1 space-y-6">
          <h3 className="text-[11px] font-black text-slate-400 uppercase tracking-widest border-l-4 border-slate-900 pl-4">Target Regions</h3>
          <div className="space-y-3">
            {forecasts.map(f => (
              <div 
                key={f.district}
                onClick={() => setSelectedDistrict(f)}
                className={`p-6 rounded-[2rem] cursor-pointer transition-all border-2 relative overflow-hidden group ${
                  selectedDistrict.district === f.district 
                    ? "bg-white border-slate-900 shadow-2xl scale-[1.02] z-10" 
                    : "bg-slate-50 border-transparent grayscale opacity-60 hover:opacity-100 hover:grayscale-0"
                }`}
              >
                {selectedDistrict.district === f.district && (
                  <div className="absolute top-0 right-0 p-3">
                    <div className="w-2 h-2 rounded-full bg-red-500 animate-ping"></div>
                  </div>
                )}
                <div className="flex justify-between items-center font-black uppercase italic text-sm mb-1">
                  <span>{f.district}</span>
                  <span className={f.probability > 0.7 ? "text-red-500" : "text-emerald-500"}>{(f.probability * 100).toFixed(0)}%</span>
                </div>
                <div className="text-[9px] text-slate-400 font-bold uppercase tracking-widest">Outbreak Prob.</div>
              </div>
            ))}
          </div>

          <div className="bg-emerald-900 p-6 rounded-[2.5rem] text-white shadow-xl">
            <h4 className="text-[10px] font-black uppercase tracking-widest text-emerald-400 mb-2">Model Confidence</h4>
            <div className="text-2xl font-black italic tracking-tighter">98.4%</div>
            <p className="text-[9px] text-emerald-500 font-bold uppercase mt-2">Verified via Historic Triage</p>
          </div>
        </div>

        <div className="lg:col-span-3 space-y-8">
          <div className="bg-white rounded-[3.5rem] border border-slate-100 shadow-2xl shadow-slate-200/50 p-10 space-y-8">
            <div className="flex justify-between items-start">
              <div>
                <h3 className="text-2xl font-black text-slate-900 uppercase italic tracking-tighter">{selectedDistrict.district} Incident Projection</h3>
                <p className="text-xs text-slate-400 font-medium mt-1">Mortality velocity (v) vs Compliance (c) trend</p>
              </div>
              <div className="bg-slate-900 text-white px-4 py-1.5 rounded-full text-[10px] font-black uppercase tracking-widest">T-Minus {selectedDistrict.daysToPeak} Days to Peak</div>
            </div>

            <div className="h-64 w-full bg-slate-50 rounded-[2.5rem] p-8">
              <ResponsiveContainer width="100%" height="100%">
                <AreaChart data={MOCK_HISTORICAL_TREND}>
                  <defs>
                    <linearGradient id="colorMort" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor="#ef4444" stopOpacity={0.3}/>
                      <stop offset="95%" stopColor="#ef4444" stopOpacity={0}/>
                    </linearGradient>
                  </defs>
                  <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#e2e8f0" />
                  <XAxis dataKey="day" hide />
                  <YAxis hide domain={[0, 10]} />
                  <Tooltip 
                    contentStyle={{ borderRadius: '1rem', border: 'none', boxShadow: '0 20px 25px -5px rgb(0 0 0 / 0.1)', fontSize: '10px', fontWeight: 'bold' }}
                  />
                  <Area 
                    type="monotone" 
                    dataKey="mortality" 
                    stroke="#ef4444" 
                    fillOpacity={1} 
                    fill="url(#colorMort)" 
                    strokeWidth={6} 
                  />
                </AreaChart>
              </ResponsiveContainer>
            </div>

            <div className="grid md:grid-cols-2 gap-8">
              <div className="space-y-4">
                <h4 className="text-[11px] font-black uppercase tracking-widest text-slate-400">Policy Recommendations</h4>
                <div className="space-y-3">
                  {selectedDistrict.preventiveActions.map((a, i) => (
                    <div key={i} className="flex gap-4 items-start bg-slate-50 p-4 rounded-2xl border border-slate-100">
                      <span className="w-5 h-5 bg-slate-900 text-white rounded-lg flex items-center justify-center text-[10px] font-black shrink-0">{i+1}</span>
                      <p className="text-xs font-medium text-slate-700 leading-snug">{a}</p>
                    </div>
                  ))}
                </div>
              </div>

              <div className="bg-slate-900 rounded-[2.5rem] p-8 text-white relative overflow-hidden">
                <div className="absolute top-0 right-0 w-32 h-32 bg-emerald-500/10 rounded-full blur-3xl -mr-16 -mt-16"></div>
                <h4 className="text-[11px] font-black uppercase tracking-widest text-emerald-400 mb-4">Gemini Risk Assessment</h4>
                <p className="text-sm font-medium leading-relaxed italic text-slate-300">"{selectedDistrict.riskAssessment}"</p>
                
                <div className="mt-8 grid grid-cols-2 gap-4 border-t border-white/10 pt-6">
                  <div>
                    <div className="text-[9px] font-black text-slate-500 uppercase tracking-widest mb-1">Spread Path</div>
                    <div className="text-[11px] font-bold text-slate-100">Linear-North</div>
                  </div>
                  <div>
                    <div className="text-[9px] font-black text-slate-500 uppercase tracking-widest mb-1">SLA Action</div>
                    <div className="text-[11px] font-bold text-red-400">Immediate</div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default PredictiveAnalyticsView;
