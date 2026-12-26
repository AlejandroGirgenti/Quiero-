/* Textos con los que se describe una partida en las listas y los cuadros. */

const THEME_NAMES = { papel: 'Hoja rayada', madera: 'Madera' };

// "Los Pibes 17 – 11 Ellos"
export function gameTitle(game) {
  return game.names[0] + ' ' + game.points[0] + ' – ' + game.points[1] + ' ' + game.names[1];
}

// "A 30 · Hoja rayada"
export function gameMeta(game) {
  return 'A ' + game.limit + ' · ' + THEME_NAMES[game.theme];
}
