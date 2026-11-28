/* Pantalla de valores: cartas y tantos. */
import { $, el } from '../dom.js';
import { CARTAS, ENVIDO, TRUCO, FALTA } from '../data.js';

let valuesBuilt = false;

export function renderValues() {
  if (!valuesBuilt) {
    valuesBuilt = true;
    buildCartas($('cards-list'));
    buildTantos($('tbl-envido'), ENVIDO);
    buildTantos($('tbl-truco'), TRUCO);
  }
  selectTab('cartas');
}

function buildCartas(list) {
  CARTAS.forEach((c, i) => {
    const n = i + 1;
    const tier = n <= 4 ? 0 : n <= 7 ? 1 : 2;
    const row = el('div', 'card-row');
    row.appendChild(el('span', 'card-n t' + tier, n));
    row.appendChild(el('span', 'card-name', c[0]));
    row.appendChild(el('span', 'card-note', c[1]));
    list.appendChild(row);
  });
}

function buildTantos(box, rows) {
  rows.forEach((r) => {
    const row = el('div', 'tbl-row');
    row.appendChild(el('span', 'j', r[0]));
    row.appendChild(el('span', 'q' + (r[1] === FALTA ? ' falta' : ''), r[1]));
    row.appendChild(el('span', 'n', r[2]));
    box.appendChild(row);
  });
}

function selectTab(name) {
  ['cartas', 'tantos'].forEach((t) => {
    $('tab-' + t).setAttribute('aria-selected', String(t === name));
    $('panel-' + t).hidden = t !== name;
  });
}

export function initValues() {
  $('screen-values').addEventListener('click', (e) => {
    const tab = e.target.closest('[data-tab]');
    if (tab) selectTab(tab.getAttribute('data-tab'));
  });
}
