/* global TicTacLanguage, TicTacGameState, TicTacFieldPreview */
/* global TicTacConfig, TicTacFieldRegistry, TicTacBoardGeometry */
/* exported TicTacFieldAnimations */

const TicTacFieldAnimations = (() => {
    const { plan } = TicTacBoardGeometry;
    const types = [...TicTacFieldRegistry.all.map((field) => field.type), 'ricochet'];
    const reduced = () => window.matchMedia?.('(prefers-reduced-motion: reduce)').matches === true;
    const { flightTime, fieldPulse, trailFade, demoPlacement } = TicTacConfig.timings;

    function pulse(cell, type, schedule) {
        if (!cell) return;
        const name = 'fx-' + type;
        cell.classList.remove(name);
        // Replay an effect if the same tile is reached again before its previous glow fades.
        void cell.offsetWidth;
        cell.classList.add(name);
        schedule(() => cell.classList.remove(name), fieldPulse);
    }

    function clear(grid) {
        grid.parentElement?.querySelectorAll('.ricochet-trail').forEach((el) => el.remove());
        for (const cell of grid.children) cell.classList.remove(...types.map((type) => 'fx-' + type));
    }

    function trail(grid, source, target, size, schedule) {
        const host = grid.parentElement;
        if (reduced() || !host) return;
        const origin = host.getBoundingClientRect();
        const field = grid.getBoundingClientRect();
        if (!field.width || !field.height) return;
        const center = (el) => {
            const r = el.getBoundingClientRect();
            return [r.left - origin.left + r.width / 2, r.top - origin.top + r.height / 2];
        };
        const a = center(grid.children[source]),
            b = center(grid.children[target.index]);
        const vx = (target.dc * field.width) / size,
            vy = (target.dr * field.height) / size;
        const x = field.left - origin.left,
            y = field.top - origin.top;
        const tx = vx === 0 ? Infinity : ((vx < 0 ? x : x + field.width) - a[0]) / vx;
        const ty = vy === 0 ? Infinity : ((vy < 0 ? y : y + field.height) - a[1]) / vy;
        const t = Math.min(tx, ty);
        const edge = [a[0] + t * vx, a[1] + t * vy];
        const svg = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
        svg.setAttribute('class', 'ricochet-trail');
        svg.setAttribute('aria-hidden', 'true');
        svg.setAttribute('viewBox', '0 0 ' + origin.width + ' ' + origin.height);
        const line = document.createElementNS(svg.namespaceURI, 'path');
        line.setAttribute('d', 'M ' + a.join(' ') + ' L ' + edge.join(' ') + ' L ' + b.join(' '));
        line.setAttribute('pathLength', '1');
        const spark = document.createElementNS(svg.namespaceURI, 'circle');
        spark.setAttribute('r', '4');
        svg.append(line, spark);
        host.append(svg);
        if (spark.animate) {
            spark.animate(
                [a, edge, b].map(([px, py], i) => ({
                    transform: 'translate(' + px + 'px, ' + py + 'px)',
                    offset: [0, 0.3, 1][i]
                })),
                { duration: flightTime, fill: 'both' }
            );
            spark.animate([{ opacity: 1 }, { opacity: 1, offset: 0.85 }, { opacity: 0 }], {
                duration: flightTime,
                fill: 'both'
            });
        } else spark.remove();
        schedule(() => svg.remove(), flightTime + trailFade);
    }

    // Die Beispiele spielen einen erfolgreichen Zweig auf einem separaten Brett durch.
    const examples = {
        bomb: [
            12,
            { 6: 'O', 7: 'X', 13: 'O', 16: 'O', 19: 'X' },
            'Die Bombe räumt die Nachbarfelder. Das X in der Mitte bleibt.'
        ],
        shield: [12, {}, 'Der Schild wehrt den Angriff von O ab. Der gestrichelte Rand zeigt den verbrauchten Konter.'],
        swap: [6, { 18: 'O' }, 'X tauscht mit O. Beide Symbole wechseln den Platz.'],
        wild: [6, { 18: 'O' }, 'Der Joker verwandelt das gegnerische O in ein X.'],
        shift: [12, { 10: 'O' }, 'O und X rücken in derselben Reihenfolge nach rechts.'],
        mirror: [6, {}, 'Das X wird auf die gegenüberliegende Seite kopiert.'],
        corner: [0, {}, 'X besetzt die Ecke und darf sofort ein zweites X setzen.']
    };

    function showExample(type, grid, result, schedule) {
        const [index, initial, message] = examples[type];
        const settings = TicTacGameState.createSettings({ boardSize: 5, playerSymbol: 'O' });
        const round = TicTacGameState.createRound(settings);
        Object.assign(round.board, initial);
        round.specialFields[type].push(index);
        const preview = TicTacFieldPreview.preview({ settings, round }, index);
        const after = preview.branches[0].board;
        const source = grid.children[index];
        const motion = !reduced();
        round.board[index] = 'X';
        round.board.forEach((value, i) => (grid.children[i].textContent = value));
        source.classList.add('demo-source');
        if (type === 'shield') source.classList.add('demo-shield');
        if (motion) pulse(source, type, schedule);
        if (preview.extraTurn) after[12] = 'X';
        const finish = () => {
            if (type === 'shield') {
                source.classList.add('demo-spent');
                grid.children[7].textContent = 'O';
                if (motion) pulse(source, 'shield', schedule);
            }
            after.forEach((value, i) => {
                if (value === round.board[i]) return;
                const tile = grid.children[i];
                tile.textContent = value;
                tile.classList.add('demo-changed');
                if (motion) pulse(tile, type, schedule);
            });
            result.textContent = TicTacLanguage.text(message);
        };
        result.textContent = TicTacFieldRegistry.byType[type].label;
        if (motion) schedule(finish, TicTacConfig.timings.demoReveal);
        else finish();
    }

    function initializeLegendDemo(root) {
        const grid = root?.querySelector('.ricochet-demo-grid');
        if (!grid) return () => {};
        const result = root.querySelector('.ricochet-demo-result');
        const source = 10,
            size = 5;
        const selector = root.querySelector('#demo-type');
        for (const { type, label } of TicTacFieldRegistry.all) selector.add(new Option(label, type));
        const pending = new Set();
        for (let i = 0; i < size * size; i++) {
            const tile = document.createElement('span');
            tile.className = 'ricochet-demo-tile';
            grid.append(tile);
        }
        const schedule = (fn, delay) => {
            const id = setTimeout(() => {
                pending.delete(id);
                fn();
            }, delay);
            pending.add(id);
        };
        const reset = () => {
            pending.forEach((id) => clearTimeout(id));
            pending.clear();
            clear(grid);
            for (const tile of grid.children) {
                tile.textContent = '';
                tile.className = 'ricochet-demo-tile';
            }
        };
        const resetDemo = () => {
            reset();
            selector.value = 'cross';
            grid.children[source].textContent = '➕';
            grid.children[source].classList.add('demo-source');
            result.textContent = TicTacLanguage.text('Der Zug beginnt am linken Rand.');
        };
        resetDemo();
        function playDemo(type) {
            reset();
            selector.value = type;
            // Die Erklärung soll auch auf einem kurzen Display direkt unter dem Brett zu sehen sein.
            const panel = root.closest('.legend-panel');
            if (panel) panel.scrollTop += root.getBoundingClientRect().top - panel.getBoundingClientRect().top;
            if (examples[type]) return showExample(type, grid, result, schedule);
            result.textContent = TicTacLanguage.text('Der Zug beginnt am linken Rand.');
            grid.children[source].classList.add('demo-source');
            grid.children[source].textContent = type === 'cross' ? '➕' : '✖️';
            const targets = plan(type, size, source, (index) => ![0, 4, 20, 24].includes(index));
            const motion = !reduced();
            const place = (target) => {
                const tile = grid.children[target.index];
                tile.textContent = 'X';
                tile.classList.add(target.bounce ? 'demo-rebound' : 'demo-direct');
                if (motion) pulse(tile, target.bounce ? 'ricochet' : type, schedule);
            };
            for (const target of targets) {
                if (!motion) place(target);
                else if (target.bounce) {
                    trail(grid, source, target, size, schedule);
                    schedule(() => place(target), flightTime);
                } else schedule(() => place(target), demoPlacement);
            }
            const explain = () => {
                result.textContent =
                    type === 'cross'
                        ? TicTacLanguage.text(
                              'Ein Abpraller landet zwei Felder rechts vom Start. Er ist gelb markiert.'
                          )
                        : TicTacLanguage.text(
                              'Zwei schräge Abpraller landen rechts oberhalb und unterhalb vom Start. Sie sind gelb markiert.'
                          );
            };
            if (motion) schedule(explain, flightTime);
            else explain();
        }
        root.querySelectorAll('[data-ricochet-demo]').forEach((button) =>
            button.addEventListener('click', () => playDemo(button.dataset.ricochetDemo))
        );
        selector.addEventListener('change', () => playDemo(selector.value));
        root.querySelector('#play-demo').addEventListener('click', () => playDemo(selector.value));
        return resetDemo;
    }

    return { plan, pulse, clear, trail, initializeLegendDemo, reduced, flightTime };
})();
