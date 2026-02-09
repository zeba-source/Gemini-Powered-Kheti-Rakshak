
import React, { useState, useEffect, useMemo } from 'react';
import { 
  ResponsiveContainer, 
  BarChart, 
  Bar, 
  XAxis, 
  YAxis, 
  CartesianGrid, 
  Tooltip, 
  Legend, 
  Cell 
} from 'recharts';
import { RegionalStats } from '../types';
import { generateGovInsights } from '../services/geminiService';

const MOCK_REGIONAL_STATS: RegionalStats[] = [
  { district: 'Rohtak', complianceRate: 92, mortalityRate: 1.2, activeIncidents: 4, riskTrend: 'improving', outbreakProbability: 0.05 },
  { district: 'Bhiwani', complianceRate: 64, mortalityRate: 5.8, activeIncidents: 22, riskTrend: 'declining', outbreakProbability: 0.82 },
  { district: 'Sonipat', complianceRate: 78, mortalityRate: 2.1, activeIncidents: 8, riskTrend: 'stable', outbreakProbability: 0.15 },
  { district: 'Jhajjar', complianceRate: 85, mortalityRate: 1.5, activeIncidents: 2, riskTrend: 'improving', outbreakProbability: 0.08 },
  { district: 'Hisar', complianceRate: 52, mortalityRate: 8.4, activeIncidents: 31, riskTrend: 'declining', outbreakProbability: 0.94 },
];

const MOCK_CLUSTERS = [
  { id: 'C1', x: 220, y: 180, name: 'Western Cluster A', baseRisk: 0.85, growth: 0.02 },
  { id: 'C2', x: 280, y: 220, name: 'Western Cluster B', baseRisk: 0.92, growth: 0.04 },
  { id: 'C3', x: 550, y: 120, name: 'Northern Hatchery Hub', baseRisk: 0.15, growth: -0.01 },
  { id: 'C4', x: 680, y: 250, name: 'Eastern Transit Zone', baseRisk: 0.45, growth: 0.01 },
  { id: 'C5', x: 400, y: 450, name: 'Southern Poultry Belt', baseRisk: 0.08, growth: 0.005 },
];

