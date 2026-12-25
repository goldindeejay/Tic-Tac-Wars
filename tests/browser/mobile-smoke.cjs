/* global TicTacWars */
const assert = require('node:assert/strict');

module.exports = async function testMobile(browser, url) {
    async function testPage(width, height, run) {
        const page = await browser.newPage({
            viewport: { width, height },
            screen: { width, height },
            isMobile: browser.browserType().name() !== 'firefox',
            hasTouch: true,
            deviceScaleFactor: 2
        });
        const errors = [];
        page.on('pageerror', (error) => errors.push(error.message));
        page.setDefaultTimeout(7500);
        try {
            await page.clock.install();
            // The same layout, starting player, and automatic target in each run.
            await page.addInitScript(() => {
                Math.random = () => 0.23;
            });
            await page.goto(url);
            const el = (selector) => page.locator(selector);
            const tap = (selector) => el(selector).tap();
            const cells = el('#cell-container .cell');
            assert.equal(await page.evaluate(() => document.activeElement.id), 'tutorial-title');
            assert.equal(await el('.tutorial-content').evaluate((panel) => panel.scrollTop), 0);
            await tap('.tutorial-next');
            assert.match(await el('#tutorial-progress').innerText(), /Schritt 2 /);
            await tap('.tutorial-close');
            assert.equal(
                await page.evaluate(() => document.scrollingElement.scrollTop),
                0,
                'Initial tutorial leaves menu at the top'
            );
            await tap('#human');
            await el('#player1Name').fill('Ada');
            await el('#player2Name').fill('Ben');
            await tap('#size-7');
            await run({ page, el, tap, cells });
            assert.deepEqual(errors, [], 'No uncaught errors on mobile');
        } finally {
            await page.close();
        }
    }

    for (const [width, height] of [
        [320, 568],
        [360, 800],
        [390, 844],
        [844, 390]
    ]) {
        await testPage(width, height, async ({ page, el, tap, cells }) => {
            await tap('.play-button');
            assert.equal(await cells.count(), 49);
            const rects = await cells.evaluateAll((items) =>
                items.map((cell) => {
                    const { left, right, width, height } = cell.getBoundingClientRect();
                    return { left, right, width, height };
                })
            );
            console.log(
                'Mobile board',
                width + '×' + height,
                'min cell',
                Math.min(...rects.map((r) => r.width)).toFixed(1),
                'CSS px'
            );
            assert.ok(
                rects.every((r) => r.width >= 44 && r.height >= 44),
                'Every cell is at least 44 CSS px square'
            );
            assert.ok(
                rects.every((r) => r.left >= 0 && r.right <= width),
                'Every cell fits horizontally'
            );
            assert.ok(Math.abs(rects[0].right - rects[1].left) < 0.1, 'No dead gaps between cells');
            assert.equal(await page.evaluate(() => document.documentElement.scrollWidth), width);
            const buttons = await el('.game-controls button').evaluateAll((items) =>
                items.map((b) => b.getBoundingClientRect().height)
            );
            assert.ok(buttons.every((height) => height >= 44));
            const toolbar = await el('#audio-control-bar').boundingBox();
            const game = await el('.game-container').boundingBox();
            assert.ok(toolbar.y >= game.y + game.height, 'Audio controls do not overlay the game or header');
            assert.ok(
                await el('#audio-control-bar button').evaluateAll((buttons) =>
                    buttons.every(
                        (b) => b.getBoundingClientRect().width >= 44 && b.getBoundingClientRect().height >= 44
                    )
                )
            );
            // Touch just inside the edge where it meets the adjacent cell.
            await cells.nth(6).tap({ position: { x: 2, y: 22 } });
            assert.equal(await cells.nth(6).textContent(), 'X');
            assert.equal(await cells.nth(5).textContent(), '');
            await page.clock.runFor(450);
            await cells.nth(48).tap({ position: { x: 2, y: 22 } });
            assert.equal(await cells.nth(48).textContent(), 'O');
        });
    }
    console.log('PASS: 7×7 touch geometry, tap targets and controls at four mobile sizes');

    await testPage(390, 844, async ({ page, el, tap, cells }) => {
        await tap('label:has(#special-fields-toggle) .slider');
        await tap('label:has(#swap-fields-toggle) .slider');
        await tap('#blitz-mode-btn');
        await tap('.play-button');
        const timer = el('#blitz-timer-wrap');
        const cancel = el('#cancel-swap-btn');
        const state = el('.status-text');
        const step = (ms) => page.clock.runFor(ms);
        const snapshot = () => cells.allTextContents();
        const layout = await cells.evaluateAll((els) => els.map((e) => e.className));
        const first = layout.findIndex((c) => !c.includes('-field'));
        const swap = layout.findIndex((c) => c.includes('swap-field'));
        const openSwap = async () => {
            await cells.nth(first).tap();
            await step(600);
            await step(7700);
            await cells.nth(swap).tap();
            await step(450);
            assert.ok(await cancel.isVisible(), 'Swap waits for a target while time remains');
            assert.ok(await timer.isVisible(), 'Blitz clock is visible during target choice');
            const width = await el('#blitz-timer-fill').evaluate((e) => parseFloat(e.style.width));
            assert.ok(width > 0 && width < 30, 'Target choice inherits remaining time, not a fresh 10 seconds');
            const delta = await cancel.evaluate(
                (e) =>
                    e.getBoundingClientRect().top - document.querySelector('.game-board').getBoundingClientRect().bottom
            );
            assert.ok(delta >= 0, 'Cancel button does not push the board down');
        };

        await openSwap();
        await page.evaluate(() => TicTacWars.showLegend());
        await step(12000);
        assert.equal(await cells.nth(first).textContent(), 'X');
        await tap('.legend-close');
        await step(3000);
        assert.equal(await cells.nth(first).textContent(), 'O');
        assert.equal(await cells.nth(swap).textContent(), 'X');
        assert.match(await el('#move-log-list').innerText(), /Tauschziel automatisch gewählt/);
        assert.match(await state.innerText(), /Ada ist am Zug/);
        assert.ok(await timer.isVisible(), 'Next player gets a timer');

        await tap('.restart-button');
        await openSwap();
        await cells.nth(first).tap();
        await step(2900);
        assert.equal(await cells.nth(first).textContent(), 'O');
        assert.equal(await cells.nth(swap).textContent(), 'X');
        assert.doesNotMatch(await el('#move-log-list').innerText(), /Tauschziel automatisch/);

        await tap('.restart-button');
        await openSwap();
        await tap('#cancel-swap-btn');
        await step(2900);
        assert.equal(await cells.nth(first).textContent(), 'X');
        assert.equal(await cells.nth(swap).textContent(), 'O');
        assert.doesNotMatch(await el('#move-log-list').innerText(), /Tauschziel automatisch/);

        await tap('.restart-button');
        await openSwap();
        await tap('.restart-button');
        await step(3000);
        assert.ok(
            (await snapshot()).every((mark) => mark === ''),
            'Old target timer cannot affect restarted game'
        );

        await cells.nth(first).tap();
        await step(650);
        // Force a normal Blitz timeout to land on an empty swap tile.
        const emptyIndex = swap - Number(first < swap);
        await page.evaluate(
            (random) => {
                Math.random = () => random;
            },
            (emptyIndex + 0.1) / 48
        );
        await step(11400);
        assert.equal(await cells.nth(first).textContent(), 'O');
        assert.equal(await cells.nth(swap).textContent(), 'X');
        assert.match(await el('#move-log-list').innerText(), /Zufallszug ausgeführt/);
        assert.match(await el('#move-log-list').innerText(), /Tauschziel automatisch gewählt/);
        assert.ok(!(await cancel.isVisible()));
        await page.evaluate(() => {
            Math.random = () => 0.23;
        });

        await tap('.restart-button');
        await openSwap();
        await tap('.menu-button');
        await step(11000);
        assert.ok(!(await timer.isVisible()), 'Leaving the game removes the timer');
        assert.ok((await snapshot()).every((mark) => mark === ''));
    });
    console.log('PASS: Blitz swap timeout, manual swap, cancel, restart and menu');

    for (const wins of [2, 3]) {
        await testPage(390, 844, async ({ page, el, tap, cells }) => {
            await tap('.series-btn[data-target="' + wins + '"]');
            await tap('#blitz-mode-btn');
            await tap('.play-button');
            const playWin = async () => {
                for (let i = 0; i < 7; i++) {
                    await cells.nth(i).tap();
                    await page.clock.runFor(420);
                    if (i !== 6) {
                        await cells.nth(7 + i).tap();
                        await page.clock.runFor(420);
                    }
                }
            };
            for (let round = 1; round <= wins; round++) {
                await playWin();
                assert.match(await el('#scores-text').innerText(), new RegExp('Ada \\(X\\): ' + round));
                if (round < wins) {
                    assert.match(await el('.status-text').innerText(), /Ada gewinnt!/);
                    await tap('.restart-button');
                    assert.match(await el('#scores-text').innerText(), new RegExp('Ada \\(X\\): ' + round));
                }
            }
            assert.match(await el('.status-text').innerText(), /TURNIERSIEGER: Ada/);
            await tap('.restart-button');
            assert.match(await el('#scores-text').innerText(), /Ada \(X\): 0 \| Ben \(O\): 0 \| Unentschieden: 0/);
            await playWin();
            assert.match(await el('#scores-text').innerText(), /Ada \(X\): 1/);
        });
    }
    console.log('PASS: Best of 3 and Best of 5 reset the visible score on the new series');
};
