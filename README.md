# Beyond Kardashev

[Play Beyond Kardashev](https://doniyorabd.github.io/beyond-kardashev/)

A browser idle game about growing a small riverside settlement into a galactic civilization. The landscape, sprites and display lettering are drawn in code. No external fonts, analytics, accounts or game servers.

## First cycle

- Production begins immediately. Gather for a quick burst of resources. Upgrade buildings to raise their income, with a multiplier every five levels.
- Advance an era by spending the resources in **Next era**. Every era multiplies base output by five. Building levels persist. Research lasts one era.
- After reaching the Neolithic Age, switch on automatic upgrades, research and advancement. Automation makes one decision per second and gives era advancement first priority. Automatic building purchases leave at least 60% of each current stock.
- In the Bronze Age you unlock metal and optional rebirth. The Industrial Age unlocks energy. The first 12 eras end in the Galactic Age. Rebirth awards permanent legacy points based on era and building levels. Each point adds 25% of base production.
- The Kardashev readout uses estimated power in watts, derived from era, building levels and legacy. It is a game statistic.

## Progress and saves

The game stores progress locally in your browser, keeps a previous autosave and supports JSON export and import from Settings. Back up your save before clearing site data or moving devices. In browsers supporting Web Locks, only one tab writes at a time. Otherwise keep a single tab open.

The game reconciles elapsed seconds after time away. Pausing also pauses offline income. The simulation skips to the next affordable automated action and has no seven-day limit. Background rendering stops when the document is hidden or unfocused.

To transfer a V1 settlement, export JSON in the old game, then import it here. Primitive and Stone become Stone, Neolithic stays Neolithic, Copper and Bronze become Bronze. Copper and bronze combine into metal. Related building counts combine up to level 150. Legacy, run count and play time carry over. Research and automation reset. Imports resume at saved totals.

## Development

Serve this directory with any static web server, for example `python -m http.server 8080`. No build step or dependencies. Run `node --test game.test.js` with Node 20 or newer.

- `engine.js` contains the economy, event scheduler, save validation and migration.
- `world.js` draws the landscape and its animated layers on a 640 × 180 canvas.
- `art.js` defines pixel sprites, lettering and controls.
- `ui.js` connects the simulation, rendering, audio and saves.

GitHub Pages serves the root of the main branch.
