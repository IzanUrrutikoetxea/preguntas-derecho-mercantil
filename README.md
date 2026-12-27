# Preguntas de Derecho Mercantil

Web para preparar la asignatura: https://izanurrutikoetxea.github.io/preguntas-derecho-mercantil/

992 contenidos (artículos, definiciones y temas concretos), cada uno como tarjeta y como test de 4 opciones: 1.984 preguntas. Los exámenes de cada persona se guardan solo en su navegador; en «Realizados» se puede guardar una copia y cargarla en otro dispositivo.

- `web/`: lo que se publica.
- `banco/`: textos de las preguntas y `build.cjs`, que genera los JSON de `web/`.
- `pruebas/`: pruebas en Chrome sin ventana (`npm install` y `npm run pruebas`).

Cada `push` a `main` comprueba el banco y publica la web.
