/* Pantalla de partidas en curso: entrar a una o eliminarla. */
import { $, el } from '../dom.js';
import { getGames, setActive, removeGame } from '../state.js';
import { MAX_GAMES } from '../rules.js';
import { gameTitle, gameMeta } from '../format.js';
import { go } from '../router.js';

const SQUARE_ICON = '<svg width="26" height="26" viewBox="0 0 52 52" fill="none" stroke="currentColor" stroke-width="5" stroke-linecap="round" aria-hidden="true"><path d="M8 8H44M44 8V44M44 44H8M8 44V8M8 44L44 8"/></svg>';
const TRASH_ICON = '<svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M4 7h16M10 11v6M14 11v6M6 7l1 13h10l1-13M9 7V4h6v3"/></svg>';

let pendingDeleteId = null;

export function renderList() {
  const games = getGames();
  const isEmpty = games.length === 0;
  $('list-empty').hidden = !isEmpty;
  $('list-content').hidden = isEmpty;
  if (isEmpty) return;

  $('list-count').textContent = games.length + ' de ' + MAX_GAMES + ' partidas guardadas';
  const pips = $('list-pips');
  pips.setAttribute('aria-label', games.length + ' de ' + MAX_GAMES + ' lugares ocupados');
  pips.textContent = '';
  for (let i = 0; i < MAX_GAMES; i++) pips.appendChild(el('span', 'pip' + (i < games.length ? ' on' : '')));

  const list = $('games-list');
  list.textContent = '';
  games.forEach((game) => list.appendChild(buildCard(game)));
}

function buildCard(game) {
  const card = el('div', 'game-card');

  const open = el('button', 'game-open');
  open.type = 'button';
  open.setAttribute('aria-label', 'Seguir la partida: ' + gameTitle(game) + '. ' + gameMeta(game));
  const swatch = el('span', 'swatch ' + game.theme);
  swatch.setAttribute('aria-hidden', 'true');
  swatch.innerHTML = SQUARE_ICON;
  const info = el('span', 'game-info');
  [0, 1].forEach((i) => {
    const line = el('span', 'game-line');
    line.appendChild(el('span', 'gl-name', game.names[i]));
    line.appendChild(el('span', 'gl-score', game.points[i]));
    info.appendChild(line);
  });
  info.appendChild(el('span', 'game-meta', gameMeta(game)));
  open.appendChild(swatch);
  open.appendChild(info);
  open.addEventListener('click', () => {
    setActive(game.id);
    go('#partida');
  });

  const del = el('button', 'game-del');
  del.type = 'button';
  del.setAttribute('aria-label', 'Eliminar la partida: ' + gameTitle(game));
  del.innerHTML = TRASH_ICON;
  del.addEventListener('click', () => askDelete(game));

  card.appendChild(open);
  card.appendChild(del);
  return card;
}

function askDelete(game) {
  pendingDeleteId = game.id;
  $('delete-name').textContent = gameTitle(game);
  $('delete-meta').textContent = gameMeta(game);
  $('dlg-delete').showModal();
}

export function initList() {
  $('delete-yes').addEventListener('click', () => {
    $('dlg-delete').close();
    if (pendingDeleteId) removeGame(pendingDeleteId);
    pendingDeleteId = null;
    renderList(); // al borrar la última se muestra "Sin partidas en curso"
  });
}
