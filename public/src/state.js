/* Las partidas guardadas (hasta MAX_GAMES), en localStorage, y cuál es la partida abierta. */
import { MAX_GAMES, canAddGame } from './rules.js';

const STORE_KEY = 'quiero:partidas:v2';
const LEGACY_KEY = 'quiero:partida:v1'; // versión anterior: una sola partida

// Cada partida:
// { id, updatedAt, names:[a,b], limit:15|30, theme:'papel'|'madera', points:[a,b], wins:[a,b], winner:null|0|1 }
let store = load(); // { activeId, games: [] }

function isValid(g) {
  return !!g && Array.isArray(g.names) && g.names.length === 2 &&
    Array.isArray(g.points) && g.points.length === 2 &&
    Array.isArray(g.wins) && g.wins.length === 2 &&
    (g.limit === 15 || g.limit === 30) &&
    (g.theme === 'papel' || g.theme === 'madera');
}

function newId() {
  return Date.now().toString(36) + Math.random().toString(36).slice(2, 6);
}

// Deja a la partida con todos sus campos en orden.
function clean(g) {
  if (g.winner !== 0 && g.winner !== 1) g.winner = null;
  if (typeof g.id !== 'string' || !g.id) g.id = newId();
  if (typeof g.updatedAt !== 'number') g.updatedAt = Date.now();
  return g;
}

function load() {
  try {
    const raw = localStorage.getItem(STORE_KEY);
    if (raw) {
      const data = JSON.parse(raw);
      const games = (Array.isArray(data.games) ? data.games : []).filter(isValid).slice(0, MAX_GAMES).map(clean);
      const active = games.some((g) => g.id === data.activeId) ? data.activeId : null;
      return { activeId: active, games };
    }
    // primera vez con esta versión: se rescata la partida guardada antes
    const legacy = localStorage.getItem(LEGACY_KEY);
    if (legacy) {
      const old = JSON.parse(legacy);
      if (isValid(old)) {
        const game = clean(old);
        const migrated = { activeId: game.id, games: [game] };
        write(migrated);
        localStorage.removeItem(LEGACY_KEY);
        return migrated;
      }
    }
  } catch (e) {
    /* datos dañados o sin almacenamiento: se empieza de cero */
  }
  return { activeId: null, games: [] };
}

function write(data) {
  try {
    localStorage.setItem(STORE_KEY, JSON.stringify(data));
  } catch (e) {
    /* sin almacenamiento: las partidas siguen en memoria */
  }
}

function persist() {
  write(store);
}

// Todas las partidas, la más reciente primero.
export function getGames() {
  return store.games.slice().sort((a, b) => b.updatedAt - a.updatedAt);
}

// La partida abierta ahora (o null).
export function getGame() {
  return store.games.find((g) => g.id === store.activeId) || null;
}

export function setActive(id) {
  store.activeId = store.games.some((g) => g.id === id) ? id : null;
  persist();
}

// Guarda los cambios hechos sobre la partida abierta.
export function saveGame() {
  const game = getGame();
  if (game) game.updatedAt = Date.now();
  persist();
}

// Crea una partida nueva y la deja abierta. Devuelve null si ya hay MAX_GAMES.
export function addGame(config) {
  if (!canAddGame(store.games.length)) return null;
  const game = {
    id: newId(),
    updatedAt: Date.now(),
    names: config.names,
    limit: config.limit,
    theme: config.theme,
    points: [0, 0],
    wins: [0, 0],
    winner: null
  };
  store.games.push(game);
  store.activeId = game.id;
  persist();
  return game;
}

export function removeGame(id) {
  store.games = store.games.filter((g) => g.id !== id);
  if (store.activeId === id) store.activeId = null;
  persist();
}

// Borra `oldId` y crea en su lugar una partida nueva (para cuando ya hay MAX_GAMES).
export function replaceGame(oldId, config) {
  removeGame(oldId);
  return addGame(config);
}

// Borra la partida abierta.
export function clearGame() {
  const game = getGame();
  if (game) removeGame(game.id);
}
