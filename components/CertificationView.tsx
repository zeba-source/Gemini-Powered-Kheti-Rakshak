
import React, { useState, useEffect } from 'react';
import { CertificationTier, CertificationRequirement, CertificationROI } from '../types';
import { getCertificationRequirements, getCertificationROI } from '../services/geminiService';

const CertificationView: React.FC = () => {
  const [certData, setCertData] = useState<CertificationTier | null>(null);
  const [roiData, setRoiData] = useState<CertificationROI | null>(null);
  const [loading, setLoading] = useState(false);
  const [loadingROI, setLoadingROI] = useState(false);
  const [tier, setTier] = useState('Bronze');
  const [view, setView] = useState<'REQUIREMENTS' | 'ROI'>('REQUIREMENTS');

  const fetchRequirements = async (targetTier: string) => {
    setLoading(true);
    try {
      const data = await getCertificationRequirements({
        animal_type: 'Poultry',
        flock_size: 5000,
        state: 'Haryana',
        current_tier: tier,
        next_tier: targetTier === 'Bronze' ? 'Silver' : targetTier === 'Silver' ? 'Gold' : 'Platinum'
      });
      setCertData(data);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const fetchROI = async () => {
    setLoadingROI(true);
    try {
      const data = await getCertificationROI({
        current_tier: tier,
        target_tier: tier === 'Bronze' ? 'Silver' : tier === 'Silver' ? 'Gold' : 'Platinum',
        flock_size: 5000,
        animal_type: 'Poultry',
        avg_weight: 1.8,
        batches_per_year: 6,
        current_price: 145,
        state: 'Haryana'
      });
      setRoiData(data);
    } catch (err) {
      console.error(err);
    } finally {
      setLoadingROI(false);
    }
  };

  useEffect(() => {
    fetchRequirements(tier);
    if (view === 'ROI') fetchROI();
  }, [tier]);

  useEffect(() => {
    if (view === 'ROI' && !roiData) fetchROI();
  }, [view]);

  return (
    <div className="space-y-8 animate-in fade-in slide-in-from-bottom-4 duration-500">
      <header className="bg-slate-900 rounded-[3rem] p-10 text-white relative overflow-hidden shadow-2xl">
        <div className="absolute top-0 right-0 w-64 h-64 bg-emerald-500/10 rounded-full blur-3xl -mr-32 -mt-32"></div>
        <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-6 relative z-10">
          <div className="flex-1">
            <div className="flex items-center gap-2 mb-2">
              <span className="bg-emerald-500/20 text-emerald-400 px-3 py-1 rounded-full text-[10px] font-black uppercase tracking-widest">Certification Program</span>
            </div>
            <h1 className="text-4xl font-black uppercase italic tracking-tighter">Your Path to {certData?.tier || 'Gold'} Tier</h1>
            <p className="text-slate-400 text-sm mt-2 max-w-xl font-medium">Progress through certification tiers to unlock better market prices and premium biosecurity support.</p>
          </div>
          <div className="flex flex-col items-center gap-4">
            <div className="bg-white/5 border border-white/10 p-6 rounded-[2rem] text-center min-w-[150px]">
              <div className="text-[10px] font-black uppercase text-slate-500 mb-1">Current Standing</div>
              <div className="text-3xl font-black text-emerald-400 italic">{tier}</div>
            </div>
            <div className="flex gap-2 p-1.5 bg-white/5 rounded-2xl border border-white/10">
               <button 
                onClick={() => setView('REQUIREMENTS')}
                className={`px-4 py-2 rounded-xl text-[9px] font-black uppercase tracking-widest transition-all ${view === 'REQUIREMENTS' ? 'bg-white text-slate-900 shadow-lg' : 'text-slate-400 hover:text-white'}`}
               >
                 Tasks
               </button>
               <button 
                onClick={() => setView('ROI')}
                className={`px-4 py-2 rounded-xl text-[9px] font-black uppercase tracking-widest transition-all ${view === 'ROI' ? 'bg-white text-slate-900 shadow-lg' : 'text-slate-400 hover:text-white'}`}
               >
                 ROI Analysis
               </button>
            </div>
          </div>
        </div>
      </header>

      {view === 'REQUIREMENTS' ? (
        loading ? (
          <div className="py-20 flex flex-col items-center justify-center space-y-4">
            <div className="w-12 h-12 border-4 border-slate-200 border-t-emerald-600 rounded-full animate-spin"></div>
            <p className="text-[10px] font-black uppercase text-slate-400 tracking-widest">Gemini is designing your custom certification path...</p>
          </div>
        ) : (
          <div className="grid lg:grid-cols-3 gap-8 pb-20">
            <div className="lg:col-span-2 space-y-6">
              <h3 className="text-[11px] font-black text-slate-400 uppercase tracking-widest border-l-4 border-emerald-600 pl-4">Next Tier Requirements</h3>
              <div className="space-y-4">
                {certData?.requirements.map((req) => (
                  <RequirementCard key={req.id} requirement={req} />
                ))}
              </div>
            </div>

            <div className="space-y-6">
              <h3 className="text-[11px] font-black text-slate-400 uppercase tracking-widest border-l-4 border-slate-900 pl-4">Tier Summary</h3>
              <div className="bg-white rounded-[2.5rem] border border-slate-100 shadow-xl p-8 space-y-6">
                <SummaryRow label="Total Points" value={certData?.total_points_required.toString() || '0'} />
                <SummaryRow label="Est. Time" value={certData?.estimated_completion_time || 'N/A'} />
                <SummaryRow label="Validity" value={certData?.certification_validity || 'N/A'} />
                
                <div className="pt-6 border-t border-slate-50">
                  <h4 className="text-[10px] font-black text-slate-400 uppercase tracking-widest mb-4">Platform Benefits</h4>
                  <ul className="space-y-3">
                    <BenefitItem text="+15% Premium on Market Sales" />
                    <BenefitItem text="Priority Vet Call-out Support" />
                    <BenefitItem text="Gov-backed Insurance Subsidy" />
                  </ul>
                </div>

                <button className="w-full bg-slate-900 text-white py-4 rounded-2xl font-black uppercase text-[10px] tracking-widest shadow-xl hover:bg-slate-800 transition-all">
                  Download Guide (PDF)
                </button>
              </div>
            </div>
          </div>
        )
      ) : (
        loadingROI ? (
          <div className="py-20 flex flex-col items-center justify-center space-y-4">
            <div className="w-12 h-12 border-4 border-slate-200 border-t-emerald-600 rounded-full animate-spin"></div>
            <p className="text-[10px] font-black uppercase text-slate-400 tracking-widest">Calculating your ROI projection with Gemini...</p>
          </div>
        ) : roiData && (
          <div className="space-y-8 pb-20">
            <div className="grid lg:grid-cols-3 gap-6">
               <ROICard 
                title="Extra Annual Net Profit" 
                value={`₹${roiData.financial_impact.extra_net_profit.toLocaleString()}`} 
                subtitle={`A ${roiData.financial_impact.percentage_increase} Increase`}
                color="text-emerald-600"
               />
               <ROICard 
                title="First Year ROI" 
                value={roiData.roi_analysis.first_year_roi} 
                subtitle={`Payback in ${roiData.roi_analysis.break_even_days} Days`}
                color="text-emerald-600"
               />
               <ROICard 
                title="5-Year Benefit" 
                value={`₹${roiData.roi_analysis.five_year_cumulative_benefit.toLocaleString()}`} 
                subtitle="Cumulative Cumulative Wealth"
                color="text-slate-900"
               />
            </div>

            <div className="grid lg:grid-cols-2 gap-8">
               <div className="bg-white rounded-[3rem] p-8 border border-slate-100 shadow-xl space-y-6">
                  <h3 className="text-xl font-black uppercase italic tracking-tighter text-slate-900">Earnings Comparison</h3>
                  <div className="grid grid-cols-2 gap-6">
                    <div className="bg-slate-50 p-6 rounded-3xl border border-slate-100">
                      <div className="text-[10px] font-black text-slate-400 uppercase mb-2">Current ({roiData.current_status.tier})</div>
                      <div className="text-xl font-black text-slate-900">₹{roiData.current_status.price_per_kg}/kg</div>
                      <div className="text-[10px] font-bold text-slate-400 mt-2">₹{roiData.current_status.annual_revenue.toLocaleString()} Revenue</div>
                    </div>
                    <div className="bg-emerald-50 p-6 rounded-3xl border border-emerald-100">
                      <div className="text-[10px] font-black text-emerald-600 uppercase mb-2">Target ({roiData.target_status.tier})</div>
                      <div className="text-xl font-black text-emerald-600">₹{roiData.target_status.price_per_kg}/kg</div>
                      <div className="text-[10px] font-bold text-emerald-500 mt-2">₹{roiData.target_status.annual_revenue.toLocaleString()} Revenue</div>
                    </div>
                  </div>
                  <div className="p-6 bg-slate-900 rounded-3xl text-white">
                     <p className="text-xs font-medium italic">"{roiData.simple_summary}"</p>
                  </div>
               </div>

               <div className="bg-white rounded-[3rem] p-8 border border-slate-100 shadow-xl space-y-6">
                  <h3 className="text-xl font-black uppercase italic tracking-tighter text-slate-900">Investment Required</h3>
                  <div className="space-y-3">
                    {roiData.investment_required.infrastructure.map((item, idx) => (
                      <div key={idx} className="flex justify-between items-center py-2 border-b border-slate-50 last:border-0">
                        <span className="text-xs font-bold text-slate-600 uppercase tracking-tight">{item.item}</span>
                        <span className="text-xs font-black text-slate-900">₹{item.cost.toLocaleString()}</span>
                      </div>
                    ))}
                  </div>
                  <div className="pt-4 border-t border-slate-100 flex justify-between items-center">
                    <span className="text-[10px] font-black text-slate-400 uppercase">Total Investment</span>
                    <span className="text-lg font-black text-slate-900">₹{roiData.investment_required.total_investment.toLocaleString()}</span>
                  </div>
                  <div className="flex gap-2 items-center text-[10px] font-bold text-slate-400 uppercase">
                    <span>🕒 {roiData.investment_required.time_daily}</span>
                  </div>
               </div>
            </div>

            <div className="bg-white rounded-[3rem] p-10 border border-slate-100 shadow-xl space-y-6">
               <h3 className="text-xl font-black uppercase italic tracking-tighter text-slate-900">Additional Benefits & Subsidies</h3>
               <div className="grid md:grid-cols-2 gap-6">
                  {roiData.additional_benefits.map((benefit, idx) => (
                    <div key={idx} className="bg-slate-50 p-6 rounded-3xl border border-slate-100 flex flex-col justify-between">
                      <div>
                        <h4 className="text-[11px] font-black text-emerald-600 uppercase mb-1">{benefit.benefit}</h4>
                        <p className="text-[10px] text-slate-500 font-medium leading-tight mb-4">{benefit.explanation || `Unlocked for ${roiData.target_status.tier} tier farms.`}</p>
                      </div>
                      <div className="flex justify-between items-end border-t border-slate-200 pt-4">
                        <div className="text-[9px] font-black text-slate-400 uppercase">Est. Annual Value</div>
                        <div className="text-lg font-black text-slate-900">
                          {benefit.annual_value ? `₹${benefit.annual_value.toLocaleString()}` : benefit.savings ? `₹${benefit.savings.toLocaleString()}` : 'Varies'}
                        </div>
                      </div>
                    </div>
                  ))}
               </div>
            </div>

            <section className="bg-emerald-600 rounded-[3rem] p-10 text-white text-center shadow-2xl shadow-emerald-200">
               <h2 className="text-3xl font-black uppercase italic tracking-tighter mb-4">Start Your Journey Today</h2>
               <p className="text-emerald-100 text-sm max-w-2xl mx-auto font-medium mb-8 leading-relaxed">
                 {roiData.call_to_action}
               </p>
               <button 
                onClick={() => setView('REQUIREMENTS')}
                className="bg-white text-emerald-600 px-10 py-4 rounded-2xl font-black uppercase text-[12px] tracking-widest shadow-xl hover:scale-105 transition-all"
               >
                 View My Next Tasks
               </button>
            </section>
          </div>
        )
      )}
    </div>
  );
};

const ROICard = ({ title, value, subtitle, color }: { title: string; value: string; subtitle: string; color: string }) => (
  <div className="bg-white p-8 rounded-[2.5rem] border border-slate-100 shadow-lg flex flex-col justify-between h-40">
    <h4 className="text-[10px] font-black text-slate-400 uppercase tracking-widest leading-none">{title}</h4>
    <div className={`text-4xl font-black italic tracking-tighter ${color}`}>{value}</div>
    <div className="text-[9px] font-bold text-slate-400 uppercase tracking-widest">{subtitle}</div>
  </div>
);

const RequirementCard: React.FC<{ requirement: CertificationRequirement }> = ({ requirement }) => (
  <div className="bg-white p-6 rounded-[2.5rem] border border-slate-100 shadow-lg hover:shadow-2xl transition-all duration-300">
    <div className="flex flex-col md:flex-row justify-between gap-6">
      <div className="flex-1 space-y-4">
        <div className="flex items-center gap-3">
          <span className="bg-slate-100 text-slate-500 px-3 py-1 rounded-lg text-[9px] font-black uppercase tracking-widest">
            {requirement.category}
          </span>
          <span className="text-[9px] font-black text-emerald-600 uppercase tracking-widest">
            {requirement.points_awarded} Points
          </span>
        </div>
        <div>
          <h4 className="text-xl font-black text-slate-900 uppercase italic tracking-tighter">{requirement.name}</h4>
          <p className="text-xs text-slate-500 font-medium mt-1 leading-relaxed">{requirement.description}</p>
        </div>
        <div className="bg-slate-50 p-4 rounded-2xl space-y-2">
          <div className="flex justify-between text-[10px] font-black text-slate-400 uppercase">
            <span>Progress</span>
            <span>{requirement.criteria.current_progress} / {requirement.criteria.target} {requirement.criteria.type.replace('_', ' ')}</span>
          </div>
          <div className="h-2 bg-slate-200 rounded-full overflow-hidden">
            <div 
              className="h-full bg-emerald-500" 
              style={{ width: `${(requirement.criteria.current_progress / requirement.criteria.target) * 100}%` }}
            ></div>
          </div>
        </div>
      </div>
      <div className="md:w-1/3 bg-slate-50 rounded-3xl p-6 flex flex-col justify-between border border-slate-100">
        <div>
          <h5 className="text-[9px] font-black text-slate-400 uppercase tracking-widest mb-2">Why it matters</h5>
          <p className="text-[10px] text-slate-600 font-medium italic leading-tight">"{requirement.why_important}"</p>
        </div>
        <div className="pt-4 border-t border-slate-200 mt-4">
          <div className="text-[8px] font-black text-slate-400 uppercase tracking-widest">Verification</div>
          <div className="text-[10px] font-bold text-slate-800 uppercase mt-1">{requirement.verification_method}</div>
        </div>
      </div>
    </div>
  </div>
);

const SummaryRow = ({ label, value }: { label: string; value: string }) => (
  <div className="flex justify-between items-center py-3 border-b border-slate-50 last:border-0">
    <span className="text-[10px] font-black text-slate-400 uppercase tracking-widest">{label}</span>
    <span className="text-sm font-black text-slate-900">{value}</span>
  </div>
);

const BenefitItem = ({ text }: { text: string }) => (
  <li className="flex gap-2 text-[10px] font-bold text-slate-600 uppercase">
    <span className="text-emerald-500">✔</span> {text}
  </li>
);

export default CertificationView;
