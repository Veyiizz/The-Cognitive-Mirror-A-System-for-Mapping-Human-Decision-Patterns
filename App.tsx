
import React, { useState, useEffect, useRef } from 'react';
import { ViewType, MirrorState, Message, Task, GrowthNode, BiasAxis, Gender } from './types';
import ChatView from './components/ChatView';
import GrowthTreeView from './components/GrowthTreeView';
import AgendaView from './components/AgendaView';
import SettingsView from './components/SettingsView';
import Navigation from './components/Navigation';
import Onboarding from './components/Onboarding';
import { generateLioraResponse, speakLioraResponse, stopLioraAudio, unlockAudio } from './services/geminiService';

const INITIAL_STATE: MirrorState = {
  bias: { certaintyOpenness: 0, riskSafety: 0, internalExternal: 0 },
  drivers: [],
  switchTriggers: { responsibilityThreshold: 0.5, stabilityFactor: 0.5, opportunityQuality: 0.5 },
  predictivePatterns: [],
  nodes: [
    { id: 'root', label: 'Self', type: 'core', isActive: true, connections: ['career', 'personal'] },
    { id: 'career', label: 'Career Growth', type: 'branch', parentId: 'root', isActive: true },
    { id: 'personal', label: 'Inner Balance', type: 'branch', parentId: 'root', isActive: true }
  ],
  tasks: [],
  messages: [
    { 
      id: '1', 
      role: 'assistant', 
      content: 'I am Liora. Let us map your trajectory in 2026.', 
      timestamp: Date.now() 
    }
  ],
  onboarded: false,
  hasGreeted: false,
  gender: 'neutral',
  userName: 'Mirror',
  emotionalStability: 0.8,
  language: 'zh',
  linkedAppsEnabled: false
};

const App: React.FC = () => {
  const [currentView, setCurrentView] = useState<ViewType>(ViewType.CHAT);
  const [state, setState] = useState<MirrorState>(() => {
    const saved = localStorage.getItem('liora_state');
    if (saved) {
      const parsed = JSON.parse(saved);
      // Ensure new properties exist
      if (parsed.language === undefined) parsed.language = 'zh';
      if (parsed.linkedAppsEnabled === undefined) parsed.linkedAppsEnabled = false;
      return parsed;
    }
    return INITIAL_STATE;
  });

  const [currentTime, setCurrentTime] = useState(new Date());

  useEffect(() => {
    const unlock = () => {
      unlockAudio();
      window.removeEventListener('click', unlock);
      window.removeEventListener('touchstart', unlock);
    };
    window.addEventListener('click', unlock);
    window.addEventListener('touchstart', unlock);
    return () => {
      window.removeEventListener('click', unlock);
      window.removeEventListener('touchstart', unlock);
    };
  }, []);

  useEffect(() => {
    const timer = setInterval(() => {
      setCurrentTime(new Date());
    }, 1000);
    return () => clearInterval(timer);
  }, []);

  useEffect(() => {
    localStorage.setItem('liora_state', JSON.stringify(state));
  }, [state]);

  useEffect(() => {
    if (state.onboarded && !state.hasGreeted && currentView === ViewType.CHAT) {
      const soulGreeting = state.language === 'zh' 
        ? `我是 Liora。现在是 ${new Date().toLocaleDateString('zh-CN')}。让我们开始同步。` 
        : `I am Liora. It is ${new Date().toLocaleDateString()}. Let us begin synchronization.`;
      speakLioraResponse(soulGreeting, state.gender);
      setState(prev => ({ ...prev, hasGreeted: true }));
    }
  }, [currentView, state.onboarded, state.hasGreeted, state.language, state.gender]);

  useEffect(() => {
    // Stop any ongoing audio when the view changes
    return () => {
      stopLioraAudio();
    };
  }, [currentView]);

  const handleSendMessage = async (text: string, image?: string, audioBase64?: string) => {
    const userMsg: Message = { id: Date.now().toString(), role: 'user', content: text || "Resonating...", image, timestamp: currentTime.getTime() };
    setState(prev => ({ ...prev, messages: [...prev.messages, userMsg] }));

    setIsProcessing(true);
    try {
      const response = await generateLioraResponse(text, state, image, audioBase64);
      const assistantMsg: Message = { 
        id: (Date.now() + 1).toString(), 
        role: 'assistant', 
        content: response.chatResponse, 
        timestamp: currentTime.getTime() 
      };

      setState(prev => ({
        ...prev,
        messages: [...prev.messages, assistantMsg],
        bias: response.updatedBias || prev.bias,
        nodes: response.newNodes ? [...prev.nodes, ...response.newNodes] : prev.nodes,
        tasks: response.suggestedTasks ? [...prev.tasks, ...response.suggestedTasks.map((t: any) => ({ ...t, completed: false }))] : prev.tasks,
        emotionalStability: response.emotionalStability ?? prev.emotionalStability
      }));

      if (isDialogueMode) await speakLioraResponse(response.chatResponse, state.gender);
    } catch (error) {
      console.error("Liora Resonance Error:", error);
    } finally {
      setIsProcessing(false);
    }
  };

  const handleTaskToggle = (taskId: string) => {
    setState(prev => {
      const newTasks = prev.tasks.map(t => t.id === taskId ? { ...t, completed: !t.completed } : t);
      return { ...prev, tasks: newTasks };
    });
  };

  const [isProcessing, setIsProcessing] = useState(false);
  const [isDialogueMode, setIsDialogueMode] = useState(false);

  if (!state.onboarded) return <Onboarding onComplete={(n, g) => setState(p => ({...p, userName: n, gender: g, onboarded: true}))} />;

  return (
    <div className="relative h-screen w-full flex flex-col overflow-hidden bg-[#fdfcfb]">
      <div className="absolute inset-0 z-0 pointer-events-none overflow-hidden">
        <div className="absolute top-[-20%] right-[-10%] w-[100%] h-[70%] bg-rose-100/30 rounded-full blur-[100px] animate-pulse"></div>
        <div className="absolute bottom-[-10%] left-[-10%] w-[80%] h-[60%] bg-sky-100/30 rounded-full blur-[100px] animate-pulse" style={{ animationDelay: '2s' }}></div>
      </div>

      <main className="relative z-10 flex-1 overflow-hidden">
        {currentView === ViewType.CHAT && (
          <ChatView 
            messages={state.messages} 
            onSend={handleSendMessage} 
            isProcessing={isProcessing} 
            gender={state.gender}
            isDialogueMode={isDialogueMode}
            setDialogueMode={setIsDialogueMode}
            currentTime={currentTime}
          />
        )}
        {currentView === ViewType.TREE && (
          <GrowthTreeView nodes={state.nodes} bias={state.bias} />
        )}
        {currentView === ViewType.AGENDA && (
          <AgendaView 
            tasks={state.tasks} 
            onToggle={handleTaskToggle} 
            onEdit={(id, up) => setState(p => ({...p, tasks: p.tasks.map(t => t.id === id ? {...t, ...up} : t)}))}
            onConfirm={() => {}}
          />
        )}
        {currentView === ViewType.SETTINGS && (
          <SettingsView state={state} setState={setState} />
        )}
      </main>

      <Navigation currentView={currentView} setView={setCurrentView} />
    </div>
  );
};

export default App;
