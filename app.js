/*
  Project: ROM Library Catalog
  Author: Hiran Borba
  Date: Nov 11, 2025
  Release version: 1.0.0
*/

// Fallback data keeps the app usable even if the local JSON file cannot be fetched.
const FALLBACK_GAMES = [
  {
    id: 1,
    title: "Chrono Trigger",
    platform: "SNES",
    genre: "RPG",
    year: 1995,
    publisher: "Square",
    status: "Completed",
    favorite: true
  },
  {
    id: 2,
    title: "Sonic the Hedgehog 2",
    platform: "Genesis",
    genre: "Platformer",
    year: 1992,
    publisher: "Sega",
    status: "Backlog",
    favorite: false
  },
  {
    id: 3,
    title: "The Legend of Zelda: The Minish Cap",
    platform: "Game Boy Advance",
    genre: "Action Adventure",
    year: 2004,
    publisher: "Nintendo",
    status: "Playing",
    favorite: true
  },
  {
    id: 4,
    title: "Metal Slug X",
    platform: "Neo Geo",
    genre: "Run and Gun",
    year: 1999,
    publisher: "SNK",
    status: "Backlog",
    favorite: false
  },
  {
    id: 5,
    title: "Castlevania: Symphony of the Night",
    platform: "PlayStation",
    genre: "Action RPG",
    year: 1997,
    publisher: "Konami",
    status: "Completed",
    favorite: true
  },
  {
    id: 6,
    title: "Mario Kart DS",
    platform: "Nintendo DS",
    genre: "Racing",
    year: 2005,
    publisher: "Nintendo",
    status: "Backlog",
    favorite: false
  },
  {
    id: 7,
    title: "Pokemon Emerald",
    platform: "Game Boy Advance",
    genre: "RPG",
    year: 2004,
    publisher: "Nintendo",
    status: "Playing",
    favorite: true
  },
  {
    id: 8,
    title: "Street Fighter III: 3rd Strike",
    platform: "Arcade",
    genre: "Fighting",
    year: 1999,
    publisher: "Capcom",
    status: "Backlog",
    favorite: false
  }
];

const state = {
  games: [],
  filters: {
    searchTerm: "",
    platform: "all",
    favoritesOnly: false
  }
};

const elements = {
  searchInput: document.querySelector("#search-input"),
  platformFilter: document.querySelector("#platform-filter"),
  favoritesOnly: document.querySelector("#favorites-only"),
  exportButton: document.querySelector("#export-button"),
  importInput: document.querySelector("#import-input"),
  gameList: document.querySelector("#game-list"),
  resultsLabel: document.querySelector("#results-label"),
  visibleCount: document.querySelector("#visible-count"),
  totalCount: document.querySelector("#total-count"),
  favoriteCount: document.querySelector("#favorite-count"),
  platformCount: document.querySelector("#platform-count")
};

document.addEventListener("DOMContentLoaded", initializeApp);

async function initializeApp() {
  bindEvents();
  state.games = await loadLibraryData();
  refreshUI();
}

function bindEvents() {
  elements.searchInput.addEventListener("input", handleSearchInput);
  elements.platformFilter.addEventListener("change", handlePlatformChange);
  elements.favoritesOnly.addEventListener("change", handleFavoritesToggle);
  elements.exportButton.addEventListener("click", exportLibrary);
  elements.importInput.addEventListener("change", importLibrary);
  elements.gameList.addEventListener("click", handleFavoriteButtonClick);
}

async function loadLibraryData() {
  try {
    const response = await fetch("./data.json");

    if (!response.ok) {
      throw new Error(`Unable to load data.json: ${response.status}`);
    }

    const payload = await response.json();
    const incomingGames = Array.isArray(payload.games) ? payload.games : payload;
    return sanitizeGames(incomingGames);
  } catch (error) {
    console.warn("Falling back to bundled sample data.", error);
    return sanitizeGames(FALLBACK_GAMES);
  }
}

function sanitizeGames(games) {
  if (!Array.isArray(games)) {
    return [];
  }

  // Normalizing imported data prevents broken rendering and preserves export compatibility.
  return games.map((game, index) => ({
    id: Number.isFinite(Number(game.id)) ? Number(game.id) : index + 1,
    title: String(game.title || "Untitled Game"),
    platform: String(game.platform || "Unknown Platform"),
    genre: String(game.genre || "Unknown Genre"),
    year: Number.isFinite(Number(game.year)) ? Number(game.year) : "N/A",
    publisher: String(game.publisher || "Unknown Publisher"),
    status: String(game.status || "Backlog"),
    favorite: Boolean(game.favorite)
  }));
}

function handleSearchInput(event) {
  state.filters.searchTerm = event.target.value.trim().toLowerCase();
  refreshUI();
}

function handlePlatformChange(event) {
  state.filters.platform = event.target.value;
  refreshUI();
}

function handleFavoritesToggle(event) {
  state.filters.favoritesOnly = event.target.checked;
  refreshUI();
}

function handleFavoriteButtonClick(event) {
  const favoriteButton = event.target.closest("[data-action='toggle-favorite']");

  if (!favoriteButton) {
    return;
  }

  const gameId = Number(favoriteButton.dataset.gameId);
  const targetGame = state.games.find((game) => game.id === gameId);

  if (!targetGame) {
    return;
  }

  targetGame.favorite = !targetGame.favorite;
  refreshUI();
}

