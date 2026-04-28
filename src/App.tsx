import React, { useState, useRef, useEffect } from 'react';
import SnakeGame from './components/SnakeGame';
import { PlaylistSidebar, TrackFooter } from './components/AudioComponents';
import { TRACKS } from './constants';
import { PlayerState } from './types';
import { motion, AnimatePresence } from 'motion/react';

export default function App() {
  const [score, setScore] = useState(0);
  const [highScore, setHighScore] = useState(parseInt(localStorage.getItem('snake-high-score') || '0'));
  
  const [playerState, setPlayerState] = useState<PlayerState>({
    currentTrackIndex: 0,
    isPlaying: false,
    progress: 0
  });

  const audioRef = useRef<HTMLAudioElement | null>(null);

  useEffect(() => {
    if (audioRef.current) {
      if (playerState.isPlaying) {
        audioRef.current.play().catch(() => setPlayerState(s => ({ ...s, isPlaying: false })));
      } else {
        audioRef.current.pause();
      }
    }
  }, [playerState.isPlaying, playerState.currentTrackIndex]);

  const handleTimeUpdate = () => {
    if (audioRef.current) {
      const p = (audioRef.current.currentTime / audioRef.current.duration) * 100;
      setPlayerState(s => ({ ...s, progress: p || 0 }));
    }
  };

  const nextTrack = () => {
    setPlayerState(s => ({
      ...s,
      currentTrackIndex: (s.currentTrackIndex + 1) % TRACKS.length,
      isPlaying: true
    }));
  };

  const prevTrack = () => {
    setPlayerState(s => ({
      ...s,
      currentTrackIndex: (s.currentTrackIndex - 1 + TRACKS.length) % TRACKS.length,
      isPlaying: true
    }));
  };

  const selectTrack = (index: number) => {
    setPlayerState(s => ({ ...s, currentTrackIndex: index, isPlaying: true }));
  };

  const togglePlay = () => {
    setPlayerState(s => ({ ...s, isPlaying: !s.isPlaying }));
  };

  const currentTrack = TRACKS[playerState.currentTrackIndex];

  return (
    <div className="h-screen bg-slate-950 text-slate-100 font-sans flex flex-col overflow-hidden select-none">
      <audio 
        ref={audioRef}
        src={currentTrack.url}
        onTimeUpdate={handleTimeUpdate}
        onEnded={nextTrack}
      />

      {/* Header Section */}
      <header className="h-16 flex items-center justify-between px-8 border-b border-slate-800/50 bg-slate-900/40 shrink-0">
        <div className="flex items-center gap-3">
          <div className="w-8 h-8 bg-fuchsia-600 rounded-md flex items-center justify-center shadow-[0_0_15px_rgba(192,38,211,0.5)]">
            <svg className="w-5 h-5 text-white" fill="currentColor" viewBox="0 0 24 24">
              <path d="M12 3v10.55c-.59-.34-1.27-.55-2-.55-2.21 0-4 1.79-4 4s1.79 4 4 4 4-1.79 4-4V7h4V3h-6z"/>
            </svg>
          </div>
          <h1 className="text-xl font-bold tracking-tighter text-fuchsia-500 uppercase">
            Synth-Snake <span className="text-slate-500 font-light">OS 1.0</span>
          </h1>
        </div>
        <div className="flex items-center gap-6">
          <div className="text-[10px] tracking-widest uppercase text-slate-500 font-mono">
            Network: <span className="text-emerald-400">Stable</span>
          </div>
          <div className="text-[10px] tracking-widest uppercase text-slate-500 font-mono">
            Latency: <span className="text-emerald-400">12ms</span>
          </div>
        </div>
      </header>

      {/* Main Content Layout */}
      <main className="flex-1 flex overflow-hidden">
        
        {/* Left Panel: Playlist */}
        <PlaylistSidebar 
          currentTrackIndex={playerState.currentTrackIndex} 
          onSelectTrack={selectTrack} 
        />

        {/* Center: Game Window */}
        <section className="flex-1 flex flex-col items-center justify-center bg-black/40 relative">
          <SnakeGame onScoreUpdate={(s, h) => { setScore(s); setHighScore(h); }} />
        </section>

        {/* Right Panel: Scoreboard & Stats */}
        <aside className="w-72 border-l border-slate-800/50 bg-slate-900/20 p-8 flex flex-col items-center overflow-y-auto">
          <div className="text-center mb-10 w-full space-y-1">
            <div className="text-[10px] text-slate-500 uppercase tracking-widest">Current Score</div>
            <div className="text-6xl font-black text-emerald-400 font-mono tracking-tighter tabular-nums">
              {score.toLocaleString()}
            </div>
          </div>
          
          <div className="w-full space-y-8">
            <div className="border-t border-slate-800 pt-8">
              <div className="text-[10px] text-slate-500 uppercase tracking-widest mb-4">Neural Highscore</div>
              <div className="flex justify-between items-baseline">
                <span className="text-xs text-slate-400 uppercase tracking-wider font-mono">MASTER_NODE</span>
                <span className="text-2xl font-bold text-emerald-500 font-mono">{highScore.toLocaleString()}</span>
              </div>
            </div>

            <div className="border-t border-slate-800 pt-8">
              <div className="text-[10px] text-slate-500 uppercase tracking-widest mb-4">Leaderboard</div>
              <div className="space-y-4">
                {[
                  { name: 'NEO_X', score: Math.max(4280, highScore) },
                  { name: 'TRINITY', score: 3910 },
                  { name: 'MORPH', score: 2450 },
                ].sort((a,b) => b.score - a.score).map((entry, i) => (
                  <div key={i} className="flex justify-between text-xs items-center group cursor-default">
                    <span className="text-slate-500 font-mono w-6">0{i+1}.</span>
                    <span className="flex-1 text-slate-400 group-hover:text-slate-200 transition-colors uppercase tracking-wider">{entry.name}</span>
                    <span className="text-emerald-500/80 font-mono">{entry.score.toLocaleString()}</span>
                  </div>
                ))}
              </div>
            </div>

            <div className="bg-fuchsia-600/5 border border-fuchsia-500/10 rounded-lg p-5">
              <div className="text-[10px] text-fuchsia-400 uppercase tracking-widest mb-2 font-bold italic">Multiplier Active</div>
              <div className="flex items-baseline gap-2">
                <span className="text-3xl font-black text-slate-100 italic">x{ (1 + (score/1000)).toFixed(1) }</span>
                <span className="text-[10px] text-slate-500 font-mono uppercase tracking-tighter">bonus applied</span>
              </div>
            </div>
          </div>
        </aside>
      </main>

      {/* Bottom: Music Controls Bar */}
      <TrackFooter 
        currentTrack={currentTrack}
        isPlaying={playerState.isPlaying}
        progress={playerState.progress}
        onTogglePlay={togglePlay}
        onNext={nextTrack}
        onPrev={prevTrack}
      />
    </div>
  );
}

