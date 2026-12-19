/* global TicTacLanguage */
/* global TicTacConfig, TicTacFieldRegistry, TicTacBoardGeometry */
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
                TicTacLanguage.text('Zeile ') + (Math.floor(index / size) + 1),
                TicTacLanguage.text('Spalte ') + ((index % size) + 1),
                gameState.round.board[index] || TicTacLanguage.text('leer')
            ];
            const field = TicTacFieldRegistry.findAt(gameState.round.specialFields, index);
            if (field) parts.push(field.label);
            const shield = getShield(gameState, index);
            if (shield)
                parts.push(
                    TicTacLanguage.text('geschützt'),
                    shield.counterAvailable
                        ? TicTacLanguage.text('Konter bereit')
                        : TicTacLanguage.text('Konter verbraucht')
                );
            if (cell.classList.contains('swap-target')) parts.push(TicTacLanguage.text('Tauschziel'));
            cell.setAttribute('aria-label', parts.join(', '));
        });
    }

    function findWinningLine({ round, settings }, player) {
        const lines = TicTacBoardGeometry.winningLines(settings.boardSize, settings.requiredToWin);
        const match = lines.find((line) => line.every((index) => round.board[index] === player));
        return match ? [...match] : null;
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
        getNeighborIndices: TicTacBoardGeometry.getNeighborIndices,
        consumeSpecialField,
        initializeSpecialFields,
        getShield,
        evaluateRound,
        hasWinningLine,
        getRoundResult
    };
})();
