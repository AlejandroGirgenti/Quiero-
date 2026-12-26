/* Pantalla de nueva partida: nombres, puntos y tema. */
import { $, el, qsa } from '../dom.js';
import { DEFAULT_NAMES } from '../data.js';
import { getGames, addGame, replaceGame } from '../state.js';
import { canAddGame } from '../rules.js';
import { gameTitle, gameMeta } from '../format.js';
import { go } from '../router.js';
import { previewSVG } from '../marks.js';

let config = { limit: 30, theme: 'papel' };
let pendingConfig = null; // la partida a crear cuando se elige cuál reemplazar

export function renderSetup() {
  $('name-0').value = DEFAULT_NAMES[0];
  $('name-1').value = DEFAULT_NAMES[1];
  config = { limit: 30, theme: 'papel' };
  syncOptions();
}

function syncOptions() {
  qsa('[data-limit]').forEach((b) => {
    b.setAttribute('aria-pressed', String(+b.getAttribute('data-limit') === config.limit));
  });
  qsa('[data-theme-pick]').forEach((b) => {
    b.setAttribute('aria-pressed', String(b.getAttribute('data-theme-pick') === config.theme));
  });
}

function readConfig() {
  return {
    names: [$('name-0').value.trim() || DEFAULT_NAMES[0], $('name-1').value.trim() || DEFAULT_NAMES[1]],
    limit: config.limit,
    theme: config.theme
  };
}

function begin(c) {
  if (!addGame(c)) return;
  go('#partida', true);
}

function startPressed() {
  const c = readConfig();
  if (canAddGame(getGames().length)) begin(c);
  else openReplace(c);
}

// Ya hay el máximo de partidas: se elige cuál reemplazar (por defecto, la que hace más que no se juega).
function openReplace(c) {
  pendingConfig = c;
  const games = getGames();
  const list = $('replace-list');
  list.textContent = '';
  games.forEach((game, i) => {
    const row = el('label', 'op');
    const radio = el('input');
    radio.type = 'radio';
    radio.name = 'reemplazo';
    radio.value = game.id;
    radio.checked = i === games.length - 1;
    const text = el('span', 'op-text');
    text.appendChild(el('span', 'op-name', gameTitle(game)));
    text.appendChild(el('span', 'op-meta', gameMeta(game)));
    row.appendChild(radio);
    row.appendChild(text);
    list.appendChild(row);
  });
  $('dlg-replace').showModal();
}

export function initSetup() {
  $('prev-papel').innerHTML = previewSVG('papel');
  $('prev-madera').innerHTML = previewSVG('madera');

  $('screen-setup').addEventListener('click', (e) => {
    const button = e.target.closest('button');
    if (!button) return;
    if (button.hasAttribute('data-limit')) { config.limit = +button.getAttribute('data-limit'); syncOptions(); }
    if (button.hasAttribute('data-theme-pick')) { config.theme = button.getAttribute('data-theme-pick'); syncOptions(); }
  });

  // al tocar un nombre se selecciona todo, así se reemplaza de una
  ['name-0', 'name-1'].forEach((id) => {
    $(id).addEventListener('focus', function () { setTimeout(() => this.select(), 0); });
  });

  $('btn-start').addEventListener('click', startPressed);
  $('replace-yes').addEventListener('click', () => {
    const chosen = document.querySelector('#replace-list input:checked');
    if (!chosen || !pendingConfig) return;
    $('dlg-replace').close();
    if (replaceGame(chosen.value, pendingConfig)) go('#partida', true);
  });
}