const GovDashboard: React.FC = () => {
  const [insights, setInsights] = useState<any>(null);
  const [loadingInsights, setLoadingInsights] = useState(false);
  const [timeStep, setTimeStep] = useState(0);
  const [showPrediction, setShowPrediction] = useState(true);

  useEffect(() => {
    fetchAIInsights();
    const interval = setInterval(() => {
      setTimeStep(prev => (prev + 1) % 30);
    }, 100);
    return () => clearInterval(interval);
  }, []);

  const fetchAIInsights = async () => {
    setLoadingInsights(true);
    try {
      const data = await generateGovInsights(MOCK_REGIONAL_STATS);
      setInsights(data);
    } catch (error) {
      console.error("AI Insights fetch failed:", error);
      // Fallback data if API key is missing or fails
      setInsights({
        executive_summary: "Regional compliance is declining in the Western cluster (Hisar/Bhiwani). Predictive models suggest a high risk of outbreak in Hisar district.",
        risk_assessment: [
          { region: "Hisar Cluster", outbreak_probability: 0.94, primary_driver: "High Mortality + Low Compliance" },
        ],
        policy_recommendations: [
          "Restrict poultry movement in Hisar for 14 days",
        ],
        sources: []
      });
    } finally {
      setLoadingInsights(false);
    }
  };

  const heatmapBlobs = useMemo(() => {
    return MOCK_CLUSTERS.map(cluster => {
      const currentRisk = Math.min(1, Math.max(0, cluster.baseRisk + (cluster.growth * timeStep)));
      const pulse = Math.sin(timeStep / 2) * 0.05;
      return {
        ...cluster,
        intensity: currentRisk + pulse,
        size: 50 + (currentRisk * 120),
        color: currentRisk > 0.7 ? '#ef4444' : currentRisk > 0.4 ? '#f59e0b' : '#10b981'
      };
    });
  }, [timeStep]);

  return (
    <div className="space-y-8 animate-in fade-in duration-700 pb-20">
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4 border-b border-slate-200 pb-6">
        <div>
          <h1 className="text-4xl font-black text-slate-900 tracking-tighter uppercase italic leading-none">Regional Command Analytics</h1>
          <p className="text-slate-500 font-medium mt-2 uppercase text-[10px] tracking-widest italic">Live Biosecurity Intelligence Deployment</p>
        </div>
        <div className="flex gap-3">
          <button 
            onClick={() => setShowPrediction(!showPrediction)}
            className={`px-6 py-2.5 rounded-2xl text-[10px] font-black uppercase tracking-widest transition-all ${
              showPrediction ? "bg-red-600 text-white shadow-lg shadow-red-200" : "bg-slate-100 text-slate-400"
            }`}
          >
            {showPrediction ? 'Predictive Mode: ON' : 'Predictive Mode: OFF'}
          </button>
          <button 
            onClick={fetchAIInsights}
            disabled={loadingInsights}
            className="px-6 py-2.5 bg-slate-900 text-white rounded-2xl text-[10px] font-black uppercase tracking-widest hover:scale-105 transition-all disabled:opacity-50"
          >
            {loadingInsights ? 'Refining AI Analysis...' : 'Generate New Insights'}
          </button>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
        <KPICard title="Compliance Avg" value="74.2%" trend="Declining" status="warning" />
        <KPICard title="Projected Outbreaks" value="3 Cluster(s)" trend="High Prob." status="danger" />
        <KPICard title="Mortality Velocity" value="+3.8%/day" trend="Rising" status="danger" />
        <KPICard title="Policy Response" value="Level 2" trend="Active" status="warning" />
      </div>

      <div className="grid lg:grid-cols-3 gap-8">
        <div className="lg:col-span-2 bg-white rounded-[3rem] border border-slate-100 shadow-xl overflow-hidden flex flex-col min-h-[600px] relative">
          <div className="p-8 border-b border-slate-50 flex justify-between items-center bg-white/80 backdrop-blur-sm z-10">
            <div>
              <h3 className="text-sm font-black uppercase tracking-widest text-slate-900">Regional Health Heatmap</h3>
              <p className="text-xs text-slate-400 font-bold uppercase mt-1">30-Day Cluster Migration Analysis</p>
            </div>
            <div className="flex items-center gap-4">
              <div className="flex gap-2">
                <LegendItem color="bg-red-500" label="Critical" />
                <LegendItem color="bg-amber-500" label="Moderate" />
                <LegendItem color="bg-emerald-500" label="Safe" />
              </div>
              <span className="text-[10px] font-black bg-slate-900 text-white px-3 py-1 rounded-full uppercase italic">Simulation: T+{timeStep}d</span>
            </div>
          </div>
          
          <div className="flex-1 bg-slate-50 relative p-12 flex items-center justify-center overflow-hidden">
            <svg viewBox="0 0 800 600" className="w-full h-full max-h-[500px]">
              <defs>
                <filter id="blur">
                  <feGaussianBlur in="SourceGraphic" stdDeviation="15" />
                </filter>
                <filter id="glow">
                  <feGaussianBlur stdDeviation="3.5" result="coloredBlur"/>
                  <feMerge>
                    <feMergeNode in="coloredBlur"/><feMergeNode in="SourceGraphic"/>
                  </feMerge>
                </filter>
              </defs>

              <path d="M50,150 L250,50 L550,100 L750,200 L700,500 L400,550 L100,450 Z" fill="#f8fafc" stroke="#e2e8f0" strokeWidth="4" />
              
              <g filter="url(#blur)">
                {heatmapBlobs.map((blob) => (
                  <circle 
                    key={blob.id}
                    cx={blob.x} 
                    cy={blob.y} 
                    r={blob.size} 
                    fill={blob.color}
                    fillOpacity={0.4}
                  />
                ))}
              </g>

              {heatmapBlobs.map((blob) => (
                <g key={`ui-${blob.id}`} className="transition-all duration-300">
                  <circle cx={blob.x} cy={blob.y} r="5" fill="#1e293b" filter="url(#glow)" />
                  <text 
                    x={blob.x} 
                    y={blob.y - 12} 
                    textAnchor="middle" 
                    className="text-[9px] font-black fill-slate-500 uppercase tracking-tighter"
                  >
                    {blob.name}
                  </text>
                  
                  {showPrediction && blob.intensity > 0.8 && (
                    <g className="animate-pulse">
                      <path 
                        d={`M${blob.x-20},${blob.y-20} L${blob.x+20},${blob.y+20} M${blob.x+20},${blob.y-20} L${blob.x-20},${blob.y+20}`} 
                        stroke="#ef4444" 
                        strokeWidth="2" 
                      />
                      <rect x={blob.x - 35} y={blob.y + 15} width="70" height="15" rx="4" fill="#ef4444" />
                      <text x={blob.x} y={blob.y + 26} textAnchor="middle" fill="white" className="text-[8px] font-black uppercase">Outbreak Risk</text>
                    </g>
                  )}
                </g>
              ))}
            </svg>
            
            <div className="absolute bottom-8 left-8 p-4 glass-card rounded-2xl border border-white/20 shadow-lg">
              <h4 className="text-[10px] font-black uppercase text-slate-900 mb-2 italic">Outbreak Projection</h4>
              <p className="text-[9px] text-slate-500 leading-tight max-w-[150px]">
                Western clusters showing a 12% weekly expansion rate toward central Haryana.
              </p>
            </div>
          </div>
        </div>

        <div className="bg-slate-900 rounded-[3rem] p-8 text-white flex flex-col h-full shadow-2xl relative overflow-hidden">
          <div className="absolute top-0 right-0 w-32 h-32 bg-emerald-500/10 rounded-full blur-3xl -mr-16 -mt-16"></div>
          
          <div className="flex justify-between items-center mb-8 relative z-10">
            <h3 className="text-xs font-black uppercase tracking-widest text-emerald-400 italic">Gemini Pro Insights</h3>
            <div className="h-2 w-2 rounded-full bg-emerald-500 animate-ping"></div>
          </div>

          <div className="space-y-6 flex-1 overflow-y-auto no-scrollbar relative z-10">
            {insights && (
              <>
                <div className="space-y-2">
                  <h4 className="text-[10px] font-black text-slate-500 uppercase tracking-widest">Executive Summary</h4>
                  <p className="text-sm font-medium italic text-slate-300 leading-relaxed">"{insights.executive_summary}"</p>
                </div>
                
                <div className="space-y-3 pt-4 border-t border-white/10">
                  <h4 className="text-[10px] font-black text-slate-500 uppercase tracking-widest">Zone Analysis</h4>
                  {insights.risk_assessment.map((r: any, idx: number) => (
                    <div key={idx} className="bg-white/5 border border-white/10 p-4 rounded-3xl flex justify-between items-center hover:bg-white/10 transition-all cursor-default">
                      <div>
                        <div className="text-[11px] font-black uppercase tracking-tighter text-white">{r.region}</div>
                        <div className="text-[9px] text-slate-500 font-bold uppercase mt-0.5">{r.primary_driver}</div>
                      </div>
                      <div className={`text-sm font-black ${r.outbreak_probability > 0.7 ? 'text-red-400' : 'text-emerald-400'}`}>
                        {(r.outbreak_probability * 100).toFixed(0)}%
                      </div>
                    </div>
                  ))}
                </div>

                {insights.sources && insights.sources.length > 0 && (
                  <div className="space-y-3 pt-4 border-t border-white/10">
                    <h4 className="text-[10px] font-black text-slate-500 uppercase tracking-widest">Intelligence Sources</h4>
                    <div className="space-y-2">
                      {insights.sources.map((source: any, i: number) => (
                        <a 
                          key={i} 
                          href={source.uri} 
                          target="_blank" 
                          rel="noopener noreferrer" 
                          className="flex gap-3 items-start group"
                        >
                          <span className="text-emerald-500 text-xs font-black">🔗</span>
                          <p className="text-[9px] font-medium text-slate-400 group-hover:text-emerald-400 transition-colors line-clamp-1">{source.title}</p>
                        </a>
                      ))}
                    </div>
                  </div>
                )}

                <div className="space-y-3 pt-4 border-t border-white/10">
                  <h4 className="text-[10px] font-black text-slate-500 uppercase tracking-widest">Policy Directives</h4>
                  <div className="space-y-2">
                    {insights.policy_recommendations.map((action: string, i: number) => (
                      <div key={i} className="flex gap-3 items-start">
                        <span className="text-emerald-500 text-xs font-black">•</span>
                        <p className="text-[11px] font-medium text-slate-400">{action}</p>
                      </div>
                    ))}
                  </div>
                </div>
              </>
            )}
          </div>
          
          <button className="w-full mt-8 bg-emerald-600 hover:bg-emerald-500 text-white font-black uppercase text-[10px] py-4 rounded-2xl transition-all tracking-widest shadow-lg shadow-emerald-900/20 relative z-10">
            Export Regional PDF Report
          </button>
        </div>
      </div>
      <style>{`
        @keyframes dash {
          to {
            stroke-dashoffset: -100;
          }
        }
        .animate-dash {
          animation: dash 10s linear infinite;
          stroke-dasharray: 10;
        }
      `}</style>
    </div>
  );
};

const KPICard: React.FC<{ title: string; value: string; trend: string; status: string }> = ({ title, value, trend, status }) => (
  <div className="bg-white p-6 rounded-[2rem] border border-slate-100 shadow-sm hover:shadow-xl transition-all duration-300">
    <h3 className="text-[10px] font-black text-slate-400 uppercase tracking-[0.15em] mb-1">{title}</h3>
    <div className="flex items-end justify-between">
      <span className={`text-2xl font-black ${status === 'danger' ? 'text-red-600' : status === 'warning' ? 'text-amber-500' : 'text-emerald-600'}`}>{value}</span>
      <span className={`text-[9px] font-black px-2 py-0.5 rounded-full ${status === 'danger' ? 'bg-red-50 text-red-500' : 'bg-amber-50 text-amber-600'}`}>{trend}</span>
    </div>
  </div>
);

const LegendItem: React.FC<{ color: string; label: string }> = ({ color, label }) => (
  <div className="flex items-center gap-1.5">
    <div className={`w-2 h-2 rounded-full ${color}`}></div>
    <span className="text-[9px] font-black uppercase text-slate-400">{label}</span>
  </div>
);

export default GovDashboard;
