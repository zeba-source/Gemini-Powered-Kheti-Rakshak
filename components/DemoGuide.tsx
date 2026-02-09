
import React, { useState } from 'react';

const DemoGuide: React.FC = () => {
  const [activeTab, setActiveTab] = useState<'SCENARIO' | 'SQL' | 'SETUP'>('SCENARIO');

  return (
    <div className="space-y-8 animate-in fade-in duration-500 pb-20">
      <div className="flex justify-end mb-4">
        <div className="flex gap-2 bg-slate-100 p-1.5 rounded-2xl border border-slate-200">
          {(['SCENARIO', 'SQL', 'SETUP'] as const).map(t => (
            <button 
              key={t}
              onClick={() => setActiveTab(t)}
              className={`px-6 py-2 rounded-xl text-[10px] font-black uppercase tracking-widest transition-all ${
                activeTab === t ? "bg-slate-900 text-white shadow-lg" : "text-slate-500 hover:text-slate-700"
              }`}
            >
              {t}
            </button>
          ))}
        </div>
      </div>

      {activeTab === 'SCENARIO' && (
        <div className="grid lg:grid-cols-3 gap-8">
          <ScenarioStep 
            num="1"
            title="Farmer Journey (60s)"
            icon="🌾"
            actions={[
              "Switch role to 'Farmer UI' in the top right context menu.",
              "Open 'AI Sahayak' and upload a poultry health photo.",
              "Observe Gemini's instant JSON-based compliance check.",
              "Notice the Risk Score change and the real-time toast alert."
            ]}
          />
          <ScenarioStep 
            num="2"
            title="Vet Response (60s)"
            icon="🚑"
            actions={[
              "Switch role to 'Vet Admin'.",
              "Identify the red marker on the Interactive Risk Map.",
              "Open the Triage Queue and review the Gemini-flagged photo.",
              "Click 'WhatsApp' or 'Assign Field Investigation' to close the loop."
            ]}
          />
          <ScenarioStep 
            num="3"
            title="Gov Analytics (60s)"
            icon="🏛️"
            actions={[
              "Switch role to 'Analytics'.",
              "View the animated Time-Lapse Heatmap of Haryana districts.",
              "Click 'Forecast' tab to see Gemini 3 Pro's 14-day outbreak prediction.",
              "Review the executive summary for policy intervention."
            ]}
          />
        </div>
      )}

      {activeTab === 'SQL' && (
        <section className="bg-slate-900 rounded-[3rem] p-10 text-white shadow-2xl relative overflow-hidden">
          <div className="absolute top-0 right-0 w-64 h-64 bg-emerald-500/10 rounded-full blur-3xl -mr-32 -mt-32"></div>
          <div className="flex justify-between items-center mb-6">
            <h3 className="text-xl font-black uppercase italic tracking-tighter text-emerald-400">Seed Database Script</h3>
            <button 
              onClick={() => navigator.clipboard.writeText(SEED_SQL)}
              className="px-4 py-2 bg-white/10 hover:bg-white/20 rounded-xl text-[10px] font-black uppercase transition-all"
            >
              Copy SQL
            </button>
          </div>
          <pre className="text-emerald-400 font-mono text-[11px] leading-relaxed overflow-x-auto max-h-[600px] no-scrollbar">
            {SEED_SQL}
          </pre>
        </section>
      )}

      {activeTab === 'SETUP' && (
        <div className="grid md:grid-cols-2 gap-8">
          <div className="bg-white rounded-[3rem] border border-slate-100 p-8 shadow-xl space-y-6">
            <h3 className="text-lg font-black uppercase italic tracking-tighter">Environment Variables</h3>
            <div className="bg-slate-50 p-6 rounded-3xl border border-slate-100 space-y-4">
              <EnvRow keyName="API_KEY" val="Google Gemini API Key (Gemini 3 Ready)" />
              <EnvRow keyName="POSTGRES_PRISMA_URL" val="Supabase or Vercel Postgres URI" />
              <EnvRow keyName="AWS_S3_BUCKET" val="Evidence Photo Storage" />
            </div>
          </div>
          <div className="bg-slate-50 rounded-[3rem] border border-slate-200 p-8 space-y-6">
            <h3 className="text-lg font-black uppercase italic tracking-tighter">Deployment Guide</h3>
            <ul className="space-y-4">
              <DeployStep step="1" title="Frontend" desc="Deploy to Vercel/Netlify. Ensure 'API_KEY' is added to secrets." />
              <DeployStep step="2" title="Backend" desc="Dockerize Node.js Risk Service & PostgreSQL." />
              <DeployStep step="3" title="Mobile" desc="Expo build for Android (APK) for rural testing." />
            </ul>
          </div>
        </div>
      )}
    </div>
  );
};

