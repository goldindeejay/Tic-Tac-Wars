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

    function isCornerCell(gameState, index) {
        return gameState.specialFields.cornerFields.includes(Number(index));
    }

    function isSpecialFieldType(gameState, index, type) {
        const fields = gameState.specialFields;
        return Boolean(fields[`${type}Enabled`] && fields[`${type}Fields`]?.includes(Number(index)));
    }

    function isSpecialCell(gameState, index) {
        return isCornerCell(gameState, index) || fieldTypes.some((type) => isSpecialFieldType(gameState, index, type));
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

    function consumeSpecialField(gameState, ui, index, type) {
        index = Number(index);
        // Eine Verschiebung kann einen anderen Feldtyp überrollen.
        for (const key of fieldListKeys) {
            const indices = gameState.specialFields[key];
            if (!indices) continue;
            const position = indices.indexOf(index);
            if (position !== -1) indices.splice(position, 1);
        }
        const cell = ui.cellContainer.children[index];
        if (cell) {
            cell.classList.remove(
                'special-field',
                'corner-field',
                'bomb-field',
                'shield-field',
                'swap-field',
                'wild-field',
                'cross-field',
                'diagonal-field',
                'shift-field',
                'mirror-field'
            );
            const fieldSymbol = cell.querySelector('.field-symbol');
            if (fieldSymbol) fieldSymbol.remove();
            cell.removeAttribute('title');
        }
    }

    function initializeSpecialFields(gameState, ui) {
        const totalCells = gameState.boardSize * gameState.boardSize;
        const cornerIndices = getCornerIndices(gameState.boardSize);
        for (const type of fieldTypes) gameState.specialFields[`${type}Fields`] = [];
        gameState.specialFields.cornerFields = gameState.specialFields.enabled ? cornerIndices : [];
        if (!gameState.specialFields.enabled) return;

        cornerIndices.forEach((index) => {
            const cell = ui.cellContainer.children[index];
            cell.classList.add('corner-field');
            cell.title = '⭐ Eckfeld: Gewährt genau einen Extrazug.';
        });

        const availableCells = [];
        for (let i = 0; i < totalCells; i++) if (!cornerIndices.includes(i)) availableCells.push(i);
        shuffleArray(availableCells);

        const fieldConfigs = [
            {
                enabled: 'bombEnabled',
                list: 'bombFields',
                className: 'bomb-field',
                tooltip: `💣 Bombenfeld: Zerstört 3x3-Umgebung (${TicTacConfig.chanceLabel('bombTrigger')} Zündchance).`
            },
            {
                enabled: 'shieldEnabled',
                list: 'shieldFields',
                className: 'shield-field',
                tooltip: '🛡️ Schildfeld: Schützt das Feld & neutralisiert den nächsten gegnerischen Effekt.'
            },
            {
                enabled: 'swapEnabled',
                list: 'swapFields',
                className: 'swap-field',
                tooltip: '🔄 Tauschfeld: Tauscht zwei belegte Felder miteinander.'
            },
            {
                enabled: 'wildEnabled',
                list: 'wildFields',
                className: 'wild-field',
                tooltip: `🃏 Übernahme-Joker: Bekehrt mit ${TicTacConfig.chanceLabel('wildTrigger')} Chance ein Gegnerfeld.`
            },
            {
                enabled: 'crossEnabled',
                list: 'crossFields',
                className: 'cross-field',
                tooltip: `➕ Kreuzfeld: Besetzt mit ${TicTacConfig.chanceLabel('directionalTrigger')} Chance direkte Nachbarn. Abpraller am Rand möglich.`
            },
            {
                enabled: 'diagonalEnabled',
                list: 'diagonalFields',
                className: 'diagonal-field',
                tooltip: `✖️ Diagonalfeld: Besetzt mit ${TicTacConfig.chanceLabel('directionalTrigger')} Chance diagonale Nachbarn. Abpraller am Rand möglich.`
            },
            {
                enabled: 'shiftEnabled',
                list: 'shiftFields',
                className: 'shift-field',
                tooltip: `⏩ Shift-Feld: Schiebt mit ${TicTacConfig.chanceLabel('shiftTrigger')} Chance die Reihe nach rechts zusammen.`
            },
            {
                enabled: 'mirrorEnabled',
                list: 'mirrorFields',
                className: 'mirror-field',
                tooltip: `🪞 Spiegelfeld: Kopiert dein Symbol mit ${TicTacConfig.chanceLabel('mirrorTrigger')} Chance auf das punktgespiegelte freie Feld.`
            }
        ];
        const activeConfigs = fieldConfigs.filter((field) => gameState.specialFields[field.enabled]);
        if (activeConfigs.length === 0) return;

        const fieldsPerType = Math.max(
            1,
            Math.floor(Math.floor(totalCells * TicTacConfig.board.specialFieldDensity) / activeConfigs.length)
        );
        activeConfigs.forEach((fieldConfig) => {
            if (availableCells.length > 0) {
                gameState.specialFields[fieldConfig.list] = availableCells.splice(0, fieldsPerType);
                gameState.specialFields[fieldConfig.list].forEach((index) => {
                    const cell = ui.cellContainer.children[index];
                    cell.classList.add(fieldConfig.className);
                    cell.title = fieldConfig.tooltip;
                });
            }
        });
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

    const fieldLabels = {
        bomb: 'Bombenfeld',
        shield: 'Schildfeld',
        swap: 'Tauschfeld',
        wild: 'Jokerfeld',
        cross: 'Kreuzfeld',
        diagonal: 'Diagonalfeld',
        shift: 'Shift-Feld',
        mirror: 'Spiegelfeld'
    };

    const fieldTypes = Object.keys(fieldLabels);
    const fieldListKeys = ['cornerFields', ...fieldTypes.map((type) => `${type}Fields`)];

    function refreshCellLabels(gameState, ui) {
        const size = gameState.boardSize;
        Array.from(ui.cellContainer.children).forEach((cell, index) => {
            const parts = [
                'Zeile ' + (Math.floor(index / size) + 1),
                'Spalte ' + ((index % size) + 1),
                gameState.board[index] || 'leer'
            ];
            const type = fieldTypes.find((key) => isSpecialFieldType(gameState, index, key));
            if (type) parts.push(fieldLabels[type]);
            else if (isCornerCell(gameState, index)) parts.push('Eckfeld');
            if (gameState.activeSpecialEffects.shield === index) parts.push('geschützt');
            if (cell.classList.contains('swap-target')) parts.push('Tauschziel');
            cell.setAttribute('aria-label', parts.join(', '));
        });
    }

    function hasWinningLine(gameState, player) {
        const size = gameState.boardSize,
            lineLength = gameState.requiredToWin;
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
                        if (gameState.board[cellIndex] !== player) {
                            lineComplete = false;
                            break;
                        }
                        winningIndices.push(cellIndex);
                    }
                    if (lineComplete) {
                        gameState.winningCellIndices = winningIndices;
                        return true;
                    }
                }
            }
        }
        return false;
    }

    function getRoundResult(gameState) {
        const first = gameState.currentPlayer === 'O' ? 'O' : 'X';
        const second = first === 'X' ? 'O' : 'X';
        if (hasWinningLine(gameState, first)) return first;
        if (hasWinningLine(gameState, second)) return second;
        return gameState.board.every((cell) => cell !== '') ? 'Tie' : '';
    }

    return {
        setBoardTabStop,
        handleBoardKeydown,
        refreshCellLabels,
        getCornerIndices,
        isCornerCell,
        isSpecialFieldType,
        isSpecialCell,
        getNeighborIndices,
        consumeSpecialField,
        initializeSpecialFields,
        hasWinningLine,
        getRoundResult
    };
})();
