import { useState } from 'react';
import { X, Copy, Download, Check } from 'lucide-react';
import type { GameEntry } from '../types/game';

interface CatalogModalProps {
  initialTab: 'add' | 'json';
  games: GameEntry[];
  onClose: () => void;
  onAddGame: (game: GameEntry) => void;
  onRemoveCustomGame: (id: string) => void;
}

export function CatalogModal({
  initialTab,
  games,
  onClose,
  onAddGame,
  onRemoveCustomGame,
}: CatalogModalProps) {
  const [tab, setTab] = useState<'add' | 'json'>(initialTab);
  const [title, setTitle] = useState('');
  const [category, setCategory] = useState('Arcade');
  const [controls, setControls] = useState('Keyboard / Mouse');
  const [iframeInput, setIframeInput] = useState('');
  const [description, setDescription] = useState('');
  const [error, setError] = useState('');
  const [copied, setCopied] = useState(false);

  const jsonString = JSON.stringify(
    games.map(({ isCustom: _ignored, ...rest }) => rest),
    null,
    2
  );

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setError('');

    const cleanTitle = title.trim();
    const raw = iframeInput.trim();
    if (!cleanTitle) {
      setError('Please enter a game title.');
      return;
    }
    if (!raw) {
      setError('Please enter an iframe URL or embed code.');
      return;
    }

    let src = raw;
    if (raw.toLowerCase().includes('<iframe')) {
      const match = raw.match(/src=["']([^"']+)["']/i);
      if (!match?.[1]) {
        setError('Could not find a src attribute in the iframe HTML.');
        return;
      }
      src = match[1];
    }

    const safeId =
      cleanTitle
        .toLowerCase()
        .replace(/[^a-z0-9]+/g, '-')
        .replace(/^-|-$/g, '') || `game-${Date.now()}`;

    const newGame: GameEntry = {
      id: `${safeId}-${Date.now().toString(36)}`,
      title: cleanTitle,
      category,
      controls: controls.trim() || 'Keyboard / Mouse',
      description:
        description.trim() || `Custom iframe game loaded from ${src}.`,
      artworkType: 'custom',
      isCustom: true,
      iframe: {
        src,
        title: `${cleanTitle} Game`,
        allow: 'fullscreen',
        aspectRatio: '16:10',
      },
    };

    onAddGame(newGame);
    onClose();
  };

  const handleCopyJson = async () => {
    try {
      await navigator.clipboard.writeText(jsonString);
      setCopied(true);
      setTimeout(() => setCopied(false), 1800);
    } catch {
      // Clipboard blocked
    }
  };

  const handleDownloadJson = () => {
    const blob = new Blob([jsonString], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'games.json';
    a.click();
    URL.revokeObjectURL(url);
  };

  const customGames = games.filter((g) => g.isCustom);

  return (
    <div
      className="fixed inset-0 z-50 bg-black/75 backdrop-blur-xs flex items-center justify-center p-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby="modal-title"
    >
      <div className="w-full max-w-2xl bg-[#181e29] border border-white/10 rounded-xl shadow-2xl overflow-hidden flex flex-col max-h-[88vh]">
        <div className="flex items-center justify-between px-6 py-4 border-b border-white/8">
          <div className="flex items-center gap-2 p-1 bg-[#11151d] rounded-lg">
            <button
              type="button"
              onClick={() => setTab('add')}
              className={`px-3 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap cursor-pointer ${
                tab === 'add'
                  ? 'bg-[#232b3a] text-white'
                  : 'text-slate-400 hover:text-white'
              }`}
            >
              Add Iframe Game
            </button>
            <button
              type="button"
              onClick={() => setTab('json')}
              className={`px-3 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap cursor-pointer ${
                tab === 'json'
                  ? 'bg-[#232b3a] text-white'
                  : 'text-slate-400 hover:text-white'
              }`}
            >
              games.json Catalog
            </button>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close dialog"
            className="p-2 text-slate-400 hover:text-white rounded-lg hover:bg-white/5 transition-colors cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {tab === 'add' ? (
          <form onSubmit={handleSubmit} className="p-6 space-y-4 overflow-y-auto">
            <div>
              <h2 id="modal-title" className="text-lg font-bold text-white">
                Add Game Iframe
              </h2>
              <p className="text-xs text-slate-400 mt-1">
                Add any HTML5 game URL or paste an &lt;iframe&gt; snippet. Saved locally and ready to export to games.json.
              </p>
            </div>

            {error && (
              <div className="px-3.5 py-2.5 rounded-lg bg-red-500/10 border border-red-500/30 text-xs text-red-300">
                {error}
              </div>
            )}

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-medium text-slate-300 mb-1.5">
                  Game Title
                </label>
                <input
                  type="text"
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                  placeholder="e.g. Hexa Blast"
                  className="w-full px-3.5 py-2.5 text-sm bg-[#11151d] border border-white/10 rounded-lg text-white placeholder:text-slate-500 focus:outline-none focus:border-amber-500"
                />
              </div>

              <div>
                <label className="block text-xs font-medium text-slate-300 mb-1.5">
                  Category
                </label>
                <select
                  value={category}
                  onChange={(e) => setCategory(e.target.value)}
                  className="w-full px-3.5 py-2.5 text-sm bg-[#11151d] border border-white/10 rounded-lg text-white focus:outline-none focus:border-amber-500"
                >
                  <option value="Arcade">Arcade</option>
                  <option value="Puzzle">Puzzle</option>
                  <option value="Action">Action</option>
                  <option value="Strategy">Strategy</option>
                </select>
              </div>
            </div>

            <div>
              <label className="block text-xs font-medium text-slate-300 mb-1.5">
                Iframe URL or &lt;iframe&gt; HTML
              </label>
              <input
                type="text"
                value={iframeInput}
                onChange={(e) => setIframeInput(e.target.value)}
                placeholder="/games/snake.html or https://example.com/game/"
                className="w-full px-3.5 py-2.5 text-sm font-mono bg-[#11151d] border border-white/10 rounded-lg text-white placeholder:text-slate-500 focus:outline-none focus:border-amber-500"
              />
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-medium text-slate-300 mb-1.5">
                  Controls
                </label>
                <input
                  type="text"
                  value={controls}
                  onChange={(e) => setControls(e.target.value)}
                  placeholder="Arrow keys or Mouse"
                  className="w-full px-3.5 py-2.5 text-sm bg-[#11151d] border border-white/10 rounded-lg text-white placeholder:text-slate-500 focus:outline-none focus:border-amber-500"
                />
              </div>

              <div>
                <label className="block text-xs font-medium text-slate-300 mb-1.5">
                  Short Description
                </label>
                <input
                  type="text"
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                  placeholder="Optional summary"
                  className="w-full px-3.5 py-2.5 text-sm bg-[#11151d] border border-white/10 rounded-lg text-white placeholder:text-slate-500 focus:outline-none focus:border-amber-500"
                />
              </div>
            </div>

            {customGames.length > 0 && (
              <div className="pt-3 border-t border-white/8">
                <p className="text-xs font-medium text-slate-400 mb-2">
                  Custom added games ({customGames.length})
                </p>
                <div className="space-y-1.5 max-h-28 overflow-y-auto">
                  {customGames.map((cg) => (
                    <div
                      key={cg.id}
                      className="flex items-center justify-between px-3 py-1.5 rounded-lg bg-[#11151d] text-xs"
                    >
                      <span className="text-slate-200 truncate">{cg.title}</span>
                      <button
                        type="button"
                        onClick={() => onRemoveCustomGame(cg.id)}
                        className="text-slate-400 hover:text-red-400 ml-3 shrink-0 cursor-pointer"
                      >
                        Remove
                      </button>
                    </div>
                  ))}
                </div>
              </div>
            )}

            <div className="flex items-center justify-end gap-3 pt-2">
              <button
                type="button"
                onClick={onClose}
                className="px-4 py-2 text-xs font-medium text-slate-300 hover:text-white cursor-pointer"
              >
                Cancel
              </button>
              <button
                type="submit"
                className="px-4 py-2 text-xs font-semibold text-slate-950 bg-amber-500 rounded-lg hover:bg-amber-400 transition-colors cursor-pointer"
              >
                Add to Catalog
              </button>
            </div>
          </form>
        ) : (
          <div className="p-6 flex flex-col gap-4 overflow-hidden flex-1">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div>
                <h2 id="modal-title" className="text-lg font-bold text-white">
                  JSON Iframe Catalog
                </h2>
                <p className="text-xs text-slate-400 mt-0.5">
                  Loaded from <span className="font-mono text-slate-300">/games.json</span> — each entry defines an iframe embed.
                </p>
              </div>
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={handleCopyJson}
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium bg-[#232b3a] text-slate-200 rounded-lg hover:text-white cursor-pointer"
                >
                  {copied ? <Check className="w-3.5 h-3.5 text-emerald-400" /> : <Copy className="w-3.5 h-3.5" />}
                  <span>{copied ? 'Copied' : 'Copy JSON'}</span>
                </button>
                <button
                  type="button"
                  onClick={handleDownloadJson}
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold bg-amber-500 text-slate-950 rounded-lg hover:bg-amber-400 cursor-pointer"
                >
                  <Download className="w-3.5 h-3.5" />
                  <span>Download games.json</span>
                </button>
              </div>
            </div>

            <pre className="flex-1 overflow-auto p-4 rounded-lg bg-[#11151d] border border-white/8 text-xs font-mono text-slate-300 leading-relaxed">
              {jsonString}
            </pre>
          </div>
        )}
      </div>
    </div>
  );
}
