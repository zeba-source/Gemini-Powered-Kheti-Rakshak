
import React, { useState, useEffect } from 'react';
import { getTokenUsage } from '../services/geminiService';

const ArchitectureView: React.FC = () => {
  const [usage, setUsage] = useState(getTokenUsage());

  useEffect(() => {
    const interval = setInterval(() => {
      setUsage({ ...getTokenUsage() });
    }, 1000);
    return () => clearInterval(interval);
  }, []);

  return (
    <div className="space-y-16 p-6 max-w-5xl mx-auto pb-32">
      <header className="border-b border-slate-200 pb-12">
        <div className="flex items-center gap-4 mb-4">
          <span className="bg-emerald-100 text-emerald-700 px-4 py-1.5 rounded-full text-[10px] font-black uppercase tracking-[0.2em] shadow-sm border border-emerald-200">System Spec v3.2</span>
          <span className="bg-slate-900 text-white px-4 py-1.5 rounded-full text-[10px] font-black uppercase tracking-[0.2em]">PostgreSQL + FastAPI</span>
        </div>
        <h1 className="text-6xl font-black text-slate-900 tracking-tighter uppercase italic leading-none mb-6">Full System Blueprint</h1>
        <p className="text-slate-500 font-medium text-lg max-w-2xl leading-relaxed">
          Integrated technical documentation for Kheti-Rakshak, featuring multi-modal AI, real-time risk scoring, and offline-first data sync.
        </p>
      </header>

      {/* API Testing Section */}
      <section className="space-y-6">
        <div className="flex items-center gap-6">
          <div className="w-16 h-16 bg-blue-600 rounded-[1.5rem] flex items-center justify-center text-white text-2xl shadow-2xl shadow-blue-200">🧪</div>
          <div>
            <h2 className="text-3xl font-black text-slate-800 uppercase italic tracking-tighter">API Testing & Integration</h2>
            <p className="text-xs text-slate-400 font-bold uppercase tracking-widest mt-1">cURL Testing Commands for Backend Devs</p>
          </div>
        </div>
        
        <div className="bg-slate-900 rounded-[3rem] p-8 text-blue-400 font-mono text-[11px] overflow-x-auto border border-slate-800 shadow-xl">
          <pre className="leading-relaxed">{`
# 1. Test Disease Analysis (Gemini Flash)
curl -X POST "http://localhost:8000/ai/analyze-disease" \\
  -F "image=@sick_chicken.jpg" \\
  -F "animal_type=poultry" \\
  -F "symptoms=not eating, lethargic"

# 2. Test AI Chatbot (Gemini Pro)
curl -X POST "http://localhost:8000/ai/chat" \\
  -F "message=How to disinfect footbath?" \\
  -F "language=hindi"

# 3. Test Risk Calculation Engine
curl -X POST "http://localhost:8000/risk/calculate" \\
  -H "Content-Type: application/json" \\
  -d '{
    "checklist": {
      "farm_id": "FARM001",
      "footbath_clean": false,
      "ppe_used": true,
      "visitors_restricted": false,
      "feed_storage_clean": true,
      "water_quality_good": true,
      "dead_animals_reported": true,
      "pest_control_active": true
    }
  }'
          `}</pre>
        </div>
      </section>

      {/* AI Usage & Caching Section */}
      <div className="grid md:grid-cols-2 gap-8">
        <section className="bg-white rounded-[3rem] border border-slate-100 shadow-xl p-8 space-y-6">
          <h3 className="text-xl font-black text-slate-800 uppercase italic tracking-tighter">AI Usage Monitoring</h3>
          <div className="grid grid-cols-2 gap-4">
            <div className="bg-slate-50 p-4 rounded-2xl border border-slate-100">
              <h4 className="text-[9px] font-black text-slate-400 uppercase tracking-widest mb-1">In Tokens</h4>
              <div className="text-2xl font-black text-slate-900 tabular-nums">{usage.input.toLocaleString()}</div>
            </div>
            <div className="bg-slate-50 p-4 rounded-2xl border border-slate-100">
              <h4 className="text-[9px] font-black text-slate-400 uppercase tracking-widest mb-1">Out Tokens</h4>
              <div className="text-2xl font-black text-slate-900 tabular-nums">{usage.output.toLocaleString()}</div>
            </div>
          </div>
          <p className="text-[10px] text-slate-500 font-medium">Tracking based on character length estimates (len // 4) as per backend requirements.</p>
        </section>

        <section className="bg-slate-900 rounded-[3rem] p-8 text-white space-y-4 shadow-xl">
          <h3 className="text-xl font-black text-emerald-400 uppercase italic tracking-tighter">Caching Strategy</h3>
          <div className="bg-white/5 border border-white/10 p-4 rounded-2xl font-mono text-[10px] text-slate-300">
            <pre>{`
from functools import lru_cache
import hashlib

@lru_cache(maxsize=100)
async def cached_chatbot_response(message_hash: str, lang: str):
    # Identical queries are cached for 1 hour
    # to optimize tokens and reduce latency.
    pass
            `}</pre>
          </div>
          <p className="text-[10px] text-slate-400">Implemented using a 100-entry Least Recently Used (LRU) cache at the service layer.</p>
        </section>
      </div>

      {/* Database Schema */}
      <section className="space-y-8">
        <div className="flex items-center gap-6">
          <div className="w-16 h-16 bg-slate-900 rounded-[1.5rem] flex items-center justify-center text-white text-2xl shadow-2xl">💾</div>
          <div>
            <h2 className="text-3xl font-black text-slate-800 uppercase italic tracking-tighter">1. PostgreSQL Database Schema</h2>
            <p className="text-xs text-slate-400 font-bold uppercase tracking-widest mt-1">Multi-stakeholder relational model</p>
          </div>
        </div>
        
        <div className="bg-slate-900 rounded-[3rem] p-10 text-emerald-400 font-mono text-xs overflow-x-auto shadow-2xl border border-slate-800">
          <pre className="leading-relaxed">{`
-- Stakeholder Management
CREATE TYPE user_role AS ENUM ('FARMER', 'VET', 'GOV');
CREATE TABLE users (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    role user_role NOT NULL,
    full_name VARCHAR(255) NOT NULL,
    phone_number VARCHAR(15) UNIQUE NOT NULL,
    district_code VARCHAR(10),
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Farm Assets & Geospatial Data
CREATE TABLE farms (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    farm_id VARCHAR(50) UNIQUE NOT NULL,
    owner_id UUID REFERENCES users(id),
    location GEOGRAPHY(POINT, 4326),
    species_type VARCHAR(50),
    last_risk_score FLOAT DEFAULT 100.0
);

-- Daily Biosecurity Evidence
CREATE TABLE daily_checklists (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    farm_id UUID REFERENCES farms(id),
    ai_vision_score FLOAT,
    evidence_url_s3 TEXT,
    mortality_count INTEGER DEFAULT 0,
    raw_ai_metadata JSONB,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);
          `}</pre>
        </div>
      </section>
    </div>
  );
};

export default ArchitectureView;
