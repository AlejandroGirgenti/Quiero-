/* Navegación entre pantallas con el hash de la dirección (#inicio, #partida, ...). */
import { $, qsa } from './dom.js';

const ROUTES = { '': 'home', inicio: 'home', nueva: 'setup', partida: 'game', valores: 'values', senas: 'senas', partidas: 'list' };
const DEFAULT_COLOR = '#E7EFE3';

// Cada pantalla se registra con: render(), guard() opcional, color() opcional, focusTitle.
const screens = {};
let navDepth = 0;
const metaTheme = document.querySelector('meta[name="theme-color"]');

export function registerScreen(name, options) {
  screens[name] = options || {};
}

export function go(hash, replace) {
  if (replace) { location.replace(hash); return; }
  navDepth++;
  location.hash = hash;
}

export function goBack() {
  if (navDepth > 0) { navDepth--; history.back(); }
  else location.hash = '#inicio';
}

function route() {
  const name = ROUTES[location.hash.replace(/^#/, '')] || 'home';
  const screen = screens[name] || {};
  if (screen.guard && !screen.guard()) { location.replace('#inicio'); return; }
  show(name, screen);
}

function show(name, screen) {
  qsa('.screen').forEach((s) => s.classList.toggle('active', s.id === 'screen-' + name));
  const section = $('screen-' + name);
  document.title = section.getAttribute('data-title') || 'Quiero!';
  if (screen.render) screen.render();
  if (metaTheme) metaTheme.setAttribute('content', screen.color ? screen.color() : DEFAULT_COLOR);
  window.scrollTo(0, 0);
  const title = section.querySelector('h1');
  if (title && screen.focusTitle !== false) { try { title.focus({ preventScroll: true }); } catch (e) { /* sin foco */ } }
}

export function startRouter() {
  window.addEventListener('hashchange', route);
  route();
}
