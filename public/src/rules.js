/* Reglas de la partida que no dependen de la pantalla. */

export const LIMITS = [15, 30];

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
