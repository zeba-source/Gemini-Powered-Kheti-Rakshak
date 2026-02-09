import React from 'react';

const MLModelsView: React.FC = () => {
  return (
    <div className="space-y-12 p-6 max-w-5xl mx-auto pb-20">
      <header className="border-b pb-6">
        <h1 className="text-4xl font-black text-slate-900 tracking-tighter uppercase italic">AI Engine: Biosecurity V3</h1>
        <p className="text-slate-500 font-medium">Multimodal computer vision pipeline using Gemini 3 Flash</p>
      </header>

      {/* Confidence Recommendation Grid */}
      <section className="grid md:grid-cols-3 gap-6">
        <div className="bg-emerald-50 border border-emerald-100 p-6 rounded-[2rem]">
          <span className="text-2xl mb-2 block">✅</span>
          <h3 className="font-black text-emerald-900 text-sm uppercase">Threshold: &gt; 0.85</h3>
          <p className="text-xs text-emerald-700 font-medium">Automatic Approval. Record written to PostgreSQL and Sync Queue.</p>
        </div>
        <div className="bg-amber-50 border border-amber-100 p-6 rounded-[2rem]">
          <span className="text-2xl mb-2 block">🧐</span>
          <h3 className="font-black text-amber-900 text-sm uppercase">Threshold: 0.6 - 0.85</h3>
          <p className="text-xs text-amber-700 font-medium">Manual Review. Flagged for Veterinarian dashboard check.</p>
        </div>
        <div className="bg-red-50 border border-red-100 p-6 rounded-[2rem]">
          <span className="text-2xl mb-2 block">📸</span>
          <h3 className="font-black text-red-900 text-sm uppercase">Threshold: &lt; 0.6</h3>
          <p className="text-xs text-red-700 font-medium">Retry Prompt. Instruct user to use better lighting or a different angle.</p>
        </div>
      </section>

      {/* Model Definitions */}
      <div className="space-y-10">
        <ModelCard 
          id="MODEL 1"
          name="PPE & Footbath Detector"
          description="Ensures perimeter hygiene before farm entry."
          prompt="Analyze image for: [footbath_pit, sanitation_liquid, rubber_boots, face_mask]. Chain of Thought: Locate floor first -> Identify container -> Check liquid surface reflection -> Identify person -> Check footwear."
          schema={`{
  "footbath_present": boolean,
  "footbath_filled": boolean,
  "ppe_worn": boolean,
  "confidence": float
}`}
        />

        <ModelCard 
          id="MODEL 2"
          name="Avian Health Monitor"
          description="Early detection of mortality and morbidity."
          prompt="Scan flock for: [carcasses, birds with drooping heads, closed eyes, inability to stand]. Output: health_status (healthy/sick/dead), count, confidence."
          schema={`{
  "health_status": "healthy" | "sick" | "dead",
  "count": integer,
  "symptoms": string[],
  "confidence": float
}`}
        />

        <ModelCard 
          id="MODEL 3"
          name="Resource Hygiene Auditor"
          description="Prevents contamination via feed and water channels."
          prompt="Check feed/water units for: [uncovered lids, visible algae, rodent droppings, bird feathers]. Focus on: cleanliness of the water surface and sealing of feed storage."
          schema={`{
  "covered": boolean,
  "clean": boolean,
  "pest_signs": boolean,
  "confidence": float
}`}
        />
      </div>

      <section className="bg-slate-900 text-white p-8 rounded-[3rem] border border-slate-700">
        <h2 className="text-xl font-black mb-4 uppercase tracking-tighter">Edge Case Handling Strategy</h2>
        <div className="grid md:grid-cols-2 gap-8 text-sm">
          <div>
            <h4 className="font-bold text-emerald-400 mb-2">Environmental Challenges</h4>
            <ul className="space-y-3 opacity-80">
              <li><strong>Low Light:</strong> Logic checks for mean pixel intensity &lt; 40; prompts user to "Turn on Phone Flash".</li>
              <li><strong>Wrong Angle:</strong> If confidence &lt; 0.5, overlay a "Ghost Silhouette" in the UI to guide camera positioning.</li>
            </ul>
          </div>
          <div>
            <h4 className="font-bold text-emerald-400 mb-2">Logical Fallbacks</h4>
            <ul className="space-y-3 opacity-80">
              <li><strong>Offline Analysis:</strong> If device is offline, store original image and delay analysis until sync event.</li>
              <li><strong>Hallucination Check:</strong> Cross-reference 'reasoning' field keywords with 'status' boolean for internal consistency.</li>
            </ul>
          </div>
        </div>
      </section>
    </div>
  );
};

interface ModelCardProps {
  id: string;
  name: string;
  description: string;
  prompt: string;
  schema: string;
}

const ModelCard: React.FC<ModelCardProps> = ({ id, name, description, prompt, schema }) => (
  <div className="bg-white rounded-[2.5rem] border border-slate-100 shadow-xl shadow-slate-200/50 p-8 flex flex-col md:flex-row gap-8">
    <div className="md:w-1/3">
      <span className="text-[10px] font-black bg-slate-100 text-slate-500 px-2 py-1 rounded-lg mb-4 inline-block">{id}</span>
      <h3 className="text-2xl font-black text-slate-800 leading-tight mb-2 uppercase tracking-tighter italic">{name}</h3>
      <p className="text-sm text-slate-500 font-medium">{description}</p>
    </div>
    <div className="flex-1 space-y-4">
      <div>
        <h4 className="text-[10px] font-black text-slate-400 uppercase tracking-widest mb-2">Prompt Engineering</h4>
        <div className="bg-slate-50 p-4 rounded-2xl text-xs font-mono text-slate-600 border border-slate-100">
          {prompt}
        </div>
      </div>
      <div>
        <h4 className="text-[10px] font-black text-slate-400 uppercase tracking-widest mb-2">JSON Schema</h4>
        <pre className="bg-slate-900 p-4 rounded-2xl text-[10px] font-mono text-emerald-400 overflow-x-auto">
          {schema}
        </pre>
      </div>
    </div>
  </div>
);

export default MLModelsView;