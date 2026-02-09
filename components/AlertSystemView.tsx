
import React, { useState } from 'react';

const AlertSystemView: React.FC = () => {
  const [activeStakeholder, setActiveStakeholder] = useState<'FARMER' | 'VET' | 'GOV'>('FARMER');

  return (
    <div className="space-y-12 p-6 max-w-6xl mx-auto pb-20">
      <header className="border-b pb-8">
        <div className="flex justify-between items-end">
          <div>
            <h1 className="text-5xl font-black text-slate-900 tracking-tighter uppercase italic leading-none">Intelligent Alert System</h1>
            <p className="text-slate-500 font-medium tracking-tight mt-4 max-w-2xl">
              A multimodal escalation engine combining real-time IoT/ML inputs with Gemini 3 Flash to protect Indian agriculture from systemic biosecurity threats.
            </p>
          </div>
          <div className="flex gap-2 bg-slate-100 p-1.5 rounded-2xl border border-slate-200">
            {(['FARMER', 'VET', 'GOV'] as const).map(s => (
              <button 
                key={s}
                onClick={() => setActiveStakeholder(s)}
                className={`px-4 py-2 rounded-xl text-[10px] font-black uppercase tracking-widest transition-all ${
                  activeStakeholder === s ? "bg-slate-900 text-white shadow-lg" : "text-slate-500 hover:text-slate-700"
                }`}
              >
                {s} Specs
              </button>
            ))}
          </div>
        </div>
      </header>

      {/* 1. Prioritization Logic */}
      <section className="grid md:grid-cols-3 gap-6">
        <PriorityCard 
          level="P0" 
          title="Critical Response" 
          color="bg-red-600" 
          triggers={["High Mortality Spike", "Safe -> High Risk Jump", "Zoonotic Potential"]} 
          sla="15 Minutes"
        />
        <PriorityCard 
          level="P1" 
          title="Warning & Correction" 
          color="bg-amber-500" 
          triggers={["Repeated PPE Failure", "Boundary Breaches", "Moderate Hygiene Score"]} 
          sla="4 Hours"
        />
        <PriorityCard 
          level="P2" 
          title="Routine & Operational" 
          color="bg-blue-500" 
          triggers={["Daily 8AM Reminder", "Checklist Incomplete", "Weekly Summary"]} 
          sla="24 Hours"
        />
      </section>

      {/* 2. Stakeholder Details */}
      <div className="grid lg:grid-cols-2 gap-12">
        <div className="space-y-8">
          <h2 className="text-2xl font-black text-slate-900 uppercase italic tracking-tighter">1. Gemini Prompt Engineering</h2>
          <div className="bg-white rounded-[3rem] border border-slate-100 shadow-2xl shadow-slate-200/50 p-8 space-y-6">
            <div className="space-y-2">
              <span className="text-[10px] font-black text-emerald-600 uppercase tracking-widest">Target Stakeholder: {activeStakeholder}</span>
              <p className="text-sm text-slate-500 font-medium">System instructions for Gemini 3 Flash to ensure high-fidelity, actionable output.</p>
            </div>
            
            <div className="bg-slate-900 rounded-3xl p-6 text-emerald-400 font-mono text-xs leading-relaxed relative">
              <div className="absolute top-4 right-4 text-[8px] bg-emerald-500/20 px-2 py-0.5 rounded uppercase font-black tracking-widest">Active Template</div>
              {activeStakeholder === 'FARMER' && (
                `"You are a supportive Biosecurity Coach. Translate technical risk score {score} and violations {vlist} into an encouraging action plan in {lang}. Use empathy. Focus on the 'Why' behind biosecurity to drive behavioral change. Return JSON with title, localized_msg, and action_steps."`
              )}
              {activeStakeholder === 'VET' && (
                `"You are a Regional Epidemiologist. Farm {fid} shows a risk velocity of {vel}. Analyze mortality data {mdata} vs neighboring farm {n_fid}. Summarize critical findings for a Vet dashboard triage. Focus on clinical urgency and contagion path prediction."`
              )}
              {activeStakeholder === 'GOV' && (
                `"You are a National Risk Analyst. Review cluster {cluster_id} comprising 15 farms. Predict outbreak probability based on current compliance trends. Generate a legislative summary for movement restrictions if risk > 0.85."`
              )}
            </div>

            <div className="grid grid-cols-2 gap-4">
              <FeatureTag label="Response MIME: application/json" />
              <FeatureTag label="Context: RAG-enhanced" />
              <FeatureTag label="Reasoning: Chain-of-Thought" />
              <FeatureTag label="Modality: Multimodal-ready" />
            </div>
          </div>
        </div>

        <div className="space-y-8">
          <h2 className="text-2xl font-black text-slate-900 uppercase italic tracking-tighter">2. Dispatch & Escalation</h2>
          <div className="bg-white rounded-[3rem] border border-slate-100 shadow-xl p-8 space-y-8">
            <h4 className="text-[10px] font-black text-slate-400 uppercase tracking-widest">Intelligent Multi-Channel Routing</h4>
            
            <div className="space-y-6">
              <RoutingRow 
                priority="CRITICAL (P0)" 
                channels={['VOIP Call', 'Direct SMS', 'App Push']} 
                color="text-red-600"
                icon="🚨"
              />
              <RoutingRow 
                priority="WARNING (P1)" 
                channels={['App Push', 'Direct SMS']} 
                color="text-amber-600"
                icon="⚠️"
              />
              <RoutingRow 
                priority="ROUTINE (P2)" 
                channels={['App Push Only']} 
                color="text-blue-600"
                icon="📅"
              />
            </div>
            
            <div className="border-t border-slate-100 pt-8">
              <h4 className="text-[10px] font-black text-slate-400 uppercase tracking-widest mb-4">Escalation Thresholds</h4>
              <div className="space-y-3">
                <EscalationRow from="P2 (Farmer)" to="P1 (Vet)" trigger="No completion for 48h" />
                <EscalationRow from="P1 (Vet)" to="P0 (Authority)" trigger="Mortality > 5% in 24h" />
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Visual Workflow */}
      <section className="bg-slate-900 rounded-[4rem] p-12 text-white relative overflow-hidden">
        <div className="absolute inset-0 bg-gradient-to-br from-emerald-600/10 to-transparent"></div>
        <h2 className="text-3xl font-black uppercase italic mb-12 tracking-tighter relative z-10 text-center">Platform Alert Workflow</h2>
        <div className="flex flex-col md:flex-row justify-between items-center gap-8 relative z-10">
          <WorkflowStep icon="📸" label="Evidence" desc="Checklist + AI Vision" />
          <WorkflowArrow />
          <WorkflowStep icon="🧮" label="Risk Engine" desc="Daily Scored Logic" />
          <WorkflowArrow />
          <WorkflowStep icon="🧠" label="Gemini Layer" desc="Stakeholder Tuning" />
          <WorkflowArrow />
          <WorkflowStep icon="📢" label="Broadcast" desc="FCM / SMS / Email" />
        </div>
      </section>
    </div>
  );
};

