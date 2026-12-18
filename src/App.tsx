import { useEffect, useMemo, useState } from 'react';
import { Heart, Play, Search, Code2 } from 'lucide-react';
import { GameArtwork } from './components/GameArtwork';
import { GamePlayer } from './components/GamePlayer';
import { CatalogModal } from './components/CatalogModal';
import type { GameEntry } from './types/game';

const FAVORITES_KEY = 'recess_arcade_favorites';
const CUSTOM_GAMES_KEY = 'recess_arcade_custom_games';
const RECENTS_KEY = 'recess_arcade_recents';

const CATEGORIES = ['All', 'Arcade', 'Puzzle', 'Action', 'Strategy', 'Favorites'] as const;

export default function App() {
  const [baseGames, setBaseGames] = useState<GameEntry[]>([]);
  const [customGames, setCustomGames] = useState<GameEntry[]>(() => {
    try {
      const raw = localStorage.getItem(CUSTOM_GAMES_KEY);
      return raw ? (JSON.parse(raw) as GameEntry[]) : [];
    } catch {
      return [];
    }
  });
  const [favorites, setFavorites] = useState<string[]>(() => {
    try {
      const raw = localStorage.getItem(FAVORITES_KEY);
      return raw ? (JSON.parse(raw) as string[]) : [];
    } catch {
      return [];
    }
  });
  const [recents, setRecents] = useState<string[]>(() => {
    try {
      const raw = localStorage.getItem(RECENTS_KEY);
      return raw ? (JSON.parse(raw) as string[]) : [];
    } catch {
      return [];
    }
  });

  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState('');
  const [activeCategory, setActiveCategory] = useState<string>('All');
  const [searchQuery, setSearchQuery] = useState('');
  const [activeGame, setActiveGame] = useState<GameEntry | null>(null);
  const [modalTab, setModalTab] = useState<'add' | 'json' | null>(null);

  const fetchGames = async () => {
    setLoading(true);
    setLoadError('');
    try {
      const res = await fetch('./games.json');
      if (!res.ok) throw new Error(`Failed to load catalog (${res.status})`);
      const data = (await res.json()) as GameEntry[];
      setBaseGames(data);
    } catch (err) {
      setLoadError(err instanceof Error ? err.message : 'Unable to load games.json');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    void fetchGames();
  }, []);

  useEffect(() => {
    try {
      localStorage.setItem(FAVORITES_KEY, JSON.stringify(favorites));
    } catch {
      // Ignore storage quota errors
    }
  }, [favorites]);

  useEffect(() => {
    try {
      localStorage.setItem(CUSTOM_GAMES_KEY, JSON.stringify(customGames));
    } catch {
      // Ignore storage quota errors
    }
  }, [customGames]);

  useEffect(() => {
    try {
      localStorage.setItem(RECENTS_KEY, JSON.stringify(recents));
    } catch {
      // Ignore storage quota errors
    }
  }, [recents]);

  const allGames = useMemo(() => [...baseGames, ...customGames], [baseGames, customGames]);

  const featuredGame = useMemo(
    () => allGames.find((g) => g.featured) ?? allGames[0] ?? null,
    [allGames]
  );

  const filteredGames = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return allGames.filter((game) => {
      if (activeCategory === 'Favorites' && !favorites.includes(game.id)) {
        return false;
      }
      if (
        activeCategory !== 'All' &&
        activeCategory !== 'Favorites' &&
        game.category.toLowerCase() !== activeCategory.toLowerCase()
      ) {
        return false;
      }
      if (!q) return true;
      return (
        game.title.toLowerCase().includes(q) ||
        game.category.toLowerCase().includes(q) ||
        game.description.toLowerCase().includes(q)
      );
    });
  }, [allGames, activeCategory, favorites, searchQuery]);

  const recentGames = useMemo(
    () =>
      recents
        .map((id) => allGames.find((g) => g.id === id))
        .filter((g): g is GameEntry => Boolean(g))
        .slice(0, 4),
    [recents, allGames]
  );

  const handleSelectGame = (game: GameEntry) => {
    setActiveGame(game);
    setRecents((prev) => [game.id, ...prev.filter((id) => id !== game.id)].slice(0, 6));
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleToggleFavorite = (id: string) => {
    setFavorites((prev) =>
      prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id]
    );
  };

  const handleAddCustomGame = (game: GameEntry) => {
    setCustomGames((prev) => [...prev, game]);
    handleSelectGame(game);
  };

  const handleRemoveCustomGame = (id: string) => {
    setCustomGames((prev) => prev.filter((g) => g.id !== id));
    if (activeGame?.id === id) setActiveGame(null);
  };

  const handleNavFilter = (category: string) => {
    setActiveCategory(category);
    setActiveGame(null);
    const el = document.getElementById('catalog');
    if (el) el.scrollIntoView({ behavior: 'smooth' });
  };

  return (
    <div id="top" className="min-h-screen flex flex-col bg-[#11151d] text-slate-100">
      {/* Top Bar: strict 3-zone single row */}
      <header className="sticky top-0 z-30 bg-[#11151d]/95 backdrop-blur-sm border-b border-white/8">
        <div className="max-w-[1280px] mx-auto px-4 sm:px-6 h-16 flex items-center justify-between gap-8">
          <a
            href="#top"
            onClick={(e) => {
              e.preventDefault();
              setActiveGame(null);
              setActiveCategory('All');
              window.scrollTo({ top: 0, behavior: 'smooth' });
            }}
            className="font-display text-xl font-bold tracking-tight text-white whitespace-nowrap shrink-0"
          >
            Marlon Study Hub
          </a>

          <nav className="hidden md:flex items-center gap-7 text-sm font-medium text-slate-300">
            <a
              href="#catalog"
              onClick={(e) => {
                e.preventDefault();
                handleNavFilter('All');
              }}
              className={`hover:text-white hover:underline underline-offset-4 transition-colors whitespace-nowrap shrink-0 ${
                activeCategory === 'All' && !activeGame ? 'text-amber-400' : ''
              }`}
            >
              All Games
            </a>
            <a
              href="#catalog"
              onClick={(e) => {
                e.preventDefault();
                handleNavFilter('Arcade');
              }}
              className={`hover:text-white hover:underline underline-offset-4 transition-colors whitespace-nowrap shrink-0 ${
                activeCategory === 'Arcade' ? 'text-amber-400' : ''
              }`}
            >
              Arcade
            </a>
            <a
              href="#catalog"
              onClick={(e) => {
                e.preventDefault();
                handleNavFilter('Puzzle');
              }}
              className={`hover:text-white hover:underline underline-offset-4 transition-colors whitespace-nowrap shrink-0 ${
                activeCategory === 'Puzzle' ? 'text-amber-400' : ''
              }`}
            >
              Puzzle
            </a>
            <a
              href="#catalog"
              onClick={(e) => {
                e.preventDefault();
                handleNavFilter('Favorites');
              }}
              className={`hover:text-white hover:underline underline-offset-4 transition-colors whitespace-nowrap shrink-0 ${
                activeCategory === 'Favorites' ? 'text-amber-400' : ''
              }`}
            >
              Favorites
            </a>
          </nav>

          <div className="shrink-0">
            <button
              type="button"
              onClick={() => setModalTab('add')}
              className="px-4 py-2 text-xs font-semibold text-slate-950 bg-amber-500 rounded-lg hover:bg-amber-400 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              Add Game
            </button>
          </div>
        </div>
      </header>

      <main className="flex-1">
        {/* Active Iframe Theater OR Featured Spotlight */}
        {activeGame ? (
          <GamePlayer
            game={activeGame}
            isFavorite={favorites.includes(activeGame.id)}
            onToggleFavorite={handleToggleFavorite}
            onClose={() => setActiveGame(null)}
            otherGames={allGames.filter((g) => g.id !== activeGame.id)}
            onSelectGame={handleSelectGame}
          />
        ) : (
          featuredGame && (
            <section className="py-10 sm:py-14 border-b border-white/8">
              <div className="max-w-[1280px] mx-auto px-4 sm:px-6">
                <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-stretch">
                  <div className="lg:col-span-6 flex flex-col justify-center">
                    <div className="flex items-center gap-2 text-xs font-medium text-amber-400 mb-3">
                      <span>Featured Game</span>
                      <span aria-hidden="true">·</span>
                      <span className="text-slate-400">{featuredGame.category}</span>
                      <span aria-hidden="true">·</span>
                      <span className="text-slate-400">Instant Iframe Play</span>
                    </div>

                    <h1 className="text-3xl sm:text-5xl font-bold tracking-tight text-white leading-[1.1] [text-wrap:balance] mb-4">
                      {featuredGame.title}
                    </h1>

                    <p className="text-base text-slate-300 leading-relaxed max-w-xl mb-6">
                      {featuredGame.description}
                    </p>

                    <div className="flex flex-wrap items-center gap-4">
                      <button
                        type="button"
                        onClick={() => handleSelectGame(featuredGame)}
                        className="inline-flex items-center gap-2 px-6 py-3 text-sm font-semibold text-slate-950 bg-amber-500 rounded-lg hover:bg-amber-400 transition-colors whitespace-nowrap cursor-pointer"
                      >
                        <Play className="w-4 h-4 fill-slate-950" />
                        <span>Play Now</span>
                      </button>

                      <button
                        type="button"
                        onClick={() => setModalTab('json')}
                        className="inline-flex items-center gap-2 px-4 py-3 text-sm font-medium text-slate-300 bg-[#181e29] border border-white/10 rounded-lg hover:text-white hover:border-white/20 transition-colors whitespace-nowrap cursor-pointer"
                      >
                        <Code2 className="w-4 h-4 text-slate-400" />
                        <span>View games.json</span>
                      </button>
                    </div>
                  </div>

                  <div className="lg:col-span-6">
                    <button
                      type="button"
                      onClick={() => handleSelectGame(featuredGame)}
                      aria-label={`Play ${featuredGame.title}`}
                      className="group relative block w-full aspect-video lg:aspect-auto lg:h-full min-h-[260px] rounded-xl overflow-hidden border border-white/10 bg-[#181e29] cursor-pointer"
                    >
                      <GameArtwork
                        game={featuredGame}
                        className="transition-transform duration-200 group-hover:scale-[1.02]"
                      />
                      <div className="absolute inset-0 bg-gradient-to-t from-black/75 via-black/15 to-transparent flex items-end justify-between p-5">
                        <div className="text-left">
                          <div className="text-xs text-slate-300">Controls</div>
                          <div className="text-sm font-semibold text-white">
                            {featuredGame.controls}
                          </div>
                        </div>
                        <span className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg bg-amber-500 text-slate-950 text-xs font-semibold">
                          <Play className="w-3.5 h-3.5 fill-slate-950" />
                          <span>Launch</span>
                        </span>
                      </div>
                    </button>
                  </div>
                </div>
              </div>
            </section>
          )
        )}

        {/* Recently Played Row */}
        {recentGames.length > 0 && !activeGame && (
          <section className="py-6 border-b border-white/8 bg-[#141923]">
            <div className="max-w-[1280px] mx-auto px-4 sm:px-6 flex flex-wrap items-center justify-between gap-4">
              <div className="flex items-center gap-3 overflow-x-auto py-1">
                <span className="text-xs font-semibold text-slate-400 whitespace-nowrap shrink-0">
                  Recently Played
                </span>
                {recentGames.map((game) => (
                  <button
                    key={game.id}
                    type="button"
                    onClick={() => handleSelectGame(game)}
                    className="inline-flex items-center gap-2 px-3 py-1.5 text-xs font-medium text-slate-200 bg-[#1c2331] border border-white/8 rounded-lg hover:border-amber-500/40 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                  >
                    <Play className="w-3 h-3 text-amber-400 fill-amber-400" />
                    <span>{game.title}</span>
                  </button>
                ))}
              </div>
            </div>
          </section>
        )}

        {/* Game Catalog Grid */}
        <section id="catalog" className="py-10 sm:py-12">
          <div className="max-w-[1280px] mx-auto px-4 sm:px-6">
            {/* Toolbar */}
            <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4 mb-8">
              <div>
                <h2 className="text-2xl font-bold text-white tracking-tight">
                  Game Library
                </h2>
                <p className="text-sm text-slate-400 mt-1 tabular-nums">
                  {filteredGames.length} {filteredGames.length === 1 ? 'game' : 'games'} loaded from JSON iframe catalog
                </p>
              </div>

              <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3">
                <div className="relative">
                  <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                  <input
                    type="search"
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    placeholder="Search games..."
                    aria-label="Search games"
                    className="w-full sm:w-60 pl-10 pr-4 py-2 text-sm bg-[#181e29] border border-white/10 rounded-lg text-white placeholder:text-slate-500 focus:outline-none focus:border-amber-500"
                  />
                </div>

                <div
                  className="flex items-center gap-1 p-1 bg-[#181e29] border border-white/8 rounded-lg overflow-x-auto"
                  role="tablist"
                  aria-label="Filter games by category"
                >
                  {CATEGORIES.map((cat) => {
                    const active = activeCategory === cat;
                    return (
                      <button
                        key={cat}
                        type="button"
                        role="tab"
                        aria-selected={active}
                        onClick={() => setActiveCategory(cat)}
                        className={`px-3 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                          active
                            ? 'bg-amber-500 text-slate-950 font-semibold'
                            : 'text-slate-300 hover:text-white'
                        }`}
                      >
                        {cat}
                      </button>
                    );
                  })}
                </div>
              </div>
            </div>

            {/* States */}
            {loading ? (
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
                {Array.from({ length: 6 }).map((_, idx) => (
                  <div
                    key={idx}
                    className="bg-[#181e29] border border-white/8 rounded-xl overflow-hidden animate-pulse"
                  >
                    <div className="aspect-video bg-[#222a38]" />
                    <div className="p-5 space-y-3">
                      <div className="h-3 w-28 bg-[#222a38] rounded" />
                      <div className="h-5 w-44 bg-[#222a38] rounded" />
                      <div className="h-4 w-full bg-[#222a38] rounded" />
                    </div>
                  </div>
                ))}
              </div>
            ) : loadError ? (
              <div className="p-8 bg-[#181e29] border border-white/10 rounded-xl text-center max-w-md mx-auto">
                <p className="text-sm text-red-300 mb-4">{loadError}</p>
                <button
                  type="button"
                  onClick={() => void fetchGames()}
                  className="px-4 py-2 text-xs font-semibold text-slate-950 bg-amber-500 rounded-lg hover:bg-amber-400 cursor-pointer"
                >
                  Retry Loading games.json
                </button>
              </div>
            ) : filteredGames.length === 0 ? (
              <div className="p-12 bg-[#181e29] border border-white/8 rounded-xl text-center">
                <h3 className="text-lg font-semibold text-white mb-2">
                  No matching games found
                </h3>
                <p className="text-sm text-slate-400 mb-5">
                  {activeCategory === 'Favorites'
                    ? 'Save games with the heart icon to build your favorites list.'
                    : 'Try clearing your search or switching to All categories.'}
                </p>
                <button
                  type="button"
                  onClick={() => {
                    setActiveCategory('All');
                    setSearchQuery('');
                  }}
                  className="px-4 py-2 text-xs font-semibold text-slate-950 bg-amber-500 rounded-lg hover:bg-amber-400 cursor-pointer"
                >
                  Show All Games
                </button>
              </div>
            ) : (
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
                {filteredGames.map((game) => {
                  const fav = favorites.includes(game.id);
                  const playing = activeGame?.id === game.id;
                  return (
                    <article
                      key={game.id}
                      className={`group flex flex-col bg-[#181e29] border rounded-xl overflow-hidden transition-transform duration-200 hover:-translate-y-0.5 ${
                        playing ? 'border-amber-500/60' : 'border-white/8 hover:border-white/20'
                      }`}
                    >
                      <button
                        type="button"
                        onClick={() => handleSelectGame(game)}
                        className="relative aspect-video w-full overflow-hidden bg-[#131822] text-left cursor-pointer"
                      >
                        <GameArtwork
                          game={game}
                          className="transition-transform duration-200 group-hover:scale-[1.03]"
                        />
                        {playing && (
                          <div className="absolute inset-0 bg-black/55 flex items-center justify-center">
                            <span className="text-xs font-semibold text-amber-400">
                              Currently Playing
                            </span>
                          </div>
                        )}
                      </button>

                      <div className="p-5 flex-1 flex flex-col">
                        <div className="flex items-center gap-2 text-xs text-slate-400 mb-2">
                          <span>{game.category}</span>
                          <span aria-hidden="true">·</span>
                          <span className="truncate">{game.controls}</span>
                        </div>

                        <h3 className="text-lg font-bold text-white tracking-tight mb-1.5">
                          <button
                            type="button"
                            onClick={() => handleSelectGame(game)}
                            className="hover:text-amber-400 transition-colors text-left cursor-pointer"
                          >
                            {game.title}
                          </button>
                        </h3>

                        <p className="text-sm text-slate-400 leading-relaxed line-clamp-2 mb-5">
                          {game.description}
                        </p>

                        <div className="mt-auto pt-4 border-t border-white/8 flex items-center justify-between gap-3">
                          <button
                            type="button"
                            onClick={() => handleSelectGame(game)}
                            className="inline-flex items-center gap-2 px-4 py-2 text-xs font-semibold text-slate-950 bg-amber-500 rounded-lg hover:bg-amber-400 transition-colors whitespace-nowrap cursor-pointer"
                          >
                            <Play className="w-3.5 h-3.5 fill-slate-950" />
                            <span>{playing ? 'Playing' : 'Play'}</span>
                          </button>

                          <button
                            type="button"
                            onClick={() => handleToggleFavorite(game.id)}
                            aria-label={fav ? `Remove ${game.title} from favorites` : `Save ${game.title} to favorites`}
                            aria-pressed={fav}
                            className="p-2.5 rounded-lg border border-white/10 text-slate-300 hover:text-white hover:border-white/20 transition-colors cursor-pointer"
                          >
                            <Heart className={`w-4 h-4 ${fav ? 'fill-amber-400 text-amber-400' : ''}`} />
                          </button>
                        </div>
                      </div>
                    </article>
                  );
                })}
              </div>
            )}
          </div>
        </section>
      </main>

      <footer className="border-t border-white/8 py-6">
        <div className="max-w-[1280px] mx-auto px-4 sm:px-6 flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-slate-400">
          <p>Marlon Study Hub — HTML5 iframe games loaded from games.json</p>
          <div className="flex items-center gap-6">
            <button
              type="button"
              onClick={() => setModalTab('json')}
              className="hover:text-white transition-colors cursor-pointer"
            >
              Inspect games.json
            </button>
            <button
              type="button"
              onClick={() => setModalTab('add')}
              className="hover:text-white transition-colors cursor-pointer"
            >
              Add Iframe Game
            </button>
          </div>
        </div>
      </footer>

      {modalTab && (
        <CatalogModal
          initialTab={modalTab}
          games={allGames}
          onClose={() => setModalTab(null)}
          onAddGame={handleAddCustomGame}
          onRemoveCustomGame={handleRemoveCustomGame}
        />
      )}
    </div>
  );
}
