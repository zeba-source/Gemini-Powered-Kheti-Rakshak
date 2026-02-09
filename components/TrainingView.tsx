
import React, { useState, useEffect } from 'react';
import { TrainingCurriculum, TrainingModule } from '../types';
import { getTrainingCurriculum } from '../services/geminiService';

const TrainingView: React.FC = () => {
  const [curriculum, setCurriculum] = useState<TrainingCurriculum | null>(null);
  const [loading, setLoading] = useState(false);
  const [activeModule, setActiveModule] = useState<TrainingModule | null>(null);
  const [showQuiz, setShowQuiz] = useState(false);

  const fetchCurriculum = async () => {
    setLoading(true);
    try {
      const data = await getTrainingCurriculum({
        animal_type: 'Poultry',
        current_tier: 'Silver',
        state: 'Maharashtra',
        language: 'Hindi'
      });
      setCurriculum(data);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchCurriculum();
  }, []);

  if (loading) {
    return (
      <div className="py-20 flex flex-col items-center justify-center space-y-4">
        <div className="w-12 h-12 border-4 border-slate-200 border-t-emerald-600 rounded-full animate-spin"></div>
        <p className="text-[10px] font-black uppercase text-slate-400 tracking-widest">Designing your custom training modules...</p>
      </div>
    );
  }

  return (
    <div className="space-y-12 animate-in fade-in slide-in-from-bottom-4 duration-500 pb-24">
      <header className="bg-slate-900 rounded-[3rem] p-12 text-white relative overflow-hidden shadow-2xl">
        <div className="absolute top-0 right-0 w-64 h-64 bg-emerald-500/10 rounded-full blur-3xl -mr-32 -mt-32"></div>
        <div className="flex flex-col md:flex-row justify-between items-end gap-6 relative z-10">
          <div>
            <div className="flex items-center gap-2 mb-2">
              <span className="bg-emerald-500/20 text-emerald-400 px-3 py-1 rounded-full text-[10px] font-black uppercase tracking-widest">Kheti-Academy</span>
            </div>
            <h1 className="text-5xl font-black uppercase italic tracking-tighter leading-none">Biosecurity Mastery</h1>
            <p className="text-slate-400 text-sm mt-4 max-w-xl font-medium leading-relaxed">
              Complete {curriculum?.curriculum.total_modules} required modules to unlock Gold Tier certification and premium marketplace buyers.
            </p>
          </div>
          <div className="flex gap-4">
             <div className="bg-white/5 border border-white/10 p-6 rounded-[2rem] text-center">
                <div className="text-[9px] font-black uppercase text-slate-500 mb-1">Academy Progress</div>
                <div className="text-3xl font-black text-emerald-400 italic">{curriculum?.progress_tracking.percent_complete}%</div>
             </div>
          </div>
        </div>
      </header>

      {activeModule ? (
        <ModulePlayer 
          module={activeModule} 
          onClose={() => { setActiveModule(null); setShowQuiz(false); }} 
        />
      ) : (
        <div className="grid lg:grid-cols-3 gap-12">
          <div className="lg:col-span-2 space-y-6">
            <h3 className="text-[11px] font-black text-slate-400 uppercase tracking-widest border-l-4 border-emerald-600 pl-4">Your Curriculum</h3>
            <div className="space-y-4">
              {curriculum?.curriculum.modules.map((mod) => (
                <ModuleCard 
                  key={mod.module_id} 
                  module={mod} 
                  onClick={() => setActiveModule(mod)} 
                />
              ))}
            </div>
          </div>

          <aside className="space-y-8">
            <div className="bg-white rounded-[2.5rem] p-8 border border-slate-100 shadow-xl space-y-6">
              <h3 className="text-[11px] font-black text-slate-400 uppercase tracking-widest border-l-4 border-slate-900 pl-4">Academy Overview</h3>
              <div className="space-y-4">
                <SummaryItem label="Tier Focus" value={curriculum?.curriculum.certification_tier || 'N/A'} />
                <SummaryItem label="Est. Duration" value={curriculum?.curriculum.estimated_total_time || 'N/A'} />
                <SummaryItem label="Pass Target" value={curriculum?.curriculum.pass_requirement || 'N/A'} />
              </div>
              <div className="pt-6 border-t border-slate-50">
                 <h4 className="text-[10px] font-black text-slate-500 uppercase tracking-widest mb-4">Earned Badges</h4>
                 <div className="flex flex-wrap gap-2">
                    {curriculum?.progress_tracking.badges_earned.length ? curriculum.progress_tracking.badges_earned.map((b, i) => (
                      <span key={i} className="bg-emerald-50 text-emerald-700 px-3 py-1 rounded-full text-[9px] font-black uppercase">{b}</span>
                    )) : (
                      <p className="text-[10px] italic text-slate-400">Complete your first module to earn a badge!</p>
                    )}
                 </div>
              </div>
              <div className="bg-slate-900 p-6 rounded-3xl text-white">
                 <p className="text-[11px] font-medium italic">"{curriculum?.unlock_schedule.recommendation}"</p>
              </div>
            </div>
          </aside>
        </div>
      )}
    </div>
  );
};

