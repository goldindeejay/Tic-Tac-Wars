/* global TicTacWars */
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
        page.on('request', (request) => {
            if (/^https?:/.test(request.url())) errors.push(request.url());
        });
        await page.clock.install();
        await page.clock.pauseAt(new Date(Date.now() + 3000));
        await page.addInitScript(() => {
            let seed = 41;
            Math.random = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
        });
        await page.goto(pathToFileURL(path.resolve(__dirname, '../../index.html')).href + '?lang=en');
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
        // Jede Aktion mit festem Zufall auslösen, den englischen Live-Text vor dem
        // Spielerwechsel prüfen und die Partie bis zur endgültigen Wertung spielen.
        await page.evaluate(() => {
            Math.random = () => 0.23;
        });
        for (const [type, message] of Object.entries({
            shield: /One counter ready/,
            bomb: /Bomb activated/,
            swap: /Choose a highlighted opposing tile/,
            cross: /Cross activated/,
            diagonal: /Diagonal activated/,
            shift: /Shift! Row/,
            wild: /Wild card! Captured/,
            mirror: /Mirror!/,
            corner: /Extra turn from a corner/
        })) {
            await click('#human');
            await click('#size-5');
            await click('#special-fields-toggle');
            if (type !== 'corner') await click('#' + type + '-fields-toggle');
            await click('.play-button');
            if (['swap', 'wild'].includes(type)) {
                await click('.cell:not([class*="-field"])');
                await page.clock.runFor(500);
            }
            await click('.cell.' + type + '-field');
            if (type === 'bomb') {
                await page.clock.runFor(200);
                await click('.game-container .tutorial-button');
                await page.clock.runFor(14000);
                assert.doesNotMatch(await page.locator('#move-log-list').innerText(), message);
                await click('.tutorial-close');
                await page.clock.runFor(100);
            } else await page.clock.runFor(300);
            assert.match(
                (await page.locator('.status-text').textContent()) +
                    ' ' +
                    (await page.locator('#move-log-list').textContent()),
                message,
                type
            );
            await finishMatch(page, 'human', 5);
            await click('.menu-button');
        }
        assert.deepEqual(errors, []);
        console.log('PASS: all nine English field messages in completed matches, paused bomb dispatch');
    } finally {
        await page.close();
    }
};

async function finishMatch(page, mode, size) {
    const cells = page.locator('#cell-container .cell');
    const status = page.locator('.status-text');
    const result = /wins!|Draw|Tie/;
    // Auch nach einer Bombe mit erneut freien Zellen muss die Partie zum Ende kommen.
    const maxSelections = 90;
    const settleMs = 3200;
    await page.clock.runFor(settleMs);
    for (let step = 0; step < maxSelections; step++) {
        await page.evaluate(() => TicTacWars.validateState());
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
