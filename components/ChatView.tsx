
import React, { useState, useRef, useEffect } from 'react';
import { Message, Gender } from '../types';

interface ChatViewProps {
  messages: Message[];
  onSend: (text: string, image?: string, audioBase64?: string) => void;
  isProcessing: boolean;
  gender?: Gender;
  isDialogueMode: boolean;
  setDialogueMode: (val: boolean) => void;
  currentTime: Date;
}

const SoulPortrait: React.FC<{ gender?: Gender; isProcessing: boolean }> = ({ gender, isProcessing }) => {
  const getGenderColor = () => {
    if (gender === 'feminine') return 'bg-rose-200/40';
    if (gender === 'masculine') return 'bg-sky-200/40';
    return 'bg-amber-100/40';
  };

  return (
    <div className={`fixed inset-0 pointer-events-none z-0 transition-all duration-2000 ${isProcessing ? 'opacity-70 scale-110' : 'opacity-50'}`}>
      <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-full max-w-md aspect-square">
        <div className={`absolute inset-0 rounded-full blur-[120px] ${getGenderColor()} animate-pulse`}></div>
        <div className="absolute top-[10%] left-[10%] w-[60%] h-[70%] bg-white/10 backdrop-blur-3xl rounded-[60%_40%_70%_30%] border border-white/20 face-layer shadow-[0_0_50px_rgba(255,255,255,0.2)]"></div>
        <div className="absolute bottom-[10%] right-[10%] w-[50%] h-[60%] bg-white/5 backdrop-blur-2xl rounded-[40%_60%_30%_70%] border border-white/10 face-layer" style={{ animationDelay: '-3s' }}></div>
      </div>
    </div>
  );
};