function refreshUI() {
  renderPlatformFilter();
  const filteredGames = getFilteredGames();
  renderStats(filteredGames);
  renderGameList(filteredGames);
}

function getFilteredGames() {
  const searchTerm = state.filters.searchTerm;

  return state.games.filter((game) => {
    const matchesSearch =
      searchTerm.length === 0 ||
      [game.title, game.platform, game.genre, game.publisher]
        .join(" ")
        .toLowerCase()
        .includes(searchTerm);

    const matchesPlatform =
      state.filters.platform === "all" || game.platform === state.filters.platform;

    const matchesFavorite = !state.filters.favoritesOnly || game.favorite;

    return matchesSearch && matchesPlatform && matchesFavorite;
  });
}

function renderPlatformFilter() {
  const selectedPlatform = state.filters.platform;
  const uniquePlatforms = Array.from(
    new Set(state.games.map((game) => game.platform).filter(Boolean))
  ).sort((left, right) => left.localeCompare(right));

  const optionsMarkup = [
    '<option value="all">All Platforms</option>',
    ...uniquePlatforms.map(
      (platform) => `<option value="${escapeHtml(platform)}">${escapeHtml(platform)}</option>`
    )
  ].join("");

  elements.platformFilter.innerHTML = optionsMarkup;

  // Reset to "all" if imported data removed the previously selected platform.
  if (selectedPlatform !== "all" && !uniquePlatforms.includes(selectedPlatform)) {
    state.filters.platform = "all";
  }

  elements.platformFilter.value = state.filters.platform;
}

function renderStats(filteredGames) {
  const favoriteCount = state.games.filter((game) => game.favorite).length;
  const uniquePlatforms = new Set(state.games.map((game) => game.platform));

  elements.visibleCount.textContent = String(filteredGames.length);
  elements.totalCount.textContent = String(state.games.length);
  elements.favoriteCount.textContent = String(favoriteCount);
  elements.platformCount.textContent = String(uniquePlatforms.size);
}

function renderGameList(filteredGames) {
  const countLabel =
    filteredGames.length === 1
      ? "1 matching game"
      : `${filteredGames.length} matching games`;
  elements.resultsLabel.textContent = countLabel;

  if (filteredGames.length === 0) {
    elements.gameList.innerHTML = `
      <div class="empty-state">
        <h3>No matches found</h3>
        <p>Try a broader search term or clear one of the active filters.</p>
      </div>
    `;
    return;
  }

  elements.gameList.innerHTML = filteredGames
    .map(
      (game) => `
        <article class="game-card">
          <div class="game-topline">
            <div>
              <h3 class="game-title">${escapeHtml(game.title)}</h3>
              <p class="game-meta">${escapeHtml(game.publisher)} • ${escapeHtml(String(game.year))}</p>
            </div>
            <button
              class="favorite-button ${game.favorite ? "is-active" : ""}"
              type="button"
              data-action="toggle-favorite"
              data-game-id="${game.id}"
              aria-label="${game.favorite ? "Remove from favorites" : "Add to favorites"}"
              title="${game.favorite ? "Favorite" : "Mark as favorite"}"
            >
              ★
            </button>
          </div>
          <div class="game-tags">
            <span class="tag tag-platform">${escapeHtml(game.platform)}</span>
            <span class="tag tag-genre">${escapeHtml(game.genre)}</span>
            <span class="tag tag-status">${escapeHtml(game.status)}</span>
          </div>
        </article>
      `
    )
    .join("");
}

function exportLibrary() {
  const exportPayload = {
    meta: {
      project: "ROM Library Catalog",
      author: "Hiran Borba",
      date: "Nov 11, 2025",
      version: "1.0.0",
      disclaimer: "Metadata only. No ROM files are distributed."
    },
    games: state.games
  };

  const file = new Blob([JSON.stringify(exportPayload, null, 2)], {
    type: "application/json"
  });
  const downloadUrl = URL.createObjectURL(file);
  const link = document.createElement("a");

  link.href = downloadUrl;
  link.download = "rom-library-catalog.json";
  document.body.append(link);
  link.click();
  link.remove();
  URL.revokeObjectURL(downloadUrl);
}

function importLibrary(event) {
  const [file] = event.target.files || [];

  if (!file) {
    return;
  }

  const reader = new FileReader();

  reader.addEventListener("load", () => {
    try {
      const payload = JSON.parse(String(reader.result));
      const importedGames = Array.isArray(payload.games) ? payload.games : payload;
      const sanitizedGames = sanitizeGames(importedGames);

      if (sanitizedGames.length === 0) {
        throw new Error("No valid game entries were found.");
      }

      state.games = sanitizedGames;
      refreshUI();
    } catch (error) {
      window.alert("Import failed. Please use a valid JSON file with game metadata.");
      console.error("Import failed.", error);
    } finally {
      // Resetting the input allows importing the same file again if needed.
      event.target.value = "";
    }
  });

  reader.readAsText(file);
}

function escapeHtml(value) {
  return String(value)
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;")
    .replaceAll("'", "&#39;");
}
