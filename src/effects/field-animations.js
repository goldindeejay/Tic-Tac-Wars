/* global TicTacConfig, TicTacFieldRegistry */
/* exported TicTacFieldAnimations */

const TicTacFieldAnimations = (() => {
    const directions = {
        cross: [
            [-1, 0],
            [1, 0],
            [0, -1],
            [0, 1]
        ],
        diagonal: [
            [-1, -1],
            [-1, 1],
            [1, -1],
            [1, 1]
        ]
    };
    const types = [...TicTacFieldRegistry.all.map((field) => field.type), 'ricochet'];
    const reduced = () => window.matchMedia?.('(prefers-reduced-motion: reduce)').matches === true;
    const { flightTime, fieldPulse, trailFade, demoPlacement } = TicTacConfig.timings;

    function plan(type, size, source, isAvailable) {
        const row = Math.floor(source / size),
            col = source % size;
        const inside = (value) => value >= 0 && value < size;
        const direct = [],
            reflected = [];
        for (const [dr, dc] of directions[type]) {
            const outRow = !inside(row + dr),
                outCol = !inside(col + dc);
            if (!outRow && !outCol) {
                direct.push({ index: (row + dr) * size + col + dc, bounce: false });
                continue;
            }
            // Reflect only the axis that hit an edge; both axes reflect at a corner.
            const nr = row + 2 * (outRow ? -dr : dr);
            const nc = col + 2 * (outCol ? -dc : dc);
            if (inside(nr) && inside(nc)) reflected.push({ index: nr * size + nc, bounce: true, dr, dc });
        }
        const visited = new Set([source]);
        return [...direct, ...reflected].filter(({ index }) => {
            if (visited.has(index) || !isAvailable(index)) return false;
            visited.add(index);
            return true;
        });
    }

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

    function initializeRicochetDemo(root) {
        const grid = root?.querySelector('.ricochet-demo-grid');
        if (!grid) return () => {};
        const result = root.querySelector('.ricochet-demo-result');
        const source = 10,
            size = 5;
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
                tile.classList.remove('demo-source', 'demo-direct', 'demo-rebound');
            }
            grid.children[source].textContent = '➕';
            grid.children[source].classList.add('demo-source');
            result.textContent = 'Der Zug beginnt am linken Rand.';
        };
        reset();
        root.querySelectorAll('[data-ricochet-demo]').forEach((button) =>
            button.addEventListener('click', () => {
                reset();
                const type = button.dataset.ricochetDemo;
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
                            ? 'Ein Abpraller landet zwei Felder rechts vom Start. Er ist gelb markiert.'
                            : 'Zwei schräge Abpraller landen rechts oberhalb und unterhalb vom Start. Sie sind gelb markiert.';
                };
                if (motion) schedule(explain, flightTime);
                else explain();
            })
        );
        return reset;
    }

    return { plan, pulse, clear, trail, initializeRicochetDemo, reduced, flightTime };
})();
