/* global TicTacConfig, TicTacFieldRegistry */
/* exported TicTacBoardManager */

const TicTacBoardManager = (() => {
    function getCornerIndices(boardSize) {
        return [0, boardSize - 1, boardSize * (boardSize - 1), boardSize * boardSize - 1];
    }

    function shuffleArray(array) {
        for (let i = array.length - 1; i > 0; i--) {
            const j = Math.floor(Math.random() * (i + 1));
            [array[i], array[j]] = [array[j], array[i]];
        }
        return array;
    }

    function isSpecialFieldType(gameState, index, type) {
        return Boolean(gameState.round.specialFields[type]?.includes(Number(index)));
    }

    function isSpecialCell(gameState, index) {
        return Boolean(TicTacFieldRegistry.findAt(gameState.round.specialFields, Number(index)));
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

    function consumeSpecialField(gameState, ui, index) {
        index = Number(index);
        const positions = gameState.round.specialFields;
        // Bei Shift zählt der tatsächlich überrollte Typ.
        const field = TicTacFieldRegistry.findAt(positions, index);
        if (!field) return;
        const indices = positions[field.type];
        indices.splice(indices.indexOf(index), 1);
        const cell = ui.cellContainer.children[index];
        cell.classList.remove('special-field', 'comeback-highlight', field.className);
        cell.querySelector('.field-symbol')?.remove();
        cell.removeAttribute('title');
    }

    function placeField(gameState, ui, type, index) {
        if (
            !Object.hasOwn(TicTacFieldRegistry.byType, type) ||
            !Number.isInteger(index) ||
            gameState.round.board[index] !== '' ||
            isSpecialCell(gameState, index)
        )
            return false;
        const field = TicTacFieldRegistry.byType[type];
        gameState.round.specialFields[type].push(index);
        const cell = ui.cellContainer.children[index];
        cell.classList.add(field.className);
        cell.title = field.tooltip;
        return true;
    }

    function initializeSpecialFields(gameState, ui) {
        const { boardSize, specialFieldsEnabled, enabledTypes } = gameState.settings;
        if (!specialFieldsEnabled) return;
        const corners = getCornerIndices(boardSize);
        for (const index of corners) placeField(gameState, ui, 'corner', index);
        if (!enabledTypes.length) return;
        const totalCells = boardSize ** 2;
        const available = [];
        for (let i = 0; i < totalCells; i++) if (!corners.includes(i)) available.push(i);
        shuffleArray(available);
        // Bei Platzmangel sollen alle gewählten Typen dieselbe Chance haben.
        const types = enabledTypes.length > available.length ? shuffleArray([...enabledTypes]) : enabledTypes;
        const fieldsPerType = Math.max(
            1,
            Math.floor((totalCells * TicTacConfig.board.specialFieldDensity) / types.length)
        );
        for (const type of types) {
            for (const index of available.splice(0, fieldsPerType)) placeField(gameState, ui, type, index);
        }
    }

    function setBoardTabStop(container, cell) {
        if (!cell) return;
        for (const other of container.children) other.tabIndex = other === cell ? 0 : -1;
    }

    function handleBoardKeydown(event, container, size) {
        const cell = event.target.closest('.cell');
        if (!cell || event.defaultPrevented || event.altKey || event.ctrlKey || event.metaKey) return;
        // Activation uses native button clicks and the existing game input lock.
        if (event.repeat && (event.key === 'Enter' || event.key === ' ')) {
            event.preventDefault();
            return;
        }
        const index = Number(cell.dataset.index);
        let row = Math.floor(index / size),
            column = index % size;
        switch (event.key) {
            case 'ArrowUp':
                row--;
                break;
            case 'ArrowDown':
                row++;
                break;
            case 'ArrowLeft':
                column--;
                break;
            case 'ArrowRight':
                column++;
                break;
            default:
                return;
        }
        event.preventDefault();
        event.stopPropagation();
        if (row >= 0 && row < size && column >= 0 && column < size) {
            const nextCell = container.children[row * size + column];
            setBoardTabStop(container, nextCell);
            nextCell?.focus();
        }
    }

    function getShield(gameState, index) {
        return gameState.round.activeSpecialEffects.shields.find((shield) => shield.cellIndex === Number(index));
    }

    function refreshCellLabels(gameState, ui) {
        const size = gameState.settings.boardSize;
        Array.from(ui.cellContainer.children).forEach((cell, index) => {
            const parts = [
                'Zeile ' + (Math.floor(index / size) + 1),
                'Spalte ' + ((index % size) + 1),
                gameState.round.board[index] || 'leer'
            ];
            const field = TicTacFieldRegistry.findAt(gameState.round.specialFields, index);
            if (field) parts.push(field.label);
            const shield = getShield(gameState, index);
            if (shield) parts.push('geschützt', shield.counterAvailable ? 'Konter bereit' : 'Konter verbraucht');
            if (cell.classList.contains('swap-target')) parts.push('Tauschziel');
            cell.setAttribute('aria-label', parts.join(', '));
        });
    }

    function findWinningLine(gameState, player) {
        const size = gameState.settings.boardSize,
            lineLength = gameState.settings.requiredToWin;
        const directions = [
            { rowStep: 0, columnStep: 1 },
            { rowStep: 1, columnStep: 0 },
            { rowStep: 1, columnStep: 1 },
            { rowStep: 1, columnStep: -1 }
        ];
        for (let row = 0; row < size; row++) {
            for (let column = 0; column < size; column++) {
                for (const { rowStep, columnStep } of directions) {
                    if (
                        row + (lineLength - 1) * rowStep < 0 ||
                        row + (lineLength - 1) * rowStep >= size ||
                        column + (lineLength - 1) * columnStep < 0 ||
                        column + (lineLength - 1) * columnStep >= size
                    )
                        continue;
                    let lineComplete = true;
                    const winningIndices = [];
                    for (let i = 0; i < lineLength; i++) {
                        const cellIndex = (row + i * rowStep) * size + (column + i * columnStep);
                        if (gameState.round.board[cellIndex] !== player) {
                            lineComplete = false;
                            break;
                        }
                        winningIndices.push(cellIndex);
                    }
                    if (lineComplete) return winningIndices;
                }
            }
        }
        return null;
    }

    function hasWinningLine(gameState, player) {
        return findWinningLine(gameState, player) !== null;
    }

    /**
     * Prüft bei gleichzeitigen Gewinnlinien zuerst das Symbol am Zug. Nur der Rundenabschluss
     * speichert die Linie, damit die KI auch hypothetische Stellungen auswerten kann.
     * @param {GameState} gameState
     * @returns {{winner: PlayerSymbol|'Tie'|'', winningCellIndices: number[]}} Ein leerer Gewinner bedeutet, die Runde läuft weiter.
     */
    function evaluateRound(gameState) {
        const first = gameState.round.currentPlayer === 'O' ? 'O' : 'X';
        const second = first === 'X' ? 'O' : 'X';
        for (const winner of [first, second]) {
            const winningCellIndices = findWinningLine(gameState, winner);
            if (winningCellIndices) return { winner, winningCellIndices };
        }
        return { winner: gameState.round.board.every((cell) => cell !== '') ? 'Tie' : '', winningCellIndices: [] };
    }

    function getRoundResult(gameState) {
        return evaluateRound(gameState).winner;
    }

    return {
        setBoardTabStop,
        handleBoardKeydown,
        refreshCellLabels,
        getCornerIndices,
        placeField,
        isSpecialFieldType,
        isSpecialCell,
        getNeighborIndices,
        consumeSpecialField,
        initializeSpecialFields,
        getShield,
        evaluateRound,
        hasWinningLine,
        getRoundResult
    };
})();
