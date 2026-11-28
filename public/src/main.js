/* Quiero! — anotador de truco. Punto de entrada: arma las pantallas y arranca. */
import { $ } from './dom.js';
import { registerScreen, goBack, startRouter } from './router.js';
import { registerServiceWorker } from './pwa.js';
import { renderHome } from './screens/home.js';
import { renderSetup, initSetup } from './screens/setup.js';
import { gameScreen, initGame } from './screens/game.js';
import { renderValues, initValues } from './screens/values.js';
import { renderSenas } from './screens/senas.js';

registerScreen('home', { render: renderHome });
registerScreen('setup', { render: renderSetup });
registerScreen('game', gameScreen);
registerScreen('values', { render: renderValues });
registerScreen('senas', { render: renderSenas });

initSetup();
initGame();
initValues();

// botones "volver" y "cancelar" de cualquier pantalla o cuadro
document.addEventListener('click', (e) => {
  const button = e.target.closest('button');
  if (!button) return;
  if (button.hasAttribute('data-back')) { goBack(); return; }
  if (button.hasAttribute('data-close')) {
    const dialog = button.closest('dialog');
    if (dialog) dialog.close();
  }
});

startRouter();
registerServiceWorker();
