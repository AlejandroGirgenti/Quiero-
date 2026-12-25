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
│   ├── styles/              Un archivo de estilos por pantalla (tokens, base, home, page, setup, values, senas, game, dialogs)
│   └── src/
│       ├── main.js          Punto de entrada: conecta todo y arranca
│       ├── data.js          Datos fijos: cartas, tantos y señas
│       ├── state.js         La partida guardada (localStorage)
│       ├── rules.js         Reglas (por ejemplo, cuándo se puede cambiar el límite de puntos)
│       ├── router.js        Navegación entre pantallas (#inicio, #partida, ...)
│       ├── marks.js         Dibujo de los palitos (lápiz y fósforos)
│       ├── dom.js           Atajos para el DOM
│       ├── pwa.js           Registro del modo sin internet
│       └── screens/         Una pantalla por archivo (home, setup, game, values, senas)
├── tests/smoke.js           Prueba automática en un navegador real
├── .github/workflows/       Publicación automática en GitHub Pages
└── package.json
```

Los archivos de `src/` son módulos de JavaScript (`import` / `export`). Por eso la app hay que abrirla desde un servidor (no con doble clic sobre `index.html`).

## Qué tiene

- Inicio, nueva partida, contador, ganador, menú de opciones, confirmaciones, valores de cartas y tantos, y señas.
- Una sola partida guardada (en el navegador, `localStorage`). Empezar otra pide confirmación.
- Dos temas: hoja rayada y madera con fósforos. Partidas a 15 o a 30 con la misma plantilla.
- El límite de puntos se puede cambiar durante la partida tocando "A 30 puntos", salvo que algún equipo ya haya llegado al nuevo límite.
- Revancha: se mantienen nombres y tema, y suma una partida ganada al ganador. Reiniciar no toca las ganadas.
- Se adapta a cualquier tamaño de pantalla, sin scroll horizontal.
