/* Reglas de la partida que no dependen de la pantalla. */

export const LIMITS = [15, 30];
export const MAX_GAMES = 4; // partidas guardadas a la vez

export function canAddGame(count) {
  return count < MAX_GAMES;
}

// ¿Se puede cambiar el límite de la partida a `limit`?
// No, si algún equipo ya llegó o pasó ese límite: la partida terminaría de golpe.
// Devuelve { ok: true } o { ok: false, reason: 'texto para mostrar' }.
export function checkLimit(game, limit) {
  if (limit === game.limit) return { ok: true };
  if (game.winner !== null) return { ok: false, reason: 'La partida ya terminó.' };
  const lead = game.points[0] >= game.points[1] ? 0 : 1;
  if (game.points[lead] >= limit) {
    return {
      ok: false,
      reason: 'No se puede pasar a ' + limit + ': el puntaje de ' + game.names[lead] + ' ya es ' + game.points[lead] + '.'
    };
  }
  return { ok: true };
}
