# Chile a Fondo

Juego de karts 3D con animales chilenos. JavaScript puro y Three.js, sin compilación.

## Forma de trabajo

De aquí en adelante, el trabajo se reparte entre dos agentes:

1. `lector` (Haiku) lee el proyecto e informa qué hay y dónde.
2. `programador` (Sonnet) escribe el código a partir de ese informe.

La sesión principal coordina: pasa el informe completo del lector al programador, revisa el diff y las pruebas, y hace el commit. Las preguntas que no cambian código solo necesitan al `lector`.

Si estos agentes no aparecen en la sesión, usa la herramienta Agent con `model: haiku` o `model: sonnet` y las instrucciones de `.claude/agents/`.
