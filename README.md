# history-maps

A map companion for reading history books. Enter a page or audiobook time and see where the passage takes place, who held what, and roughly where the armies were.

Covers chapters 23 to 25 of Shirer's *The Rise and Fall of the Third Reich*: Barbarossa, the battle for Moscow, and Pearl Harbor (160 scenes, June 1940 to April 1942).

Run it: `python3 -m http.server` in this folder, then open http://localhost:8000. There is no build step.

## Data

| File | Contents |
|---|---|
| `data/ch23.mjs`, `ch24.mjs`, `ch25.mjs` | One chapter each: scenes (page, date, paraphrased summary, places, arrows) and what Play shows. Edit these, then run `node scripts/build-chapters.mjs` to check them and write the `.json` files. |
| `data/places.mjs` | Coordinates of every place, shared by all chapters |
| `data/forces.json` | Army positions, front lines and pockets by date, approximate. See [docs/accuracy.md](docs/accuracy.md). |
| `data/status.json` | Who controlled each territory, by date |
| `data/regions.json` | Areas cut out of modern outlines (Vichy zone, Bialystok and others) |
| `data/labels.json` | Period names for countries, seas and rivers |
| `data/water.json` | Rivers and lakes, cut by `scripts/build-water.mjs` |
| `data/basemap.json`, `data/world.json` | Natural Earth outlines (public domain) for the Europe map and for the Atlantic and world maps, cut by `scripts/build-basemap.mjs`, then `scripts/split-regions.mjs`. The world file loads only when a passage needs it. |

## Adding a chapter

1. Write `data/chNN.mjs` in the format described at the top of `data/ch23.mjs`, with page numbers that continue from the chapter before.
2. Add new places to `data/places.mjs`, and new positions, fronts and changes of control to `data/forces.json` and `data/status.json`.
3. Add the number to `CHAPTERS` in `scripts/build-chapters.mjs` and in `app.js`, then run the script.

Design rules and their sources are in [docs/map-design.md](docs/map-design.md).

Each scene has its own date because the book moves back and forth in time. Audiobook time is converted to a page using word counts, so it is approximate.

Do not commit the book's text or files. Store only facts, paraphrases and page numbers.
