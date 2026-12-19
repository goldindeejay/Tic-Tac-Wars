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
            label: TicTacLanguage.text('Eckfeld'),
            tooltip: TicTacLanguage.text('⭐ Eckfeld: Gewährt genau einen Extrazug.'),
            counterable: false,
            activate: (handlers, context, index) => handlers.resolveCornerMove(context, index)
        },
        bomb: {
            label: TicTacLanguage.text('Bombenfeld'),
            tooltip: TicTacLanguage.text`💣 Bombenfeld: Zerstört 3x3-Umgebung (${chance('bombTrigger')} Zündchance).`,
            activate: ({ actions }, context, index) => actions.activateBombField(context, index)
        },
        shield: {
            label: TicTacLanguage.text('Schildfeld'),
            tooltip: TicTacLanguage.text(
                '🛡️ Schildfeld: Schützt das Feld & neutralisiert den nächsten gegnerischen Effekt.'
            ),
            counterable: false,
            activate: ({ shield }, context, index) => shield.activateShieldField(context, index)
        },
        swap: {
            label: TicTacLanguage.text('Tauschfeld'),
            tooltip: TicTacLanguage.text('🔄 Tauschfeld: Tauscht zwei belegte Felder miteinander.'),
            activate: ({ swap }, context, index, remaining) => swap.startSwap(context, index, remaining)
        },
        wild: {
            label: TicTacLanguage.text('Jokerfeld'),
            tooltip: TicTacLanguage.text`🃏 Übernahme-Joker: Bekehrt mit ${chance('wildTrigger')} Chance ein Gegnerfeld.`,
            activate: ({ actions }, context, index) => actions.activateWildField(context, index)
        },
        cross: {
            label: TicTacLanguage.text('Kreuzfeld'),
            tooltip: TicTacLanguage.text`➕ Kreuzfeld: Besetzt mit ${chance('directionalTrigger')} Chance direkte Nachbarn. Abpraller am Rand möglich.`,
            activate: ({ actions }, context, index) =>
                actions.activateCrossField(context, index, context.gameState.round.board[index])
        },
        diagonal: {
            label: TicTacLanguage.text('Diagonalfeld'),
            tooltip: TicTacLanguage.text`✖️ Diagonalfeld: Besetzt mit ${chance('directionalTrigger')} Chance diagonale Nachbarn. Abpraller am Rand möglich.`,
            activate: ({ actions }, context, index) =>
                actions.activateDiagonalField(context, index, context.gameState.round.board[index])
        },
        shift: {
            label: TicTacLanguage.text('Shift-Feld'),
            tooltip: TicTacLanguage.text`⏩ Shift-Feld: Schiebt mit ${chance('shiftTrigger')} Chance die Reihe nach rechts zusammen.`,
            activate: ({ actions }, context, index) => actions.activateShiftField(context, index)
        },
        mirror: {
            label: TicTacLanguage.text('Spiegelfeld'),
            tooltip: TicTacLanguage.text`🪞 Spiegelfeld: Kopiert dein Symbol mit ${chance('mirrorTrigger')} Chance auf das punktgespiegelte freie Feld.`,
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
