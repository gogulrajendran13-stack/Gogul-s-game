
import React, { useState, useEffect } from 'react';
import { GameState, GAME_CONSTANTS } from './types.ts';
import GameCanvas from './components/GameCanvas.tsx';
import HUD from './components/UI/HUD.tsx';
import { generateGameDesignDocument, generateGameArt } from './services/geminiService.ts';

const INITIAL_STATE: GameState = {
  snake: Array.from({ length: GAME_CONSTANTS.INITIAL_LENGTH }, (_, i) => ({
    x: 200 - (i * GAME_CONSTANTS.SNAKE_SPACING),
    y: window.innerHeight / 2,
    angle: 0
  })),
  obstacles: [],
  collectibles: [],
  score: 0,
  distance: 0,
  speed: GAME_CONSTANTS.INITIAL_SPEED,
  isPaused: false,
  isGameOver: false,
  highScore: 0
};

const ART_PROMPT = "A gameplay screenshot of a mobile game called 'Snake Rush.' A cute, stylized 3D blocky snake is slithering rapidly down a winding, colorful obstacle course suspended in the sky. The snake is collecting floating golden coins and apples. Bright blue sky background, vibrant colors, clean UI, low-poly art style, high angle third-person perspective.";

const App: React.FC = () => {
  const [gameState, setGameState] = useState<GameState>(INITIAL_STATE);
  const [gddData, setGddData] = useState<any>(null);
  const [showGDD, setShowGDD] = useState(false);
  const [showPython, setShowPython] = useState(false);
  const [showArt, setShowArt] = useState(false);
  const [loadingGDD, setLoadingGDD] = useState(false);
  const [loadingArt, setLoadingArt] = useState(false);
  const [pythonCode, setPythonCode] = useState<string>('');
  const [conceptArtUrl, setConceptArtUrl] = useState<string | null>(null);

  useEffect(() => {
    fetch('./snake_rush.py')
      .then(res => res.text())
      .then(text => setPythonCode(text))
      .catch(err => console.error("Could not load Python script:", err));
  }, []);

  const fetchGDD = async () => {
    if (gddData) { setShowGDD(true); return; }
    setLoadingGDD(true);
    const data = await generateGameDesignDocument();
    setGddData(data);
    setLoadingGDD(false);
    setShowGDD(true);
  };

  const fetchArt = async () => {
    setShowArt(true);
    if (conceptArtUrl) return;
    setLoadingArt(true);
    const url = await generateGameArt(ART_PROMPT);
    setConceptArtUrl(url);
    setLoadingArt(false);
  };

  return (
    <div className="relative w-screen h-screen overflow-hidden bg-[#0f172a] text-white">
      <GameCanvas gameState={gameState} setGameState={setGameState} />
      
      {!gameState.isGameOver && (
        <HUD 
          gameState={gameState} 
          onOpenGDD={fetchGDD}
          onViewPython={() => setShowPython(true)}
          onGenerateArt={fetchArt}
          onReset={() => setGameState(INITIAL_STATE)}
        />
      )}

      {/* Game Over Screen */}
      {gameState.isGameOver && (
        <div className="absolute inset-0 bg-black/80 z-50 flex items-center justify-center p-6 backdrop-blur-md">
          <div className="bg-zinc-900 border-2 border-sky-500 p-12 rounded-3xl text-center max-w-md shadow-[0_0_100px_rgba(14,165,233,0.3)]">
            <h2 className="text-5xl font-orbitron mb-2 text-sky-400 font-bold uppercase tracking-tighter">SNAKE DOWN</h2>
            <p className="text-zinc-400 mb-8 font-light italic">
              "Your kinetic energy has been depleted. Regenerate to continue the rush."
            </p>
            <div className="grid grid-cols-2 gap-4 mb-8 text-left">
                <div className="bg-black/40 p-4 rounded-xl border border-sky-500/10">
                    <span className="text-[10px] text-zinc-500 block uppercase">Final Score</span>
                    <span className="text-2xl font-bold">{gameState.score}</span>
                </div>
                <div className="bg-black/40 p-4 rounded-xl border border-sky-500/10">
                    <span className="text-[10px] text-zinc-500 block uppercase">Distance</span>
                    <span className="text-2xl font-bold">{Math.floor(gameState.distance / 100)}m</span>
                </div>
            </div>
            <button 
              onClick={() => setGameState(INITIAL_STATE)}
              className="w-full bg-sky-500 hover:bg-sky-400 text-white font-orbitron px-8 py-4 rounded-xl transition-all font-bold uppercase tracking-widest shadow-lg shadow-sky-500/20"
            >
              RUSH AGAIN
            </button>
          </div>
        </div>
      )}

      {/* Concept Art Viewer */}
      {showArt && (
        <div className="absolute inset-0 z-[120] bg-black/95 flex items-center justify-center p-8 backdrop-blur-2xl">
          <div className="bg-zinc-900 border border-purple-800 rounded-2xl max-w-5xl w-full flex flex-col shadow-[0_0_50px_rgba(168,85,247,0.3)]">
            <div className="p-6 border-b border-zinc-800 flex justify-between items-center bg-zinc-900 rounded-t-2xl">
              <h3 className="text-purple-400 font-orbitron text-2xl uppercase font-bold italic">Visualizer: Snake Rush Vision</h3>
              <button onClick={() => setShowArt(false)} className="text-zinc-500 hover:text-white transition-colors">
                <svg width="24" height="24" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24"><path d="M18 6L6 18M6 6l12 12"></path></svg>
              </button>
            </div>
            <div className="p-4 bg-black flex items-center justify-center min-h-[400px]">
              {loadingArt ? (
                <div className="flex flex-col items-center gap-6">
                  <div className="w-16 h-16 border-4 border-purple-500 border-t-transparent rounded-full animate-spin"></div>
                  <span className="text-purple-400 font-orbitron text-sm animate-pulse">RENDER IN PROGRESS...</span>
                </div>
              ) : conceptArtUrl ? (
                <img src={conceptArtUrl} alt="Concept Art" className="max-w-full rounded-lg shadow-2xl border border-white/10" />
              ) : (
                <div className="text-red-500 font-orbitron">RENDER FAILED. RETRYING...</div>
              )}
            </div>
            <div className="p-4 border-t border-zinc-800 flex justify-between items-center">
               <span className="text-[10px] text-zinc-500 font-mono italic max-w-md">PROMPT: {ART_PROMPT.substring(0, 80)}...</span>
               <button onClick={() => setShowArt(false)} className="bg-purple-600 hover:bg-purple-500 px-8 py-2 rounded text-white font-bold uppercase text-xs transition-colors">Return to Command</button>
            </div>
          </div>
        </div>
      )}

      {/* Python Script Viewer Modal */}
      {showPython && (
        <div className="absolute inset-0 z-[110] bg-black/95 flex items-center justify-center p-8 backdrop-blur-xl">
          <div className="bg-zinc-900 border border-green-800 rounded-2xl max-w-5xl w-full max-h-[85vh] flex flex-col shadow-2xl">
            <div className="p-6 border-b border-zinc-800 flex justify-between items-center bg-zinc-900 rounded-t-2xl">
              <h3 className="text-green-500 font-orbitron text-2xl uppercase font-bold italic">Python Script: snake_rush.py</h3>
              <button onClick={() => setShowPython(false)} className="text-zinc-500 hover:text-white transition-colors">
                <svg width="24" height="24" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24"><path d="M18 6L6 18M6 6l12 12"></path></svg>
              </button>
            </div>
            <div className="p-4 bg-black overflow-y-auto">
              <pre className="text-green-400 font-mono text-sm leading-relaxed">
                {pythonCode || "Loading Python Source..."}
              </pre>
            </div>
            <div className="p-4 border-t border-zinc-800 flex justify-end">
               <button onClick={() => setShowPython(false)} className="bg-green-600 hover:bg-green-500 px-6 py-2 rounded text-white font-bold uppercase text-xs">Close Console</button>
            </div>
          </div>
        </div>
      )}

      {/* GDD Modal */}
      {showGDD && (
        <div className="absolute inset-0 z-[100] bg-black/95 flex items-center justify-center p-8 backdrop-blur-xl overflow-y-auto">
          <div className="bg-zinc-900 border border-sky-800 rounded-2xl max-w-4xl w-full max-h-[85vh] flex flex-col shadow-2xl">
            <div className="p-6 border-b border-zinc-800 flex justify-between items-center bg-zinc-900 rounded-t-2xl">
              <h3 className="text-sky-500 font-orbitron text-2xl uppercase font-bold italic">Design Spec: Snake Rush</h3>
              <button onClick={() => setShowGDD(false)} className="text-zinc-500 hover:text-white transition-colors">
                <svg width="24" height="24" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24"><path d="M18 6L6 18M6 6l12 12"></path></svg>
              </button>
            </div>
            
            <div className="p-8 overflow-y-auto text-zinc-300 space-y-8 font-light leading-relaxed">
              {loadingGDD ? (
                <div className="flex flex-col items-center justify-center py-20 gap-4">
                  <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-sky-500"></div>
                  <span className="text-sky-500 font-orbitron text-sm">FETCHING PLAYER ANALYTICS...</span>
                </div>
              ) : gddData ? (
                <>
                  <section>
                    <h4 className="text-white font-orbitron text-lg mb-2 uppercase border-l-4 border-sky-500 pl-4">Movement Engine</h4>
                    <p>{gddData.controls}</p>
                  </section>
                  <section>
                    <h4 className="text-white font-orbitron text-lg mb-2 uppercase border-l-4 border-sky-500 pl-4">Obstacle Systems</h4>
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mt-4">
                      {gddData.obstacles.map((o: any, i: number) => (
                        <div key={i} className="bg-sky-950/20 p-4 rounded-xl border border-sky-900/40">
                          <h5 className="text-sky-400 font-bold mb-1 uppercase text-xs">{o.name}</h5>
                          <p className="text-sm">{o.mechanic}</p>
                        </div>
                      ))}
                    </div>
                  </section>
                  <section>
                    <h4 className="text-white font-orbitron text-lg mb-2 uppercase border-l-4 border-sky-500 pl-4">Power-Ups</h4>
                    <div className="flex flex-wrap gap-2 mt-4">
                        {gddData.powerUps.map((p: string, i: number) => (
                            <span key={i} className="bg-zinc-800 px-3 py-1 rounded-full text-xs border border-zinc-700">{p}</span>
                        ))}
                    </div>
                  </section>
                  <section>
                    <h4 className="text-white font-orbitron text-lg mb-2 uppercase border-l-4 border-sky-500 pl-4">Monetization Strat</h4>
                    <p>{gddData.monetization}</p>
                  </section>
                </>
              ) : <div className="text-center py-12 text-red-500">SERVER ERROR: DATA LOSS.</div>}
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default App;
