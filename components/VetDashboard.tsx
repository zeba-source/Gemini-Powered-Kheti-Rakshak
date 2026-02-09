
import React, { useState, useEffect, useRef } from 'react';
import { ResponsiveContainer, AreaChart, Area, XAxis, YAxis, Tooltip } from 'recharts';
import { Farm, RiskDataPoint } from '../types';
import L from 'leaflet';
import 'leaflet.markercluster';
import { generateIncidentSummary } from '../services/geminiService';

const MOCK_FARMS: Farm[] = Array.from({ length: 40 }).map((_, i) => ({
  id: `F-${100 + i}`,
  name: `${['Rohtak', 'Bhiwani', 'Sonipat', 'Jhajjar', 'Hisar', 'Karnal'][i % 6]} Farm ${i + 1}`,
  ownerId: `U-${i % 10}`,
  location: { lat: 28.5 + (Math.random() * 0.8), lng: 76.2 + (Math.random() * 1.2) },
  type: i % 3 === 0 ? 'Layer' : 'Broiler',
  lastRiskScore: i % 7 === 0 ? 10 + Math.random() * 25 : 55 + Math.random() * 40
}));

const MOCK_HISTORICAL_DATA: RiskDataPoint[] = [
  { date: 'Oct 18', score: 85 }, { date: 'Oct 19', score: 82 }, { date: 'Oct 20', score: 75 },
  { date: 'Oct 21', score: 60 }, { date: 'Oct 22', score: 45 }, { date: 'Oct 23', score: 30 }, { date: 'Oct 24', score: 15 },
];

