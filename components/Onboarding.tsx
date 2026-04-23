
import React, { useState, useEffect } from 'react';
import { Gender } from '../types';

interface OnboardingProps {
  onComplete: (name: string, gender: Gender) => void;
}

const Onboarding: React.FC<OnboardingProps> = ({ onComplete }) => {
  const [name, setName] = useState('');
  const [gender, setGender] = useState<Gender>('neutral');
  const [step, setStep] = useState(0);

  useEffect(() => {
    const timer = setTimeout(() => setStep(1), 2500);
    return () => clearTimeout(timer);
  }, []);

  const getSoulColor = () => {
    if (gender === 'feminine') return 'bg-rose-100 shadow-rose-200/50';
    if (gender === 'masculine') return 'bg-sky-100 shadow-sky-200/50';
    return 'bg-amber-100 shadow-amber-200/50';
  };

  if (step === 0) {
    return (
      <div className="h-screen w-full flex flex-col items-center justify-center bg-[#fdfcfb] p-8">
        <div className="relative w-48 h-64 mb-12 animate-pulse">
            <div className="absolute inset-0 bg-rose-100 rounded-full blur-3xl opacity-40 pulsate"></div>
            <div className="absolute top-0 left-1/2 -translate-x-1/2 w-24 h-32 bg-white rounded-full shadow-2xl shadow-rose-200/50"></div>
            <div className="absolute top-28 left-1/2 -translate-x-1/2 w-36 h-28 bg-white/60 rounded-[50%_50%_10%_10%] backdrop-blur-md"></div>
        </div>
        <h1 className="text-3xl font-serif italic text-slate-800 animate-in fade-in duration-1000">Liora</h1>
        <p className="text-xs text-slate-400 mt-2 tracking-[0.3em] uppercase font-bold">Cognitive Mirroring</p>
      </div>
    );
  }

  return (
    <div className="h-screen w-full flex flex-col items-center justify-center bg-[#fdfcfb] p-8 animate-in fade-in duration-700">
      <div className="relative w-40 h-40 mb-10 transition-all duration-1000">
        <div className={`absolute inset-0 rounded-full blur-3xl opacity-60 transition-colors ${getSoulColor()} pulsate`}></div>
        <div className="absolute inset-4 bg-white/40 backdrop-blur-3xl rounded-[40%_60%_70%_30%] border border-white shadow-2xl animate-pulse"></div>
        <div className="absolute top-1/4 left-1/4 w-1/2 h-1/2 bg-white/20 rounded-full blur-xl"></div>
      </div>

      <div className="max-w-xs w-full glass rounded-[3rem] p-8 border-2 border-white shadow-2xl">
        <h2 className="text-2xl font-serif italic text-slate-800 mb-6 text-center">Define your resonance</h2>
        
        <div className="space-y-6">
          <div>
            <label className="text-[10px] font-bold text-slate-400 uppercase tracking-widest block mb-2">User Identity</label>
            <input 
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="Enter your name"
              className="w-full bg-white/50 border-0 rounded-2xl px-4 py-3 text-slate-700 text-sm focus:ring-2 focus:ring-rose-200 transition-all outline-none shadow-inner"
            />
          </div>

          <div>
            <label className="text-[10px] font-bold text-slate-400 uppercase tracking-widest block mb-3">Core Essence (Voice Gender)</label>
            <div className="flex gap-2">
              {(['neutral', 'feminine', 'masculine'] as Gender[]).map((g) => (
                <button
                  key={g}
                  onClick={() => setGender(g)}
                  className={`flex-1 py-2 text-[10px] font-bold rounded-xl border-2 transition-all shadow-sm ${
                    gender === g 
                      ? 'bg-rose-500 border-rose-400 text-white' 
                      : 'bg-white border-slate-50 text-slate-400'
                  }`}
                >
                  {g.toUpperCase()}
                </button>
              ))}
            </div>
          </div>

          <button 
            disabled={!name.trim()}
            onClick={() => onComplete(name, gender)}
            className="w-full bg-slate-800 text-white py-4 rounded-3xl font-bold text-sm shadow-xl shadow-slate-200 disabled:opacity-30 transition-all active:scale-95"
          >
            INITIALIZE TWIN
          </button>
        </div>
      </div>
      <p className="fixed bottom-12 text-[9px] text-slate-300 font-bold uppercase tracking-widest">Digital Mirroring System v1.1</p>
    </div>
  );
};

export default Onboarding;
