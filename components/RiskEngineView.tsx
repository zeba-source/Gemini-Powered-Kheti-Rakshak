import React from 'react';

const RiskEngineView: React.FC = () => {
  return (
    <div className="space-y-12 p-6 max-w-5xl mx-auto pb-20">
      <header className="border-b pb-6">
        <h1 className="text-4xl font-black text-slate-900 tracking-tighter uppercase italic">Biosecurity Risk Engine</h1>
        <p className="text-slate-500 font-medium tracking-tight">Dynamic risk calculation & automated alert triggering system</p>
      </header>

      {/* Logic Breakdown */}
      <section className="grid md:grid-cols-4 gap-4">
        <WeightCard title="Daily Checklist" weight="30%" color="bg-blue-500" />
        <WeightCard title="AI Models" weight="40%" color="bg-emerald-500" />
        <WeightCard title="7-Day Trend" weight="20%" color="bg-indigo-500" />
        <WeightCard title="Incident Impact" weight="10%" color="bg-red-500" />
      </section>

      {/* Python Implementation */}
      <section className="space-y-4">
        <h2 className="text-xl font-black text-slate-800 uppercase italic tracking-tighter">1. Scoring Implementation (Python)</h2>
        <div className="bg-slate-900 rounded-[2rem] p-8 overflow-hidden border border-slate-800 shadow-2xl">
          <pre className="text-emerald-400 font-mono text-xs leading-relaxed overflow-x-auto">
{`def calculate_farm_risk_score(farm_id, daily_data, history_data, incidents):
    """
    Kheti-Rakshak Risk Algorithm v3.1
    Calculates a normalized score (0-100) based on multiple inputs.
    """
    
    # 1. Checklist Component (30%)
    # checklist_items: list of bool (e.g. [True, True, False, True, True])
    checklist_score = (sum(daily_data['checklist']) / 5) * 100
    
    # 2. AI Model Verification (40%)
    # model_results: list of floats (confidence * compliance_bool)
    ai_score = sum(daily_data['ai_results']) / len(daily_data['ai_results']) * 100
    
    # 3. Historical Component (20%)
    # history_data: list of last 7 days' scores
    history_score = sum(history_data) / 7 if history_data else 100
    
    # 4. Incident Component (10%)
    # deduction based on severity
    incident_deduction = 0
    for inc in incidents:
        if inc['severity'] == 'high': incident_deduction += 50
        elif inc['severity'] == 'medium': incident_deduction += 20
        
    incident_score = max(0, 100 - incident_deduction)

    # FINAL WEIGHTED CALCULATION
    total_score = (
        (checklist_score * 0.30) +
        (ai_score * 0.40) +
        (history_score * 0.20) +
        (incident_score * 0.10)
    )

    # CRITICAL OVERRIDES
    alerts = []
    # Instant High Risk for mortality
    if daily_data.get('mortality_count', 0) > 0:
        total_score = min(total_score, 25)
        alerts.append("CRITICAL: Mortality Detected")
        
    # Persistent PPE failure
    if daily_data.get('consecutive_ppe_fails', 0) >= 3:
        total_score = min(total_score, 45)
        alerts.append("WARNING: Sustained PPE Non-Compliance")

    # Determine Risk Level
    level = "SAFE" if total_score >= 80 else "MODERATE" if total_score >= 50 else "HIGH"
    
    return {
        "score": round(total_score, 2),
        "level": level,
        "alerts": alerts
    }`}
          </pre>
        </div>
      </section>

      {/* Database & API */}
      <div className="grid md:grid-cols-2 gap-8">
        <section className="space-y-4">
          <h2 className="text-lg font-black text-slate-800 uppercase italic">2. Schema Extension (PostgreSQL)</h2>
          <div className="bg-slate-100 p-6 rounded-[2rem] border border-slate-200">
            <pre className="text-[10px] font-mono text-slate-600">
{`-- Risk Scoring Audit Trail
CREATE TABLE farm_risk_logs (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    farm_id UUID REFERENCES farms(id),
    score FLOAT NOT NULL,
    risk_level VARCHAR(10), -- SAFE, MODERATE, HIGH
    checklist_weight FLOAT,
    ai_weight FLOAT,
    historical_weight FLOAT,
    incident_weight FLOAT,
    alerts JSONB, -- List of strings
    calculated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Index for fast regional lookups
CREATE INDEX idx_farm_risk_level ON farm_risk_logs (risk_level);
CREATE INDEX idx_farm_risk_date ON farm_risk_logs (calculated_at DESC);`}
            </pre>
          </div>
        </section>

        <section className="space-y-4">
          <h2 className="text-lg font-black text-slate-800 uppercase italic">3. Risk API Endpoints</h2>
          <div className="space-y-3">
            <ApiEntry method="GET" path="/api/v1/farms/:id/risk/current" desc="Returns latest score & level" />
            <ApiEntry method="GET" path="/api/v1/farms/:id/risk/history" desc="Returns 7/30-day time series data" />
            <ApiEntry method="POST" path="/api/v1/farms/:id/risk/recalculate" desc="Triggers manual audit for Vets" />
          </div>
          <div className="bg-red-50 p-4 rounded-2xl border border-red-100">
            <h4 className="text-[10px] font-black text-red-600 uppercase mb-1">Alert Triggers</h4>
            <p className="text-[10px] text-red-800 font-medium">
              A high-risk transition (SAFE → HIGH) triggers an immediate WebSocket broadcast to assigned cluster Vets and a regional FCM push notification to neighboring farms.
            </p>
          </div>
        </section>
      </div>
    </div>
  );
};

const WeightCard: React.FC<{ title: string; weight: string; color: string }> = ({ title, weight, color }) => (
  <div className="bg-white p-5 rounded-[2rem] shadow-lg border border-slate-100 text-center">
    <div className={`w-8 h-8 ${color} rounded-full mx-auto mb-2 shadow-inner`}></div>
    <div className="text-[10px] font-black text-slate-400 uppercase tracking-widest">{title}</div>
    <div className="text-2xl font-black text-slate-900">{weight}</div>
  </div>
);

const ApiEntry: React.FC<{ method: string; path: string; desc: string }> = ({ method, path, desc }) => (
  <div className="bg-white p-3 rounded-xl border border-slate-200 flex items-center justify-between gap-4">
    <div className="flex items-center gap-2">
      <span className={`text-[8px] font-black px-1.5 py-0.5 rounded ${method === 'GET' ? 'bg-blue-100 text-blue-600' : 'bg-emerald-100 text-emerald-600'}`}>{method}</span>
      <code className="text-[9px] font-mono text-slate-500">{path}</code>
    </div>
    <span className="text-[8px] text-slate-400 font-bold uppercase">{desc}</span>
  </div>
);

export default RiskEngineView;