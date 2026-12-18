const TicTacSpecialFieldDispatcher = (() => {
    function create(context, { actions, shield, swap, resolveCornerMove }) {
        const { gameState, isSpecialFieldType, isCornerCell, advanceToNextTurn } = context;
        const handlers = {
            bomb: actions.activateBombField,
            shield: shield.activateShieldField,
            swap: swap.startSwap,
            wild: actions.activateWildField,
            cross: (context, index) => actions.activateCrossField(context, index, gameState.board[index]),
            diagonal: (context, index) => actions.activateDiagonalField(context, index, gameState.board[index]),
            shift: actions.activateShiftField,
            mirror: (context, index) => actions.activateMirrorField(context, index, gameState.board[index])
        };
        const types = Object.keys(handlers);

        function dispatch(index, remainingTurnMs = null) {
            gameState.lastTriggeredIndex = index;
            const type = types.find((name) => isSpecialFieldType(index, name));
            if (!type) {
                if (gameState.specialFields.enabled && isCornerCell(index)) return resolveCornerMove(context, index);
                gameState.activeSpecialEffects.extraTurn = false;
                return advanceToNextTurn();
            }
            const effects = gameState.activeSpecialEffects;
            if (
                type !== 'shield' &&
                effects.shield !== null &&
                effects.shieldOwner &&
                effects.shieldOwner !== gameState.currentPlayer
            ) {
                return shield.counterWithShield(context, index, type);
            }
            handlers[type](context, index, remainingTurnMs);
        }
        return { dispatch, selectSwapTarget: (index) => swap.selectTarget(context, index) };
    }
    return { create };
})();