const ChatView: React.FC<ChatViewProps> = ({ messages, onSend, isProcessing, gender, isDialogueMode, setDialogueMode, currentTime }) => {
  const [input, setInput] = useState('');
  const [imgPreview, setImgPreview] = useState<string | null>(null);
  const [isRecording, setIsRecording] = useState(false);
  const scrollRef = useRef<HTMLDivElement>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const mediaRecorderRef = useRef<MediaRecorder | null>(null);
  const chunksRef = useRef<Blob[]>([]);

  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
    }
  }, [messages, isProcessing]);

  const formatTime = (date: Date | number) => {
    const d = new Date(date);
    return d.toLocaleTimeString('zh-CN', { hour: '2-digit', minute: '2-digit', hour12: false });
  };

  const handleSubmit = (e?: React.FormEvent) => {
    e?.preventDefault();
    if (!input.trim() && !imgPreview) return;
    onSend(input, imgPreview || undefined);
    setInput('');
    setImgPreview(null);
  };

  const startRecording = async () => {
    try {
      // Ensure AudioContext is unlocked/active first
      const { unlockAudio } = await import('../services/geminiService');
      await unlockAudio();
      
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      const recorder = new MediaRecorder(stream);
      mediaRecorderRef.current = recorder;
      chunksRef.current = [];
      recorder.ondataavailable = (e) => chunksRef.current.push(e.data);
      recorder.onstop = async () => {
        const audioBlob = new Blob(chunksRef.current, { type: 'audio/webm' });
        const reader = new FileReader();
        reader.onloadend = () => onSend('', undefined, (reader.result as string).split(',')[1]);
        reader.readAsDataURL(audioBlob);
        stream.getTracks().forEach(t => t.stop());
      };
      recorder.start();
      setIsRecording(true);
    } catch (err: any) { 
      console.error(err);
      if (err.name === 'NotAllowedError' || err.name === 'PermissionDeniedError') {
        alert('Microphone access was denied. Please enable it in your browser settings to use voice resonance.');
      } else {
        alert('Resonance capture failed: ' + (err.message || 'Unknown error'));
      }
    }
  };

  const stopRecording = () => { if (mediaRecorderRef.current) { mediaRecorderRef.current.stop(); setIsRecording(false); } };

  return (
    <div className="h-full flex flex-col p-4 relative">
      <SoulPortrait gender={gender} isProcessing={isProcessing} />

      <div className="flex justify-between items-center pt-2 pb-2 relative z-20 px-4">
        <div className="flex flex-col">
          <span className="text-[10px] font-black text-slate-400 tracking-[0.2em] uppercase">Mirror Resonance</span>
          <span className="text-sm font-serif italic text-slate-800">Liora</span>
        </div>
        <button 
          onClick={() => setDialogueMode(!isDialogueMode)}
          className={`px-4 py-1.5 rounded-full text-[9px] font-black tracking-widest uppercase border transition-all shadow-sm ${
            isDialogueMode ? 'bg-rose-500 text-white border-rose-400' : 'bg-white/80 backdrop-blur-sm border-slate-100 text-slate-400'
          }`}
        >
          {isDialogueMode ? 'Active' : 'Dialogue'}
        </button>
      </div>

      <div className="flex-1 overflow-y-auto space-y-8 pb-80 no-scrollbar scroll-smooth relative z-10 px-2 pt-4" ref={scrollRef}>
        {messages.map((msg) => (
          <div key={msg.id} className={`flex flex-col ${msg.role === 'user' ? 'items-end' : 'items-start'}`}>
            <div className={`max-w-[88%] px-5 py-4 rounded-[1.8rem] shadow-sm transition-all duration-500 animate-in fade-in slide-in-from-bottom-2 ${
              msg.role === 'user' 
                ? 'bg-rose-100/80 text-rose-900 border border-rose-200/50 rounded-tr-none' 
                : 'bg-white/95 backdrop-blur-md text-slate-800 border border-white rounded-tl-none shadow-xl shadow-slate-200/20'
            }`}>
              {msg.image && <img src={msg.image} className="w-full h-auto rounded-2xl mb-3 border border-white" />}
              <p className={`text-[15px] leading-relaxed ${msg.role === 'assistant' ? 'font-serif italic font-medium' : 'font-medium opacity-90'}`}>
                {msg.content}
              </p>
            </div>
            <span className="text-[8px] font-black text-slate-300 uppercase tracking-widest mt-2 px-2">
              {formatTime(msg.timestamp)} {msg.isProactive && '• Reflection'}
            </span>
          </div>
        ))}
        {isProcessing && (
          <div className="flex flex-col items-start animate-pulse">
            <div className="bg-white/90 backdrop-blur-md px-6 py-4 rounded-[2rem] rounded-tl-none shadow-xl border border-white">
               <div className="flex items-center space-x-1.5 h-6">
                <div className="w-2 h-2 bg-rose-300 rounded-full animate-bounce"></div>
                <div className="w-2 h-2 bg-sky-300 rounded-full animate-bounce" style={{ animationDelay: '0.2s' }}></div>
                <div className="w-2 h-2 bg-amber-300 rounded-full animate-bounce" style={{ animationDelay: '0.4s' }}></div>
              </div>
            </div>
          </div>
        )}
      </div>

      {/* Floating Input Box - Centered and responsive */}
      <div className="fixed bottom-40 left-0 right-0 z-50 px-4 pointer-events-none">
        <div className="w-full max-w-sm mx-auto pointer-events-auto flex flex-col space-y-3">
          {imgPreview && (
            <div className="relative inline-block self-start ml-4">
              <img src={imgPreview} className="h-14 w-14 object-cover rounded-xl border-2 border-white shadow-xl animate-in zoom-in" />
              <button onClick={() => setImgPreview(null)} className="absolute -top-2 -right-2 bg-slate-900 text-white rounded-full p-1 shadow-lg scale-75">
                <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3"><path d="M18 6L6 18M6 6l12 12"/></svg>
              </button>
            </div>
          )}
          
          <div className="flex items-center gap-2 w-full">
            {/* Input Wrapper */}
            <div className="flex-1 flex items-center bg-white/95 backdrop-blur-2xl rounded-full pl-4 pr-1 py-1 shadow-[0_15px_40px_rgba(0,0,0,0.08)] border border-white ring-1 ring-slate-100/20">
              <button 
                onClick={() => fileInputRef.current?.click()} 
                className="p-2 text-slate-400 hover:text-rose-500 transition-colors"
                title="Attach image"
              >
                <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M21 12v7a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h7M16 5l3 3m0 0l-3 3m3-3H9"/></svg>
              </button>
              <input type="file" ref={fileInputRef} className="hidden" accept="image/*" onChange={(e) => {
                const file = e.target.files?.[0];
                if (file) {
                  const reader = new FileReader();
                  reader.onloadend = () => setImgPreview(reader.result as string);
                  reader.readAsDataURL(file);
                }
              }} />
              <input 
                value={input}
                onChange={(e) => setInput(e.target.value)}
                onKeyDown={(e) => e.key === 'Enter' && handleSubmit()}
                placeholder="Resonate..."
                className="flex-1 bg-transparent border-none focus:outline-none text-slate-800 text-[13px] px-1 placeholder:text-slate-300 font-medium min-w-0"
              />
              <button 
                onMouseDown={() => {
                  if (!navigator.mediaDevices?.getUserMedia) {
                    alert('Your browser does not support audio recording. Please enable permissions.');
                    return;
                  }
                  startRecording();
                }} 
                onMouseUp={stopRecording} 
                onTouchStart={() => {
                  if (!navigator.mediaDevices?.getUserMedia) {
                     alert('Please enable microphone permissions in settings.');
                     return;
                  }
                  startRecording();
                }} 
                onTouchEnd={stopRecording}
                className={`p-2 rounded-full transition-all ${isRecording ? 'text-rose-500 bg-rose-50' : 'text-slate-300 hover:text-rose-500'}`}
                title="Hold to record"
              >
                <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M12 1a3 3 0 0 0-3 3v8a3 3 0 0 0 6 0V4a3 3 0 0 0-3-3z"/><path d="M19 10v2a7 7 0 0 1-14 0v-2"/><line x1="12" y1="19" x2="12" y2="23"/><line x1="8" y1="23" x2="16" y2="23"/></svg>
              </button>
            </div>
            
            {/* Send Button */}
            <button 
              onClick={() => handleSubmit()}
              disabled={isProcessing || (!input.trim() && !imgPreview)}
              className="w-10 h-10 flex-shrink-0 flex items-center justify-center bg-rose-500 text-white rounded-full disabled:opacity-30 transition-all shadow-lg shadow-rose-200 active:scale-90 border border-rose-400/20"
            >
              <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="4"><path d="M22 2L11 13M22 2l-7 20-4-9-9-4 20-7z"/></svg>
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

export default ChatView;
