/* Pantalla del contador, cuadro del ganador, menú y confirmaciones. */
import { $, qsa } from '../dom.js';
import { getGame, saveGame, clearGame } from '../state.js';
import { go } from '../router.js';
import { marksSVG } from '../marks.js';
import { LIMITS, checkLimit } from '../rules.js';

const WOOD_COLOR = '#5F3C23';
const PAPER_COLOR = '#F7F4E8';

function plural(n) {
  return n + (n === 1 ? ' ganada' : ' ganadas');
}

export const gameScreen = {
  render: renderGame,
  guard: () => !!getGame(),
  color: () => (getGame().theme === 'madera' ? WOOD_COLOR : PAPER_COLOR),
  focusTitle: false
};

function renderGame() {
  const game = getGame();
  const screen = $('screen-game');
  screen.setAttribute('data-theme', game.theme);
  $('g-limit-text').textContent = 'A ' + game.limit + ' puntos';
  $('g-limit').setAttribute('aria-label', 'A ' + game.limit + ' puntos. Tocá para cambiar');

  qsa('.g-col', screen).forEach((col) => {
    const i = +col.getAttribute('data-team');
    const name = game.names[i];
    const p = game.points[i];
    col.querySelector('.g-name').textContent = name;
    col.querySelector('.g-score').textContent = p + ' / ' + game.limit;
    col.querySelector('.pill').textContent = plural(game.wins[i]);
    col.querySelector('.plus').setAttribute('aria-label', 'Sumar un punto a ' + name);
    col.querySelector('.minus').setAttribute('aria-label', 'Restar un punto a ' + name);

    const marks = col.querySelector('.marks');
    marks.innerHTML = marksSVG(p, game.theme);
    const malas = Math.min(p, 15);
    const buenas = Math.max(0, p - 15);
    marks.setAttribute('aria-label',
      name + ': ' + p + (p === 1 ? ' punto' : ' puntos') + (p ? ' (' + malas + ' malas y ' + buenas + ' buenas)' : ''));
  });

  if (game.winner !== null) openWin();
  else if ($('dlg-win').open) $('dlg-win').close();
}

// Suma o resta un punto; al llegar al límite, ese equipo gana y suma una partida.
function change(team, delta) {
  const game = getGame();
  if (!game || game.winner !== null) return;
  const p = Math.max(0, Math.min(game.limit, game.points[team] + delta));
  if (p === game.points[team]) return;
  game.points[team] = p;
  if (p >= game.limit) { game.winner = team; game.wins[team] += 1; }
  saveGame();
  renderGame();
}

function openWin() {
  const game = getGame();
  const w = game.winner;
  const o = 1 - w;
  $('win-name').textContent = game.names[w];
  $('win-score').textContent = game.points[w] + ' a ' + game.points[o];
  $('ws-name-0').textContent = game.names[0];
  $('ws-name-1').textContent = game.names[1];
  $('ws-num-0').textContent = game.wins[0];
  $('ws-num-1').textContent = game.wins[1];
  if (!$('dlg-win').open) $('dlg-win').showModal();
}

// Vuelve los puntos a 0. Las partidas ganadas no se tocan.
function clearPoints() {
  const game = getGame();
  game.points = [0, 0];
  game.winner = null;
  saveGame();
  renderGame();
}

function rematch() {
  $('dlg-win').close();
  clearPoints();
}

function resetGame() {
  $('dlg-reset').close();
  clearPoints();
}

// Muestra los límites posibles; el que ya no se puede elegir queda bloqueado y se explica por qué.
function renderLimitDialog() {
  const game = getGame();
  const note = $('limit-note');
  let blocked = '';
  qsa('[data-set-limit]').forEach((button) => {
    const limit = +button.getAttribute('data-set-limit');
    const check = checkLimit(game, limit);
    button.disabled = !check.ok;
    button.setAttribute('aria-pressed', String(limit === game.limit));
    if (!check.ok) blocked = check.reason;
  });
  note.textContent = blocked || 'Los puntos y las partidas ganadas no cambian.';
  note.classList.toggle('warn', !!blocked);
}

function setLimit(limit) {
  const game = getGame();
  if (!LIMITS.includes(limit) || !checkLimit(game, limit).ok) return;
  game.limit = limit;
  saveGame();
  $('dlg-limit').close();
  renderGame();
}

export function initGame() {
  $('g-limit').addEventListener('click', () => {
    renderLimitDialog();
    $('dlg-limit').showModal();
  });
  $('dlg-limit').addEventListener('click', (e) => {
    const button = e.target.closest('[data-set-limit]');
    if (button && !button.disabled) setLimit(+button.getAttribute('data-set-limit'));
  });

  $('screen-game').addEventListener('click', (e) => {
    const button = e.target.closest('button');
    if (!button) return;
    const isPlus = button.classList.contains('plus');
    if (isPlus || button.classList.contains('minus')) {
      change(+button.closest('.g-col').getAttribute('data-team'), isPlus ? 1 : -1);
    }
  });

  $('reset-yes').addEventListener('click', resetGame);
  $('win-rematch').addEventListener('click', rematch);
  $('win-new').addEventListener('click', () => {
    $('dlg-win').close();
    clearGame();
    go('#nueva', true);
  });
  // el cuadro de ganador no se cierra con Esc: hay que elegir una opción
  $('dlg-win').addEventListener('cancel', (e) => e.preventDefault());

  // menú de opciones
  const menu = $('dlg-menu');
  $('btn-menu').addEventListener('click', () => menu.showModal());
  menu.addEventListener('click', (e) => {
    const r = menu.getBoundingClientRect(); // toque fuera del panel
    if (e.clientX < r.left || e.clientX > r.right || e.clientY < r.top || e.clientY > r.bottom) { menu.close(); return; }
    const option = e.target.closest('.opt');
    if (!option) return;
    const action = option.getAttribute('data-act');
    menu.close();
    if (action === 'values') go('#valores');
    if (action === 'new') go('#nueva');
    if (action === 'reset') $('dlg-reset').showModal();
  });
}