const PriorityCard: React.FC<{ level: string; title: string; color: string; triggers: string[]; sla: string }> = ({ level, title, color, triggers, sla }) => (
  <div className="bg-white p-8 rounded-[2.5rem] shadow-xl border border-slate-100 flex flex-col justify-between">
    <div>
      <div className={`${color} text-white w-fit px-3 py-1 rounded-lg text-[10px] font-black uppercase tracking-widest mb-4`}>{level}</div>
      <h3 className="text-xl font-black text-slate-900 uppercase italic tracking-tighter mb-4 leading-none">{title}</h3>
      <ul className="space-y-2 mb-8">
        {triggers.map((t, i) => (
          <li key={i} className="flex items-center gap-2 text-[10px] font-medium text-slate-400 uppercase">
            <span className="w-1 h-1 rounded-full bg-slate-300"></span>
            {t}
          </li>
        ))}
      </ul>
    </div>
    <div className="pt-4 border-t border-slate-50 flex justify-between items-center">
      <span className="text-[8px] font-black text-slate-300 uppercase tracking-widest">Target SLA</span>
      <span className="text-sm font-black text-slate-900">{sla}</span>
    </div>
  </div>
);

const RoutingRow: React.FC<{ priority: string; channels: string[]; color: string; icon: string }> = ({ priority, channels, color, icon }) => (
  <div className="bg-slate-50 p-4 rounded-2xl border border-slate-100 flex flex-col gap-3 group hover:bg-white hover:shadow-lg transition-all duration-300">
    <div className="flex items-center gap-2">
      <span className="text-lg">{icon}</span>
      <span className={`text-[11px] font-black uppercase tracking-wider ${color}`}>{priority}</span>
    </div>
    <div className="flex flex-wrap gap-2">
      {channels.map((ch, idx) => (
        <span key={idx} className="bg-white px-3 py-1 rounded-lg text-[9px] font-black text-slate-500 border border-slate-200 uppercase shadow-sm">
          {ch}
        </span>
      ))}
    </div>
  </div>
);

const FeatureTag: React.FC<{ label: string }> = ({ label }) => (
  <div className="bg-slate-50 px-3 py-2 rounded-xl text-[9px] font-black text-slate-400 uppercase tracking-widest border border-slate-100 text-center">
    {label}
  </div>
);

const EscalationRow: React.FC<{ from: string; to: string; trigger: string }> = ({ from, to, trigger }) => (
  <div className="flex items-center justify-between gap-4 bg-slate-50 p-3 rounded-2xl border border-slate-100 text-[10px] font-bold">
    <div className="flex items-center gap-2">
      <span className="text-slate-400 font-black">{from}</span>
      <span className="text-slate-300 font-light">→</span>
      <span className="text-emerald-600 font-black">{to}</span>
    </div>
    <span className="text-slate-400 italic font-medium">Trigger: {trigger}</span>
  </div>
);

const WorkflowStep: React.FC<{ icon: string; label: string; desc: string }> = ({ icon, label, desc }) => (
  <div className="text-center group">
    <div className="w-20 h-20 bg-white/5 border border-white/10 rounded-[2rem] flex items-center justify-center text-3xl mb-4 group-hover:scale-110 transition-transform cursor-default shadow-2xl">
      {icon}
    </div>
    <h4 className="text-sm font-black uppercase tracking-widest">{label}</h4>
    <p className="text-[10px] text-slate-400 mt-1">{desc}</p>
  </div>
);

const WorkflowArrow = () => (
  <div className="hidden md:block text-slate-700 text-xl font-light">→</div>
);

export default AlertSystemView;
