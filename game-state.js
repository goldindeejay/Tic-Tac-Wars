function createGameState() {
    return {
        board: [],
        boardSize: 3,
        requiredToWin: 3,
        currentPlayer: '',
        playerSymbol: 'X',
        computerSymbol: 'O',
        roundOver: false,
        boardInputEnabled: false,
        roundId: 0,
        isComputerThinking: false,
        scores: {
            player: 0,
            computer: 0,
            ties: 0
        },
        playMode: 'computer',
        difficulty: 'middle',
        player1Name: 'Spieler 1',
        player2Name: 'Spieler 2',
        humanTurn: null,
        winningCellIndices: [],
        specialFields: {
            enabled: false,
            bombEnabled: false,
            shieldEnabled: false,
            swapEnabled: false,
            wildEnabled: false,
            crossEnabled: false,
            diagonalEnabled: false,
            shiftEnabled: false,
            mirrorEnabled: false,
            cornerFields: [],
            bombFields: [],
            shieldFields: [],
            swapFields: [],
            wildFields: [],
            crossFields: [],
            diagonalFields: [],
            shiftFields: [],
            mirrorFields: []
        },
        activeSpecialEffects: {
            extraTurn: false,
            shield: null,
            shieldOwner: null,
            swapMode: false,
            swapFirstCell: null
        },
        // Comeback-Mechanismus
        comebackMechanism: {
            enabled: false,
            playerAdvantage: null,
            advantageLevel: 0,
            midMatchSpawned: false,
            emergencySpawned: false
        }
    };
}
