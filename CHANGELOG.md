# Changelog

## 1.1.0

- Paused pending gameplay actions during help, validated stored profiles and removed the external particle dependency.
- Added Turkish and Spanish, selectable music tracks, opt-in game preferences and higher contrast board markers.
- Added special tile reply search, strategic swap targeting, transferable adaptive values and automated AI comparisons.
- Added installable offline play, full screen, versioned ZIP releases, coverage thresholds and visual browser checks.


- Added an English interface alongside German, a saved menu preference and a German README.
- Fixed the Shift log entry for a blocked row.
- Fixed initial tutorial focus on phones and reset the legend scroll position on every open.
- Added replayable demos for all nine tile types with reduced-motion support.
- Added original opt-in music with shared volume and mute controls. Invalid saved volume settings now fall back to the default.

- Added probability-weighted first-move previews for all nine field types and shared geometry for play and search.
- Added fork detection and time-budgeted alpha-beta search. Expanded the classic 3×3 reference test to both sides to move.
- Added a test-only Web Worker comparison and depth and node counts to benchmarks.

- Added 120 seeded matches, a shared test clock, LCOV reports and benchmarks for all three board sizes.
- Updated Playwright and added Chromium, Firefox and WebKit jobs to GitHub Actions. CI also publishes coverage and benchmark results.

- Organized classic browser scripts under `src/` and Playwright scenarios under `tests/browser/`. Direct file startup still works.
- Split styles into nine files under `styles/` with shared CSS variables. When copying the game, keep both `src/` and `styles/` alongside `index.html`.
- Documented state, fields and move handling with JSDoc. Added ESLint and `npm run check`, and extended formatting to CSS.
- Added checks for script and stylesheet inclusion, CSS variable definitions and stylesheet loading in Chromium.

## Stabilization notes — 2026-12-06

- Corrected collisions in the adaptive AI memory and search cache by serializing board positions with their empty cells intact.
- Corrected alpha-beta cache semantics: pruned results are stored as lower/upper bounds rather than automatically exact scores.
- Included mirror fields in the AI's special-field detection.
- Replaced HTML interpolation in game and tournament status messages with text rendering.
- Controlled random values in the same JavaScript VM context as the code under test.
- Added regression checks for distinct learning keys, the storage version, the mirror-field bonus, text rendering and reference minimax.
- Aligned the documentation with current code: 7×7 requires seven symbols; the alternative five-symbol rule has not been implemented. Documented existing mirror and tournament features and described the adaptive algorithm without overstating it as Q-learning.
- Added README and ignore rules; excluded local logs and IDE metadata from this distribution.

### Compatibility

The new adaptive memory format uses `tictacwars_ai_memory_v2`. Old v1 entries cannot reliably be migrated because the old keys discard positions. They remain untouched in browser storage but will no longer be used. Other game statistics remain unchanged.

### Validation and limitations

Node.js syntax checks and the simulated-DOM test suite passed. The reference comparison covers standard 3×3 positions (X starts, O controlled by the AI, no special fields); it does not prove optimal play on larger boards, in adaptive mode, or with special fields. The test environment at that time blocked local file navigation. The current Playwright suite also covers direct file startup.
