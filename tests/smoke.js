/* Prueba de humo: recorre la app en un navegador real (Playwright) y revisa lo importante.
 * Uso: npm install && npx playwright install chromium && npm test */
const { chromium } = require('playwright');
const fs = require('fs');
const http = require('http');
const path = require('path');

const ROOT = path.join(__dirname, '..', 'public');
const SH = path.join(__dirname, 'shots') + path.sep;
fs.mkdirSync(SH, { recursive: true });

const TYPES = { '.html': 'text/html; charset=utf-8', '.js': 'text/javascript; charset=utf-8', '.css': 'text/css; charset=utf-8', '.svg': 'image/svg+xml', '.png': 'image/png', '.webmanifest': 'application/manifest+json' };
const server = http.createServer((req, res) => {
  const file = path.join(ROOT, decodeURIComponent(req.url.split('?')[0]).replace(/\/$/, '/index.html'));
  if (!file.startsWith(ROOT) || !fs.existsSync(file) || fs.statSync(file).isDirectory()) { res.writeHead(404); res.end('no'); return; }
  res.writeHead(200, { 'Content-Type': TYPES[path.extname(file)] || 'application/octet-stream' });
  fs.createReadStream(file).pipe(res);
});

const results = [];
function check(name, ok, extra) { results.push((ok ? 'PASS ' : 'FAIL ') + name + (extra ? ' — ' + extra : '')); }

