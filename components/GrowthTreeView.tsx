
import React, { useState, useEffect, useRef } from 'react';
import { motion } from 'motion/react';
import { GrowthNode, BiasAxis } from '../types';

interface GrowthTreeViewProps {
  nodes: GrowthNode[];
  bias: BiasAxis;
}

const GrowthTreeView: React.FC<GrowthTreeViewProps> = ({ nodes, bias }) => {
  const [selectedNode, setSelectedNode] = useState<GrowthNode | null>(null);
  const [zoom] = useState(0.85);
  const containerRef = useRef<HTMLDivElement>(null);

  const getPos = (id: string) => {
    const el = document.getElementById(`node-${id}`);
    if (!el || !containerRef.current) return null;
    const rect = el.getBoundingClientRect();
    const contRect = containerRef.current.getBoundingClientRect();
    // Adjust for current scale/zoom
    return {
      x: (rect.left + rect.width / 2 - contRect.left) / zoom,
      y: (rect.top + rect.height / 2 - contRect.top) / zoom
    };
  };

  return (
    <div className="h-full flex flex-col p-6 overflow-hidden relative bg-[#fdfcfb]">
      <header className="mb-4 z-20">
        <h2 className="text-2xl font-serif italic text-slate-800">Mind Map 2026</h2>
        <div className="mt-4 grid grid-cols-3 gap-2">
          <StatBar label="Certainty" val={bias.certaintyOpenness} color="bg-rose-400" />
          <StatBar label="Risk" val={bias.riskSafety} color="bg-sky-400" />
          <StatBar label="Logic" val={bias.internalExternal} color="bg-amber-400" />
        </div>
      </header>

      <div className="flex-1 relative overflow-hidden border-2 border-white/50 rounded-[3rem] glass shadow-inner no-scrollbar touch-none" ref={containerRef}>
        <motion.div 
          drag
          dragConstraints={containerRef}
          dragElastic={0.1}
          className="relative min-w-[1200px] min-h-[1000px] p-20 origin-center cursor-grab active:cursor-grabbing" 
          style={{ scale: zoom }}
        >
          {/* Causal Connection Lines */}
          <svg className="absolute inset-0 pointer-events-none w-full h-full">
            {nodes.flatMap(node => 
              (node.connections || []).map(targetId => {
                const start = getPos(node.id);
                const end = getPos(targetId);
                if (!start || !end) return null;
                const active = node.isActive && nodes.find(n => n.id === targetId)?.isActive;
                return (
                  <line 
                    key={`${node.id}-${targetId}`} 
                    x1={start.x} y1={start.y} x2={end.x} y2={end.y} 
                    stroke={active ? '#fb7185' : '#e2e8f0'} 
                    strokeWidth={active ? '3' : '1'} 
                    strokeDasharray={active ? 'none' : '5,5'}
                    className="transition-all duration-1000"
                  />
                );
              })
            )}
          </svg>

          {/* Node Structure */}
          <div className="flex flex-col items-center space-y-32">
            <NodeUI id="root" node={nodes.find(n => n.id === 'root')!} onClick={setSelectedNode} active={selectedNode?.id === 'root'} />
            <div className="flex justify-around w-full">
               {nodes.filter(n => n.parentId === 'root').map(branch => (
                 <div key={branch.id} className="flex flex-col items-center space-y-20">
                    <NodeUI id={branch.id} node={branch} onClick={setSelectedNode} active={selectedNode?.id === branch.id} />
                    <div className="grid grid-cols-2 gap-8">
                       {nodes.filter(n => n.parentId === branch.id).map(leaf => (
                         <NodeUI key={leaf.id} id={leaf.id} node={leaf} onClick={setSelectedNode} active={selectedNode?.id === leaf.id} />
                       ))}
                    </div>
                 </div>
               ))}
            </div>
          </div>
        </motion.div>
      </div>

      {selectedNode && (
        <div className="absolute inset-x-8 bottom-36 glass rounded-[2.5rem] p-6 border-4 border-white shadow-2xl z-30 animate-in slide-in-from-bottom">
          <div className="flex justify-between">
            <h3 className="font-serif italic text-rose-500 text-xl mb-2">{selectedNode.label}</h3>
            <button onClick={() => setSelectedNode(null)} className="text-slate-300">&times;</button>
          </div>
          <p className="text-[13px] text-slate-600 mb-4">{selectedNode.insight || "Causal factor detected in resonance."}</p>
          <div className={`text-[9px] font-black px-3 py-1.5 rounded-xl uppercase tracking-widest inline-block ${selectedNode.isActive ? 'bg-rose-500 text-white' : 'bg-slate-100 text-slate-400'}`}>
             {selectedNode.isActive ? 'Active Path' : 'Dormant'}
          </div>
        </div>
      )}
    </div>
  );
};

const NodeUI = ({ node, onClick, active, id }: any) => (
  <div 
    id={`node-${id}`} 
    onClick={() => onClick(node)}
    className={`w-20 h-20 rounded-[45%] flex items-center justify-center p-3 text-center text-[10px] font-black cursor-pointer transition-all duration-500 border-4 ${
      node?.isActive ? 'bg-rose-500 text-white border-rose-200 shadow-[0_0_20px_rgba(251,113,133,0.3)]' : 'bg-white text-slate-400 border-slate-50 shadow-inner'
    } ${active ? 'scale-125 border-rose-400' : ''}`}
  >
    {node?.label}
  </div>
);

const StatBar = ({ label, val, color }: any) => (
  <div className="glass p-2.5 rounded-xl border border-white shadow-sm">
    <span className="text-[8px] font-bold text-slate-400 uppercase tracking-tighter">{label}</span>
    <div className="h-1 bg-slate-50 mt-1.5 rounded-full overflow-hidden">
      <div className={`h-full ${color}`} style={{ width: `${(val + 1) * 50}%` }}></div>
    </div>
  </div>
);

export default GrowthTreeView;
