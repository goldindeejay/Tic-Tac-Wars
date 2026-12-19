const assert = require('node:assert/strict');

module.exports = async function testFieldAnimations(browser, url) {
    async function start(type, reducedMotion, run) {
        const page = await browser.newPage({
            viewport: { width: 360, height: 800 },
            isMobile: browser.browserType().name() !== 'firefox',
            hasTouch: true,
            reducedMotion
        });
        const errors = [];
        page.on('pageerror', (error) => errors.push(error.message));
        await page.route('https://cdn.jsdelivr.net/**', (route) => route.abort());
        page.setDefaultTimeout(7500);
        try {
            await page.clock.install();
            await page.addInitScript(() => {
                Math.random = () => 0.23;
            });
            await page.goto(url);
            const el = (selector) => page.locator(selector);
            const tap = (selector) => el(selector).tap();
            const step = (ms) => page.clock.runFor(ms);
            await tap('.tutorial-close');
            await tap('#human');
            await tap('#size-7');
            await tap('label:has(#special-fields-toggle) .slider');
            for (const field of [type].flat()) {
                if (field !== 'corner') await tap('label:has(#' + field + '-fields-toggle) .slider');
            }
            await tap('.play-button');
            await run({ page, el, tap, step, cells: el('#cell-container .cell') });
            assert.deepEqual(errors, [], type + ' produced no uncaught browser errors');
        } finally {
            await page.close();
        }
    }

    await start(['shield', 'bomb'], 'reduce', async ({ page, el, step }) => {
        await page.clock.pauseAt(new Date(await page.evaluate(() => Date.now() + 1500)));
        const activate = (selector) =>
            el(selector)
                .first()
                .evaluate((cell) => cell.click());
        await activate('.cell.shield-field');
        await step(1200);
        await activate('.cell.bomb-field');
        await step(1150);
        // Der erste Hinweis läuft nach 2300 ms ab, der Konter erst nach 2600 ms.
        assert.match(await el('.special-effect-indicator').innerText(), /Schild-Konter/);
        await step(300);
        assert.equal(await el('.special-effect-indicator').count(), 0);
    });
    console.log('PASS: an expired shield notice cannot hide the next counter');

    await start(['shield', 'bomb'], 'reduce', async ({ el, step, tap }) => {
        const protectedCells = el('.cell.shield-active');
        for (let turn = 0; turn < 2; turn++) {
            await el('.cell.shield-field').first().tap();
            await step(700);
        }
        assert.equal(await protectedCells.count(), 2);
        await el('.cell.bomb-field').first().tap();
        await step(450);
        const spent = el('.cell.shield-spent');
        const ready = el('.cell.shield-active:not(.shield-spent)');
        assert.match(await spent.getAttribute('aria-label'), /geschützt, Konter verbraucht/);
        assert.match(await ready.getAttribute('aria-label'), /geschützt, Konter bereit/);
        assert.equal(await spent.evaluate((cell) => getComputedStyle(cell).borderStyle), 'dashed');
        assert.equal(await ready.evaluate((cell) => getComputedStyle(cell).borderStyle), 'solid');
        await tap('.restart-button');
        await step(2100);
        assert.equal(await protectedCells.count(), 0);
        assert.equal(await spent.count(), 0);
        assert.equal(await el('.cell[aria-label*="geschützt"]').count(), 0);
    });
    console.log('PASS: independent shields, counter status, accessible labels and restart during counter');

    for (const type of ['bomb', 'shield', 'swap', 'wild', 'cross', 'diagonal', 'shift', 'mirror', 'corner']) {
        await start(type, 'no-preference', async ({ cells, el, tap, step }) => {
            const layout = await cells.evaluateAll((items) => items.map((e) => e.className));
            const source = layout.findIndex((c) => c.includes(type + '-field'));
            assert.ok(source >= 0);
            let opponent;
            if (type === 'swap' || type === 'wild') {
                opponent = layout.findIndex((c) => !c.includes('-field'));
                await cells.nth(opponent).tap();
                await step(550);
            }
            await cells.nth(source).tap();
            await step(345);
            const animated = cells.nth(source);
            assert.ok(
                (await animated.getAttribute('class')).includes('fx-' + type),
                type + ' starts its own animation'
            );
            assert.notEqual(await animated.evaluate((e) => getComputedStyle(e, '::after').animationName), 'none');
            if (type === 'swap') {
                await cells.nth(opponent).tap();
                assert.ok((await cells.nth(opponent).getAttribute('class')).includes('fx-swap'));
            }
            await tap('.restart-button');
            await step(1150);
            assert.equal(await el('#cell-container .cell[class*="fx-"]').count(), 0, 'No stale animation on new board');
            assert.equal(await el('.game-board .ricochet-trail').count(), 0);
            assert.ok((await cells.allTextContents()).every((value) => value === ''));
        });
    }
    console.log('PASS: individual touch-triggered effects on all nine special fields and restart cleanup');

    for (const motion of ['no-preference', 'reduce']) {
        await start('cross', motion, async ({ cells, el, tap, step, page }) => {
            const selection = await page.evaluate(() => {
                const c = [...document.querySelectorAll('#cell-container .cell')];
                for (const [source, cell] of c.entries()) {
                    if (!cell.classList.contains('cross-field')) continue;
                    const targets = TicTacFieldAnimations.plan(
                        'cross',
                        7,
                        source,
                        (i) => !c[i].className.includes('-field')
                    );
                    if (targets.some((t) => t.bounce)) return { source, targets };
                }
            });
            assert.ok(selection, 'Deterministic setup has a cross field with an eligible bounce');
            await cells.nth(selection.source).tap();
            await step(565);
            if (motion === 'no-preference') {
                const trails = el('.game-board .ricochet-trail');
                assert.ok(await trails.count(), 'A real edge-to-target SVG trail is present in play');
                assert.match(
                    await trails.first().locator('path').getAttribute('d'),
                    /^M [0-9.]+ [0-9.]+ L [0-9.]+ [0-9.]+ L [0-9.]+ [0-9.]+$/
                );
                assert.equal(await trails.first().evaluate((e) => getComputedStyle(e).pointerEvents), 'none');
            } else {
                assert.equal(await el('.game-board .ricochet-trail').count(), 0);
                assert.equal(
                    await cells.nth(selection.source).evaluate((e) => getComputedStyle(e, '::after').animationName),
                    'none'
                );
            }
            await step(950);
            for (const target of selection.targets) assert.equal(await cells.nth(target.index).innerText(), 'X');

            await tap('.help-button');
            const demo = el('#ricochet-demo');
            await demo.locator('[data-ricochet-demo="cross"]').tap();
            if (motion === 'no-preference') assert.equal(await demo.locator('.ricochet-trail').count(), 1);
            else assert.equal(await demo.locator('.ricochet-trail').count(), 0);
            await step(420);
            assert.equal(await demo.locator('.demo-rebound').count(), 1);
            await demo.locator('[data-ricochet-demo="diagonal"]').tap();
            await step(420);
            assert.equal(await demo.locator('.demo-rebound').count(), 2);
            assert.match(await demo.locator('.ricochet-demo-result').innerText(), /Zwei schräge Abpraller/);
            const snapshot = await cells.allTextContents();
            assert.equal(await demo.locator('#demo-type option').count(), 9);
            const tiles = demo.locator('.ricochet-demo-tile');
            for (const [field, expected] of Object.entries({
                bomb: { 6: '', 12: 'X', 19: 'X' },
                shield: { 7: 'O', 12: 'X' },
                swap: { 6: 'O', 18: 'X' },
                wild: { 6: 'X', 18: 'X' },
                shift: { 10: '', 12: '', 13: 'O', 14: 'X' },
                mirror: { 6: 'X', 18: 'X' },
                corner: { 0: 'X', 12: 'X' }
            })) {
                await demo.locator('#demo-type').selectOption(field);
                if (motion === 'no-preference') await step(750);
                for (const [index, symbol] of Object.entries(expected))
                    assert.equal(await tiles.nth(Number(index)).textContent(), symbol, field);
                if (field === 'shield') assert.equal(await demo.locator('.demo-spent').count(), 1);
                if (motion === 'reduce') assert.equal(await demo.locator('[class*="fx-"]').count(), 0);
            }
            assert.deepEqual(await cells.allTextContents(), snapshot);
            await tap('#play-demo');
            await tap('.legend-close');
            await step(900);
            assert.equal(await tiles.nth(12).textContent(), '');
            await tap('.help-button');
            assert.equal(await el('.legend-panel').evaluate((panel) => panel.scrollTop), 0);
            await tap('.legend-close');
            assert.equal(await demo.locator('.ricochet-trail').count(), 0);
            assert.ok(await el('.help-button').evaluate((e) => e === document.activeElement));
        });
    }
    console.log('PASS: Ricochet gameplay and replayable legend, with and without motion');
};
