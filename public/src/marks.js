/* Dibujo de los puntos: cuadrados de 5 palitos, en lápiz o en fósforos. */

const SEG = ['M10 10H75', 'M75 10V75', 'M75 75H10', 'M10 75V10', 'M10 75L75 10'];
const STICKS = [
  { t: 'translate(10 10)', len: 65 },
  { t: 'translate(75 10) rotate(90)', len: 65 },
  { t: 'translate(75 75) rotate(180)', len: 65 },
  { t: 'translate(10 75) rotate(270)', len: 65 },
  { t: 'translate(17.8 67.3) rotate(-45)', len: 70 }
];
const SQ_Y = [0, 85, 170, 290, 375, 460]; // 3 cuadrados de malas y 3 de buenas

function stickSVG(i) {
  const s = STICKS[i];
  return '<g transform="' + s.t + '"><rect y="-3.4" width="' + s.len + '" height="6.8" rx="3.4"/>' +
    '<ellipse class="head" cx="' + (s.len - 4.5) + '" rx="6.6" ry="5.8"/></g>';
}

// Un cuadrado con n palitos (0 a 5), ya posicionado en y.
function squareSVG(theme, n, y) {
  const tr = ' transform="translate(12.5 ' + y + ')"';
  let out = '';
  if (n < 5) out += '<g class="ghost"><path' + tr + ' d="' + SEG.slice(n).join('') + '"/></g>';
  if (n === 0) return out;

  if (theme === 'papel') {
    const d = SEG.slice(0, n).join('');
    // doble trazo apenas corrido: efecto de lápiz grueso
    return out +
      '<g class="pencil2"><path transform="translate(13.2 ' + (y + 0.7) + ')" d="' + d + '"/></g>' +
      '<g class="pencil"><path' + tr + ' d="' + d + '"/></g>';
  }

  out += '<g class="matches"><g' + tr + '>';
  for (let i = 0; i < n; i++) out += stickSVG(i);
  return out + '</g></g>';
}

// Todos los puntos de un equipo, con la línea que separa malas de buenas.
export function marksSVG(points, theme) {
  let out = '';
  for (let s = 0; s < 6; s++) {
    const n = Math.max(0, Math.min(5, points - s * 5));
    out += squareSVG(theme, n, SQ_Y[s]);
  }
  return out +
    '<line class="mk-line" x1="0" y1="272" x2="110" y2="272"/>' +
    '<line class="mk-line2" x1="0" y1="274" x2="110" y2="274"/>' +
    '<text class="mk-lbl" x="55" y="264.5">MALAS</text>' +
    '<text class="mk-lbl" x="55" y="289">BUENAS</text>';
}

// Un cuadrado completo, para la vista previa de los temas.
export function previewSVG(theme) {
  if (theme === 'papel') {
    return '<g class="pencil2"><path transform="translate(.7 .6)" d="' + SEG.join('') + '"/></g>' +
      '<g class="pencil"><path d="' + SEG.join('') + '"/></g>';
  }
  let out = '<g class="matches"><g>';
  for (let i = 0; i < 5; i++) out += stickSVG(i);
  return out + '</g></g>';
}