const VetDashboard: React.FC = () => {
  const [selectedFarm, setSelectedFarm] = useState<Farm | null>(null);
  const [aiSummary, setAiSummary] = useState<any>(null);
  const [loadingSummary, setLoadingSummary] = useState(false);
  const mapContainerRef = useRef<HTMLDivElement>(null);
  const mapInstanceRef = useRef<L.Map | null>(null);
  const clusterGroupRef = useRef<any>(null);

  useEffect(() => {
    if (!mapContainerRef.current || mapInstanceRef.current) return;
    delete (L.Icon.Default.prototype as any)._getIconUrl;
    L.Icon.Default.mergeOptions({
      iconRetinaUrl: 'https://unpkg.com/leaflet@1.9.4/dist/images/marker-icon-2x.png',
      iconUrl: 'https://unpkg.com/leaflet@1.9.4/dist/images/marker-icon.png',
      shadowUrl: 'https://unpkg.com/leaflet@1.9.4/dist/images/marker-shadow.png',
    });
    const map = L.map(mapContainerRef.current).setView([28.9, 76.8], 9);
    mapInstanceRef.current = map;
    L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png').addTo(map);
    const clusters = (L as any).markerClusterGroup({ showCoverageOnHover: false });
    clusterGroupRef.current = clusters;

    MOCK_FARMS.forEach(farm => {
      const color = farm.lastRiskScore < 40 ? '#ef4444' : farm.lastRiskScore < 70 ? '#f59e0b' : '#10b981';
      const marker = L.marker([farm.location.lat, farm.location.lng], {
        icon: L.divIcon({
          className: 'custom-marker',
          html: `<div style="background-color: ${color}; width: 14px; height: 14px; border-radius: 50%; border: 2px solid white;"></div>`,
          iconSize: [18, 18], iconAnchor: [9, 9]
        })
      });
      marker.on('click', () => {
        setSelectedFarm(farm);
        setAiSummary(null);
        map.panTo([farm.location.lat, farm.location.lng]);
      });
      clusters.addLayer(marker);
    });
    map.addLayer(clusters);
    setTimeout(() => map.invalidateSize(), 200);
  }, []);

  const handleGenerateSummary = async () => {
    if (!selectedFarm) return;
    setLoadingSummary(true);
    try {
      const data = await generateIncidentSummary({
        incident_id: `INC-${selectedFarm.id}`,
        farm_id: selectedFarm.id,
        incident_type: "MORTALITY_SPIKE",
        severity: "HIGH",
        checklist_violations: ["PPE_MISSING", "FOOTBATH_EMPTY"],
        timestamp: new Date().toISOString()
      });
      setAiSummary(data);
    } catch (e) {
      console.error(e);
    } finally {
      setLoadingSummary(false);
    }
  };

  return (
    <div className="space-y-6 animate-in fade-in duration-500">
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        <KPICard title="Compliance Rate" value="72.1%" trend="-4.2%" color="text-amber-600" />
        <KPICard title="Active Outbreaks" value="5" trend="Rising" color="text-red-600" />
        <KPICard title="Avg Response Time" value="38m" trend="-5m" color="text-emerald-600" />
        <KPICard title="Checked Today" value="142/250" trend="56%" color="text-slate-600" />
      </div>

      <div className="grid lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2 bg-white rounded-[2.5rem] border border-slate-200 shadow-xl overflow-hidden min-h-[600px] relative">
          <div className="p-6 border-b border-slate-100 flex justify-between items-center bg-white z-10">
            <div>
              <h3 className="text-sm font-black uppercase tracking-widest text-slate-400">Regional Cluster Map</h3>
              <p className="text-xs text-slate-500 font-medium italic">Active Deployment Hub</p>
            </div>
          </div>
          <div ref={mapContainerRef} className="absolute inset-0 top-[88px]"></div>
        </div>

        <div className="bg-slate-900 rounded-[2.5rem] p-6 text-white flex flex-col h-full shadow-2xl">
          <h3 className="text-xs font-black uppercase tracking-widest opacity-50 italic mb-6">Triage Queue</h3>
          <div className="space-y-4 flex-1 overflow-y-auto no-scrollbar">
            {MOCK_FARMS.filter(f => f.lastRiskScore < 50).map(farm => (
              <div 
                key={farm.id} 
                onClick={() => { setSelectedFarm(farm); setAiSummary(null); }}
                className={`bg-white/5 border border-white/10 p-4 rounded-3xl cursor-pointer hover:bg-white/10 transition-all ${selectedFarm?.id === farm.id ? 'ring-2 ring-red-500' : ''}`}
              >
                <div className="flex justify-between items-start">
                  <h4 className="text-sm font-black uppercase italic tracking-tighter">{farm.name}</h4>
                  <div className="bg-red-500/20 text-red-400 px-2 py-0.5 rounded text-[8px] font-black">{farm.lastRiskScore.toFixed(0)}%</div>
                </div>
                <p className="text-[10px] text-slate-400 mt-2 line-clamp-1">Suspicious mortality trend detected.</p>
              </div>
            ))}
          </div>
        </div>
      </div>

      {selectedFarm && (
        <div className="fixed inset-0 z-[2000] bg-slate-900/80 backdrop-blur-md flex items-center justify-center p-4" onClick={() => setSelectedFarm(null)}>
          <div className="bg-white w-full max-w-5xl rounded-[3rem] overflow-hidden shadow-2xl flex flex-col md:flex-row animate-in zoom-in" onClick={e => e.stopPropagation()}>
            <div className="md:w-1/3 p-8 bg-slate-50 border-r text-slate-900">
              <div className={`w-16 h-16 rounded-3xl flex items-center justify-center text-3xl mb-4 ${selectedFarm.lastRiskScore < 50 ? "bg-red-500 text-white" : "bg-emerald-500 text-white"}`}>⚠️</div>
              <h2 className="text-2xl font-black uppercase italic tracking-tighter leading-none">{selectedFarm.name}</h2>
              <div className="space-y-4 mt-6">
                <DetailRow label="ID" value={selectedFarm.id} />
                <DetailRow label="Type" value={selectedFarm.type} />
                <DetailRow label="Score" value={`${selectedFarm.lastRiskScore.toFixed(0)}/100`} />
              </div>
              <button 
                onClick={handleGenerateSummary}
                disabled={loadingSummary}
                className="w-full mt-8 bg-slate-900 text-white p-4 rounded-2xl text-[10px] font-black uppercase tracking-widest hover:scale-105 transition-all shadow-xl disabled:opacity-50"
              >
                {loadingSummary ? 'Analyzing with Gemini...' : 'Generate AI Case Summary'}
              </button>
            </div>
            
            <div className="flex-1 p-8 overflow-y-auto max-h-[80vh]">
              {aiSummary ? (
                <div className="space-y-6 animate-in slide-in-from-bottom-4">
                  <h3 className="text-lg font-black uppercase italic text-slate-800 border-b pb-2">AI Incident Brief</h3>
                  <div className="space-y-4">
                    <p className="text-sm font-medium text-slate-600 italic">"{aiSummary.summary}"</p>
                    <div>
                      <h4 className="text-[10px] font-black text-slate-400 uppercase mb-2">Biosecurity Breaches</h4>
                      <div className="flex flex-wrap gap-2">
                        {aiSummary.biosecurity_issues?.map((issue: string, i: number) => (
                          <span key={i} className="bg-red-50 text-red-600 px-3 py-1 rounded-full text-[9px] font-black uppercase">{issue}</span>
                        ))}
                      </div>
                    </div>
                    <div>
                      <h4 className="text-[10px] font-black text-slate-400 uppercase mb-2">Recommended Interventions</h4>
                      <ul className="space-y-2">
                        {aiSummary.recommended_actions?.map((action: string, i: number) => (
                          <li key={i} className="flex gap-2 text-xs font-medium text-slate-700">
                            <span className="text-emerald-500">•</span> {action}
                          </li>
                        ))}
                      </ul>
                    </div>
                  </div>
                </div>
              ) : (
                <div className="h-full flex flex-col items-center justify-center text-center p-12 opacity-50">
                  <div className="text-6xl mb-4">🧠</div>
                  <h3 className="text-sm font-black uppercase tracking-widest">Awaiting Analysis</h3>
                  <p className="text-xs font-medium mt-2">Click the button on the left to generate an automated case triage using Gemini 3 Pro.</p>
                </div>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

const KPICard = ({ title, value, trend, color }: any) => (
  <div className="bg-white p-6 rounded-[2rem] border border-slate-200 shadow-sm">
    <h3 className="text-[10px] font-black text-slate-400 uppercase tracking-widest mb-1">{title}</h3>
    <div className="flex items-end justify-between">
      <span className={`text-2xl font-black ${color}`}>{value}</span>
      <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-slate-50">{trend}</span>
    </div>
  </div>
);

const DetailRow = ({ label, value }: any) => (
  <div className="flex justify-between items-center text-[10px] py-1 border-b border-slate-100 last:border-0">
    <span className="text-slate-400 font-bold uppercase">{label}</span>
    <span className="text-slate-800 font-black">{value}</span>
  </div>
);

export default VetDashboard;
