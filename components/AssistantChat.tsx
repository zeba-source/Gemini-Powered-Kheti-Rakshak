
import React, { useState, useRef, useEffect, useCallback } from 'react';
import { 
  getAssistantChatResponse, 
  connectLiveAssistant, 
  encodeAudio, 
  decodeAudio, 
  decodeAudioData 
} from '../services/geminiService';

interface Message {
  role: 'user' | 'model';
  text: string;
  image?: string;
  isLive?: boolean;
}

interface AssistantChatProps {
  onBack: () => void;
  language: string;
  farmContext: any;
}

const AssistantChat: React.FC<AssistantChatProps> = ({ onBack, language }) => {
  const [messages, setMessages] = useState<Message[]>([
    { role: 'model', text: "Namaste! I am your AI Sahayak. I can talk to you in real-time. How can I protect your farm today?" }
  ]);
  const [input, setInput] = useState("");
  const [isTyping, setIsTyping] = useState(false);
  const [isLiveMode, setIsLiveMode] = useState(false);
  const [liveTranscript, setLiveTranscript] = useState("");
  const [audioLevel, setAudioLevel] = useState(0);
  
  const chatEndRef = useRef<HTMLDivElement>(null);
  const audioContextRef = useRef<AudioContext | null>(null);
  const sessionRef = useRef<any>(null);
  const sourcesRef = useRef<Set<AudioBufferSourceNode>>(new Set());
  const nextStartTimeRef = useRef(0);
  const analyserRef = useRef<AnalyserNode | null>(null);

  useEffect(() => {
    chatEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages, isTyping, liveTranscript]);

  useEffect(() => {
    return () => {
      stopLiveMode();
    };
  }, []);

  const startLiveMode = async () => {
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      const inCtx = new (window.AudioContext || (window as any).webkitAudioContext)({ sampleRate: 16000 });
      const outCtx = new (window.AudioContext || (window as any).webkitAudioContext)({ sampleRate: 24000 });
      audioContextRef.current = outCtx;

      const analyser = inCtx.createAnalyser();
      analyser.fftSize = 256;
      analyserRef.current = analyser;

      // Initialize the Live API session
      const sessionPromise = connectLiveAssistant({
        onopen: () => {
          setIsLiveMode(true);
          const source = inCtx.createMediaStreamSource(stream);
          source.connect(analyser);

          const processor = inCtx.createScriptProcessor(4096, 1, 1);
          processor.onaudioprocess = (e) => {
            const inputData = e.inputBuffer.getChannelData(0);
            
            // Visual feedback logic
            let sum = 0;
            for(let i=0; i<inputData.length; i++) sum += inputData[i] * inputData[i];
            setAudioLevel(Math.sqrt(sum / inputData.length));

            const int16 = new Int16Array(inputData.length);
            for (let i = 0; i < inputData.length; i++) int16[i] = inputData[i] * 32768;
            // Send audio data only after the session promise resolves to prevent race conditions
            sessionPromise.then(s => s.sendRealtimeInput({ 
              media: { data: encodeAudio(new Uint8Array(int16.buffer)), mimeType: 'audio/pcm;rate=16000' } 
            }));
          };
          source.connect(processor);
          processor.connect(inCtx.destination);
          (window as any)._liveProcessor = processor;
        },
        onmessage: async (msg: any) => {
          if (msg.serverContent?.outputTranscription) {
            setLiveTranscript(prev => prev + msg.serverContent.outputTranscription.text);
          }
          if (msg.serverContent?.turnComplete) {
            setLiveTranscript("");
          }
          const audioBase64 = msg.serverContent?.modelTurn?.parts[0]?.inlineData?.data;
          if (audioBase64) {
            // Schedule audio playback to ensure smooth, gapless audio streams
            nextStartTimeRef.current = Math.max(nextStartTimeRef.current, outCtx.currentTime);
            const buffer = await decodeAudioData(decodeAudio(audioBase64), outCtx, 24000, 1);
            const source = outCtx.createBufferSource();
            source.buffer = buffer;
            source.connect(outCtx.destination);
            source.start(nextStartTimeRef.current);
            nextStartTimeRef.current += buffer.duration;
            sourcesRef.current.add(source);
            source.onended = () => sourcesRef.current.delete(source);
          }
          if (msg.serverContent?.interrupted) {
            sourcesRef.current.forEach(s => s.stop());
            sourcesRef.current.clear();
            nextStartTimeRef.current = 0;
          }
        },
        onclose: () => setIsLiveMode(false),
        onerror: () => setIsLiveMode(false)
      }, language);

      sessionRef.current = await sessionPromise;
    } catch (err) {
      console.error("Live mode error:", err);
      alert("Microphone access required for AI Sahayak Live Voice.");
    }
  };

  const stopLiveMode = () => {
    sessionRef.current?.close();
    setIsLiveMode(false);
    setAudioLevel(0);
    if ((window as any)._liveProcessor) {
      (window as any)._liveProcessor.disconnect();
    }
  };

  const handleSendText = async () => {
    if (!input.trim()) return;
    const userMsg: Message = { role: 'user', text: input };
    setMessages(prev => [...prev, userMsg]);
    setInput("");
    setIsTyping(true);
    try {
      const history = messages.map(m => ({ role: m.role, parts: [{ text: m.text }] }));
      const response = await getAssistantChatResponse(input, history, language);
      setMessages(prev => [...prev, { role: 'model', text: response || "..." }]);
    } catch (e) {
      console.error(e);
    } finally {
      setIsTyping(false);
    }
  };

  return (
    <div className="flex flex-col h-full bg-slate-50 animate-in slide-in-from-right duration-300">
      <header className="bg-slate-900 p-4 flex items-center justify-between text-white shadow-xl relative overflow-hidden">
        {isLiveMode && (
          <div className="absolute inset-0 bg-emerald-500/10 pointer-events-none transition-opacity">
            <div className="h-full w-full opacity-30 animate-pulse bg-[radial-gradient(circle_at_center,_var(--tw-gradient-stops))] from-emerald-500/20 to-transparent"></div>
          </div>
        )}
        <div className="flex items-center gap-4 relative z-10">
          <button onClick={onBack} className="w-8 h-8 flex items-center justify-center bg-white/10 rounded-full hover:bg-white/20 transition">←</button>
          <div>
            <h2 className="font-black uppercase italic text-sm tracking-tighter leading-none">AI Sahayak</h2>
            <p className="text-[9px] text-emerald-400 font-bold uppercase tracking-widest mt-1">
              {isLiveMode ? 'Native Voice Mode' : 'Biosecurity Advisor'}
            </p>
          </div>
        </div>
        <button 
          onClick={isLiveMode ? stopLiveMode : startLiveMode}
          className={`px-4 py-2 rounded-xl text-[10px] font-black uppercase tracking-widest transition-all relative z-10 ${isLiveMode ? 'bg-red-500 animate-pulse shadow-lg shadow-red-900/40' : 'bg-emerald-600 shadow-lg shadow-emerald-900/40 hover:scale-105'}`}
        >
          {isLiveMode ? 'Stop Voice' : 'Start Voice'}
        </button>
      </header>

      <div className="flex-1 overflow-y-auto p-4 space-y-4 no-scrollbar">
        {messages.map((m, i) => (
          <div key={i} className={`flex flex-col ${m.role === 'user' ? 'items-end' : 'items-start'}`}>
            <div className={`max-w-[85%] p-4 rounded-3xl text-xs leading-relaxed border transition-all ${
              m.role === 'user' ? 'bg-emerald-600 text-white rounded-tr-none shadow-lg shadow-emerald-100 border-emerald-500' : 'bg-white text-slate-800 rounded-tl-none shadow-sm border-slate-100'
            }`}>
              {m.text}
            </div>
          </div>
        ))}
        {isLiveMode && (
          <div className="flex flex-col items-start animate-in slide-in-from-bottom-2">
            <div className="bg-emerald-50 text-emerald-800 p-5 rounded-[2.5rem] rounded-tl-none border border-emerald-100 text-xs italic shadow-xl flex flex-col gap-4 min-w-[200px]">
              <div className="flex items-end gap-1 h-12">
                {Array.from({ length: 12 }).map((_, i) => (
                  <div 
                    key={i} 
                    className="w-2 bg-emerald-500 rounded-full transition-all duration-75"
                    style={{ height: `${Math.max(10, (audioLevel * 100 * (1 + Math.sin(i + Date.now()/200))) )}%` }}
                  ></div>
                ))}
              </div>
              <div className="flex items-center gap-3">
                <span className="flex h-2 w-2 rounded-full bg-emerald-500 animate-ping"></span>
                <span className="font-bold text-[10px] uppercase tracking-widest">{liveTranscript || "Listening..."}</span>
              </div>
            </div>
          </div>
        )}
        {isTyping && (
          <div className="flex items-center gap-1.5 p-4 bg-white rounded-2xl w-fit shadow-sm border border-slate-50">
            <div className="w-1.5 h-1.5 bg-emerald-500 rounded-full animate-bounce"></div>
            <div className="w-1.5 h-1.5 bg-emerald-500 rounded-full animate-bounce delay-75"></div>
            <div className="w-1.5 h-1.5 bg-emerald-500 rounded-full animate-bounce delay-150"></div>
          </div>
        )}
        <div ref={chatEndRef} />
      </div>

      <div className="p-4 bg-white border-t border-slate-200">
        <div className="flex items-center gap-2">
          <input 
            value={input}
            onChange={e => setInput(e.target.value)}
            onKeyDown={e => e.key === 'Enter' && handleSendText()}
            placeholder={isLiveMode ? "Voice mode active..." : "Type biosecurity question..."} 
            disabled={isLiveMode}
            className="flex-1 bg-slate-100 rounded-2xl px-5 py-4 text-xs font-medium outline-none focus:ring-2 focus:ring-emerald-500/20 transition-all disabled:opacity-50"
          />
          <button 
            onClick={handleSendText} 
            disabled={isLiveMode}
            className="bg-slate-900 text-white p-4 rounded-2xl hover:bg-slate-800 transition-all active:scale-95 shadow-lg shadow-slate-200 disabled:opacity-50"
          >
            🚀
          </button>
        </div>
      </div>
    </div>
  );
};

export default AssistantChat;
