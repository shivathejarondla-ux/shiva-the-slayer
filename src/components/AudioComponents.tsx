import React from 'react';
import { Play, Pause, SkipBack, SkipForward, Volume2, Music as MusicIcon } from 'lucide-react';
import { motion } from 'motion/react';
import { TRACKS } from '../constants';
import { Track, PlayerState } from '../types';

interface TrackFooterProps {
  currentTrack: Track;
  isPlaying: boolean;
  progress: number;
  onTogglePlay: () => void;
  onNext: () => void;
  onPrev: () => void;
}

export const TrackFooter: React.FC<TrackFooterProps> = ({ 
  currentTrack, 
  isPlaying, 
  progress, 
  onTogglePlay, 
  onNext, 
  onPrev 
}) => {
  return (
    <footer className="h-24 bg-slate-900 border-t border-slate-800 flex items-center px-8 gap-8 relative z-50">
      {/* Now Playing Info */}
      <div className="w-1/4 flex items-center gap-4">
        <div className="w-12 h-12 bg-slate-800 rounded shadow-lg flex-shrink-0 overflow-hidden border border-slate-700">
          <img src={currentTrack.cover} alt="" className="w-full h-full object-cover opacity-60" />
        </div>
        <div className="overflow-hidden">
          <div className="text-sm font-semibold text-slate-100 truncate">{currentTrack.title}</div>
          <div className="text-xs text-slate-400 truncate">{currentTrack.artist}</div>
        </div>
      </div>

      {/* Controls */}
      <div className="flex-1 flex flex-col items-center">
        <div className="flex items-center gap-8 mb-2">
          <button 
            onClick={onPrev}
            className="text-slate-400 hover:text-white transition-colors active:scale-90"
          >
            <SkipBack className="w-5 h-5 fill-current" />
          </button>
          <button 
            onClick={onTogglePlay}
            className="w-10 h-10 bg-fuchsia-600 text-white rounded-full flex items-center justify-center hover:scale-105 hover:bg-fuchsia-500 shadow-[0_0_15px_rgba(192,38,211,0.4)] transition-all"
          >
            {isPlaying ? <Pause className="w-5 h-5 fill-current" /> : <Play className="w-5 h-5 fill-current ml-0.5" />}
          </button>
          <button 
            onClick={onNext}
            className="text-slate-400 hover:text-white transition-colors active:scale-90"
          >
            <SkipForward className="w-5 h-5 fill-current" />
          </button>
        </div>
        <div className="w-full max-w-lg flex items-center gap-3">
          <span className="text-[10px] font-mono text-slate-500">Live</span>
          <div className="flex-1 h-1 bg-slate-800 rounded-full relative">
            <motion.div 
              className="absolute left-0 top-0 h-full bg-fuchsia-500 rounded-full shadow-[0_0_8px_#d946ef]"
              style={{ width: `${progress}%` }}
            />
          </div>
          <span className="text-[10px] font-mono text-slate-500">Pulse</span>
        </div>
      </div>

      {/* Volume/Misc */}
      <div className="w-1/4 flex justify-end items-center gap-4">
        <Volume2 className="w-5 h-5 text-slate-400" />
        <div className="w-24 h-1 bg-slate-800 rounded-full overflow-hidden">
          <div className="w-3/4 h-full bg-slate-400 rounded-full"></div>
        </div>
      </div>
    </footer>
  );
};

export const PlaylistSidebar: React.FC<{ 
  currentTrackIndex: number; 
  onSelectTrack: (index: number) => void;
}> = ({ currentTrackIndex, onSelectTrack }) => {
  return (
    <aside className="w-72 border-r border-slate-800/50 bg-slate-900/20 p-6 overflow-y-auto">
      <h2 className="text-[10px] font-bold text-slate-500 uppercase tracking-[0.2em] mb-6">Neural Queue</h2>
      <div className="space-y-3">
        {TRACKS.map((track, index) => (
          <div 
            key={track.id}
            onClick={() => onSelectTrack(index)}
            className={`p-3 rounded-lg flex gap-3 cursor-pointer transition-all border ${
              index === currentTrackIndex 
                ? 'bg-fuchsia-500/10 border-fuchsia-500/30 shadow-[0_0_15px_rgba(192,38,211,0.1)]' 
                : 'bg-slate-800/20 border-transparent hover:border-slate-700'
            }`}
          >
            <div className={`w-10 h-10 bg-slate-800 rounded flex-shrink-0 border ${
              index === currentTrackIndex ? 'border-fuchsia-500/50' : 'border-slate-700'
            }`}>
              <img src={track.cover} alt="" className="w-full h-full object-cover opacity-60" />
            </div>
            <div className="overflow-hidden py-0.5">
              <div className={`text-sm font-medium truncate ${
                index === currentTrackIndex ? 'text-fuchsia-400' : 'text-slate-300'
              }`}>{track.title}</div>
              <div className="text-[10px] text-slate-500 truncate uppercase tracking-tight">{track.artist}</div>
            </div>
          </div>
        ))}
      </div>
    </aside>
  );
};