const ScenarioStep: React.FC<{ num: string; title: string; icon: string; actions: string[] }> = ({ num, title, icon, actions }) => (
  <div className="bg-white rounded-[3rem] border border-slate-100 shadow-xl p-8 flex flex-col justify-between">
    <div>
      <div className="w-12 h-12 bg-slate-900 text-white rounded-2xl flex items-center justify-center text-xl font-black mb-6">
        {num}
      </div>
      <h3 className="text-2xl font-black text-slate-900 uppercase italic tracking-tighter leading-none mb-2">{title}</h3>
      <div className="text-4xl mb-6">{icon}</div>
      <ul className="space-y-4">
        {actions.map((a, i) => (
          <li key={i} className="flex gap-3 text-xs font-medium text-slate-500 leading-tight">
            <span className="text-emerald-500 font-black">•</span>
            {a}
          </li>
        ))}
      </ul>
    </div>
  </div>
);

const EnvRow: React.FC<{ keyName: string; val: string }> = ({ keyName, val }) => (
  <div className="flex justify-between items-center text-[11px]">
    <code className="bg-slate-900 text-emerald-400 px-2 py-1 rounded-lg font-mono">{keyName}</code>
    <span className="text-slate-400 font-bold uppercase">{val}</span>
  </div>
);

const DeployStep: React.FC<{ step: string, title: string, desc: string }> = ({ step, title, desc }) => (
  <div className="flex gap-4">
    <span className="w-8 h-8 rounded-full bg-slate-200 flex items-center justify-center text-[10px] font-black flex-shrink-0">{step}</span>
    <div>
      <h4 className="text-[11px] font-black uppercase tracking-widest text-slate-800">{title}</h4>
      <p className="text-[10px] text-slate-500 font-medium">{desc}</p>
    </div>
  </div>
);

const SEED_SQL = `-- SEED DATA FOR KHETI-RAKSHAK HACKATHON
-- 1. Create Regional Users
INSERT INTO users (id, email, full_name, role) VALUES
(gen_random_uuid(), 'ramesh@farm.in', 'Ramesh Singh', 'FARMER'),
(gen_random_uuid(), 'dr.verma@gov.in', 'Dr. Sanjay Verma', 'VET'),
(gen_random_uuid(), 'official@haryana.gov', 'Gov Official B', 'GOV');

-- 2. Seed 20 Strategic Farms across Haryana
INSERT INTO farms (name, district, owner_id, location, last_risk_score, type) VALUES
('Rohtak Poultry A', 'Rohtak', (SELECT id FROM users WHERE role='FARMER' LIMIT 1), 'POINT(76.60 28.89)', 92, 'Broiler'),
('Bhiwani Layer #1', 'Bhiwani', (SELECT id FROM users WHERE role='FARMER' LIMIT 1), 'POINT(76.13 28.78)', 42, 'Layer'),
('Sonipat Hatchery', 'Sonipat', (SELECT id FROM users WHERE role='FARMER' LIMIT 1), 'POINT(77.01 28.99)', 68, 'Hatchery'),
('Jhajjar Farm C', 'Jhajjar', (SELECT id FROM users WHERE role='FARMER' LIMIT 1), 'POINT(76.65 28.61)', 15, 'Broiler'),
('Hisar Integrated', 'Hisar', (SELECT id FROM users WHERE role='FARMER' LIMIT 1), 'POINT(75.72 29.14)', 88, 'Broiler'),
-- ... [Repeat for 15 more farms to fill clusters] ...
('Karnal Breeding', 'Karnal', (SELECT id FROM users WHERE role='FARMER' LIMIT 1), 'POINT(76.98 29.68)', 95, 'Layer');

-- 3. Seed Incident History for Heatmap
INSERT INTO incidents (farm_id, severity, type, status, description) VALUES
((SELECT id FROM farms WHERE district='Bhiwani' LIMIT 1), 'HIGH', 'MORTALITY_SPIKE', 'OPEN', 'Sudden death of 22 birds in Pen 4.'),
((SELECT id FROM farms WHERE district='Hisar' LIMIT 1), 'CRIT', 'OUTBREAK_SUSPECT', 'INVESTIGATING', 'Zoonotic symptoms detected by field vet.'),
((SELECT id FROM farms WHERE district='Rohtak' LIMIT 1), 'MED', 'PPE_FAIL', 'RESOLVED', 'Continuous entry without footbath disinfection.');

-- 4. Simulated 30-Day Risk Log for Time-Lapse
-- [Automated script would generate 30 days of data per farm]
`;

export default DemoGuide;
