Objective: E8 · Series, author and publisher pages (T10–T13), matching `11-series.html` and `12-autor-editorial.html`.
Branch: `feat/series-author-publisher-pages` · Delivery: local merge to main (no push) · Runner: `npx vitest run`.

## Specs

- S1 (plan E8, criterion 1): "Los campos que pueden venir `null` (`type`, `publisher`, `coverUrl`, `nextVolume`) se muestran como indica la guía, sin huecos ni errores."
- S2 (plan E8, criterion 2): "\"Solo disponibles\" envía `available=true` y el orden alterna `volumeNumber,asc` y `volumeNumber,desc`."
- S3 (plan E8, criterion 3): "Autor y editorial muestran biografía, imagen, número de títulos publicados, sus series y su catálogo."
- S4 `/series`: guide "Series" index rows — heading, type pills "Todas, Manga, Cómics y Libros" with "24 series", sticky A–Z bar (with Ñ, empty letters grey and not clickable), groups by letter ("#" for digits/symbols, accents ignored), series card stack that opens on hover, "Manga · 41 tomos" ("volúmenes" in comics, "libros" in books).
- S5 `/series/:id`: guide "Series" ficha rows — "Inicio › Series › Berserk", stack, "MANGA · SEINEN", h1, "De … · Edición de …" links, description 3 lines with "Leer más", "Publicados: 41 tomos", "Próximo: Tomo 42, el 12 de dic.", "Empezar por el tomo 1" + "Ver el último tomo", volumes grid of 6 with catalog card without author, 18 per load and "Ver 18 tomos más" (focus to first new), "No hay tomos disponibles en este momento.".
- S6 `/authors/:id`, `/publishers/:id`: guide "Autor y editorial" rows — "Inicio › Neil Gaiman", 8rem image (round photo / white square logo / initials), eyebrow "AUTOR"/"EDITORIAL", bio 3 lines with "Leer más" only if cut, "Series" up to 6 with "Ver las 7", "Todos los títulos" with type pills only for the types it has, count, "Ordenar por" without Relevancia, grid of 6, 24 per page; changing page focuses "Todos los títulos". On an author page the card does not repeat the author.

## Tasks

| ID | Specs | Route | Status | Commit |
|---|---|---|---|---|
| T1 Shared series card, clamped text, series helpers | S1, S4 | inline | done | feat commit |
| T2 Series index | S1, S4 | inline | done | feat commit |
| T3 Series page | S1, S2, S5 | inline | done | feat commit |
| T4 Author and publisher pages | S1, S3, S6 | inline | done | feat commit |
| T5 Docs (plan status, backend-pendiente) | — | inline | done | feat commit |

Route evidence: units depend on the shared card (T1), so no parallel writer reason; parent works inline.

## Log

- L1 (2026-11-18, user): "sigamos con la siguiente entrega"
- L2: next delivery is E8 (plan-de-entregas). Volumes endpoint lists published products only; the upcoming volume card needs a product id that `nextVolume` lacks, so the "Próximo" fact is shown in the header only.
- L3: 14 new tests (helpers, index, series page, author/publisher); full suite 527/527, eslint and tsc clean. Screenshots at 1280 against the seed backend match the prototypes.
- L4: 375px check via CDP emulation: no horizontal scroll on the 3 pages; the A–Z bar now scrolls sideways in one row on mobile (guide updated). Prototypes are desktop-only (scrollWidth 870), so mobile is checked against the guide.
