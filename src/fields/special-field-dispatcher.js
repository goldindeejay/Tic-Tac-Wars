/* exported TicTacSpecialFieldDispatcher */

const TicTacSpecialFieldDispatcher = (() => {
    function create(context, handlers, registry) {
        const { gameState, advanceToNextTurn } = context;
        /**
         * Verbraucht das Feld vor der Aktion. Die Aktion oder der Konter setzt den Zugablauf fort.
         * @param {number} index Zuletzt gesetztes Symbol.
         * @param {number|null} [remainingTurnMs=null] Null bedeutet ohne Uhr, 0 bedeutet Zeitablauf.
         */
        function dispatch(index, remainingTurnMs = null, beginSwapSelection) {
            const { round } = gameState;
            round.lastTriggeredIndex = index;
            const field = registry.findAt(round.specialFields, index);
            if (!field) return advanceToNextTurn();
            // Auch ein Blindgänger oder ein gekontertes Feld wird genau einmal verbraucht.
            context.consumeSpecialField(index);
            const counter = field.counterable && handlers.shield.findCounter(gameState);
            if (counter) return handlers.shield.counterWithShield(context, counter);
            field.activate(handlers, { ...context, beginSwapSelection }, index, remainingTurnMs);
        }
        return { dispatch };
    }
    return { create };
})();
