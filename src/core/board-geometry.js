/* exported TicTacBoardGeometry */

// Gemeinsame Brettregeln für Partie, Legende und die Simulation auf Brettkopien.
const TicTacBoardGeometry = (() => {
    const lineCache = new Map();

    function winningLines(size, length) {
        const key = size + '/' + length;
        if (lineCache.has(key)) return lineCache.get(key);
        const lines = [];
        const directions = [
            [0, 1],
            [1, 0],
            [1, 1],
            [1, -1]
        ];
        for (let row = 0; row < size; row++) {
            for (let column = 0; column < size; column++) {
                for (const [dr, dc] of directions) {
                    const endRow = row + (length - 1) * dr;
                    const endColumn = column + (length - 1) * dc;
                    if (endRow >= size || endColumn < 0 || endColumn >= size) continue;
                    const line = Array.from({ length }, (_, step) => (row + step * dr) * size + column + step * dc);
                    lines.push(Object.freeze(line));
                }
            }
        }
        lineCache.set(key, Object.freeze(lines));
        return lines;
    }

    /** Schiebt nur innerhalb der durch Schilde getrennten Abschnitte einer Zeile. */
    function shiftedRow(board, size, source, isBlocked) {
        const start = source - (source % size);
        const row = board.slice(start, start + size);
        let destination = size - 1;
        for (let column = size - 1; column >= 0; column--) {
            if (isBlocked(start + column)) {
                destination = column - 1;
            } else if (row[column]) {
                const symbol = row[column];
                row[column] = '';
                row[destination--] = symbol;
            }
        }
        return row;
    }

    function getNeighborIndices(boardSize, index) {
        index = Number(index);
        const row = Math.floor(index / boardSize),
            column = index % boardSize,
            neighbors = [];
        for (let rowStep = -1; rowStep <= 1; rowStep++) {
            for (let columnStep = -1; columnStep <= 1; columnStep++) {
                if (rowStep === 0 && columnStep === 0) continue;
                const neighborRow = row + rowStep,
                    neighborColumn = column + columnStep;
                if (neighborRow >= 0 && neighborRow < boardSize && neighborColumn >= 0 && neighborColumn < boardSize)
                    neighbors.push(neighborRow * boardSize + neighborColumn);
            }
        }
        return neighbors;
    }

    const directions = {
        cross: [
            [-1, 0],
            [1, 0],
            [0, -1],
            [0, 1]
        ],
        diagonal: [
            [-1, -1],
            [-1, 1],
            [1, -1],
            [1, 1]
        ]
    };
    function plan(type, size, source, isAvailable) {
        const row = Math.floor(source / size),
            col = source % size;
        const inside = (value) => value >= 0 && value < size;
        const direct = [],
            reflected = [];
        for (const [dr, dc] of directions[type]) {
            const outRow = !inside(row + dr),
                outCol = !inside(col + dc);
            if (!outRow && !outCol) {
                direct.push({ index: (row + dr) * size + col + dc, bounce: false });
                continue;
            }
            // Reflect only the axis that hit an edge; both axes reflect at a corner.
            const nr = row + 2 * (outRow ? -dr : dr);
            const nc = col + 2 * (outCol ? -dc : dc);
            if (inside(nr) && inside(nc)) reflected.push({ index: nr * size + nc, bounce: true, dr, dc });
        }
        const visited = new Set([source]);
        return [...direct, ...reflected].filter(({ index }) => {
            if (visited.has(index) || !isAvailable(index)) return false;
            visited.add(index);
            return true;
        });
    }

    return Object.freeze({ winningLines, shiftedRow, getNeighborIndices, plan });
})();
