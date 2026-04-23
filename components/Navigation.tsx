
import React from 'react';
import { ViewType } from '../types';

interface NavigationProps {
  currentView: ViewType;
  setView: (view: ViewType) => void;
}

const Navigation: React.FC<NavigationProps> = ({ currentView, setView }) => {
  return (
    <nav className="relative z-20 pb-10 pt-5 px-6 glass border-t border-white/60 flex justify-around items-center">
      <NavButton 
        active={currentView === ViewType.CHAT} 
        onClick={() => setView(ViewType.CHAT)}
        icon={<path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z" />}
        label="Echo"
      />
      <NavButton 
        active={currentView === ViewType.TREE} 
        onClick={() => setView(ViewType.TREE)}
        icon={<path d="M12 22v-5M9 7l3 3 3-3M9 12l3 3 3-3" />}
        label="Mind"
      />
      <NavButton 
        active={currentView === ViewType.AGENDA} 
        onClick={() => setView(ViewType.AGENDA)}
        icon={<path d="M9 5H7a2 2 0 0 0-2 2v12a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2V7a2 2 0 0 0-2-2h-2M9 5a2 2 0 0 0 2 2h2a2 2 0 0 0 2-2M9 5a2 2 0 0 1 2-2h2a2 2 0 0 1 2 2" />}
        label="Steps"
      />
      <NavButton 
        active={currentView === ViewType.SETTINGS} 
        onClick={() => setView(ViewType.SETTINGS)}
        icon={<><circle cx="12" cy="12" r="3"/><path d="M19.4 15a1.65 1.65 0 0 0 .33 1.82l.06.06a2 2 0 0 1 0 2.83 2 2 0 0 1-2.83 0l-.06-.06a1.65 1.65 0 0 0-1.82-.33 1.65 1.65 0 0 0-1 1.51V21a2 2 0 0 1-2 2 2 2 0 0 1-2-2v-.09A1.65 1.65 0 0 0 9 19.4a1.65 1.65 0 0 0-1.82.33l-.06.06a2 2 0 0 1-2.83 0 2 2 0 0 1 0-2.83l.06-.06a1.65 1.65 0 0 0 .33-1.82 1.65 1.65 0 0 0-1.51-1H3a2 2 0 0 1-2-2 2 2 0 0 1 2-2h.09A1.65 1.65 0 0 0 4.6 9a1.65 1.65 0 0 0-.33-1.82l-.06-.06a2 2 0 0 1 0-2.83 2 2 0 0 1 2.83 0l.06.06a1.65 1.65 0 0 0 1.82.33H9a1.65 1.65 0 0 0-1-1.51V3a2 2 0 0 1 2-2 2 2 0 0 1 2 2v.09a1.65 1.65 0 0 0 1 1.51 1.65 1.65 0 0 0 1.82-.33l.06-.06a2 2 0 0 1 2.83 0 2 2 0 0 1 0 2.83l-.06.06a1.65 1.65 0 0 0-.33 1.82V9a1.65 1.65 0 0 0 1.51 1H21a2 2 0 0 1 2 2 2 2 0 0 1-2 2h-.09a1.65 1.65 0 0 0-1.51 1z" /></>}
        label="Set"
      />
    </nav>
  );
};

const NavButton: React.FC<{ active: boolean; onClick: () => void; icon: React.ReactNode; label: string }> = ({ active, onClick, icon, label }) => (
  <button 
    onClick={onClick}
    className={`flex flex-col items-center transition-all duration-500 group ${active ? 'scale-110' : 'opacity-40'}`}
  >
    <div className={`p-2 rounded-2xl transition-all duration-300 ${active ? 'bg-rose-100 text-rose-600' : 'text-slate-500 hover:text-rose-400'}`}>
      <svg 
        xmlns="http://www.w3.org/2000/svg" 
        width="20" height="20" 
        viewBox="0 0 24 24" fill="none" 
        stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"
      >
        {icon}
      </svg>
    </div>
    <span className={`text-[9px] mt-1.5 uppercase tracking-[0.15em] font-bold ${active ? 'text-rose-600' : 'text-slate-400'}`}>
      {label}
    </span>
  </button>
);

export default Navigation;
