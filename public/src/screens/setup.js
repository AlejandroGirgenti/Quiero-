/* Pantalla de nueva partida: nombres, puntos y tema. */
import { $, qsa } from '../dom.js';
import { DEFAULT_NAMES } from '../data.js';
import { getGame, setGame } from '../state.js';
import { go } from '../router.js';
import { previewSVG } from '../marks.js';

let config = { limit: 30, theme: 'papel' };
let pendingConfig = null; // lo que se va a crear si el usuario confirma que borra la partida guardada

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
  setGame({ v: 1, names: c.names, limit: c.limit, theme: c.theme, points: [0, 0], wins: [0, 0], winner: null });
  go('#partida', true);
}

function startPressed() {
  const c = readConfig();
  if (getGame()) { pendingConfig = c; $('dlg-new').showModal(); }
  else begin(c);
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
  $('new-yes').addEventListener('click', () => {
    $('dlg-new').close();
    begin(pendingConfig || readConfig());
  });
}
