import { useRef, useState } from 'react';
import { ArrowLeft, Heart, Maximize2, Minimize2, RotateCw, Expand } from 'lucide-react';
import type { GameEntry } from '../types/game';

interface GamePlayerProps {
  game: GameEntry;
  isFavorite: boolean;
  onToggleFavorite: (id: string) => void;
  onClose: () => void;
  otherGames: GameEntry[];
  onSelectGame: (game: GameEntry) => void;
}

export function GamePlayer({
  game,
  isFavorite,
  onToggleFavorite,
  onClose,
  otherGames,
  onSelectGame,
}: GamePlayerProps) {
  const stageRef = useRef<HTMLDivElement>(null);
  const iframeRef = useRef<HTMLIFrameElement>(null);
  const [reloadCount, setReloadCount] = useState(0);
  const [theaterWide, setTheaterWide] = useState(false);

  const handleFullscreen = async () => {
    const el = stageRef.current;
    if (!el) return;
    try {
      if (document.fullscreenElement) {
        await document.exitFullscreen();
      } else {
        await el.requestFullscreen();
      }
    } catch {
      // Fullscreen may be blocked in restricted frames
    }
  };

  const handleReload = () => {
    setReloadCount((c) => c + 1);
    setTimeout(() => {
      iframeRef.current?.focus();
    }, 60);
  };

  const aspectClass =
    game.iframe.aspectRatio === '16:9'
      ? 'aspect-video'
      : game.iframe.aspectRatio === '4:3'
        ? 'aspect-[4/3]'
        : game.iframe.aspectRatio === '1:1'
          ? 'aspect-square max-h-[720px]'
          : 'aspect-[16/10]';

  return (
    <section className="py-6 border-b border-white/8" aria-label={`Playing ${game.title}`}>
      <div className={`mx-auto px-4 sm:px-6 transition-all duration-200 ${theaterWide ? 'max-w-[1380px]' : 'max-w-[1140px]'}`}>
        {/* Player Top Strip */}
        <div className="flex flex-wrap items-center justify-between gap-4 mb-4">
          <div className="flex items-center gap-4 min-w-0">
            <button
              type="button"
              onClick={onClose}
              className="inline-flex items-center gap-2 px-3 py-2 text-sm font-medium text-slate-300 bg-[#181e29] border border-white/10 rounded-lg hover:text-white hover:border-white/20 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              <ArrowLeft className="w-4 h-4" />
              <span>Catalog</span>
            </button>
            <div className="min-w-0">
              <h1 className="text-xl sm:text-2xl font-bold text-white tracking-tight truncate">
                {game.title}
              </h1>
              <div className="flex items-center gap-2 text-xs text-slate-400">
                <span>{game.category}</span>
                <span aria-hidden="true">·</span>
                <span className="truncate">{game.controls}</span>
              </div>
            </div>
          </div>

          <div className="flex items-center gap-2 shrink-0">
            <button
              type="button"
              onClick={() => onToggleFavorite(game.id)}
              aria-pressed={isFavorite}
              className={`inline-flex items-center gap-2 px-3.5 py-2 text-xs font-medium rounded-lg border transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                isFavorite
                  ? 'bg-amber-500/15 border-amber-500/40 text-amber-300'
                  : 'bg-[#181e29] border-white/10 text-slate-300 hover:text-white'
              }`}
            >
              <Heart className={`w-3.5 h-3.5 ${isFavorite ? 'fill-amber-400 text-amber-400' : ''}`} />
              <span>{isFavorite ? 'Saved' : 'Save'}</span>
            </button>

            <button
              type="button"
              onClick={handleReload}
              title="Reload game frame"
              className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-medium text-slate-300 bg-[#181e29] border border-white/10 rounded-lg hover:text-white hover:border-white/20 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              <RotateCw className="w-3.5 h-3.5" />
              <span>Restart</span>
            </button>

            <button
              type="button"
              onClick={() => setTheaterWide((w) => !w)}
              className="hidden md:inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-medium text-slate-300 bg-[#181e29] border border-white/10 rounded-lg hover:text-white hover:border-white/20 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              {theaterWide ? <Minimize2 className="w-3.5 h-3.5" /> : <Expand className="w-3.5 h-3.5" />}
              <span>{theaterWide ? 'Standard' : 'Theater'}</span>
            </button>

            <button
              type="button"
              onClick={handleFullscreen}
              className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-semibold text-slate-950 bg-amber-500 rounded-lg hover:bg-amber-400 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              <Maximize2 className="w-3.5 h-3.5" />
              <span>Fullscreen</span>
            </button>
          </div>
        </div>

        {/* Iframe Stage */}
        <div
          ref={stageRef}
          className={`w-full ${aspectClass} max-h-[76vh] mx-auto bg-[#0f141c] border border-white/10 rounded-xl overflow-hidden shadow-2xl`}
        >
          {game.iframe.srcDoc ? (
            <iframe
              key={`${game.id}-${reloadCount}`}
              ref={iframeRef}
              title={game.iframe.title || game.title}
              srcDoc={game.iframe.srcDoc}
              allow={game.iframe.allow || 'fullscreen'}
              sandbox="allow-scripts allow-same-origin allow-pointer-lock allow-forms"
              className="w-full h-full border-0 block"
            />
          ) : (
            <iframe
              key={`${game.id}-${reloadCount}`}
              ref={iframeRef}
              title={game.iframe.title || game.title}
              src={game.iframe.src}
              allow={game.iframe.allow || 'fullscreen'}
              className="w-full h-full border-0 block"
            />
          )}
        </div>

        {/* Frame Metadata & Quick Switch */}
        <div className="mt-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3 text-xs text-slate-400">
          <p className="max-w-2xl leading-relaxed">{game.description}</p>
          <span className="font-mono text-slate-500 whitespace-nowrap shrink-0">
            iframe src: {game.iframe.src || 'inline-html'}
          </span>
        </div>

        {otherGames.length > 0 && (
          <div className="mt-6 pt-5 border-t border-white/8 flex items-center gap-3 overflow-x-auto pb-1">
            <span className="text-xs font-medium text-slate-400 whitespace-nowrap shrink-0">
              Switch game:
            </span>
            {otherGames.slice(0, 6).map((item) => (
              <button
                key={item.id}
                type="button"
                onClick={() => onSelectGame(item)}
                className="px-3 py-1.5 text-xs font-medium text-slate-300 bg-[#181e29] border border-white/8 rounded-lg hover:border-amber-500/40 hover:text-white transition-colors whitespace-nowrap shrink-0 cursor-pointer"
              >
                {item.title}
              </button>
            ))}
          </div>
        )}
      </div>
    </section>
  );
}
