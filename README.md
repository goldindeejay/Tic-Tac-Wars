# Tic-Tac-Wars

**English** · [Deutsch](README.de.md) · [GitHub Actions](https://github.com/goldindeejay/Tic-Tac-Wars/actions/workflows/tests.yml)

A browser-based strategy game inspired by Tic-Tac-Toe, built with HTML, CSS and JavaScript. The project includes configurable boards, optional special fields, an adaptive opponent and local multiplayer.

## Run locally

Open `index.html` in a modern browser, or serve this directory using `python3 -m http.server 8000` and visit `http://localhost:8000`. No build step is required. The optional particle effects use tsParticles from a CDN and need an Internet connection.

## Language, help and sound

- Choose **English** or **Deutsch** at the top of the main menu. Switching languages reloads the page. The browser remembers the choice when storage is available. The default is German. With the server running, open [English](http://localhost:8000/?lang=en) or [German](http://localhost:8000/?lang=de) to choose before the tutorial.
- The tutorial opens with **Next** focused on desktop. On phones the tutorial and legend open at the top. Press Escape to close either dialog.
- Open **Legend** under the board to replay a successful example of any of the nine tile types. The demo uses its own board. With reduced motion enabled it shows the result immediately.
- Press **♫** in the audio controls for an original eight-bar Web Audio loop. Music starts off, follows the volume and mute controls and stops while the tab is hidden.

## Features

- 3×3, 5×5 and 7×7 boards (3, 5 or 7 consecutive symbols to win).
- Local two-player mode and four computer difficulty settings.
- Alpha-beta search with fork detection, probability-weighted special fields and iterative deepening on larger boards.
- Adaptive move scoring based on previous outcomes, stored locally in the browser.
- Corners grant one extra move without chaining. Choose from bombs, shields, swaps, wild cards, crosses, diagonals, shifts and mirrors. A 3×3 board fits up to five of those types alongside the corners.
- Optional comeback tiles, single games, best-of-three and best-of-five series.
- Blitz gives human players ten seconds per turn, including swap selection. The clock keeps running while help is open. At timeout the game chooses a random legal move or swap target.
- Exportable move history and local statistics from player one’s perspective. Statistics and adaptive AI memory have separate reset controls.

The AI evaluates the possible outcomes of each candidate move on a copy of the board. It weighs random effects by their probabilities and accounts for shields and corner turns. Subsequent plies use ordinary placements. On larger boards the search targets 10 ms and keeps the last completed depth. Classic 3×3 is solved without a timer. See the [strategy and limits](documentation.md#zugwahl-der-ki).

## Keyboard controls

Use Tab to enter or leave the board, the arrow keys to select a cell, and Enter or Space to play (or confirm a swap target).

## Configuration

Edit `src/core/game-config.js` and reload the page to change gameplay timings (milliseconds), probabilities (0 to 1), AI parameters, comeback rules, field density and UI limits. The English catalog and language selector load first so that the field registry can format labels during startup. The menu, tutorial, legend and field tooltips read their chance labels from the same configuration.

Edit [styles/variables.css](styles/variables.css) to adjust shared colors, sizes, shadows and transition timing. The board uses `--color-x` and `--color-o` for player symbols.

## Local checks

Use Node.js 22.13 or later in the 22.x line, or Node.js 24 or newer. The regression tests run without installing dependencies.

```sh
npm test
```

The runner loads local scripts in HTML order and gives each `tests/*.test.cjs` suite a fresh simulated DOM and storage. The AI tests compare hard-mode moves against reference minimax over all 4,520 reachable nonterminal positions of the ordinary 3×3 game with X starting. The computer plays the side to move.

Install the pinned tools with `npm ci`. Run `npm run check` for Prettier, ESLint and regression tests. The Playwright suite runs separately. Install the browsers once after updating Playwright.

```sh
npm ci
npm run check
npm run test:coverage
npm run benchmark
npx playwright install chromium firefox webkit
npm run test:browser:all
```

The Node suite includes 120 reproducible matches. Run `npm run test:random` for these alone or `npm run test:random -- 41` for the twelve combinations of one seed. Coverage measures the game scripts exercised by Node and writes `coverage/lcov.info`. Benchmarks measure board evaluation and hard-mode move selection on each board size and write `benchmarks/results.json`.

`npm run test:browser` defaults to Chromium. Pass `-- firefox` or `-- webkit` to select one engine. On Linux, `npx playwright install --with-deps chromium firefox webkit` also installs the required system libraries and may require administrator privileges.

The browser tests start their own local server and cover desktop and mobile layouts, keyboard and touch input, language changes, music controls, legend demos, special fields, timers and tournaments. They also open `index.html` directly and play six complete Chaos matches across all board sizes in local two-player and adaptive AI modes. A test-only Web Worker compares the same 7×7 decision on the main thread and in a worker.

Use `npm run lint` for ESLint alone. Run `npm run format:check` to check formatting or `npm run format` to apply Prettier to source scripts, CSS, tests, the ESLint configuration and HTML.

## Documentation

- [Game rules and architecture](documentation.md)
- [Roadmap](ROADMAP.md)
- [Changelog](CHANGELOG.md)

## Source layout

| Directory | Contents |
| --- | --- |
| `src/core/` | Configuration, match state, board, turns, scores and timers |
| `src/ai/` | Move search, special-field previews and adaptive memory |
| `src/fields/` | Special fields, counters and comeback mechanics |
| `src/ui/` | Languages, menu, input, dialogs and startup |
| `src/effects/` | Animation, particles, music, sound effects and local statistics |
| `styles/` | Shared variables, component styles, animations and responsive rules |
| `tests/` | Node suites, simulated DOM, coverage, benchmarks and Playwright entry point |
| `tests/browser/` | Full matches, mobile layouts, animations and special-field settings |

[src/core/game-controller.js](src/core/game-controller.js) connects the controllers and coordinates move resolution. [src/core/game-state.js](src/core/game-state.js) separates immutable match settings, scores and per-round data. [src/ui/input-controller.js](src/ui/input-controller.js) checks the active phase before accepting moves, timeouts and swap selections. [src/core/round-controller.js](src/core/round-controller.js) owns round setup and cleanup.

[src/fields/special-field-registry.js](src/fields/special-field-registry.js) defines the nine field types and their actions. [src/fields/special-field-dispatcher.js](src/fields/special-field-dispatcher.js) resolves each field and checks shield counters. The [module overview](documentation.md#modulare-projektstruktur) lists each file and its responsibilities.

Keep local scripts in dependency order in `index.html` and update `expectedScriptOrder` in `run-all-tests.js` when adding or renaming a module. Declare dependencies with `/* global … */` and public bindings with `/* exported … */` in classic scripts. JSDoc types for match state and field definitions live in `src/core/game-state.js` and `src/fields/special-field-registry.js`.

## Development

Team project with AI-assisted development. The game is an ongoing learning and portfolio project.
