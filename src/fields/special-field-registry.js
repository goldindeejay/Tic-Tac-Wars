/* global TicTacLanguage */
/* global TicTacConfig */
/* exported TicTacFieldRegistry */

/**
 * @typedef {'corner'|'bomb'|'shield'|'swap'|'wild'|'cross'|'diagonal'|'shift'|'mirror'} FieldType
 *
 * @typedef {Object} FieldDefinition
 * @property {FieldType} type
 * @property {string} className
 * @property {string|null} toggleId Ecken haben keinen eigenen Schalter.
 * @property {string} label
 * @property {string} tooltip
 * @property {boolean} counterable Darf ein gegnerischer Schild die Aktion abfangen?
 * @property {function(Object, Object, number, (number|null)): void} activate Aktion mit Controllern, Kontext, Index und Restzeit.
 */
const TicTacFieldRegistry = (() => {
    const chance = (key) => TicTacConfig.chanceLabel(key);
    const definitions = {
        corner: {
            label: TicTacLanguage.text('corner'),
            tooltip: TicTacLanguage.text('tipCorner'),
            counterable: false,
            activate: (handlers, context, index) => handlers.resolveCornerMove(context, index)
        },
        bomb: {
            label: TicTacLanguage.text('bomb'),
            tooltip: TicTacLanguage.text('tipBomb', chance('bombTrigger')),
            activate: ({ actions }, context, index) => actions.activateBombField(context, index)
        },
        shield: {
            label: TicTacLanguage.text('shield'),
            tooltip: TicTacLanguage.text('tipShield'),
            counterable: false,
            activate: ({ shield }, context, index) => shield.activateShieldField(context, index)
        },
        swap: {
            label: TicTacLanguage.text('swap'),
            tooltip: TicTacLanguage.text('tipSwap'),
            activate: ({ swap }, context, index, remaining) => swap.startSwap(context, index, remaining)
        },
        wild: {
            label: TicTacLanguage.text('wild'),
            tooltip: TicTacLanguage.text('tipWild', chance('wildTrigger')),
            activate: ({ actions }, context, index) => actions.activateWildField(context, index)
        },
        cross: {
            label: TicTacLanguage.text('cross'),
            tooltip: TicTacLanguage.text('tipCross', chance('directionalTrigger')),
            activate: ({ actions }, context, index) =>
                actions.activateCrossField(context, index, context.gameState.round.board[index])
        },
        diagonal: {
            label: TicTacLanguage.text('diagonal'),
            tooltip: TicTacLanguage.text('tipDiagonal', chance('directionalTrigger')),
            activate: ({ actions }, context, index) =>
                actions.activateDiagonalField(context, index, context.gameState.round.board[index])
        },
        shift: {
            label: TicTacLanguage.text('shift'),
            tooltip: TicTacLanguage.text('tipShift', chance('shiftTrigger')),
            activate: ({ actions }, context, index) => actions.activateShiftField(context, index)
        },
        mirror: {
            label: TicTacLanguage.text('mirror'),
            tooltip: TicTacLanguage.text('tipMirror', chance('mirrorTrigger')),
            activate: ({ actions }, context, index) =>
                actions.activateMirrorField(context, index, context.gameState.round.board[index])
        }
    };
    const all = Object.freeze(
        Object.entries(definitions).map(([type, definition]) =>
            Object.freeze({
                type,
                className: type + '-field',
                toggleId: type === 'corner' ? null : type + '-fields-toggle',
                counterable: true,
                ...definition
            })
        )
    );
    const selectable = Object.freeze(all.filter((field) => field.toggleId));
    const byType = Object.freeze(Object.fromEntries(all.map((field) => [field.type, field])));
    /**
     * @returns {Record<FieldType, number[]>} Pro Typ eine eigene, anfangs leere Indexliste.
     */
    const emptyPositions = () => Object.fromEntries(all.map(({ type }) => [type, []]));
    /**
     * @param {Record<FieldType, number[]>} positions
     * @param {number} index
     * @returns {Readonly<FieldDefinition>|undefined} Normale und verbrauchte Felder liefern undefined.
     */
    const findAt = (positions, index) => all.find(({ type }) => positions[type].includes(index));
    return Object.freeze({ all, selectable, byType, emptyPositions, findAt });
})();
