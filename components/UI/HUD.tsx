
import React from 'react';
import { GameState } from '../../types.ts';

interface HUDProps {
  gameState: GameState;
  onOpenGDD: () => void;
  onViewPython: () => void;
  onGenerateArt: () => void;
  onReset: () => void;
}

const HUD: React.FC<HUDProps> = ({ gameState, onOpenGDD, onViewPython, onGenerateArt, onReset }) => {
  return (
    <div className="absolute inset-0 pointer-events-none flex flex-col justify-between p-8 z-10 font-orbitron">
      <div className="flex justify-between items-start pointer-events-auto">
        <div className="bg-black/40 backdrop-blur-md p-4 rounded-xl border border-sky-500/30">
          <h1 className="text-sky-400 text-3xl font-bold tracking-tighter uppercase italic">SNAKE RUSH</h1>
          <div className="flex gap-4 mt-2 font-mono text-xs text-sky-200/60">
            <span>LENGTH: {gameState.snake.length}</span>
            <span>SPEED: {gameState.speed.toFixed(1)}x</span>
          </div>
        </div>

        <div className="flex flex-wrap gap-3 justify-end max-w-md">
          <button 
            onClick={onGenerateArt} 
            className="bg-purple-900/40 hover:bg-purple-800/60 text-purple-300 px-6 py-2 rounded-full border border-purple-700 transition-all text-xs font-bold uppercase tracking-widest shadow-[0_0_15px_rgba(168,85,247,0.2)]"
          >
            Concept Art
          </button>
          <button 
            onClick={onViewPython} 
            className="bg-green-900/40 hover:bg-green-800/60 text-green-300 px-6 py-2 rounded-full border border-green-700 transition-all text-xs font-bold uppercase tracking-widest"
          >
            Python Script
          </button>
          <button 
            onClick={onOpenGDD} 
            className="bg-sky-900/40 hover:bg-sky-800/60 text-sky-300 px-6 py-2 rounded-full border border-sky-700 transition-all text-xs font-bold uppercase tracking-widest"
          >
            GDD Archive
          </button>
          <button 
            onClick={onReset} 
            className="bg-zinc-800/80 hover:bg-zinc-700 text-white px-6 py-2 rounded-full border border-zinc-600 transition-all text-xs font-bold uppercase tracking-widest"
          >
            Restart
          </button>
        </div>
      </div>

      <div className="flex justify-center mb-8">
        <div className="bg-black/60 border border-sky-500/20 px-12 py-4 rounded-full flex gap-12 pointer-events-auto">
           <div className="flex flex-col items-center">
              <span className="text-[10px] text-sky-500 uppercase tracking-widest">Current Score</span>
              <span className="text-3xl text-white font-bold">{Math.floor(gameState.score)}</span>
           </div>
           <div className="w-[1px] bg-sky-500/20" />
           <div className="flex flex-col items-center">
              <span className="text-[10px] text-sky-500 uppercase tracking-widest">Distance</span>
              <span className="text-3xl text-white font-bold">{Math.floor(gameState.distance / 100)}m</span>
           </div>
        </div>
      </div>
    </div>
  );
};

export default HUD;
