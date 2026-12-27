# history-maps

A map companion for reading history books. Enter a page or audiobook time and see where the passage takes place, who held what, and roughly where the armies were.

Prototype: chapter 23 of Shirer's *The Rise and Fall of the Third Reich* (63 scenes, June 1940 to July 1941).

Run it: `python3 -m http.server` in this folder, then open http://localhost:8000. There is no build step.

## Data

| File | Contents |
|---|---|
| `data/ch23.mjs` | Scenes: page position, date, paraphrased summary, places, arrows. Edit this, then run `node data/ch23.mjs` to validate and write `ch23.json`. |
| `data/forces.json` | Army positions by date. **Drafted from general knowledge and not checked against an atlas.** |
| `data/status.json` | Who controlled each territory, by date, on modern outlines |
| `data/labels.json` | Period names for countries, seas and rivers |
| `data/water.json` | Rivers and lakes, cut by `scripts/build-water.mjs` |
| `data/basemap.json` | Natural Earth outlines (public domain), cut by `scripts/build-basemap.mjs` |

Design rules and their sources are in [docs/map-design.md](docs/map-design.md).

Each scene has its own date because the book moves back and forth in time. Audiobook time is converted to a page using word counts, so it is approximate.

Do not commit the book's text or files. Store only facts, paraphrases and page numbers.
