/* Pantalla de señas: cómo se hace la seña de cada carta. */
import { $, el } from '../dom.js';
import { SENAS, SENAS_OTRAS } from '../data.js';

let senasBuilt = false;

export function renderSenas() {
  if (senasBuilt) return;
  senasBuilt = true;

  const list = $('senas-list');
  SENAS.forEach((s) => {
    const tile = el('span', 'sena-tile');
    tile.setAttribute('aria-hidden', 'true');
    tile.appendChild(el('span', 'sena-num', s[0]));
    tile.appendChild(el('span', 'sena-suit', s[1]));

    const name = el('span', 'sena-name', s[2]);
    if (s[4]) name.appendChild(el('span', 'sena-aka', ' · ' + s[4]));
    const text = el('span', 'sena-text');
    text.appendChild(name);
    text.appendChild(el('span', 'sena-do', s[3]));

    const row = el('div', 'sena-row');
    row.appendChild(tile);
    row.appendChild(text);
    list.appendChild(row);
  });

  const otras = $('senas-otras');
  SENAS_OTRAS.forEach((s) => {
    const text = el('span', 'sena-text');
    text.appendChild(el('span', 'sena-name', s[0]));
    text.appendChild(el('span', 'sena-do', s[1]));
    const row = el('div', 'sena-row');
    row.appendChild(text);
    otras.appendChild(row);
  });
}
