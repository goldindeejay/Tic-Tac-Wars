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
        index = Number(index);
        const map = {
            bomb: ['bombEnabled', 'bombFields'],
            shield: ['shieldEnabled', 'shieldFields'],
            swap: ['swapEnabled', 'swapFields'],
            wild: ['wildEnabled', 'wildFields'],
            cross: ['crossEnabled', 'crossFields'],
            diagonal: ['diagonalEnabled', 'diagonalFields'],
            shift: ['shiftEnabled', 'shiftFields'],
            mirror: ['mirrorEnabled', 'mirrorFields']
        };
        const entry = map[type];
        return entry
            ? Boolean(
                  gameState.specialFields[entry.at(0)] &&
                  gameState.specialFields[entry.at(1)] &&
                  gameState.specialFields[entry.at(1)].includes(index)
              )
            : false;
    }

    function isAnySpecialField(gameState, index) {
        return (
            isCornerCell(gameState, index) ||
            ['bomb', 'shield', 'swap', 'wild', 'cross', 'diagonal', 'shift', 'mirror'].some((t) =>
                isSpecialFieldType(gameState, index, t)
            )
        );
    }

    function getNeighborCells(boardSize, index) {
        index = Number(index);
        const row = Math.floor(index / boardSize),
            col = index % boardSize,
            neighbors = [];
        for (let dr = -1; dr <= 1; dr++) {
            for (let dc = -1; dc <= 1; dc++) {
                if (dr === 0 && dc === 0) continue;
                const nr = row + dr,
                    nc = col + dc;
                if (nr >= 0 && nr < boardSize && nc >= 0 && nc < boardSize) neighbors.push(nr * boardSize + nc);
            }
        }
        return neighbors;
    }

    function consumeSpecialField(gameState, ui, index, type) {
        index = Number(index);
        const keys = [
            'cornerFields',
            'bombFields',
            'shieldFields',
            'swapFields',
            'wildFields',
            'crossFields',
            'diagonalFields',
            'shiftFields',
            'mirrorFields'
        ];
        keys.forEach((k) => {
            if (Array.isArray(gameState.specialFields[k])) {
                gameState.specialFields[k] = gameState.specialFields[k].filter((i) => Number(i) !== index);
            }
        });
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
            const sym = cell.querySelector('.field-symbol');
            if (sym) sym.remove();
            cell.removeAttribute('title');
        }
    }

    function initializeSpecialFields(gameState, ui) {
        const totalCells = gameState.boardSize * gameState.boardSize;
        const cornerIndices = getCornerIndices(gameState.boardSize);
        [
            'bombFields',
            'shieldFields',
            'swapFields',
            'wildFields',
            'crossFields',
            'diagonalFields',
            'shiftFields',
            'mirrorFields'
        ].forEach((k) => (gameState.specialFields[k] = []));
        gameState.specialFields.cornerFields = cornerIndices;

        cornerIndices.forEach((index) => {
            const cell = ui.cellContainer.children[index];
            cell.classList.add('corner-field');
            cell.title = '⭐ Eckfeld: Gewährt genau einen Extrazug.';
        });

        const availableCells = [];
        for (let i = 0; i < totalCells; i++) if (!cornerIndices.includes(i)) availableCells.push(i);
        shuffleArray(availableCells);

        const configs = [
            {
                enabled: 'bombEnabled',
                list: 'bombFields',
                cls: 'bomb-field',
                tip: `💣 Bombenfeld: Zerstört 3x3-Umgebung (${TicTacConfig.chanceLabel('bombTrigger')} Zündchance).`
            },
            {
                enabled: 'shieldEnabled',
                list: 'shieldFields',
                cls: 'shield-field',
                tip: '🛡️ Schildfeld: Schützt das Feld & neutralisiert den nächsten gegnerischen Effekt.'
            },
            {
                enabled: 'swapEnabled',
                list: 'swapFields',
                cls: 'swap-field',
                tip: '🔄 Tauschfeld: Tauscht zwei belegte Felder miteinander.'
            },
            {
                enabled: 'wildEnabled',
                list: 'wildFields',
                cls: 'wild-field',
                tip: `🃏 Übernahme-Joker: Bekehrt mit ${TicTacConfig.chanceLabel('wildTrigger')} Chance ein Gegnerfeld.`
            },
            {
                enabled: 'crossEnabled',
                list: 'crossFields',
                cls: 'cross-field',
                tip: `➕ Kreuzfeld: Besetzt mit ${TicTacConfig.chanceLabel('directionalTrigger')} Chance direkte Nachbarn. Abpraller am Rand möglich.`
            },
            {
                enabled: 'diagonalEnabled',
                list: 'diagonalFields',
                cls: 'diagonal-field',
                tip: `✖️ Diagonalfeld: Besetzt mit ${TicTacConfig.chanceLabel('directionalTrigger')} Chance diagonale Nachbarn. Abpraller am Rand möglich.`
            },
            {
                enabled: 'shiftEnabled',
                list: 'shiftFields',
                cls: 'shift-field',
                tip: `⏩ Shift-Feld: Schiebt mit ${TicTacConfig.chanceLabel('shiftTrigger')} Chance die Reihe nach rechts zusammen.`
            },
            {
                enabled: 'mirrorEnabled',
                list: 'mirrorFields',
                cls: 'mirror-field',
                tip: `🪞 Spiegelfeld: Kopiert dein Symbol mit ${TicTacConfig.chanceLabel('mirrorTrigger')} Chance auf das punktgespiegelte freie Feld.`
            }
        ];
        const activeConfigs = configs.filter((c) => gameState.specialFields[c.enabled]);
        if (activeConfigs.length === 0) return;

        const fieldsPerType = Math.max(
            1,
            Math.floor(Math.floor(totalCells * TicTacConfig.board.specialFieldDensity) / activeConfigs.length)
        );
        activeConfigs.forEach((cfg) => {
            if (availableCells.length > 0) {
                gameState.specialFields[cfg.list] = availableCells.splice(0, fieldsPerType);
                gameState.specialFields[cfg.list].forEach((index) => {
                    const cell = ui.cellContainer.children[index];
                    cell.classList.add(cfg.cls);
                    cell.title = cfg.tip;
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
            col = index % size;
        switch (event.key) {
            case 'ArrowUp':
                row--;
                break;
            case 'ArrowDown':
                row++;
                break;
            case 'ArrowLeft':
                col--;
                break;
            case 'ArrowRight':
                col++;
                break;
            default:
                return;
        }
        event.preventDefault();
        event.stopPropagation();
        if (row >= 0 && row < size && col >= 0 && col < size) {
            const nextCell = container.children[row * size + col];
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

    function refreshCellLabels(gameState, ui) {
        const size = gameState.boardSize;
        Array.from(ui.cellContainer.children).forEach((cell, index) => {
            const parts = [
                'Zeile ' + (Math.floor(index / size) + 1),
                'Spalte ' + ((index % size) + 1),
                gameState.board[index] || 'leer'
            ];
            const type = Object.keys(fieldLabels).find((key) => isSpecialFieldType(gameState, index, key));
            if (type) parts.push(fieldLabels[type]);
            else if (isCornerCell(gameState, index)) parts.push('Eckfeld');
            if (gameState.activeSpecialEffects.shield === index) parts.push('geschützt');
            if (cell.classList.contains('swap-target')) parts.push('Tauschziel');
            cell.setAttribute('aria-label', parts.join(', '));
        });
    }

    function checkWinnerForPlayer(gameState, player) {
        const size = gameState.boardSize,
            req = gameState.requiredToWin;
        const dirs = [
            { dr: 0, dc: 1 },
            { dr: 1, dc: 0 },
            { dr: 1, dc: 1 },
            { dr: 1, dc: -1 }
        ];
        for (let r = 0; r < size; r++) {
            for (let c = 0; c < size; c++) {
                for (const { dr, dc } of dirs) {
                    if (
                        r + (req - 1) * dr < 0 ||
                        r + (req - 1) * dr >= size ||
                        c + (req - 1) * dc < 0 ||
                        c + (req - 1) * dc >= size
                    )
                        continue;
                    let win = true;
                    const combo = [];
                    for (let i = 0; i < req; i++) {
                        const idx = (r + i * dr) * size + (c + i * dc);
                        if (gameState.board[idx] !== player) {
                            win = false;
                            break;
                        }
                        combo.push(idx);
                    }
                    if (win) {
                        gameState.combinationArray = combo;
                        return true;
                    }
                }
            }
        }
        return false;
    }

    function checkWinner(gameState) {
        const first = gameState.currentPlayer === 'O' ? 'O' : 'X';
        const second = first === 'X' ? 'O' : 'X';
        if (checkWinnerForPlayer(gameState, first)) return first;
        if (checkWinnerForPlayer(gameState, second)) return second;
        return gameState.board.every((cell) => cell !== '') ? 'Tie' : '';
    }

    return {
        setBoardTabStop,
        handleBoardKeydown,
        refreshCellLabels,
        getCornerIndices,
        isCornerCell,
        isSpecialFieldType,
        isAnySpecialField,
        getNeighborCells,
        consumeSpecialField,
        initializeSpecialFields,
        checkWinnerForPlayer,
        checkWinner
    };
})();
