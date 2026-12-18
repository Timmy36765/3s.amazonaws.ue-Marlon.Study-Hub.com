const FAVORITES_KEY = 'recess_arcade_favorites';
const CUSTOM_GAMES_KEY = 'recess_arcade_custom_games';
const RECENTS_KEY = 'recess_arcade_recents';
const CATEGORIES = ['All', 'Arcade', 'Puzzle', 'Action', 'Strategy', 'Favorites'];

const state = {
  baseGames: [],
  customGames: readStorage(CUSTOM_GAMES_KEY, []),
  favorites: readStorage(FAVORITES_KEY, []),
  recents: readStorage(RECENTS_KEY, []),
  loading: true,
  loadError: '',
  activeCategory: 'All',
  searchQuery: '',
  activeGameId: null,
  theaterWide: false,
  reloadKey: 0,
  modalTab: null,
  copied: false,
  assetBase: '.',
};

function readStorage(key, fallback) {
  try {
    const raw = localStorage.getItem(key);
    return raw ? JSON.parse(raw) : fallback;
  } catch {
    return fallback;
  }
}

function writeStorage(key, val) {
  try {
    localStorage.setItem(key, JSON.stringify(val));
  } catch {
    // Ignore storage quota errors
  }
}

function escapeHtml(str) {
  return String(str ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

function resolveIframeSrc(src) {
  if (!src) return '';
  if (state.assetBase === './public' && src.startsWith('./games/')) {
    return `./public/games/${src.slice('./games/'.length)}`;
  }
  return src;
}

function getAllGames() {
  return [...state.baseGames, ...state.customGames];
}

function getActiveGame() {
  return getAllGames().find((g) => g.id === state.activeGameId) || null;
}

function getFeaturedGame() {
  const all = getAllGames();
  return all.find((g) => g.featured) || all[0] || null;
}

function getFilteredGames() {
  const q = state.searchQuery.trim().toLowerCase();
  return getAllGames().filter((game) => {
    if (state.activeCategory === 'Favorites' && !state.favorites.includes(game.id)) {
      return false;
    }
    if (
      state.activeCategory !== 'All' &&
      state.activeCategory !== 'Favorites' &&
      game.category.toLowerCase() !== state.activeCategory.toLowerCase()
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
}

function renderArtworkHtml(game) {
  if (game.thumbnail) {
    return `<img src="${escapeHtml(game.thumbnail)}" alt="${escapeHtml(game.title)} cover art" referrerpolicy="no-referrer" data-fallback-title="${escapeHtml(game.title)}" />`;
  }
  if (game.artworkType === 'memory') {
    return `
      <div class="artwork-fallback">
        <svg viewBox="0 0 320 180" style="width:100%;height:100%;max-width:250px;" aria-hidden="true">
          <rect x="28" y="20" width="60" height="60" rx="8" fill="#232f42" stroke="#334155" stroke-width="2" />
          <rect x="100" y="20" width="60" height="60" rx="8" fill="#1b2434" stroke="#f59e0b" stroke-width="2" />
          <path d="M130 36 L144 50 L130 64 L116 50 Z" fill="#f59e0b" />
          <rect x="172" y="20" width="60" height="60" rx="8" fill="#232f42" stroke="#334155" stroke-width="2" />
          <rect x="244" y="20" width="60" height="60" rx="8" fill="#14332a" stroke="#10b981" stroke-width="2" />
          <circle cx="274" cy="50" r="12" fill="#34d399" />
          <rect x="28" y="96" width="60" height="60" rx="8" fill="#14332a" stroke="#10b981" stroke-width="2" />
          <circle cx="58" cy="126" r="12" fill="#34d399" />
          <rect x="100" y="96" width="60" height="60" rx="8" fill="#232f42" stroke="#334155" stroke-width="2" />
          <rect x="172" y="96" width="60" height="60" rx="8" fill="#1b2434" stroke="#f59e0b" stroke-width="2" />
          <path d="M202 112 L216 126 L202 140 L188 126 Z" fill="#f59e0b" />
          <rect x="244" y="96" width="60" height="60" rx="8" fill="#232f42" stroke="#334155" stroke-width="2" />
        </svg>
      </div>`;
  }
  if (game.artworkType === 'tictactoe') {
    return `
      <div class="artwork-fallback">
        <svg viewBox="0 0 320 180" style="width:100%;height:100%;max-width:230px;" aria-hidden="true">
          <line x1="125" y1="22" x2="125" y2="158" stroke="#334155" stroke-width="4" stroke-linecap="round" />
          <line x1="195" y1="22" x2="195" y2="158" stroke="#334155" stroke-width="4" stroke-linecap="round" />
          <line x1="65" y1="68" x2="255" y2="68" stroke="#334155" stroke-width="4" stroke-linecap="round" />
          <line x1="65" y1="114" x2="255" y2="114" stroke="#334155" stroke-width="4" stroke-linecap="round" />
          <path d="M82 32 L106 56 M106 32 L82 56" stroke="#f59e0b" stroke-width="5" stroke-linecap="round" />
          <path d="M148 79 L172 103 M172 79 L148 103" stroke="#f59e0b" stroke-width="5" stroke-linecap="round" />
          <path d="M214 125 L238 149 M238 125 L214 149" stroke="#f59e0b" stroke-width="5" stroke-linecap="round" />
          <circle cx="226" cy="44" r="13" fill="none" stroke="#38bdf8" stroke-width="5" />
          <circle cx="94" cy="137" r="13" fill="none" stroke="#38bdf8" stroke-width="5" />
          <line x1="76" y1="26" x2="244" y2="154" stroke="#10b981" stroke-width="3" stroke-dasharray="6 6" />
        </svg>
      </div>`;
  }
  return `
    <div class="artwork-fallback">
      <svg viewBox="0 0 64 64" width="48" height="48" style="color:#f59e0b;margin-bottom:10px;" fill="none" aria-hidden="true">
        <rect x="8" y="16" width="48" height="32" rx="8" stroke="currentColor" stroke-width="2.5" />
        <path d="M20 26V38M14 32H26" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" />
        <circle cx="42" cy="29" r="2.5" fill="currentColor" />
        <circle cx="48" cy="35" r="2.5" fill="currentColor" />
      </svg>
      <span style="font-size:14px;font-weight:600;color:#e2e8f0;">${escapeHtml(game.title)}</span>
    </div>`;
}

const icons = {
  play: `<svg width="14" height="14" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><polygon points="6 3 20 12 6 21 6 3"/></svg>`,
  heart: (filled) =>
    `<svg width="15" height="15" viewBox="0 0 24 24" fill="${filled ? 'currentColor' : 'none'}" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M19 14c1.49-1.46 3-3.21 3-5.5A5.5 5.5 0 0 0 16.5 3c-1.76 0-3 .5-4.5 2-1.5-1.5-2.74-2-4.5-2A5.5 5.5 0 0 0 2 8.5c0 2.3 1.5 4.05 3 5.5l7 7Z"/></svg>`,
  back: `<svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="m12 19-7-7 7-7"/><path d="M19 12H5"/></svg>`,
  refresh: `<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M3 12a9 9 0 0 1 9-9 9.75 9.75 0 0 1 6.74 2.74L21 8"/><path d="M21 3v5h-5"/></svg>`,
  fullscreen: `<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M15 3h6v6"/><path d="M9 21H3v-6"/><path d="M21 3l-7 7"/><path d="M3 21l7-7"/></svg>`,
  search: `<svg class="search-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="11" cy="11" r="8"/><path d="m21 21-4.3-4.3"/></svg>`,
  code: `<svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="m18 16 4-4-4-4"/><path d="m6 8-4 4 4 4"/><path d="m14.5 4-5 16"/></svg>`,
  close: `<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M18 6 6 18"/><path d="m6 6 12 12"/></svg>`,
};

async function fetchGames() {
  state.loading = true;
  state.loadError = '';
  render();
  try {
    let res = await fetch('./games.json');
    if (res.ok) {
      state.assetBase = '.';
    } else {
      res = await fetch('./public/games.json');
      if (!res.ok) throw new Error(`Failed to load games.json (${res.status})`);
      state.assetBase = './public';
    }
    state.baseGames = await res.json();
  } catch (err) {
    state.loadError = err instanceof Error ? err.message : 'Unable to load games.json';
  } finally {
    state.loading = false;
    render();
  }
}

function selectGame(id) {
  state.activeGameId = id;
  state.reloadKey = 0;
  state.recents = [id, ...state.recents.filter((x) => x !== id)].slice(0, 6);
  writeStorage(RECENTS_KEY, state.recents);
  render();
  window.scrollTo({ top: 0, behavior: 'smooth' });
}

function toggleFavorite(id) {
  if (state.favorites.includes(id)) {
    state.favorites = state.favorites.filter((x) => x !== id);
  } else {
    state.favorites = [...state.favorites, id];
  }
  writeStorage(FAVORITES_KEY, state.favorites);
  render();
}

function renderPlayer(game) {
  const fav = state.favorites.includes(game.id);
  const others = getAllGames().filter((g) => g.id !== game.id).slice(0, 6);
  const iframeSrc = resolveIframeSrc(game.iframe.src);
  const ratioClass = game.iframe.aspectRatio === '16:9' ? 'ratio-16-9' : '';

  return `
    <section class="player-section" aria-label="Playing ${escapeHtml(game.title)}">
      <div class="player-container ${state.theaterWide ? 'wide' : ''}">
        <div class="player-header">
          <div class="player-title-group">
            <button type="button" class="btn-secondary" data-action="close-player">
              ${icons.back}
              <span>Catalog</span>
            </button>
            <div>
              <h1 class="player-title">${escapeHtml(game.title)}</h1>
              <div class="meta-line">
                <span>${escapeHtml(game.category)}</span>
                <span aria-hidden="true">·</span>
                <span>${escapeHtml(game.controls)}</span>
              </div>
            </div>
          </div>

          <div class="player-actions">
            <button type="button" class="btn-secondary ${fav ? 'saved' : ''}" data-action="toggle-fav" data-id="${escapeHtml(game.id)}">
              ${icons.heart(fav)}
              <span>${fav ? 'Saved' : 'Save'}</span>
            </button>
            <button type="button" class="btn-secondary" data-action="reload-frame">
              ${icons.refresh}
              <span>Restart</span>
            </button>
            <button type="button" class="btn-secondary" data-action="toggle-theater">
              <span>${state.theaterWide ? 'Standard' : 'Theater'}</span>
            </button>
            <button type="button" class="btn-primary" data-action="fullscreen">
              ${icons.fullscreen}
              <span>Fullscreen</span>
            </button>
          </div>
        </div>

        <div id="gameStage" class="iframe-frame ${ratioClass}">
          <iframe
            id="gameIframe"
            data-reload="${state.reloadKey}"
            title="${escapeHtml(game.iframe.title || game.title)}"
            src="${escapeHtml(iframeSrc)}"
            ${game.iframe.sandbox ? `sandbox="${escapeHtml(game.iframe.sandbox)}"` : ''}
            allow="${escapeHtml(game.iframe.allow || 'fullscreen')}"
          ></iframe>
        </div>

        <div class="player-footer">
          <p>${escapeHtml(game.description)}</p>
          <span class="font-mono">iframe src: ${escapeHtml(iframeSrc)}</span>
        </div>

        ${
          others.length
            ? `<div class="player-switch">
                <span class="recents-label">Switch game:</span>
                ${others
                  .map(
                    (o) =>
                      `<button type="button" class="recent-chip" data-action="select-game" data-id="${escapeHtml(o.id)}">${escapeHtml(o.title)}</button>`
                  )
                  .join('')}
              </div>`
            : ''
        }
      </div>
    </section>
  `;
}

function renderHero(featured) {
  if (!featured) return '';
  return `
    <section class="hero-section">
      <div class="container">
        <div class="hero-grid">
          <div class="hero-copy">
            <div class="meta-line hero-meta">
              <span class="hero-kicker">Featured Game</span>
              <span aria-hidden="true">·</span>
              <span>${escapeHtml(featured.category)}</span>
              <span aria-hidden="true">·</span>
              <span>Instant Iframe Play</span>
            </div>
            <h1 class="hero-title">${escapeHtml(featured.title)}</h1>
            <p class="hero-desc">${escapeHtml(featured.description)}</p>
            <div class="hero-actions">
              <button type="button" class="btn-primary" data-action="select-game" data-id="${escapeHtml(featured.id)}">
                ${icons.play}
                <span>Play Now</span>
              </button>
              <button type="button" class="btn-secondary" data-action="open-modal" data-tab="json">
                ${icons.code}
                <span>View games.json</span>
              </button>
            </div>
          </div>

          <button type="button" class="hero-media" data-action="select-game" data-id="${escapeHtml(featured.id)}" aria-label="Play ${escapeHtml(featured.title)}">
            ${renderArtworkHtml(featured)}
            <div class="hero-scrim">
              <div>
                <div class="scrim-label">Controls</div>
                <div class="scrim-value">${escapeHtml(featured.controls)}</div>
              </div>
              <span class="btn-primary btn-primary-sm">
                ${icons.play}
                <span>Launch</span>
              </span>
            </div>
          </button>
        </div>
      </div>
    </section>
  `;
}

function renderRecents() {
  const all = getAllGames();
  const list = state.recents
    .map((id) => all.find((g) => g.id === id))
    .filter(Boolean)
    .slice(0, 4);
  if (!list.length || getActiveGame()) return '';

  return `
    <section class="recents-strip">
      <div class="container">
        <div class="recents-row">
          <span class="recents-label">Recently Played</span>
          ${list
            .map(
              (g) => `
              <button type="button" class="recent-chip" data-action="select-game" data-id="${escapeHtml(g.id)}">
                <span style="color:#f59e0b;">${icons.play}</span>
                <span>${escapeHtml(g.title)}</span>
              </button>`
            )
            .join('')}
        </div>
      </div>
    </section>
  `;
}

function renderCatalog() {
  const filtered = getFilteredGames();
  const active = getActiveGame();

  let gridHtml = '';
  if (state.loading) {
    gridHtml = `<div class="empty-state"><p>Loading games from games.json...</p></div>`;
  } else if (state.loadError) {
    gridHtml = `
      <div class="empty-state">
        <h3>Unable to load games.json</h3>
        <p>${escapeHtml(state.loadError)}</p>
        <button type="button" class="btn-primary" data-action="retry-load">Retry</button>
      </div>`;
  } else if (getAllGames().length === 0) {
    gridHtml = `
      <div class="empty-state">
        <h3>No games added yet</h3>
        <p>Your catalog is empty. Add a game iframe URL or edit games.json to get started.</p>
        <div style="display:flex;flex-wrap:wrap;justify-content:center;gap:12px;">
          <button type="button" class="btn-primary" data-action="open-modal" data-tab="add">Add Game</button>
          <button type="button" class="btn-secondary" data-action="open-modal" data-tab="json">${icons.code}<span>View games.json</span></button>
        </div>
      </div>`;
  } else if (filtered.length === 0) {
    gridHtml = `
      <div class="empty-state">
        <h3>No matching games found</h3>
        <p>${
          state.activeCategory === 'Favorites'
            ? 'Save games with the heart icon to build your favorites list.'
            : 'Try clearing your search or switching to All categories.'
        }</p>
        <button type="button" class="btn-primary" data-action="clear-filters">Show All Games</button>
      </div>`;
  } else {
    gridHtml = `
      <div class="games-grid">
        ${filtered
          .map((game) => {
            const fav = state.favorites.includes(game.id);
            const isPlaying = active && active.id === game.id;
            return `
              <article class="game-card ${isPlaying ? 'playing' : ''}">
                <button type="button" class="card-thumb" data-action="select-game" data-id="${escapeHtml(game.id)}">
                  ${renderArtworkHtml(game)}
                  ${isPlaying ? `<div class="playing-badge">Currently Playing</div>` : ''}
                </button>
                <div class="card-body">
                  <div class="meta-line">
                    <span>${escapeHtml(game.category)}</span>
                    <span aria-hidden="true">·</span>
                    <span>${escapeHtml(game.controls)}</span>
                  </div>
                  <h3 class="card-title">
                    <button type="button" class="card-title-btn" data-action="select-game" data-id="${escapeHtml(game.id)}">${escapeHtml(game.title)}</button>
                  </h3>
                  <p class="card-desc">${escapeHtml(game.description)}</p>
                  <div class="card-footer">
                    <button type="button" class="btn-primary btn-primary-sm" data-action="select-game" data-id="${escapeHtml(game.id)}">
                      ${icons.play}
                      <span>${isPlaying ? 'Playing' : 'Play'}</span>
                    </button>
                    <button type="button" class="fav-btn ${fav ? 'active' : ''}" data-action="toggle-fav" data-id="${escapeHtml(game.id)}" aria-label="Save ${escapeHtml(game.title)}" aria-pressed="${fav}">
                      ${icons.heart(fav)}
                    </button>
                  </div>
                </div>
              </article>`;
          })
          .join('')}
      </div>`;
  }

  return `
    <section id="catalog" class="catalog-section">
      <div class="container">
        <div class="catalog-toolbar">
          <div>
            <h2 class="catalog-heading">Game Library</h2>
            <p class="catalog-count tabular-nums">${filtered.length} ${filtered.length === 1 ? 'game' : 'games'} loaded from JSON iframe catalog</p>
          </div>
          <div class="toolbar-controls">
            <div class="search-wrap">
              ${icons.search}
              <input id="searchInput" class="search-input" type="search" placeholder="Search games..." value="${escapeHtml(state.searchQuery)}" aria-label="Search games" />
            </div>
            <div class="filter-tabs" role="tablist" aria-label="Filter games by category">
              ${CATEGORIES.map(
                (cat) => `
                  <button type="button" role="tab" aria-selected="${state.activeCategory === cat}" class="filter-tab ${state.activeCategory === cat ? 'active' : ''}" data-action="set-category" data-cat="${cat}">
                    ${cat}
                  </button>`
              ).join('')}
            </div>
          </div>
        </div>
        ${gridHtml}
      </div>
    </section>
  `;
}

function renderModal() {
  if (!state.modalTab) return '';
  const all = getAllGames();
  const jsonString = JSON.stringify(
    all.map(({ isCustom, ...rest }) => rest),
    null,
    2
  );

  return `
    <div class="modal-backdrop" role="dialog" aria-modal="true" data-action="backdrop-close">
      <div class="modal-card">
        <div class="modal-head">
          <div class="filter-tabs">
            <button type="button" class="filter-tab ${state.modalTab === 'add' ? 'active' : ''}" data-action="switch-modal" data-tab="add">Add Iframe Game</button>
            <button type="button" class="filter-tab ${state.modalTab === 'json' ? 'active' : ''}" data-action="switch-modal" data-tab="json">games.json Catalog</button>
          </div>
          <button type="button" class="text-link-btn" data-action="close-modal" aria-label="Close dialog">${icons.close}</button>
        </div>

        ${
          state.modalTab === 'add'
            ? `<form id="addGameForm" class="modal-body">
                <div>
                  <h2 style="font-size:18px;font-weight:700;">Add Game Iframe</h2>
                  <p style="font-size:12px;color:#94a3b8;margin-top:4px;">Add any HTML5 game URL or paste an &lt;iframe&gt; snippet. Saved locally and ready to export to games.json.</p>
                </div>
                <div id="formError" class="error-banner" style="display:none;"></div>
                <div class="form-grid">
                  <div>
                    <label class="field-label" for="fTitle">Game Title</label>
                    <input id="fTitle" class="field-input" type="text" placeholder="e.g. Hexa Blast" required />
                  </div>
                  <div>
                    <label class="field-label" for="fCategory">Category</label>
                    <select id="fCategory" class="field-input">
                      <option value="Arcade">Arcade</option>
                      <option value="Puzzle">Puzzle</option>
                      <option value="Action">Action</option>
                      <option value="Strategy">Strategy</option>
                    </select>
                  </div>
                </div>
                <div>
                  <label class="field-label" for="fIframe">Iframe URL or &lt;iframe&gt; HTML</label>
                  <input id="fIframe" class="field-input font-mono" type="text" placeholder="https://example.com/game/" required />
                </div>
                <div class="form-grid">
                  <div>
                    <label class="field-label" for="fControls">Controls</label>
                    <input id="fControls" class="field-input" type="text" value="Keyboard / Mouse" />
                  </div>
                  <div>
                    <label class="field-label" for="fDesc">Short Description</label>
                    <input id="fDesc" class="field-input" type="text" placeholder="Optional summary" />
                  </div>
                </div>
                ${
                  state.customGames.length
                    ? `<div style="border-top:1px solid var(--border);padding-top:12px;">
                        <div style="font-size:12px;color:#94a3b8;margin-bottom:8px;">Custom added games (${state.customGames.length})</div>
                        <div class="custom-list">
                          ${state.customGames
                            .map(
                              (cg) => `
                              <div class="custom-item">
                                <span>${escapeHtml(cg.title)}</span>
                                <button type="button" class="text-link-btn" data-action="remove-custom" data-id="${escapeHtml(cg.id)}">Remove</button>
                              </div>`
                            )
                            .join('')}
                        </div>
                      </div>`
                    : ''
                }
                <div class="modal-actions">
                  <button type="button" class="btn-secondary" data-action="close-modal">Cancel</button>
                  <button type="submit" class="btn-primary">Add to Catalog</button>
                </div>
              </form>`
            : `<div class="modal-body">
                <div style="display:flex;flex-wrap:wrap;align-items:center;justify-content:space-between;gap:12px;">
                  <div>
                    <h2 style="font-size:18px;font-weight:700;">JSON Iframe Catalog</h2>
                    <p style="font-size:12px;color:#94a3b8;margin-top:2px;">Loaded from <span class="font-mono">games.json</span> — each entry defines an iframe embed.</p>
                  </div>
                  <div style="display:flex;gap:8px;">
                    <button type="button" class="btn-secondary" data-action="copy-json">${state.copied ? 'Copied' : 'Copy JSON'}</button>
                    <button type="button" class="btn-primary btn-primary-sm" data-action="download-json">Download games.json</button>
                  </div>
                </div>
                <pre class="json-pre">${escapeHtml(jsonString)}</pre>
              </div>`
        }
      </div>
    </div>
  `;
}

function render() {
  const root = document.getElementById('app');
  if (!root) return;

  const activeElId = document.activeElement?.id;
  const selStart = document.activeElement && 'selectionStart' in document.activeElement ? document.activeElement.selectionStart : null;

  const activeGame = getActiveGame();
  const featured = getFeaturedGame();

  root.innerHTML = `
    <header class="site-header">
      <div class="container header-inner">
        <a href="#top" class="brand-link" data-action="go-home">Marlon Study Hub</a>
        <nav class="nav-links" aria-label="Primary navigation">
          <a href="#catalog" class="nav-link ${state.activeCategory === 'All' && !activeGame ? 'active' : ''}" data-action="nav-cat" data-cat="All">All Games</a>
          <a href="#catalog" class="nav-link ${state.activeCategory === 'Arcade' ? 'active' : ''}" data-action="nav-cat" data-cat="Arcade">Arcade</a>
          <a href="#catalog" class="nav-link ${state.activeCategory === 'Puzzle' ? 'active' : ''}" data-action="nav-cat" data-cat="Puzzle">Puzzle</a>
          <a href="#catalog" class="nav-link ${state.activeCategory === 'Favorites' ? 'active' : ''}" data-action="nav-cat" data-cat="Favorites">Favorites</a>
        </nav>
        <button type="button" class="btn-primary btn-primary-sm" data-action="open-modal" data-tab="add">Add Game</button>
      </div>
    </header>

    <main class="main-content">
      ${activeGame ? renderPlayer(activeGame) : renderHero(featured)}
      ${renderRecents()}
      ${renderCatalog()}
    </main>

    <footer class="site-footer">
      <div class="container footer-inner">
        <p>Marlon Study Hub — HTML5 iframe games loaded from games.json</p>
        <div class="footer-actions">
          <button type="button" class="text-link-btn" data-action="open-modal" data-tab="json">Inspect games.json</button>
          <button type="button" class="text-link-btn" data-action="open-modal" data-tab="add">Add Iframe Game</button>
        </div>
      </div>
    </footer>

    ${renderModal()}
  `;

  // Wire image fallback handlers cleanly
  root.querySelectorAll('img[data-fallback-title]').forEach((img) => {
    img.addEventListener('error', () => {
      const box = document.createElement('div');
      box.className = 'artwork-fallback';
      box.textContent = img.getAttribute('data-fallback-title') || '';
      img.replaceWith(box);
    });
  });

  if (activeElId === 'searchInput') {
    const input = document.getElementById('searchInput');
    if (input) {
      input.focus();
      if (selStart !== null) input.setSelectionRange(selStart, selStart);
    }
  }
}

document.addEventListener('input', (e) => {
  if (e.target && e.target.id === 'searchInput') {
    state.searchQuery = e.target.value;
    render();
  }
});

document.addEventListener('submit', (e) => {
  if (!e.target || e.target.id !== 'addGameForm') return;
  e.preventDefault();
  const title = document.getElementById('fTitle').value.trim();
  const category = document.getElementById('fCategory').value;
  const raw = document.getElementById('fIframe').value.trim();
  const controls = document.getElementById('fControls').value.trim() || 'Keyboard / Mouse';
  const desc = document.getElementById('fDesc').value.trim();
  const errEl = document.getElementById('formError');

  let src = raw;
  if (raw.toLowerCase().includes('<iframe')) {
    const match = raw.match(/src=["']([^"']+)["']/i);
    if (!match || !match[1]) {
      errEl.textContent = 'Could not find a src attribute in the iframe HTML.';
      errEl.style.display = 'block';
      return;
    }
    src = match[1];
  }

  const slug = title.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '') || 'game';
  const newGame = {
    id: `${slug}-${Date.now().toString(36)}`,
    title,
    category,
    controls,
    description: desc || `Custom iframe game loaded from ${src}.`,
    artworkType: 'custom',
    isCustom: true,
    iframe: {
      src,
      title: `${title} Game`,
      allow: 'fullscreen',
      aspectRatio: '16:10',
    },
  };

  state.customGames = [...state.customGames, newGame];
  writeStorage(CUSTOM_GAMES_KEY, state.customGames);
  state.modalTab = null;
  selectGame(newGame.id);
});

document.addEventListener('click', async (e) => {
  const target = e.target.closest('[data-action]');
  if (!target) return;
  const action = target.getAttribute('data-action');

  if (action === 'backdrop-close' && e.target !== target) return;

  if (action === 'go-home') {
    e.preventDefault();
    state.activeGameId = null;
    state.activeCategory = 'All';
    render();
    window.scrollTo({ top: 0, behavior: 'smooth' });
  } else if (action === 'nav-cat') {
    e.preventDefault();
    state.activeCategory = target.getAttribute('data-cat') || 'All';
    state.activeGameId = null;
    render();
    document.getElementById('catalog')?.scrollIntoView({ behavior: 'smooth' });
  } else if (action === 'set-category') {
    state.activeCategory = target.getAttribute('data-cat') || 'All';
    render();
  } else if (action === 'select-game') {
    const id = target.getAttribute('data-id');
    if (id) selectGame(id);
  } else if (action === 'close-player') {
    state.activeGameId = null;
    render();
  } else if (action === 'toggle-fav') {
    const id = target.getAttribute('data-id');
    if (id) toggleFavorite(id);
  } else if (action === 'reload-frame') {
    const frame = document.getElementById('gameIframe');
    if (frame) {
      frame.src = frame.src;
      frame.focus();
    }
  } else if (action === 'toggle-theater') {
    state.theaterWide = !state.theaterWide;
    render();
  } else if (action === 'fullscreen') {
    const stage = document.getElementById('gameStage');
    if (stage) {
      try {
        if (document.fullscreenElement) await document.exitFullscreen();
        else await stage.requestFullscreen();
      } catch {
        // Ignore if blocked
      }
    }
  } else if (action === 'open-modal') {
    state.modalTab = target.getAttribute('data-tab') || 'add';
    render();
  } else if (action === 'switch-modal') {
    state.modalTab = target.getAttribute('data-tab') || 'add';
    render();
  } else if (action === 'close-modal' || action === 'backdrop-close') {
    state.modalTab = null;
    render();
  } else if (action === 'remove-custom') {
    const id = target.getAttribute('data-id');
    state.customGames = state.customGames.filter((g) => g.id !== id);
    writeStorage(CUSTOM_GAMES_KEY, state.customGames);
    if (state.activeGameId === id) state.activeGameId = null;
    render();
  } else if (action === 'clear-filters') {
    state.activeCategory = 'All';
    state.searchQuery = '';
    render();
  } else if (action === 'retry-load') {
    void fetchGames();
  } else if (action === 'copy-json') {
    const jsonString = JSON.stringify(
      getAllGames().map(({ isCustom, ...rest }) => rest),
      null,
      2
    );
    try {
      await navigator.clipboard.writeText(jsonString);
      state.copied = true;
      render();
      setTimeout(() => {
        state.copied = false;
        render();
      }, 1800);
    } catch {
      // Ignore clipboard errors
    }
  } else if (action === 'download-json') {
    const jsonString = JSON.stringify(
      getAllGames().map(({ isCustom, ...rest }) => rest),
      null,
      2
    );
    const blob = new Blob([jsonString], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'games.json';
    a.click();
    URL.revokeObjectURL(url);
  }
});

void fetchGames();
