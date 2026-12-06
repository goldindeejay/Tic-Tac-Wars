# Stabilization notes — 2026-12-06

- Corrected collisions in the adaptive AI memory and search cache by serializing board positions with their empty cells intact.
- Corrected alpha-beta cache semantics: pruned results are stored as lower/upper bounds rather than automatically exact scores.
- Included mirror fields in the AI's special-field detection.
- Replaced HTML interpolation in game and tournament status messages with text rendering.
- Controlled random values in the same JavaScript VM context as the code under test.
- Added regression checks for distinct learning keys, the storage version, the mirror-field bonus, text rendering and reference minimax.
- Aligned the documentation with current code: 7×7 requires seven symbols; the alternative five-symbol rule has not been implemented. Documented existing mirror and tournament features and described the adaptive algorithm without overstating it as Q-learning.
- Added README and ignore rules; excluded local logs and IDE metadata from this distribution.

## Compatibility

The new adaptive memory format uses `tictacwars_ai_memory_v2`. Old v1 entries cannot reliably be migrated because the old keys discard positions. They remain untouched in browser storage but will no longer be used. Other game statistics remain unchanged.

## Validation and limitations

Node.js syntax checks and the simulated-DOM test suite passed. The reference comparison covers standard 3×3 positions (X starts, O controlled by the AI, no special fields); it does not prove optimal play on larger boards, in adaptive mode, or with special fields. Browser navigation to the local file was blocked in the test environment. Visual behavior and full browser integration remain unverified. No remote repository has been modified.
