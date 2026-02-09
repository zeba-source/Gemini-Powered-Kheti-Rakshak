
import React from 'react';

const MobileCodeView: React.FC = () => {
  return (
    <div className="space-y-12 p-6 max-w-5xl mx-auto pb-32">
      <header className="border-b border-slate-200 pb-12">
        <h1 className="text-5xl font-black text-slate-900 tracking-tighter uppercase italic leading-none">Mobile Implementation</h1>
        <p className="text-slate-500 font-medium text-lg mt-4 uppercase text-[10px] tracking-widest">Farmer App Interface - React Native</p>
      </header>

      <div className="grid lg:grid-cols-2 gap-8">
        <section className="space-y-6">
          <div className="flex items-center gap-4">
            <div className="w-12 h-12 bg-blue-600 rounded-2xl flex items-center justify-center text-white text-xl shadow-lg">⚡</div>
            <h2 className="text-2xl font-black text-slate-800 uppercase italic tracking-tighter">AI Service Hook</h2>
          </div>
          <div className="bg-slate-900 rounded-[2.5rem] p-8 text-blue-300 font-mono text-[10px] overflow-x-auto shadow-2xl border border-slate-800">
            <pre>{`
// services/geminiService.js
const API_BASE_URL = 'http://your-backend-url.com';

export const analyzeDiseaseImage = async (imageUri, animalType, symptoms) => {
  const formData = new FormData();
  
  formData.append('image', {
    uri: imageUri,
    type: 'image/jpeg',
    name: 'disease_photo.jpg'
  });
  formData.append('animal_type', animalType);
  if (symptoms) {
    formData.append('symptoms', symptoms);
  }
  
  try {
    const response = await fetch(\`\${API_BASE_URL}/ai/analyze-disease\`, {
      method: 'POST',
      body: formData,
      headers: { 'Content-Type': 'multipart/form-data' }
    });
    return await response.json();
  } catch (error) {
    console.error('Disease analysis error:', error);
    throw error;
  }
};
            `}</pre>
          </div>
        </section>

        <section className="space-y-6">
          <div className="flex items-center gap-4">
            <div className="w-12 h-12 bg-emerald-600 rounded-2xl flex items-center justify-center text-white text-xl shadow-lg">📱</div>
            <h2 className="text-2xl font-black text-slate-800 uppercase italic tracking-tighter">UI Component</h2>
          </div>
          <div className="bg-slate-900 rounded-[2.5rem] p-8 text-emerald-300 font-mono text-[10px] overflow-x-auto shadow-2xl border border-slate-800">
            <pre>{`
// components/DiseaseCheckScreen.js
const DiseaseCheckScreen = () => {
  const [analyzing, setAnalyzing] = useState(false);
  const [result, setResult] = useState(null);
  
  const handleImageUpload = async (imageUri) => {
    setAnalyzing(true);
    try {
      const analysis = await analyzeDiseaseImage(imageUri, 'poultry', null);
      setResult(analysis);
      
      if (analysis.success) {
        const { urgency_level, immediate_actions } = analysis.analysis;
        Alert.alert(\`Urgency: \${urgency_level}\`, immediate_actions.join('\\n'));
      }
    } catch (error) {
      Alert.alert('Error', 'Could not analyze image. Try again.');
    } finally {
      setAnalyzing(false);
    }
  };
  
  return (
    <View style={styles.container}>
      {analyzing ? (
        <ActivityIndicator size="large" color="#10b981" />
      ) : (
        <Button title="Upload Photo" onPress={handleImageUpload} />
      )}
    </View>
  );
};
            `}</pre>
          </div>
        </section>
      </div>

      <div className="bg-slate-50 p-10 rounded-[3rem] border border-slate-200 shadow-inner space-y-4">
        <h3 className="text-xl font-black uppercase italic tracking-tighter">Offline Sync Strategy</h3>
        <p className="text-sm text-slate-600 font-medium">The mobile app uses <strong>IndexedDB (Farmer Web Hub)</strong> or <strong>SQLite (Native App)</strong> for temporary storage. When connectivity is restored, the <code>SyncManager</code> background service iterates through the queue and pushes reports to the PostgreSQL backend.</p>
        <div className="grid md:grid-cols-3 gap-6 pt-4">
          <div className="bg-white p-6 rounded-2xl border border-slate-100 shadow-sm">
             <div className="text-xl mb-2">📥</div>
             <div className="text-[10px] font-black uppercase text-slate-400 mb-1">Queue</div>
             <p className="text-[10px] text-slate-800 font-bold uppercase">Local Persistence</p>
          </div>
          <div className="bg-white p-6 rounded-2xl border border-slate-100 shadow-sm">
             <div className="text-xl mb-2">🔄</div>
             <div className="text-[10px] font-black uppercase text-slate-400 mb-1">Sync</div>
             <p className="text-[10px] text-slate-800 font-bold uppercase">Background Push</p>
          </div>
          <div className="bg-white p-6 rounded-2xl border border-slate-100 shadow-sm">
             <div className="text-xl mb-2">✅</div>
             <div className="text-[10px] font-black uppercase text-slate-400 mb-1">Verify</div>
             <p className="text-[10px] text-slate-800 font-bold uppercase">Conflict Resolution</p>
          </div>
        </div>
      </div>
    </div>
  );
};

export default MobileCodeView;
