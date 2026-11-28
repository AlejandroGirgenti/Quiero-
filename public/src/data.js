/* Datos fijos del truco: valores, tantos y señas. */

export const DEFAULT_NAMES = ['Nosotros', 'Ellos'];

// De la carta más fuerte a la más débil: [nombre, aclaración]
export const CARTAS = [
  ['As de espadas', 'El macho'],
  ['As de bastos', 'La hembra'],
  ['7 de espadas', ''],
  ['7 de oros', ''],
  ['Los 3', 'De cualquier palo'],
  ['Los 2', 'De cualquier palo'],
  ['Ases falsos', 'As de copas y de oros'],
  ['Los 12', 'De cualquier palo'],
  ['Los 11', 'De cualquier palo'],
  ['Los 10', 'De cualquier palo'],
  ['Sietes falsos', '7 de copas y de bastos'],
  ['Los 6', 'De cualquier palo'],
  ['Los 5', 'De cualquier palo'],
  ['Los 4', 'La más baja']
];

export const FALTA = 'Falta';

// [canto, si se quiere, si no se quiere]
export const ENVIDO = [
  ['Envido', '2', '1'],
  ['Real envido', '3', '1'],
  ['Falta envido', FALTA, '1'],
  ['Envido, envido', '4', '2'],
  ['Envido y real envido', '5', '2'],
  ['Envido y falta envido', FALTA, '2'],
  ['Real envido y falta envido', FALTA, '3'],
  ['Envido, envido y falta envido', FALTA, '4'],
  ['Envido, envido y real envido', '7', '4'],
  ['Envido, real envido y falta envido', FALTA, '5'],
  ['Envido, envido, real envido y falta envido', FALTA, '7']
];

export const TRUCO = [
  ['Truco', '2', '1'],
  ['Retruco', '3', '2'],
  ['Vale cuatro', '4', '3']
];

// [número, palo, carta, seña, aclaración]
export const SENAS = [
  ['1', 'espadas', 'As de espadas', 'Levantá las cejas', 'El macho'],
  ['1', 'bastos', 'As de bastos', 'Guiñá el ojo derecho', 'La hembra'],
  ['7', 'espadas', '7 de espadas', 'Torcé la boca hacia la derecha', ''],
  ['7', 'oros', '7 de oros', 'Torcé la boca hacia la izquierda', ''],
  ['3', 'todos', 'Los 3', 'Mordete el labio de abajo', 'De cualquier palo'],
  ['2', 'todos', 'Los 2', 'Tirá un beso, apenas', 'De cualquier palo'],
  ['1', 'falsos', 'Ases falsos', 'Abrí un poco la boca', 'As de copas y de oros']
];

// [situación, seña]
export const SENAS_OTRAS = [
  ['Sin cartas que valgan', 'Cerrá los ojos un instante'],
  ['Buenos tantos para el envido', 'No hay una seña fija. Algunas mesas inclinan la cabeza o arrugan la nariz.'],
  ['Flor', 'Tampoco hay una fija: se acuerda antes de jugar.']
];
