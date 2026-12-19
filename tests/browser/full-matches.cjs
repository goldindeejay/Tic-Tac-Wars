const assert = require('node:assert/strict');
const path = require('node:path');
const { pathToFileURL } = require('node:url');

// Prüft den Direktstart und komplette Zugfolgen ohne Webserver oder Partikel-CDN.
module.exports = async function testFullMatches(browser) {
    const page = await browser.newPage({ reducedMotion: 'reduce' });
    const errors = [];
    page.on('pageerror', (error) => errors.push(error.message));
    const click = (selector) => page.evaluate((s) => document.querySelector(s).click(), selector);
    try {
        await page.route('https://**', (route) => route.abort());
        await page.clock.install();
        await page.clock.pauseAt(new Date(Date.now() + 3000));
        await page.addInitScript(() => {
            let seed = 41;
            Math.random = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
        });
        await page.goto(pathToFileURL(path.resolve(__dirname, '../../index.html')).href);
        await click('.tutorial-close');
        for (const size of [3, 5, 7]) {
            for (const mode of ['human', 'computer']) {
                await click('#' + mode);
                await click('#size-' + size);
                if (mode === 'computer') {
                    await click('#adaptive');
                    await click('.symbol-button:nth-child(2)');
                }
                await click('#special-fields-toggle');
                await click('[data-preset=chaos]');
                await click('.play-button');
                assert.equal(await page.locator('#cell-container .cell').count(), size * size);
                await finishMatch(page, mode, size);
                assert.deepEqual(errors, [], 'Keine Browserfehler während der Partie');
                await click('.menu-button');
            }
        }
        console.log('PASS: direct file launch and six complete Chaos matches across all board sizes and both modes');
    } finally {
        await page.close();
    }
};

async function finishMatch(page, mode, size) {
    const cells = page.locator('#cell-container .cell');
    const status = page.locator('.status-text');
    const result = /gewinnt!|Unentschieden/;
    // Auch nach einer Bombe mit erneut freien Zellen muss die Partie zum Ende kommen.
    const maxSelections = 90;
    const settleMs = 3200;
    await page.clock.runFor(settleMs);
    for (let step = 0; step < maxSelections; step++) {
        if (result.test(await status.textContent())) break;
        const selected = await cells.evaluateAll((board) => {
            const target =
                board.find((cell) => cell.classList.contains('swap-target')) ||
                board.find((cell) => !cell.textContent && cell.className.includes('-field')) ||
                board.find((cell) => !cell.textContent);
            target?.click();
            return Boolean(target);
        });
        assert.ok(selected, `${mode} ${size}×${size}: Kein Ziel vor Rundenende`);
        await page.clock.runFor(settleMs);
    }
    assert.match(await status.textContent(), result, `${mode} ${size}×${size}: Runde endet`);
    const finalBoard = await cells.allTextContents();
    const finalScore = await page.locator('#scores-text').textContent();
    await cells.evaluateAll((board) => board.forEach((cell) => cell.click()));
    await page.clock.runFor(settleMs);
    assert.deepEqual(await cells.allTextContents(), finalBoard, 'Rundenende sperrt das Brett');
    assert.equal(await page.locator('#scores-text').textContent(), finalScore, 'Ergebnis bleibt einmalig gewertet');
}
