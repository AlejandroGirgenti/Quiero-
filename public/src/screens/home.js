/* Pantalla de inicio. */
import { $ } from '../dom.js';
import { getGames, setActive } from '../state.js';

// Con una partida guardada: "Continuar partida". Con dos o más: "Partidas en curso".
export function renderHome() {
  const games = getGames();
  $('btn-continue').hidden = games.length !== 1;
  $('btn-ongoing').hidden = games.length < 2;

  if (games.length === 1) {
    const game = games[0];
    $('continue-sub').textContent =
      game.names[0] + ' ' + game.points[0] + ' – ' + game.points[1] + ' ' + game.names[1] + ' · a ' + game.limit;
  }
  if (games.length >= 2) {
    $('ongoing-count').textContent = games.length;
    $('btn-ongoing').setAttribute('aria-label', 'Partidas en curso: ' + games.length + ' guardadas');
  }
}

export function initHome() {
  // el botón es un enlace a #partida: antes de navegar se elige la única partida guardada
  $('btn-continue').addEventListener('click', () => {
    const games = getGames();
    if (games[0]) setActive(games[0].id);
  });
}
