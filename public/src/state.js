/* La partida guardada. Hay una sola, en localStorage. */

const STORE_KEY = 'quiero:partida:v1';

// { v, names:[a,b], limit:15|30, theme:'papel'|'madera', points:[a,b], wins:[a,b], winner:null|0|1 }
let current = load();

function load() {
  try {
    const raw = localStorage.getItem(STORE_KEY);
    if (!raw) return null;
    const g = JSON.parse(raw);
    const ok = g && Array.isArray(g.names) && g.names.length === 2 &&
      Array.isArray(g.points) && g.points.length === 2 &&
      Array.isArray(g.wins) && g.wins.length === 2 &&
      (g.limit === 15 || g.limit === 30) &&
      (g.theme === 'papel' || g.theme === 'madera');
    if (!ok) return null;
    if (g.winner !== 0 && g.winner !== 1) g.winner = null;
    return g;
  } catch (e) {
    return null;
  }
}

export function getGame() {
  return current;
}

// Guarda los cambios hechos sobre la partida actual.
export function saveGame() {
  try {
    if (current) localStorage.setItem(STORE_KEY, JSON.stringify(current));
    else localStorage.removeItem(STORE_KEY);
  } catch (e) {
    /* sin almacenamiento: la partida sigue en memoria */
  }
}

// Reemplaza la partida guardada por otra.
export function setGame(game) {
  current = game;
  saveGame();
}

export function clearGame() {
  setGame(null);
}
