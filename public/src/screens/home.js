/* Pantalla de inicio. */
import { $ } from '../dom.js';
import { getGame } from '../state.js';

export function renderHome() {
  const game = getGame();
  const button = $('btn-continue');
  button.hidden = !game;
  if (game) {
    $('continue-sub').textContent =
      game.names[0] + ' ' + game.points[0] + ' – ' + game.points[1] + ' ' + game.names[1] + ' · a ' + game.limit;
  }
}
