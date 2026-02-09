
import React, { useState, useEffect } from 'react';
import { ProgressUpdate } from '../types';
import { getPersonalizedProgressUpdate } from '../services/geminiService';

const ProgressCoachView: React.FC = () => {
  const [data, setData] = useState<ProgressUpdate | null>(null);
  const [loading, setLoading] = useState(false);

  const fetchUpdate = async () => {
    setLoading(true);
    try {
      const update = await getPersonalizedProgressUpdate({
        farmer_name: 'Rajesh Kumar',
        current_tier: 'Silver',
        days_since_start: 45,
        progress_percentage: 67,
        streak_days: 30,
        modules_completed: 2,
        zero_mortality_days: 28,
        vet_inspection_status: 'Scheduled for next week',
        photo_compliance: 78,
        incomplete_requirements: ['Daily photos at 90%', '3 Training modules remaining']
      });
      setData(update);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchUpdate();
  }, []);

  return (
    <div className="space-y-12 animate-in fade-in slide-in-from-bottom-4 duration-500 pb-24">
      {loading ? (
        <div className="py-20 flex flex-col items-center justify-center space-y-4">
          <div className="w-12 h-12 border-4 border-slate-200 border-t-emerald-600 rounded-full animate-spin"></div>
          <p className="text-[10px] font-black uppercase text-slate-400 tracking-widest">AI Sahayak is reviewing your latest farm data...</p>
        </div>
      ) : data && (
        <>
          <header className="bg-slate-900 rounded-[3rem] p-12 text-white relative overflow-hidden shadow-2xl">
            <div className="absolute top-0 right-0 w-64 h-64 bg-emerald-500/10 rounded-full blur-3xl -mr-32 -mt-32"></div>
            <div className="relative z-10 space-y-4">
              <div className="flex items-center gap-2">
                <span className="bg-emerald-500/20 text-emerald-400 px-3 py-1 rounded-full text-[10px] font-black uppercase tracking-widest">AI Farm Coach</span>
              </div>
              <h1 className="text-5xl font-black uppercase italic tracking-tighter leading-none">{data.greeting}</h1>
              <p className="text-slate-400 text-lg font-medium italic">"{data.motivational_message}"</p>
            </div>
          </header>

          <div className="grid lg:grid-cols-3 gap-8">
            <div className="lg:col-span-2 space-y-8">
              <section className="bg-white rounded-[3rem] p-10 border border-slate-100 shadow-xl space-y-8">
                <div className="flex justify-between items-center">
                   <h3 className="text-xl font-black uppercase italic tracking-tighter text-slate-900">Your Milestone</h3>
                   <span className="bg-emerald-50 text-emerald-600 px-4 py-1 rounded-full text-[10px] font-black uppercase tracking-widest border border-emerald-100">+{data.milestone_celebration.points_earned} Points</span>
                </div>
                <div className="flex items-start gap-6 bg-slate-50 p-8 rounded-[2.5rem] border border-slate-100">
                  <div className="w-16 h-16 bg-slate-900 rounded-3xl flex items-center justify-center text-3xl shadow-xl">🎖️</div>
                  <div className="space-y-2">
                    <h4 className="text-lg font-black text-slate-900 uppercase italic leading-none">{data.milestone_celebration.achievement}</h4>
                    <p className="text-xs text-slate-500 font-medium leading-relaxed italic">"{data.milestone_celebration.impact}"</p>
                    <div className="text-[10px] font-black text-emerald-600 uppercase tracking-widest">New Badge: {data.milestone_celebration.badge_earned}</div>
                  </div>
                </div>
              </section>

              <section className="space-y-6">
                 <h3 className="text-[11px] font-black text-slate-400 uppercase tracking-widest border-l-4 border-emerald-600 pl-4">Your Next 3 Priority Steps</h3>
                 <div className="grid md:grid-cols-3 gap-6">
                    {data.your_next_3_steps.map((step, idx) => (
                      <div key={idx} className="bg-white p-6 rounded-[2.5rem] border border-slate-100 shadow-lg flex flex-col justify-between hover:scale-[1.02] transition-all">
                        <div className="space-y-3">
                          <div className="w-8 h-8 bg-slate-900 text-white rounded-xl flex items-center justify-center text-[10px] font-black">{idx + 1}</div>
                          <h4 className="text-sm font-black text-slate-900 uppercase italic tracking-tighter leading-tight">{step.step}</h4>
                          <p className="text-[10px] text-slate-500 font-medium leading-tight">"{step.why}"</p>
                        </div>
                        <div className="pt-4 mt-4 border-t border-slate-50 flex flex-col gap-1">
                          <div className="text-[8px] font-black text-slate-400 uppercase tracking-widest">🕒 {step.time_required}</div>
                          <div className="text-[8px] font-black text-red-500 uppercase tracking-widest">📅 Due {step.deadline}</div>
                        </div>
                      </div>
                    ))}
                 </div>
              </section>

              <section className="bg-emerald-900 rounded-[3rem] p-10 text-white shadow-2xl relative overflow-hidden">
                <div className="absolute bottom-0 right-0 w-48 h-48 bg-white/5 rounded-full blur-3xl -mb-24 -mr-24"></div>
                <div className="flex justify-between items-start mb-6">
                  <h3 className="text-xl font-black uppercase italic tracking-tighter text-emerald-400 leading-none">The Financial Reward</h3>
                  <div className="text-3xl">💰</div>
                </div>
                <p className="text-lg font-black italic mb-2">"{data.financial_reminder.message}"</p>
                <p className="text-xs text-emerald-100/70 font-medium mb-8 italic">{data.financial_reminder.breakdown}</p>
                <div className="pt-6 border-t border-white/10 flex justify-between items-center">
                  <span className="text-[10px] font-black uppercase tracking-widest">Annual Net Impact</span>
                  <span className="text-2xl font-black text-emerald-400">{data.financial_reminder.annual_impact}</span>
                </div>
              </section>
            </div>

            <aside className="space-y-8">
               <div className="bg-white rounded-[2.5rem] p-8 border border-slate-100 shadow-xl space-y-6">
                  <h3 className="text-[11px] font-black text-slate-400 uppercase tracking-widest border-l-4 border-slate-900 pl-4">Tier Progression</h3>
                  <div className="space-y-2">
                    <div className="flex justify-between items-end">
                      <span className="text-[10px] font-black text-slate-900 uppercase">To Gold Certification</span>
                      <span className="text-2xl font-black text-slate-900 italic tracking-tighter">{data.current_status.progress_to_gold}</span>
                    </div>
                    <div className="h-3 bg-slate-100 rounded-full overflow-hidden">
                      <div 
                        className="h-full bg-emerald-500 shadow-[0_0_10px_rgba(16,185,129,0.5)]" 
                        style={{ width: data.current_status.progress_to_gold }}
                      ></div>
                    </div>
                    <div className="text-[9px] font-bold text-slate-400 uppercase tracking-widest text-right">Est. {data.current_status.days_remaining_estimate} left</div>
                  </div>
                  <div className="bg-slate-50 p-4 rounded-2xl font-mono text-[10px] text-slate-600 text-center">
                    {data.current_status.visual}
                  </div>
               </div>

               <div className="bg-white rounded-[2.5rem] p-8 border border-slate-100 shadow-xl space-y-6">
                  <h3 className="text-[11px] font-black text-slate-400 uppercase tracking-widest border-l-4 border-emerald-600 pl-4">What you've achieved</h3>
                  <div className="space-y-3">
                    {data.what_you_have_achieved.map((item, i) => (
                      <div key={i} className="flex gap-2 text-[10px] font-bold text-slate-700 uppercase tracking-tight">
                        <span className="text-emerald-500">{item.startsWith('✅') ? '✔️' : '⏳'}</span>
                        {item.replace(/^[✅⏳❌]\s/, '')}
                      </div>
                    ))}
                  </div>
               </div>

               <div className="bg-slate-900 rounded-[2.5rem] p-8 text-white shadow-xl space-y-6">
                  <h3 className="text-[11px] font-black text-slate-500 uppercase tracking-widest mb-4">Peer Performance</h3>
                  <p className="text-xs font-medium italic leading-relaxed text-slate-300">"{data.peer_comparison.message}"</p>
                  <div className="p-4 bg-white/5 rounded-2xl border border-white/10">
                    <p className="text-[10px] font-bold text-emerald-400 italic">"Coach Insight: {data.peer_comparison.insight}"</p>
                  </div>
               </div>

               <div className="bg-emerald-50 rounded-[2.5rem] p-8 border border-emerald-100 space-y-6">
                  <h3 className="text-[11px] font-black text-emerald-600 uppercase tracking-widest">Quick Wins</h3>
                  <div className="space-y-3">
                    {data.quick_wins.map((win, i) => (
                      <div key={i} className="bg-white p-4 rounded-2xl border border-emerald-100 shadow-sm flex items-start gap-3">
                        <span className="text-xl">⚡</span>
                        <p className="text-[10px] font-black text-slate-800 uppercase italic leading-tight">{win}</p>
                      </div>
                    ))}
                  </div>
               </div>
            </aside>
          </div>
        </>
      )}
    </div>
  );
};

export default ProgressCoachView;
