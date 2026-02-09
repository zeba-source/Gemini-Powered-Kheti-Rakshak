
import React, { useState, useEffect } from 'react';
import { GovBenefitsResponse, GovBenefit } from '../types';
import { getGovernmentBenefits } from '../services/geminiService';

const GovBenefitsView: React.FC = () => {
  const [data, setData] = useState<GovBenefitsResponse | null>(null);
  const [loading, setLoading] = useState(false);
  const [selectedBenefit, setSelectedBenefit] = useState<GovBenefit | null>(null);

  const fetchData = async () => {
    setLoading(true);
    try {
      const result = await getGovernmentBenefits({
        state: 'Maharashtra',
        district: 'Pune',
        tier: 'Silver',
        animal_type: 'Poultry',
        size_category: 'small'
      });
      setData(result);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, []);

  return (
    <div className="space-y-12 animate-in fade-in slide-in-from-bottom-4 duration-500 pb-24">
      <header className="bg-slate-900 rounded-[3rem] p-12 text-white relative overflow-hidden shadow-2xl">
        <div className="absolute top-0 right-0 w-64 h-64 bg-emerald-500/10 rounded-full blur-3xl -mr-32 -mt-32"></div>
        <div className="flex flex-col md:flex-row justify-between items-end gap-6 relative z-10">
          <div>
            <div className="flex items-center gap-2 mb-2">
              <span className="bg-emerald-500/20 text-emerald-400 px-3 py-1 rounded-full text-[10px] font-black uppercase tracking-widest">Government Subsidies</span>
            </div>
            <h1 className="text-5xl font-black uppercase italic tracking-tighter leading-none">Scheme Hub</h1>
            <p className="text-slate-400 text-sm mt-4 max-w-xl font-medium leading-relaxed">
              Based on your Silver certification in Pune, Maharashtra, you have unlocked {data?.total_benefits_unlocked} primary government benefits.
            </p>
          </div>
          <div className="flex gap-4">
             <div className="bg-white/5 border border-white/10 p-6 rounded-[2rem] text-center">
                <div className="text-[9px] font-black uppercase text-slate-500 mb-1">Est. Annual Support</div>
                <div className="text-3xl font-black text-emerald-400 italic">{data?.total_annual_value || '₹0'}</div>
             </div>
          </div>
        </div>
      </header>

      {loading ? (
        <div className="py-20 flex flex-col items-center justify-center space-y-4">
          <div className="w-12 h-12 border-4 border-slate-200 border-t-emerald-600 rounded-full animate-spin"></div>
          <p className="text-[10px] font-black uppercase text-slate-400 tracking-widest">Gemini is researching latest government schemes for you...</p>
        </div>
      ) : data && (
        <div className="grid lg:grid-cols-3 gap-12">
          <div className="lg:col-span-2 space-y-12">
            <section className="space-y-6">
              <h3 className="text-[11px] font-black text-slate-400 uppercase tracking-widest border-l-4 border-emerald-600 pl-4">Unlocked Benefits ({data.total_benefits_unlocked})</h3>
              <div className="grid grid-cols-1 gap-6">
                {data.benefits.map((benefit) => (
                  <BenefitCard 
                    key={benefit.id} 
                    benefit={benefit} 
                    onClick={() => setSelectedBenefit(benefit)} 
                  />
                ))}
              </div>
            </section>

            <section className="space-y-6 pt-12 border-t border-slate-100">
              <h3 className="text-[11px] font-black text-slate-400 uppercase tracking-widest border-l-4 border-red-500 pl-4">Locked (Upgrade Required)</h3>
              <div className="grid grid-cols-1 gap-6 opacity-60">
                {data.locked_benefits.map((benefit) => (
                  <BenefitCard 
                    key={benefit.id} 
                    benefit={benefit} 
                    isLocked 
                  />
                ))}
              </div>
            </section>
          </div>

          <aside className="space-y-8">
            <div className="bg-emerald-50 rounded-[2.5rem] p-8 border border-emerald-100 shadow-sm space-y-6">
              <h3 className="text-[11px] font-black text-emerald-600 uppercase tracking-widest">Summary Impact</h3>
              <div className="space-y-4">
                <ImpactRow label="Direct Subsidies" value={`₹${data.total_first_year_benefit_summary.direct_subsidies.toLocaleString()}`} />
                <ImpactRow label="Insurance Savings" value={`₹${data.total_first_year_benefit_summary.insurance_savings.toLocaleString()}`} />
                <ImpactRow label="Mortality Reduction" value={`₹${data.total_first_year_benefit_summary.reduced_mortality_savings.toLocaleString()}`} />
                <div className="pt-4 border-t border-emerald-200">
                  <div className="text-[10px] font-black uppercase text-emerald-800">Total First Year Benefit</div>
                  <div className="text-2xl font-black text-emerald-900 italic tracking-tighter">₹{data.total_first_year_benefit_summary.total.toLocaleString()}</div>
                </div>
              </div>
              <p className="text-[11px] text-emerald-700 italic font-medium">"{data.total_first_year_benefit_summary.message}"</p>
            </div>

            <div className="bg-white rounded-[2.5rem] p-8 border border-slate-100 shadow-xl space-y-6">
              <h3 className="text-[11px] font-black text-slate-400 uppercase tracking-widest border-l-4 border-slate-900 pl-4">App Features</h3>
              <ul className="space-y-4">
                {data.how_our_app_helps.map((help, i) => (
                  <li key={i} className="flex gap-3 text-[10px] font-bold text-slate-700 uppercase leading-tight">
                    <span className="text-emerald-500">🛡️</span> {help}
                  </li>
                ))}
              </ul>
            </div>
            
            <div className="bg-slate-900 p-8 rounded-[2.5rem] text-white space-y-4">
               <h4 className="text-[10px] font-black uppercase tracking-widest text-emerald-400">Regional Schemes</h4>
               <ul className="space-y-3">
                  {(data.state_specific_schemes[data.farmer_location.state.toLowerCase()] || []).map((scheme, i) => (
                    <li key={i} className="text-[10px] font-medium text-slate-300 leading-tight">• {scheme}</li>
                  ))}
               </ul>
            </div>
          </aside>
        </div>
      )}

      {selectedBenefit && (
        <BenefitModal 
          benefit={selectedBenefit} 
          onClose={() => setSelectedBenefit(null)} 
        />
      )}
    </div>
  );
};

const BenefitCard = ({ benefit, onClick, isLocked }: { benefit: GovBenefit; onClick?: () => void; isLocked?: boolean }) => (
  <div 
    onClick={!isLocked ? onClick : undefined}
    className={`bg-white p-8 rounded-[2.5rem] border ${isLocked ? 'border-slate-100 border-dashed' : 'border-slate-200 shadow-lg hover:shadow-2xl cursor-pointer'} transition-all group`}
  >
    <div className="flex justify-between items-start gap-4">
      <div className="space-y-4">
        <div className="flex items-center gap-3">
          <span className={`px-3 py-1 rounded-full text-[9px] font-black uppercase tracking-widest ${isLocked ? 'bg-slate-100 text-slate-500' : 'bg-emerald-50 text-emerald-600'}`}>
            {isLocked ? 'Locked' : 'Unlocked'}
          </span>
          <span className="text-[9px] font-black text-slate-400 uppercase tracking-widest">{benefit.department}</span>
        </div>
        <h4 className="text-2xl font-black text-slate-900 uppercase italic tracking-tighter leading-none group-hover:text-emerald-600 transition-colors">
          {benefit.scheme_name}
        </h4>
        <div className="flex gap-6">
           <div>
              <div className="text-[8px] font-black text-slate-400 uppercase tracking-widest">Benefit Type</div>
              <div className="text-xs font-black text-slate-700 uppercase">{benefit.benefit_type}</div>
           </div>
           {benefit.monetary_value.annual_total && (
              <div>
                <div className="text-[8px] font-black text-slate-400 uppercase tracking-widest">Est. Value</div>
                <div className="text-xs font-black text-emerald-600 uppercase">₹{benefit.monetary_value.annual_total.toLocaleString()}/yr</div>
              </div>
           )}
           {isLocked && benefit.unlock_message && (
              <div className="bg-red-50 text-red-600 px-4 py-2 rounded-2xl border border-red-100">
                <p className="text-[10px] font-black uppercase italic leading-none">{benefit.unlock_message}</p>
              </div>
           )}
        </div>
      </div>
      {!isLocked && (
        <div className="w-12 h-12 bg-slate-900 text-white rounded-2xl flex items-center justify-center text-xl shadow-xl group-hover:scale-110 transition-transform">
          📋
        </div>
      )}
    </div>
  </div>
);

const BenefitModal = ({ benefit, onClose }: { benefit: GovBenefit; onClose: () => void }) => (
  <div className="fixed inset-0 z-[3000] bg-slate-900/80 backdrop-blur-md flex items-center justify-center p-4" onClick={onClose}>
    <div className="bg-white w-full max-w-4xl rounded-[3rem] overflow-hidden shadow-2xl animate-in zoom-in-95" onClick={e => e.stopPropagation()}>
      <div className="bg-slate-900 p-8 text-white flex justify-between items-center">
        <div>
          <h2 className="text-2xl font-black uppercase italic tracking-tighter">{benefit.scheme_name}</h2>
          <p className="text-[10px] font-black text-emerald-400 uppercase tracking-widest mt-1">{benefit.department}</p>
        </div>
        <button onClick={onClose} className="w-10 h-10 bg-white/10 rounded-full flex items-center justify-center hover:bg-white/20 transition">✕</button>
      </div>
      
      <div className="p-10 grid md:grid-cols-2 gap-10 max-h-[70vh] overflow-y-auto no-scrollbar">
        <div className="space-y-8">
           <section>
              <h4 className="text-[11px] font-black text-slate-400 uppercase tracking-widest mb-4 border-l-4 border-emerald-500 pl-4">How to Claim</h4>
              <p className="text-xs font-bold text-slate-800 mb-4">{benefit.how_to_claim.method}</p>
              <ul className="space-y-3">
                 {benefit.how_to_claim.steps.map((step, i) => (
                   <li key={i} className="flex gap-3 text-xs font-medium text-slate-600">
                     <span className="w-5 h-5 rounded bg-slate-100 flex items-center justify-center text-[10px] font-black">{i+1}</span>
                     {step}
                   </li>
                 ))}
              </ul>
           </section>

           <section>
              <h4 className="text-[11px] font-black text-slate-400 uppercase tracking-widest mb-4 border-l-4 border-slate-900 pl-4">Required Documents</h4>
              <div className="flex flex-wrap gap-2">
                 {benefit.how_to_claim.required_documents?.map((doc, i) => (
                   <span key={i} className="bg-slate-50 text-slate-600 border border-slate-100 px-3 py-1.5 rounded-xl text-[9px] font-black uppercase">{doc}</span>
                 ))}
              </div>
           </section>
        </div>

        <div className="space-y-8">
           <div className="bg-emerald-50 p-8 rounded-[2.5rem] border border-emerald-100 space-y-4">
              <h4 className="text-[10px] font-black text-emerald-800 uppercase tracking-widest">Processing Info</h4>
              <SummaryDetail label="Time Frame" value={benefit.how_to_claim.processing_time || 'N/A'} />
              <SummaryDetail label="Payment Mode" value={benefit.how_to_claim.payment_mode || 'N/A'} />
              <SummaryDetail label="Renewal" value={benefit.renewal || 'N/A'} />
              {benefit.auto_claim_available && (
                <div className="pt-4 mt-4 border-t border-emerald-200">
                   <div className="text-[9px] font-black text-emerald-900 uppercase">⚡ Auto-Claim Available</div>
                   <p className="text-[10px] text-emerald-700 leading-tight mt-1">{benefit.auto_claim_explanation}</p>
                </div>
              )}
           </div>

           <section>
              <h4 className="text-[11px] font-black text-slate-400 uppercase tracking-widest mb-4 border-l-4 border-emerald-500 pl-4">Eligibility Criteria</h4>
              <ul className="space-y-2">
                 {benefit.eligibility_criteria?.map((c, i) => (
                   <li key={i} className="text-xs font-medium text-slate-600 flex gap-2">
                     <span className="text-emerald-500">•</span> {c}
                   </li>
                 ))}
              </ul>
           </section>

           <div className="bg-slate-50 p-6 rounded-3xl border border-slate-100">
              <h4 className="text-[10px] font-black text-slate-400 uppercase tracking-widest mb-2">Scheme Helpline</h4>
              <p className="text-sm font-black text-slate-900">{benefit.contact_for_queries?.helpline}</p>
              <p className="text-[10px] text-slate-500 font-medium">{benefit.contact_for_queries?.email}</p>
           </div>
        </div>
      </div>
      
      <div className="p-8 border-t border-slate-50 bg-slate-50 flex justify-end gap-4">
         <button onClick={onClose} className="px-8 py-4 rounded-2xl text-[10px] font-black uppercase tracking-widest text-slate-400">Cancel</button>
         <button className="bg-slate-900 text-white px-10 py-4 rounded-2xl font-black uppercase text-[10px] tracking-widest shadow-xl hover:scale-105 transition-all">Download Claim Form</button>
      </div>
    </div>
  </div>
);

const SummaryDetail = ({ label, value }: { label: string; value: string }) => (
  <div className="flex justify-between items-center text-[10px] py-1">
    <span className="text-emerald-800/60 font-bold uppercase">{label}</span>
    <span className="text-emerald-900 font-black">{value}</span>
  </div>
);

const ImpactRow = ({ label, value }: { label: string; value: string }) => (
  <div className="flex justify-between items-center text-[10px] py-1 border-b border-emerald-100 last:border-0">
    <span className="text-emerald-700/70 font-bold uppercase">{label}</span>
    <span className="text-emerald-900 font-black">{value}</span>
  </div>
);

export default GovBenefitsView;
