# juego-de-carreras-con-animales-chilenos

Dos juegos 3D para navegador, hechos con three.js y sin paso de compilación. Todo (modelos, relieve, texturas y sonido) se genera con código.

- **Chile a Fondo** (`index.html`): carreras de karts con animales chilenos.
- **Alas de Chile** (`aviones/index.html`): combate aéreo y vuelo de paseo sobre Atacama, Valparaíso, los Andes, los bosques del sur y Torres del Paine.

Para jugar en tu computador: `python3 -m http.server` en esta carpeta y abre `http://localhost:8000/` o `http://localhost:8000/aviones/`.

## Alas de Chile

| Archivo | Contenido |
| --- | --- |
| `aviones/js/core.js` | utilidades, ruido, atmósfera compartida por todos los materiales |
| `aviones/js/terrain.js` | relieve con erosión y sombras horneadas, agua con reflejos, cielo, nubes, árboles |
| `aviones/js/models.js` | aviones, edificios, barcos y el Caleuche |
| `aviones/js/regions.js` | los cinco escenarios y sus lugares |
| `aviones/js/fx.js` | partículas, estelas y posproceso |
| `aviones/js/audio.js`, `hud.js`, `game.js` | sonido, visor, y vuelo, combate, misiones y menús |
