# Tic-Tac-Wars

A browser-based strategy game inspired by Tic-Tac-Toe, built with HTML, CSS and JavaScript. The project includes configurable boards, optional special fields, an adaptive opponent and local multiplayer.

## Run locally

Open `index.html` in a modern browser, or serve this directory using `python3 -m http.server 8000` and visit `http://localhost:8000`. No build step is required. The optional particle effects use tsParticles from a CDN; an Internet connection is needed for those effects.

## Features

- 3×3, 5×5 and 7×7 boards (3, 5 or 7 consecutive symbols to win).
- Local two-player mode and four computer difficulty settings.
- Alpha-beta search with a depth-limited heuristic on larger boards.
- Adaptive move scoring based on previous outcomes, stored locally in the browser.
- Optional special fields, comeback mechanics, tournament settings, timer, logs and audio.

The AI evaluates ordinary placements and special-field bonuses; it does not fully simulate every random special-field effect. The adaptive mode is not a full Q-learning implementation.

## Keyboard controls

Use Tab to enter or leave the board, the arrow keys to select a cell, and Enter or Space to play (or confirm a swap target).

## Configuration

Edit `game-config.js` and reload the page to change gameplay timings (milliseconds), probabilities (0 to 1), AI parameters, comeback rules, field density and UI limits. Load it before the other local scripts. The menu, tutorial, legend and field tooltips read their chance labels from the same configuration.

## Tests

Use Node.js 22 or newer. The regression tests run without installing dependencies.

```sh
npm test
```

The runner loads local scripts in HTML order and gives each `tests/*.test.cjs` suite a fresh simulated DOM and storage. The AI tests compare hard-mode moves against reference minimax over 2,097 reachable positions for the ordinary 3×3 game with X starting and O controlled by the computer.

For formatting and Chromium tests, install the pinned development tools and the test browser.

```sh
npm ci
npx playwright install chromium
npm run test:browser
npm run format:check
```

The browser tests start their own local server and cover desktop and mobile layouts, keyboard and touch input, special fields, timers and tournaments. Run `npm run format` to format JavaScript, tests and `index.html`.

## Documentation

- [Game rules and architecture](documentation.md)
- [Roadmap](ROADMAP.md)
- [Stabilization notes](CHANGELOG.md)

## Source layout

Start with [game-controller.js](game-controller.js) for the application flow. [round-controller.js](round-controller.js) owns round setup and cleanup. [special-field-dispatcher.js](special-field-dispatcher.js) routes moves to the field actions. The [module overview](documentation.md#modulare-projektstruktur) lists each file and its responsibilities.

Keep local scripts in dependency order in `index.html` and update `expectedScriptOrder` in `run-all-tests.js` when adding or renaming a module.

## Development

Team project with AI-assisted development. The game is an ongoing learning and portfolio project.
