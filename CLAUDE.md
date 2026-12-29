# Preguntas de Derecho Mercantil

Repositorio público. Un `push` a `main` publica https://izanurrutikoetxea.github.io/preguntas-derecho-mercantil/ (GitHub Pages, `.github/workflows/publicar.yml`). Cada cambio pedido termina publicado.

## Cómo cambiar algo
1. Preguntas: editar `banco/*.txt` y ejecutar `npm run banco`. Página: `web/index.html`.
2. `npm run comprobar` y `npm run pruebas`.
3. Commit y push a `main`. Comprobar que la acción termina y que `version.json` de la web da el commit nuevo.
4. El mismo `web/` se sube al artefacto de Claude.

## Reglas
- **No perder historiales.** Los exámenes están en el `localStorage` de cada persona (`mercantil-examen-<id>`) y las sesiones de estudio también (`mercantil-estudio-<id>`); guardan ids de preguntas. No cambiar ni reutilizar ids, ni la clave, ni el formato sin leer también el anterior. `comprobar.cjs` impide publicar si desaparece un id de `banco/ids.txt`.
- Estado de cada contenido (tarjeta y test comparten el mismo), calculado siempre del historial: Pendiente (sin empezar), Estudiando (menos de 3 veces), Por reforzar (algún fallo en las 3 últimas), Estudiada (3 últimas bien). Una sesión de estudio cuenta una vez y no entra en los porcentajes de los exámenes. Sus cuatro colores los pidió Izan: son la excepción a «sin verde» de Cabina, solo en el punto y con su nombre.
- **Vincular dispositivos** (solo en la web): `servidor/servidor.cjs` corre en el servidor de Izan detrás de `tailscale serve` (compose en su repo `homelab`, `apps/mercantil-sinc`) e identifica por la cabecera de Tailscale; nunca publicarlo fuera de 127.0.0.1. El `localStorage` sigue siendo el original. Gana el `mod` más reciente, en exámenes se unen las respuestas, y un borrado es una marca con hora. Si cambia el formato de los documentos, actualizar también `une`. No escribir la dirección del servidor en este repo. Un cambio en `servidor/` se despliega aparte: `git pull` y `docker compose up -d --build`.
- Todo contenido existe como tarjeta (`.c`) y como test (`.t`), con su quórum si lo tiene.
- Manda el articulario; si el BOE vigente difiere, se avisa en «Texto vigente» (`banco/ojo.txt`).
- El texto no se selecciona y lleva el cursor normal; solo los campos donde se escribe llevan el cursor de texto.
- Diseño Cabina. La página sirve igual en la web (`WEB`) y en el artefacto (`window.claude`).
- Es público: ni datos personales ni copias de exámenes. Commits con el correo `noreply` de GitHub y sin firma de Claude.