const ModuleCard = ({ module, onClick }: { module: TrainingModule; onClick: () => void }) => (
  <div 
    onClick={onClick}
    className="bg-white p-6 rounded-[2.5rem] border border-slate-100 shadow-lg hover:shadow-2xl transition-all cursor-pointer flex justify-between items-center group"
  >
    <div className="space-y-2">
      <div className="flex gap-2">
        <span className="bg-slate-100 text-slate-500 px-2 py-0.5 rounded text-[8px] font-black uppercase">{module.difficulty}</span>
        <span className="text-[8px] font-black text-emerald-600 uppercase tracking-widest">{module.duration_minutes} Minutes</span>
      </div>
      <h4 className="text-xl font-black text-slate-900 uppercase italic tracking-tighter leading-none group-hover:text-emerald-600 transition-colors">
        {module.title}
      </h4>
      <p className="text-[10px] text-slate-400 font-bold uppercase tracking-widest">{module.subtitle}</p>
    </div>
    <div className="text-3xl grayscale group-hover:grayscale-0 transition-all opacity-20 group-hover:opacity-100">🎓</div>
  </div>
);

const ModulePlayer = ({ module, onClose }: { module: TrainingModule; onClose: () => void }) => {
  const [step, setStep] = useState<'CONTENT' | 'SCENARIO' | 'QUIZ'>('CONTENT');

  return (
    <div className="bg-white rounded-[3rem] border border-slate-100 shadow-2xl overflow-hidden animate-in zoom-in-95 duration-300">
      <div className="bg-slate-900 p-8 text-white flex justify-between items-center">
        <div>
          <h2 className="text-2xl font-black uppercase italic tracking-tighter">{module.title}</h2>
          <p className="text-[10px] font-black text-emerald-400 uppercase tracking-widest mt-1">{step} MODE</p>
        </div>
        <button onClick={onClose} className="w-10 h-10 bg-white/10 rounded-full flex items-center justify-center hover:bg-white/20 transition">✕</button>
      </div>

      <div className="p-10 space-y-12 min-h-[500px]">
        {step === 'CONTENT' && (
          <div className="grid lg:grid-cols-2 gap-12">
            <div className="space-y-8">
              <section>
                <h4 className="text-[11px] font-black text-slate-400 uppercase tracking-widest mb-4 border-l-4 border-emerald-500 pl-4">Learning Objectives</h4>
                <ul className="space-y-3">
                  {module.learning_objectives.map((obj, i) => (
                    <li key={i} className="flex gap-3 text-xs font-medium text-slate-700">
                      <span className="text-emerald-500">✔</span> {obj}
                    </li>
                  ))}
                </ul>
              </section>
              <section>
                <h4 className="text-[11px] font-black text-slate-400 uppercase tracking-widest mb-4 border-l-4 border-slate-900 pl-4">Core Topics</h4>
                <div className="flex flex-wrap gap-2">
                   {module.topics.map((t, i) => (
                     <span key={i} className="bg-slate-100 text-slate-600 px-3 py-1 rounded-xl text-[9px] font-black uppercase">{t}</span>
                   ))}
                </div>
              </section>
            </div>
            <div className="bg-slate-50 rounded-[2.5rem] p-8 flex items-center justify-center border border-slate-200">
               {module.content_format.video ? (
                 <div className="text-center space-y-4">
                    <div className="w-16 h-16 bg-slate-900 text-white rounded-full flex items-center justify-center mx-auto shadow-xl cursor-pointer hover:scale-110 transition">▶</div>
                    <h5 className="text-[10px] font-black uppercase tracking-widest text-slate-500">Video: {module.content_format.video.title}</h5>
                    <div className="flex flex-wrap justify-center gap-2">
                       {module.content_format.video.language_available.map(l => (
                         <span key={l} className="text-[8px] font-black bg-white px-2 py-0.5 rounded border border-slate-200 uppercase">{l}</span>
                       ))}
                    </div>
                 </div>
               ) : (
                 <div className="text-3xl">🖼️ {module.content_format.infographic}</div>
               )}
            </div>
          </div>
        )}

        {step === 'SCENARIO' && (
          <div className="space-y-8">
            <h4 className="text-[11px] font-black text-slate-400 uppercase tracking-widest mb-4 border-l-4 border-amber-500 pl-4">Real-World Decisions</h4>
            <div className="grid md:grid-cols-2 gap-8">
              {module.real_world_scenarios.map((s, i) => (
                <div key={i} className="bg-white p-8 rounded-[2.5rem] border border-slate-200 shadow-xl space-y-4">
                   <div className="text-xs font-black text-slate-900 leading-relaxed italic">"Scenario: {s.scenario}"</div>
                   <div className="p-4 bg-emerald-50 rounded-2xl border border-emerald-100">
                      <div className="text-[9px] font-black text-emerald-600 uppercase mb-1">Correct Action</div>
                      <p className="text-xs font-medium text-emerald-900">{s.correct_action}</p>
                   </div>
                   <p className="text-[10px] text-slate-400 font-medium italic">Why: {s.why_important}</p>
                </div>
              ))}
            </div>
          </div>
        )}

        {step === 'QUIZ' && (
          <div className="max-w-2xl mx-auto space-y-8">
            <div className="text-center">
              <h4 className="text-xl font-black text-slate-900 uppercase italic tracking-tighter">Module Knowledge Check</h4>
              <p className="text-xs text-slate-400 mt-2 font-medium">Answer {module.quiz.total_questions} questions. Passing score: {module.quiz.passing_score}</p>
            </div>
            <div className="space-y-8">
               {module.quiz.questions.map((q, i) => (
                 <div key={q.id} className="space-y-4 p-6 bg-slate-50 rounded-3xl border border-slate-100">
                    <div className="text-sm font-black text-slate-800">{i+1}. {q.question}</div>
                    <div className="grid grid-cols-1 gap-2">
                       {q.options.map(opt => (
                         <button key={opt} className="bg-white p-4 rounded-xl text-left text-xs font-medium border border-slate-200 hover:border-emerald-500 hover:bg-emerald-50 transition-all">
                           {opt}
                         </button>
                       ))}
                    </div>
                 </div>
               ))}
            </div>
          </div>
        )}
      </div>

      <footer className="p-8 border-t border-slate-100 flex justify-between items-center bg-slate-50">
        <button 
          onClick={() => setStep(step === 'QUIZ' ? 'SCENARIO' : 'CONTENT')}
          className={`text-[10px] font-black uppercase tracking-widest text-slate-400 hover:text-slate-900 transition ${step === 'CONTENT' ? 'opacity-0' : ''}`}
        >
          Previous Step
        </button>
        <button 
          onClick={() => {
            if (step === 'CONTENT') setStep('SCENARIO');
            else if (step === 'SCENARIO') setStep('QUIZ');
            else onClose();
          }}
          className="bg-slate-900 text-white px-10 py-4 rounded-2xl font-black uppercase text-[10px] tracking-widest shadow-xl hover:scale-105 transition-all"
        >
          {step === 'QUIZ' ? 'Submit Answers' : 'Next Step'}
        </button>
      </footer>
    </div>
  );
};

const SummaryItem = ({ label, value }: { label: string; value: string }) => (
  <div className="flex justify-between items-center py-3 border-b border-slate-50 last:border-0">
    <span className="text-[10px] font-black text-slate-400 uppercase tracking-widest">{label}</span>
    <span className="text-xs font-black text-slate-900">{value}</span>
  </div>
);

export default TrainingView;
