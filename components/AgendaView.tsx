
import React from 'react';
import { Task } from '../types';

interface AgendaViewProps {
  tasks: Task[];
  onToggle: (id: string) => void;
  onEdit: (id: string, updates: Partial<Task>) => void;
  onConfirm: (id: string, confirmed: boolean) => void;
}

const AgendaView: React.FC<AgendaViewProps> = ({ tasks, onToggle }) => {
  return (
    <div className="h-full flex flex-col p-6 space-y-6 bg-[#fdfcfb] relative">
      <header className="z-20">
        <h2 className="text-2xl font-serif italic text-slate-800">Growth Steps</h2>
        <p className="text-[10px] uppercase tracking-widest font-bold text-slate-400">2026 Trajectory Logic</p>
      </header>

      <div className="flex-1 overflow-y-auto space-y-4 no-scrollbar pb-32">
        {tasks.length === 0 ? (
          <div className="h-full flex items-center justify-center opacity-30 italic font-serif">
            No active growth steps...
          </div>
        ) : (
          tasks.map(task => (
            <div key={task.id} className={`glass rounded-[2.5rem] p-6 border-2 transition-all duration-500 ${task.completed ? 'opacity-40 border-slate-100 grayscale' : 'border-white shadow-xl'}`}>
              <div className="flex justify-between items-start">
                <div className="flex-1 pr-4">
                  <h4 className="text-[15px] font-black text-slate-800">{task.title}</h4>
                  <p className="text-xs text-slate-500 mt-1 leading-relaxed">{task.description}</p>
                  
                  <div className="mt-5 grid grid-cols-2 gap-3">
                    <div className="p-3 bg-rose-50 rounded-2xl border border-rose-100">
                      <span className="text-[8px] font-black text-rose-400 uppercase tracking-widest block mb-1">Reason (Why)</span>
                      <p className="text-[10px] text-rose-700 italic leading-tight">{task.why || 'Strategic alignment.'}</p>
                    </div>
                    <div className="p-3 bg-sky-50 rounded-2xl border border-sky-100">
                      <span className="text-[8px] font-black text-sky-400 uppercase tracking-widest block mb-1">Growth (Value)</span>
                      <p className="text-[10px] text-sky-700 italic leading-tight">{task.value || 'Cognitive expansion.'}</p>
                    </div>
                  </div>
                </div>
                <button 
                  onClick={() => onToggle(task.id)}
                  className={`w-12 h-12 rounded-[1.2rem] border-2 flex items-center justify-center transition-all ${
                    task.completed ? 'bg-rose-500 text-white border-rose-500' : 'bg-white border-slate-100 text-slate-100 hover:border-rose-200'
                  }`}
                >
                  {task.completed && <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="4"><path d="M20 6L9 17l-5-5"/></svg>}
                </button>
              </div>
            </div>
          ))
        )}
      </div>
    </div>
  );
};

export default AgendaView;
