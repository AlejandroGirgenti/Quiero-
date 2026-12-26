# Quiero! — anotador de truco

App web instalable (PWA), sin dependencias ni compilación: HTML, CSS y JavaScript.

## Estructura

```
quiero/
├── public/                  ← la app: esta carpeta es la que se publica
│   ├── index.html           Todas las pantallas y diálogos
│   ├── manifest.webmanifest Datos para instalarla en el celular
│   ├── sw.js                Modo sin internet
│   ├── icons/               Íconos de la app
│   ├── styles/              Un archivo de estilos por pantalla (tokens, base, home, page, setup, values, senas, list, game, dialogs)
│   └── src/
│       ├── main.js          Punto de entrada: conecta todo y arranca
│       ├── data.js          Datos fijos: cartas, tantos y señas
│       ├── state.js         Las partidas guardadas, hasta 4 (localStorage)
│       ├── rules.js         Reglas (cuándo se puede cambiar el límite, máximo de partidas)
│       ├── format.js        Textos de cada partida (título y detalle)
│       ├── router.js        Navegación entre pantallas (#inicio, #partida, ...)
│       ├── marks.js         Dibujo de los palitos (lápiz y fósforos)
│       ├── dom.js           Atajos para el DOM
│       ├── pwa.js           Registro del modo sin internet
│       └── screens/         Una pantalla por archivo (home, list, setup, game, values, senas)
├── tests/smoke.js           Prueba automática en un navegador real
├── .github/workflows/       Publicación automática en GitHub Pages
└── package.json
```

Los archivos de `src/` son módulos de JavaScript (`import` / `export`). Por eso la app hay que abrirla desde un servidor (no con doble clic sobre `index.html`).

## Probarla en tu compu

```bash
cd quiero
python3 -m http.server 8000 --directory public
```

Abrí http://localhost:8000. Para probarla en el celular, entrá desde el mismo wifi a `http://IP-DE-TU-COMPU:8000`.
(El modo sin internet y la instalación necesitan `https`, o `localhost`.)

## Pruebas

```bash
npm install
npx playwright install chromium
npm test
```

Revisa el flujo completo (nueva partida, puntos, ganador, revancha, reiniciar, varias partidas, valores, señas) y que nada se salga de la pantalla en celulares chicos, medianos y en compu. Deja capturas en `tests/shots/`.

## Publicarla (gratis)

Se publica **solo la carpeta `public/`**. Los tres servicios dan `https` automáticamente:

- **Netlify Drop**: entrás a https://app.netlify.com/drop y arrastrás la carpeta `public`. Sin cuenta queda protegida con una contraseña temporal; creá una cuenta gratis para reclamarla y que quede tuya.
- **Cloudflare Pages**: conectás el repositorio, dejás vacío el comando de compilación y ponés `public` como carpeta de salida.
- **GitHub Pages**: subís el proyecto a un repositorio (rama `main`) y en Settings → Pages elegís *Source: GitHub Actions*. El archivo `.github/workflows/pages.yml` ya está listo y publica `public/` con cada cambio.

Una vez publicada, en el celular: menú del navegador → **Agregar a pantalla de inicio** (en iPhone: compartir → *Agregar a inicio*). Instalada, la partida guardada no se borra aunque pasen semanas sin abrirla.

## Qué tiene

- Inicio, nueva partida, contador, ganador, menú de opciones, confirmaciones, valores de cartas y tantos, y señas.
- Hasta 4 partidas guardadas (en el navegador, `localStorage`). Con una sola aparece "Continuar partida"; con 2 o más, "Partidas en curso", donde se entra a cualquiera o se elimina. Para empezar una quinta hay que elegir cuál reemplazar. La partida única de versiones anteriores se migra sola.
- Dos temas: hoja rayada y madera con fósforos. Partidas a 15 o a 30 con la misma plantilla.
- El límite de puntos se puede cambiar durante la partida tocando "A 30 puntos", salvo que algún equipo ya haya llegado al nuevo límite.
- Revancha: se mantienen nombres y tema, y suma una partida ganada al ganador. Reiniciar no toca las ganadas.
- Se adapta a cualquier tamaño de pantalla, sin scroll horizontal.

## Al hacer cambios

Cuando modifiques algún archivo de `public/`, cambiá el número de `CACHE` en `public/sw.js` (por ejemplo `quiero-v7`), así los celulares que ya la tienen instalada reciben la versión nueva. Si agregás un archivo nuevo, sumalo también a la lista `SHELL` de ese archivo.

Las tipografías (DM Sans y Fraunces) se cargan desde Google Fonts y quedan guardadas después de la primera visita. Si preferís que no dependa de ningún servicio externo, descargá los archivos de las fuentes, ponelos en `public/fonts/` y declaralos con `@font-face` en `public/styles/tokens.css`.
