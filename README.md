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

## Tests

With Node.js 22 installed, run:

```sh
node run-all-tests.js
```

The suite uses a lightweight simulated DOM and includes a comparison against reference minimax over 2,097 reachable positions for the ordinary 3×3 game with X starting and O controlled by the hard-mode AI. This does not replace browser integration tests.

## Documentation

- [Game rules and architecture](documentation.md)
- [Roadmap](To_Do.md)
- [Stabilization notes](CHANGELOG.md)

## Development

Team project with AI-assisted development. The game is an ongoing learning and portfolio project.
