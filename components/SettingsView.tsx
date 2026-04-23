
import React from 'react';
import { MirrorState } from '../types';

interface SettingsProps {
  state: MirrorState;
  setState: React.Dispatch<React.SetStateAction<MirrorState>>;
}

const SettingsView: React.FC<SettingsProps> = ({ state, setState }) => {
  return (
    <div className="h-full p-8 flex flex-col space-y-10 animate-in fade-in slide-in-from-bottom duration-700">
      <header>
        <h2 className="text-2xl font-serif italic text-slate-800">System Tuning</h2>
        <p className="text-[10px] uppercase tracking-widest font-bold text-slate-400">Environment & Resonance</p>
      </header>

      <div className="space-y-8 flex-1">
        <div className="glass p-6 rounded-[2.5rem] border-2 border-white space-y-4 shadow-xl">
          <div className="flex items-center justify-between">
            <h3 className="text-sm font-bold text-slate-700">Connect External Apps</h3>
            <button 
              onClick={() => setState(p => ({...p, linkedAppsEnabled: !p.linkedAppsEnabled}))}
              className={`w-12 h-6 rounded-full transition-all relative ${state.linkedAppsEnabled ? 'bg-rose-500' : 'bg-slate-200'}`}
            >
              <div className={`absolute top-1 w-4 h-4 bg-white rounded-full transition-all shadow-md ${state.linkedAppsEnabled ? 'left-7' : 'left-1'}`} />
            </button>
          </div>
          <p className="text-[10px] text-slate-400 leading-relaxed">
            Allows Liora to mirror data from your calendar, health, and work apps to create deeper causal insights.
          </p>
        </div>

        <div className="glass p-6 rounded-[2.5rem] border-2 border-white space-y-6 shadow-xl">
          <h3 className="text-sm font-bold text-slate-700">Liora Language</h3>
          <div className="grid grid-cols-2 gap-3">
            {(['zh', 'en'] as const).map(lang => (
              <button 
                key={lang}
                onClick={() => setState(p => ({...p, language: lang}))}
                className={`py-3 rounded-2xl text-[10px] font-black uppercase tracking-widest border-2 transition-all ${
                  state.language === lang ? 'bg-slate-800 border-slate-800 text-white shadow-lg' : 'bg-white border-slate-50 text-slate-400'
                }`}
              >
                {lang === 'zh' ? '中文' : 'English'}
              </button>
            ))}
          </div>
        </div>
      </div>

      <div className="text-center pb-10">
        <p className="text-[8px] font-bold text-slate-300 uppercase tracking-[0.4em]">Liora Cognitive Twin v2.0</p>
      </div>
    </div>
  );
};

export default SettingsView;