let URL;
(async () => {
  await new Promise((r) => server.listen(0, r));
  URL = 'http://localhost:' + server.address().port + '/';
  const browser = await chromium.launch();
  const ctx = await browser.newContext({ viewport: { width: 390, height: 844 }, deviceScaleFactor: 1 });
  const page = await ctx.newPage();
  const errors = [];
  page.on('pageerror', (e) => errors.push('pageerror: ' + e.message));
  page.on('console', (m) => { if (m.type() === 'error' && !/fonts\.(googleapis|gstatic)|ERR_|net::/.test(m.text())) errors.push('console: ' + m.text()); });

  const overflow = async (label) => {
    const o = await page.evaluate(() => ({ sw: document.documentElement.scrollWidth, iw: window.innerWidth }));
    check('sin scroll horizontal: ' + label, o.sw <= o.iw, o.sw + ' vs ' + o.iw);
  };
  // lo guardado: { activeId, games:[...] }; state() es la partida abierta
  const store = () => page.evaluate(() => JSON.parse(localStorage.getItem('quiero:partidas:v2') || 'null'));
  const state = () => page.evaluate(() => {
    const d = JSON.parse(localStorage.getItem('quiero:partidas:v2') || 'null');
    return d ? (d.games.find((g) => g.id === d.activeId) || null) : null;
  });
  const fakeGame = (id, a, b, pa, pb, limit, theme) => ({ id, names: [a, b], limit, theme, points: [pa, pb], wins: [0, 0], winner: null });
  // la primera de la lista es la más reciente, la última la más vieja
  const byAge = (games) => games.map((g, i) => Object.assign({}, g, { updatedAt: Date.now() - i * 60000 }));
  // deja guardadas exactamente estas partidas (la primera queda abierta) y recarga
  const seed = async (list) => {
    const games = byAge(list);
    await page.evaluate((g) => localStorage.setItem('quiero:partidas:v2', JSON.stringify({ v: 2, activeId: g[0].id, games: g })), games);
    await page.reload();
  };

  await page.goto(URL);
  await page.waitForSelector('#screen-home.active');
  check('home visible', true);
  check('Continuar oculto sin partida', await page.locator('#btn-continue').isHidden());
  await overflow('home');
  await page.screenshot({ path: SH + '01-home.png' });

  // --- nueva partida
  await page.click('text=Nueva partida');
  await page.waitForSelector('#screen-setup.active');
  await overflow('setup');
  await page.screenshot({ path: SH + '02-setup.png' });
  check('nombres por defecto', (await page.inputValue('#name-0')) === 'Nosotros' && (await page.inputValue('#name-1')) === 'Ellos');
  await page.fill('#name-0', 'Los Pibes');
  await page.click('[data-theme-pick="madera"]');
  check('tema madera marcado', (await page.getAttribute('[data-theme-pick="madera"]', 'aria-pressed')) === 'true');
  await page.click('#btn-start');
  await page.waitForSelector('#screen-game.active');
  let s = await state();
  check('partida creada', s && s.names[0] === 'Los Pibes' && s.names[1] === 'Ellos' && s.limit === 30 && s.theme === 'madera');
  check('game data-theme madera', (await page.getAttribute('#screen-game', 'data-theme')) === 'madera');

  // botones en el medio de la pantalla, junto a la raya central
  const pos = await page.evaluate(() => {
    const W = window.innerWidth, r = (s) => document.querySelector(s).getBoundingClientRect();
    const c = (b) => b.left + b.width / 2;
    return {
      w: W,
      plus0: c(r('.g-col[data-team="0"] .plus')), marks0: c(r('.g-col[data-team="0"] .marks')),
      plus1: c(r('.g-col[data-team="1"] .plus')), marks1: c(r('.g-col[data-team="1"] .marks'))
    };
  });
  check('botones del equipo 1 entre los palitos y la raya central', pos.plus0 > pos.marks0 && pos.plus0 < pos.w / 2, JSON.stringify(pos));
  const vy = await page.evaluate(() => {
    const b = document.querySelector('.g-col[data-team="0"] .plus').getBoundingClientRect();
    return { y: b.top + b.height / 2, h: window.innerHeight };
  });
  check('botones en el centro de la pantalla (alto)', Math.abs(vy.y - vy.h / 2) < vy.h * 0.12, JSON.stringify(vy));
  check('botones del equipo 2 entre la raya central y los palitos', pos.plus1 < pos.marks1 && pos.plus1 > pos.w / 2, JSON.stringify(pos));

  const plus = (i) => page.locator('.g-col[data-team="' + i + '"] .plus');
  const minus = (i) => page.locator('.g-col[data-team="' + i + '"] .minus');
  for (let k = 0; k < 17; k++) await plus(0).click();
  for (let k = 0; k < 11; k++) await plus(1).click();
  await minus(1).click();
  s = await state();
  check('puntos 17 / 10', s.points[0] === 17 && s.points[1] === 10, JSON.stringify(s.points));
  await plus(1).click();
  await overflow('game madera 390x844');
  await page.screenshot({ path: SH + '03-game-madera.png' });

  // menu
  await page.click('#btn-menu');
  await page.waitForSelector('#dlg-menu[open]');
  await page.waitForTimeout(400); await page.screenshot({ path: SH + '04-menu.png' });
  await page.click('[data-act="reset"]');
  await page.waitForSelector('#dlg-reset[open]');
  await page.waitForTimeout(400); await page.screenshot({ path: SH + '05-confirm-reset.png' });
  await page.click('#dlg-reset [data-close]');
  // cancelar no cambia nada
  s = await state();
  check('cancelar reinicio no borra puntos', s.points[0] === 17);

  // ganar: 13 más
  for (let k = 0; k < 13; k++) await plus(0).click();
  await page.waitForSelector('#dlg-win[open]');
  s = await state();
  check('gana equipo 1 con 30 y suma 1 ganada', s.winner === 0 && s.wins[0] === 1 && s.points[0] === 30, JSON.stringify([s.winner, s.wins, s.points]));
  check('texto ganador', (await page.textContent('#win-name')) === 'Los Pibes');
  await page.waitForTimeout(400); await page.screenshot({ path: SH + '06-winner.png' });

  // recargar con diálogo pendiente: no debe sumar otra ganada
  await page.reload();
  await page.waitForSelector('#dlg-win[open]');
  s = await state();
  check('recargar no duplica ganadas', s.wins[0] === 1);

  // revancha
  await page.click('#win-rematch');
  s = await state();
  check('revancha: puntos a 0, ganadas se mantienen', s.points[0] === 0 && s.points[1] === 0 && s.wins[0] === 1 && s.winner === null);
  check('pill ganadas', (await page.locator('.g-col[data-team="0"] .pill').textContent()) === '1 ganada');

  // reiniciar desde menu
  await plus(1).click(); await plus(1).click();
  await page.click('#btn-menu');
  await page.click('[data-act="reset"]');
  await page.click('#reset-yes');
  s = await state();
  check('reiniciar: puntos 0 y ganadas intactas', s.points[1] === 0 && s.wins[0] === 1);

  // cambiar el límite de puntos desde la partida
  const openLimit = async () => { await page.click('#g-limit'); await page.waitForSelector('#dlg-limit[open]'); };
  const pickLimit = async (n) => { await page.click('[data-set-limit="' + n + '"]'); };
  await openLimit();
  check('limite: con 0 puntos se pueden elegir 15 y 30', !(await page.locator('[data-set-limit="15"]').isDisabled()) && !(await page.locator('[data-set-limit="30"]').isDisabled()));
  await page.waitForTimeout(300); await page.screenshot({ path: SH + '14-limite.png' });
  await pickLimit(15);
  s = await state();
  check('limite: pasa de 30 a 15 y se guarda', s.limit === 15 && s.points[0] === 0 && s.wins[0] === 1, JSON.stringify([s.limit, s.points, s.wins]));
  check('limite: el botón de arriba muestra A 15 puntos', (await page.textContent('#g-limit-text')) === 'A 15 puntos');
  check('limite: el contador muestra 0 / 15', (await page.locator('.g-col[data-team="0"] .g-score').textContent()) === '0 / 15');
  await openLimit(); await pickLimit(30);
  check('limite: vuelve a 30', (await state()).limit === 30);
  for (let k = 0; k < 15; k++) await plus(0).click();
  await openLimit();
  check('limite: con 15 puntos ya no se puede pasar a 15', await page.locator('[data-set-limit="15"]').isDisabled());
  check('limite: explica por qué está bloqueado', (await page.textContent('#limit-note')).includes('ya es 15'), await page.textContent('#limit-note'));
  await page.waitForTimeout(300); await page.screenshot({ path: SH + '15-limite-bloqueado.png' });
  await page.click('[data-set-limit="15"]', { force: true }).catch(() => {});
  check('limite: tocar la opción bloqueada no cambia nada', (await state()).limit === 30);
  await page.click('#dlg-limit [data-close]');
  await minus(0).click();
  await openLimit();
  check('limite: con 14 puntos se puede pasar a 15 (todavía no llegó)', !(await page.locator('[data-set-limit="15"]').isDisabled()));
  await pickLimit(15);
  s = await state();
  check('limite: con 14 puntos pasa a 15 sin terminar la partida', s.limit === 15 && s.points[0] === 14 && s.winner === null);
  await openLimit(); await pickLimit(30);
  for (let k = 0; k < 14; k++) await minus(0).click();
  s = await state();
  check('limite: queda todo como estaba (30, 0 puntos)', s.limit === 30 && s.points[0] === 0 && s.points[1] === 0 && s.wins[0] === 1);

  // volver al inicio y continuar
  await page.click('#screen-game [data-back]');
  await page.waitForSelector('#screen-home.active');
  check('Continuar visible', await page.locator('#btn-continue').isVisible());
  check('resumen continuar', (await page.textContent('#continue-sub')).includes('Los Pibes 0 – 0 Ellos · a 30'));
  await page.screenshot({ path: SH + '07-home-continue.png' });

  // nueva partida con otra guardada: se crea sin preguntar y la anterior se conserva
  await page.click('text=Nueva partida');
  await page.fill('#name-0', 'Juan');
  await page.click('[data-limit="15"]');
  await page.click('#btn-start');
  await page.waitForSelector('#screen-game.active');
  s = await state();
  let st = await store();
  check('nueva partida se suma a la guardada (limite 15, ganadas 0, papel)', st.games.length === 2 && s.names[0] === 'Juan' && s.limit === 15 && s.wins[0] === 0 && s.theme === 'papel', JSON.stringify(st.games.map((g) => g.names[0])));
  check('la partida anterior sigue intacta', st.games.some((g) => g.names[0] === 'Los Pibes' && g.wins[0] === 1 && g.theme === 'madera'));
  for (let k = 0; k < 9; k++) await plus(1).click();
  for (let k = 0; k < 8; k++) await plus(0).click();
  await page.screenshot({ path: SH + '09-game-papel-15.png' });
  for (let k = 0; k < 7; k++) await plus(0).click();
  await page.waitForSelector('#dlg-win[open]');
  s = await state();
  check('a 15 termina en 15', s.winner === 0 && s.points[0] === 15);
  await page.waitForTimeout(400); await page.screenshot({ path: SH + '10-winner-15.png' });
  // nueva partida desde ganador borra solo esa partida y va a setup
  await page.click('#win-new');
  await page.waitForSelector('#screen-setup.active');
  st = await store();
  check('ganador > nueva partida borra solo la terminada', st.games.length === 1 && st.games[0].names[0] === 'Los Pibes' && (await state()) === null, JSON.stringify(st.games.map((g) => g.names[0])));

  // --- varias partidas: inicio, lista, eliminar, límite de 4
  await page.fill('#name-0', 'Segunda');
  await page.click('#btn-start');
  await page.waitForSelector('#screen-game.active');
  check('con 1 guardada y otra nueva hay 2', (await store()).games.length === 2);
  await page.click('#screen-game [data-back]');
  await page.waitForSelector('#screen-home.active');
  check('2 partidas: aparece Partidas en curso', await page.locator('#btn-ongoing').isVisible());
  check('2 partidas: se oculta Continuar partida', await page.locator('#btn-continue').isHidden());
  check('Partidas en curso muestra la cantidad', (await page.textContent('#ongoing-count')) === '2');
  const home2 = await page.evaluate(() => Array.from(document.querySelectorAll('.home-actions a')).filter((a) => a.offsetParent).map((a) => a.textContent.trim().split(/\s{2,}|\n/)[0].trim()));
  check('Partidas en curso va debajo de Nueva partida', home2[0] === 'Nueva partida' && home2[1] === 'Partidas en curso', home2.join(' | '));
  await page.screenshot({ path: SH + '16-home-varias.png' });

  await page.click('#btn-ongoing');
  await page.waitForSelector('#screen-list.active');
  check('lista: 2 tarjetas', (await page.locator('.game-card').count()) === 2);
  check('lista: contador 2 de 4', (await page.textContent('#list-count')) === '2 de 4 partidas guardadas');
  check('lista: la más reciente primero', (await page.locator('.game-card').first().locator('.gl-name').first().textContent()) === 'Segunda');
  await overflow('lista');
  await page.screenshot({ path: SH + '17-lista.png' });

  // entrar a una partida elegida (la más vieja) y volver a la lista
  await page.locator('.game-open').nth(1).click();
  await page.waitForSelector('#screen-game.active');
  s = await state();
  check('entrar a la partida elegida', s.names[0] === 'Los Pibes');
  await plus(0).click();
  await page.click('#screen-game [data-back]');
  await page.waitForSelector('#screen-list.active');
  check('volver de la partida lleva a la lista', true);
  check('la partida que se jugó pasa al primer lugar', (await page.locator('.game-card').first().locator('.gl-name').first().textContent()) === 'Los Pibes');

  // eliminar con confirmación
  await page.locator('.game-del').first().click();
  await page.waitForSelector('#dlg-delete[open]');
  check('eliminar: el cuadro dice de cuál partida se trata', (await page.textContent('#delete-name')).includes('Los Pibes 1 – 0 Ellos'), await page.textContent('#delete-name'));
  await page.waitForTimeout(300); await page.screenshot({ path: SH + '18-eliminar.png' });
  await page.click('#dlg-delete [data-close]');
  check('cancelar eliminar no borra', (await store()).games.length === 2);
  await page.locator('.game-del').first().click();
  await page.click('#delete-yes');
  check('eliminar: queda 1 partida y se actualiza la lista', (await store()).games.length === 1 && (await page.locator('.game-card').count()) === 1);
  await page.click('#screen-list [data-back]');
  await page.waitForSelector('#screen-home.active');
  check('con 1 partida vuelve Continuar partida', (await page.locator('#btn-continue').isVisible()) && (await page.locator('#btn-ongoing').isHidden()));

  // eliminar la última: mensaje de sin partidas y el botón desaparece
  await page.goto(URL + '#partidas');
  await page.waitForSelector('#screen-list.active');
  await page.locator('.game-del').first().click();
  await page.click('#delete-yes');
  check('sin partidas: se ve el mensaje', (await page.locator('#list-empty').isVisible()) && (await page.textContent('#list-empty')).includes('Sin partidas en curso'));
  check('sin partidas: no hay tarjetas', (await page.locator('#list-content').isHidden()));
  await page.screenshot({ path: SH + '19-sin-partidas.png' });
  await page.click('#screen-list [data-back]');
  await page.waitForSelector('#screen-home.active');
  check('sin partidas: no hay Continuar ni Partidas en curso', (await page.locator('#btn-continue').isHidden()) && (await page.locator('#btn-ongoing').isHidden()));

  // límite de 4: al empezar otra hay que reemplazar una
  const four = [fakeGame('ga1', 'Los Pibes', 'Ellos', 17, 11, 30, 'papel'), fakeGame('gb2', 'Nosotros', 'Ellos', 8, 12, 15, 'madera'), fakeGame('gc3', 'Mauro y Facu', 'Los de enfrente', 26, 24, 30, 'papel'), fakeGame('gd4', 'Nosotros', 'Ellos', 5, 9, 30, 'madera')];
  await seed(four);
  await page.goto(URL + '#partidas');
  await page.waitForSelector('#screen-list.active');
  check('lista con 4 partidas', (await page.locator('.game-card').count()) === 4 && (await page.textContent('#list-count')) === '4 de 4 partidas guardadas');
  await page.screenshot({ path: SH + '23-lista-4.png' });
  await page.goto(URL + '#nueva');
  await page.waitForSelector('#screen-setup.active');
  await page.fill('#name-0', 'La Nueva');
  await page.click('#btn-start');
  await page.waitForSelector('#dlg-replace[open]');
  check('con 4 guardadas pregunta cuál reemplazar', (await page.locator('#replace-list input').count()) === 4);
  check('por defecto propone la más vieja', (await page.locator('#replace-list input:checked').getAttribute('value')) === 'gd4');
  check('todavía no se creó nada', (await store()).games.length === 4);
  await page.waitForTimeout(300); await page.screenshot({ path: SH + '24-reemplazar.png' });
  await page.click('#dlg-replace [data-close]');
  check('cancelar no cambia nada', (await store()).games.length === 4 && (await page.locator('#screen-setup.active').count()) === 1);
  await page.click('#btn-start');
  await page.waitForSelector('#dlg-replace[open]');
  await page.locator('#replace-list input[value="gb2"]').check();
  await page.click('#replace-yes');
  await page.waitForSelector('#screen-game.active');
  st = await store();
  s = await state();
  check('reemplazar: sigue habiendo 4, sin la elegida y con la nueva', st.games.length === 4 && !st.games.some((g) => g.id === 'gb2') && s.names[0] === 'La Nueva' && st.games.some((g) => g.id === 'ga1' && g.points[0] === 17), JSON.stringify(st.games.map((g) => g.names[0])));
  // no se puede pasar de 4 por ningún camino
  await page.goto(URL + '#nueva');
  await page.click('#btn-start');
  await page.waitForSelector('#dlg-replace[open]');
  check('otra vez pide reemplazar (nunca más de 4)', (await store()).games.length === 4);
  await page.click('#dlg-replace [data-close]');

  // migración de la partida guardada por la versión anterior
  await page.evaluate(() => {
    localStorage.removeItem('quiero:partidas:v2');
    localStorage.setItem('quiero:partida:v1', JSON.stringify({ v: 1, names: ['Viejos', 'Rivales'], limit: 30, theme: 'papel', points: [20, 14], wins: [2, 1], winner: null }));
  });
  await page.goto(URL + '?m=' + Date.now());
  await page.waitForSelector('#screen-home.active');
  st = await store();
  check('migración: la partida vieja pasa a la lista', st.games.length === 1 && st.games[0].names[0] === 'Viejos' && st.games[0].wins[0] === 2 && st.games[0].points[0] === 20, JSON.stringify(st));
  check('migración: se borra el formato viejo', (await page.evaluate(() => localStorage.getItem('quiero:partida:v1'))) === null);
  check('migración: aparece Continuar partida', (await page.textContent('#continue-sub')).includes('Viejos 20 – 14 Rivales'));
  await page.click('#btn-continue');
  await page.waitForSelector('#screen-game.active');
  check('migración: Continuar abre esa partida', (await state()).names[0] === 'Viejos');
  await page.evaluate(() => localStorage.removeItem('quiero:partidas:v2'));

  // valores
  await page.goto(URL + '#valores');
  await page.waitForSelector('#screen-values.active');
  await overflow('valores cartas');
  await page.screenshot({ path: SH + '11-valores-cartas.png', fullPage: true });
  await page.click('#tab-tantos');
  await overflow('valores tantos');
  await page.screenshot({ path: SH + '12-valores-tantos.png', fullPage: true });
  check('tantos tiene 11 filas de envido', (await page.locator('#tbl-envido .tbl-row').count()) === 11);

  // señas
  await page.goto(URL);
  await page.waitForSelector('#screen-home.active');
  const order = await page.evaluate(() => Array.from(document.querySelectorAll('.home-actions a')).filter((a) => a.offsetParent).map((a) => a.textContent.trim().split('\n')[0].trim()));
  check('boton Señas debajo de Valores', order.indexOf('Señas') === order.indexOf('Valores · cartas y tantos') + 1, order.join(' | '));
  await page.click('a[href="#senas"]');
  await page.waitForSelector('#screen-senas.active');
  check('señas: 7 cartas', (await page.locator('#senas-list .sena-row').count()) === 7);
  check('señas: 3 otras', (await page.locator('#senas-otras .sena-row').count()) === 3);
  check('seña as de espadas', (await page.locator('#senas-list .sena-row').first().textContent()).includes('Levantá las cejas'));
  await overflow('señas');
  await page.screenshot({ path: SH + '13-senas.png', fullPage: true });
  await page.click('#screen-senas [data-back]');
  await page.waitForSelector('#screen-home.active');
  check('señas: volver al inicio', true);

  // ruta de partida sin partida
  await page.goto(URL + '#partida');
  await page.waitForSelector('#screen-home.active');
  check('#/partida sin partida vuelve al inicio', true);

  // --- tamaños chicos
  for (const [w, h] of [[360, 640], [320, 568], [412, 915], [1280, 800]]) {
    await page.setViewportSize({ width: w, height: h });
    await page.goto(URL);
    await page.evaluate(() => {
      localStorage.removeItem('quiero:partidas:v2');
      localStorage.setItem('quiero:partida:v1', JSON.stringify({ v: 1, names: ['Nosotros muy largos', 'Ellos'], limit: 30, theme: 'papel', points: [17, 11], wins: [1, 0], winner: null }));
    });
    await page.goto(URL + '?t=' + Date.now() + '#partida');
    await page.waitForSelector('#screen-game.active');
    await overflow('game ' + w + 'x' + h);
    const inside = await page.evaluate(() => {
      const W = window.innerWidth, bad = [];
      document.querySelectorAll('#screen-game .g-col, #screen-game .plus, #screen-game .minus, #screen-game .marks, #screen-game .icon-btn, #screen-game .chip').forEach((e) => {
        const r = e.getBoundingClientRect();
        if (r.left < -0.5 || r.right > W + 0.5) bad.push(e.className + ':' + Math.round(r.left) + '-' + Math.round(r.right));
      });
      return bad;
    });
    check('game: todo dentro de la pantalla ' + w + 'x' + h, inside.length === 0, inside.join(','));
    const noScrollY = await page.evaluate(() => document.documentElement.scrollHeight <= window.innerHeight + 1);
    check('game sin scroll vertical ' + w + 'x' + h, noScrollY);
    await page.screenshot({ path: SH + '20-game-' + w + 'x' + h + '.png' });
    await page.goto(URL);
    await overflow('home ' + w + 'x' + h);
    await page.goto(URL + '#senas');
    await overflow('senas ' + w + 'x' + h);
    await page.screenshot({ path: SH + '22-senas-' + w + 'x' + h + '.png', fullPage: true });
    await page.goto(URL + '#nueva');
    await overflow('setup ' + w + 'x' + h);
    await page.screenshot({ path: SH + '21-setup-' + w + 'x' + h + '.png' });
    // lista con 4 partidas (nombres largos) y cuadro de reemplazo
    await page.evaluate((g) => localStorage.setItem('quiero:partidas:v2', JSON.stringify({ v: 2, activeId: g[0].id, games: g })), byAge([
      fakeGame('ga1', 'Los Pibes de la esquina', 'Ellos', 17, 11, 30, 'papel'), fakeGame('gb2', 'Nosotros', 'Ellos', 8, 12, 15, 'madera'),
      fakeGame('gc3', 'Mauro y Facu', 'Los de enfrente', 26, 24, 30, 'papel'), fakeGame('gd4', 'Nosotros', 'Ellos', 5, 9, 30, 'madera')]));
    await page.goto(URL + '?l=' + Date.now() + '#partidas');
    await page.waitForSelector('#screen-list.active');
    await overflow('lista ' + w + 'x' + h);
    await page.screenshot({ path: SH + '25-lista-' + w + 'x' + h + '.png', fullPage: true });
    await page.goto(URL + '#nueva');
    await page.click('#btn-start');
    await page.waitForSelector('#dlg-replace[open]');
    await page.waitForTimeout(300);
    const box = await page.evaluate(() => { const r = document.getElementById('dlg-replace').getBoundingClientRect(); return { l: r.left, r: r.right, t: r.top, b: r.bottom, w: innerWidth, h: innerHeight }; });
    check('cuadro de reemplazo entra en la pantalla ' + w + 'x' + h, box.l >= 0 && box.r <= box.w && box.t >= 0 && box.b <= box.h, JSON.stringify(box));
    await page.screenshot({ path: SH + '26-reemplazar-' + w + 'x' + h + '.png' });
    await page.keyboard.press('Escape');
  }

  check('sin errores de JS', errors.length === 0, errors.join(' | '));
  console.log(results.join('\n'));
  await browser.close();
  server.close();
  if (results.some((r) => r.startsWith('FAIL'))) process.exit(1);
})().catch((e) => { console.log(results.join('\n')); console.error('TEST CRASH', e); server.close(); process.exit(1); });
