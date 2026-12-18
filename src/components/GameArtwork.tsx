import { useState } from 'react';
import type { GameEntry } from '../types/game';

interface GameArtworkProps {
  game: GameEntry;
  className?: string;
}

export function GameArtwork({ game, className = '' }: GameArtworkProps) {
  const [imgFailed, setImgFailed] = useState(false);

  if (game.thumbnail && !imgFailed) {
    return (
      <img
        src={game.thumbnail}
        alt={`${game.title} cover art`}
        referrerPolicy="no-referrer"
        onError={() => setImgFailed(true)}
        className={`w-full h-full object-cover ${className}`}
      />
    );
  }

  if (game.artworkType === 'memory') {
    return (
      <div className={`w-full h-full bg-[#141b26] flex items-center justify-center p-6 ${className}`}>
        <svg viewBox="0 0 320 180" className="w-full h-full max-w-[260px]" aria-hidden="true">
          <rect x="28" y="20" width="60" height="60" rx="8" fill="#232f42" stroke="#334155" strokeWidth="2" />
          <rect x="100" y="20" width="60" height="60" rx="8" fill="#1b2434" stroke="#f59e0b" strokeWidth="2" />
          <path d="M130 36 L144 50 L130 64 L116 50 Z" fill="#f59e0b" />
          <rect x="172" y="20" width="60" height="60" rx="8" fill="#232f42" stroke="#334155" strokeWidth="2" />
          <rect x="244" y="20" width="60" height="60" rx="8" fill="#14332a" stroke="#10b981" strokeWidth="2" />
          <circle cx="274" cy="50" r="12" fill="#34d399" />

          <rect x="28" y="96" width="60" height="60" rx="8" fill="#14332a" stroke="#10b981" strokeWidth="2" />
          <circle cx="58" cy="126" r="12" fill="#34d399" />
          <rect x="100" y="96" width="60" height="60" rx="8" fill="#232f42" stroke="#334155" strokeWidth="2" />
          <rect x="172" y="96" width="60" height="60" rx="8" fill="#1b2434" stroke="#f59e0b" strokeWidth="2" />
          <path d="M202 112 L216 126 L202 140 L188 126 Z" fill="#f59e0b" />
          <rect x="244" y="96" width="60" height="60" rx="8" fill="#232f42" stroke="#334155" strokeWidth="2" />
        </svg>
      </div>
    );
  }

  if (game.artworkType === 'tictactoe') {
    return (
      <div className={`w-full h-full bg-[#141b26] flex items-center justify-center p-6 ${className}`}>
        <svg viewBox="0 0 320 180" className="w-full h-full max-w-[240px]" aria-hidden="true">
          <line x1="125" y1="22" x2="125" y2="158" stroke="#334155" strokeWidth="4" strokeLinecap="round" />
          <line x1="195" y1="22" x2="195" y2="158" stroke="#334155" strokeWidth="4" strokeLinecap="round" />
          <line x1="65" y1="68" x2="255" y2="68" stroke="#334155" strokeWidth="4" strokeLinecap="round" />
          <line x1="65" y1="114" x2="255" y2="114" stroke="#334155" strokeWidth="4" strokeLinecap="round" />

          <path d="M82 32 L106 56 M106 32 L82 56" stroke="#f59e0b" strokeWidth="5" strokeLinecap="round" />
          <path d="M148 79 L172 103 M172 79 L148 103" stroke="#f59e0b" strokeWidth="5" strokeLinecap="round" />
          <path d="M214 125 L238 149 M238 125 L214 149" stroke="#f59e0b" strokeWidth="5" strokeLinecap="round" />

          <circle cx="226" cy="44" r="13" fill="none" stroke="#38bdf8" strokeWidth="5" />
          <circle cx="94" cy="137" r="13" fill="none" stroke="#38bdf8" strokeWidth="5" />
          <line x1="76" y1="26" x2="244" y2="154" stroke="#10b981" strokeWidth="3" strokeDasharray="6 6" />
        </svg>
      </div>
    );
  }

  return (
    <div className={`w-full h-full bg-[#161e2b] flex flex-col items-center justify-center p-6 text-center ${className}`}>
      <svg viewBox="0 0 64 64" className="w-12 h-12 text-amber-400 mb-3" fill="none" aria-hidden="true">
        <rect x="8" y="16" width="48" height="32" rx="8" stroke="currentColor" strokeWidth="2.5" />
        <path d="M20 26V38M14 32H26" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" />
        <circle cx="42" cy="29" r="2.5" fill="currentColor" />
        <circle cx="48" cy="35" r="2.5" fill="currentColor" />
      </svg>
      <span className="text-sm font-semibold text-slate-200 tracking-tight line-clamp-1">{game.title}</span>
    </div>
  );
}
