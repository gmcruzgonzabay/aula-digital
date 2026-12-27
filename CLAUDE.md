# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

Class slide decks for Universidad Ecotec Online, built as static HTML with a vendored impress.js. All course content (slides, workshops, notes) is in Spanish.

## Commands

```sh
python3 -m http.server 8000   # then open /programacion-iii/, /programacion-iv/ or /auditoria-ti/
```

There is no build step, package manifest, linter or test suite. Verify a deck by opening it in a browser: no console errors, no 404s, nothing overflowing the 1280×720 canvas, and clickable pieces respond. In a deck, `P` opens the presenter console (notes and timer) and `I` returns to the session list. Links between pages end in `/index.html` so they also work by double-click.

## Architecture

One folder per course, one folder per session (`sesion-NN-tema/index.html`), and a hand-maintained session list in each course's `index.html`.

The shared code is layered across courses, so the folders must be published together:

| Course | Stylesheets, in order | Scripts, in order |
|---|---|---|
| Programación IV | `programacion-iv/compartido/tema.css` | `vendor/impress.js`, `recorrido.js` |
| Programación III | + `programacion-iii/compartido/web.css` | `impress.js`, `web.js`, `recorrido.js` |
| Auditoría TI | + `auditoria-ti/compartido/auditoria.css` | same as Programación III |

- `recorrido.js` computes every slide position (a spiral that follows HTML order), then calls `impress().init()`. Do not set `data-x`/`data-y` by hand. `.modulo` slides turn the camera and drop a level; `data-vista="mapa"` is the overview slide.
- Interactive pieces are declared with `data-*` attributes and implemented in `recorrido.js` (all courses) or `web.js` (Programación III and Auditoría). Read those two files before adding a new behaviour; most needs are already covered.
- `web.js` must load before `recorrido.js`, which splits highlighted code into lines. `data-caza="n"` is the zero-based correct line.
- `data-respuesta` is an HTML attribute: a double quote inside it truncates the answer.

**Cache busting:** every shared asset is linked with its own `?v=N`. When you change one, raise its number in every `index.html` that links it, including other courses.

## Slide rules (official Ecotec template)

- Each slide is `<section class="step hoja" id="...">` (or `plena modulo`, `impacto`).
- Do not modify the first slide (`espera`, class `portada`) or the last (`cierre`). In the second (`inicio`, class `titulo`) change only the text. Free content starts at the third.
- Teacher notes go in `<div class="notes">`. They ship with the site and anyone can read them.

## Course materials

- To add a session, copy an existing one from the same course and add its link to that course's `index.html`.
- Workshop files (`.docx`, `.xlsx`) live next to the session's `index.html`. Answer keys must stay outside this repository, and slide examples must not give away workshop answers.
- `programacion-iii/borradores/` holds PHP and MySQL slides reserved for later units; the first part of Programación III covers only HTML and CSS.
- Confirm the session topic with the teacher before building a new session.
