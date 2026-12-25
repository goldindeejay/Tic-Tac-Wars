// Browser smoke tests for the static game. Run with npm run test:browser.
const assert = require('node:assert/strict');
const http = require('node:http');
const fs = require('node:fs/promises');
const path = require('node:path');
const { chromium, firefox, webkit } = require('playwright');
const engines = { chromium, firefox, webkit };

const root = path.resolve(__dirname, '..');
const mime = {
    '.png': 'image/png',
    '.webmanifest': 'application/manifest+json',
    '.mp3': 'audio/mpeg',
    '.html': 'text/html',
    '.js': 'application/javascript',
    '.css': 'text/css'
};
const server = http.createServer(async (req, res) => {
    try {
        const name = new URL(req.url, 'http://localhost').pathname.replace(/^\/Tic-Tac-Wars\//, '/');
        const file = path.resolve(root, '.' + (name === '/' ? '/index.html' : name));
        if (!file.startsWith(root + path.sep)) {
            res.writeHead(403).end();
            return;
        }
        const data = await fs.readFile(file);
        res.writeHead(200, { 'Content-Type': mime[path.extname(file)] || 'application/octet-stream' });
        res.end(data);
    } catch {
        res.writeHead(404).end();
    }
});

async function testBrowser(name) {
    console.log('Browser:', name);
    let browser;
    try {
        browser = await engines[name].launch({ headless: true });
        if (name === 'chromium')
            await require('./browser/offline.cjs')(
                browser,
                'http://127.0.0.1:' + server.address().port + '/Tic-Tac-Wars/'
            );
        const page = await browser.newPage({ viewport: { width: 1280, height: 900 } });
        page.setDefaultTimeout(10000);
        const errors = [];
        page.on('pageerror', (error) => errors.push(error.message));
        await page.goto('http://127.0.0.1:' + server.address().port + '/');
        assert.equal(await page.title(), 'Tic-Tac-Wars');
        const unloadedStyles = await page
            .locator('link[rel="stylesheet"]')
            .evaluateAll((links) => links.filter((link) => !link.sheet?.cssRules.length).map((link) => link.href));
        assert.deepEqual(unloadedStyles, [], 'All local stylesheets loaded with CSS rules');
        const probabilities = await page
            .locator('[data-probability]')
            .evaluateAll((labels) =>
                labels.map((label) => [label.innerText, TicTacConfig.chanceLabel(label.dataset.probability)])
            );
        assert.ok(probabilities.length > 0);
        for (const [actual, expected] of probabilities) assert.equal(actual, expected);
        assert.match(await page.locator('#bomb-fields-toggle-description').textContent(), /75\s%/);
        const tutorial = page.locator('.tutorial-container');
        const tutorialButton = page.locator('.mode-container .tutorial-button');
        const activeClass = () => page.evaluate(() => document.activeElement?.className);
        await tutorial.waitFor({ state: 'visible' });
        assert.equal(await activeClass(), 'tutorial-next', 'Initial focus is inside the tutorial');
        await page.keyboard.press('Tab');
        assert.equal(await activeClass(), 'tutorial-close');
        await page.keyboard.press('Tab');
        assert.match(await activeClass(), /tutorial-dot/);
        await page.keyboard.press('Shift+Tab');
        assert.equal(await activeClass(), 'tutorial-close');
        await page.keyboard.press('Shift+Tab');
        await page.keyboard.press('Enter'); // Weiter → step 2
        assert.match(await page.locator('#tutorial-progress').innerText(), /Schritt 2 von 13/);
        await page.keyboard.press('ArrowLeft');
        assert.match(await page.locator('#tutorial-progress').innerText(), /Schritt 1 von 13/);
        await page.keyboard.press('Escape');
        await tutorial.waitFor({ state: 'hidden' });
        assert.equal(await activeClass(), 'tutorial-button');
        assert.equal(await tutorialButton.evaluate((el) => document.activeElement === el), true);

        await page.keyboard.press('Enter'); // Reopen via the restored menu focus.
        await tutorial.waitFor({ state: 'visible' });
        await page.keyboard.press('Tab'); // Schließen
        await page.keyboard.press('Tab'); // first dot
        for (let step = 1; step < 13; step++) await page.keyboard.press('Tab');
        await page.keyboard.press('Space'); // last dot
        assert.match(await page.locator('#tutorial-progress').innerText(), /Schritt 13 von 13/);
        await page.keyboard.press('Tab'); // Fertig
        await page.keyboard.press('Enter');
        await tutorial.waitFor({ state: 'hidden' });
        assert.equal(await tutorialButton.evaluate((el) => document.activeElement === el), true);
        console.log('PASS: tutorial initial focus, keyboard navigation, focus wrap and return');

        const cells = page.locator('#cell-container .cell');
        const status = page.locator('.status-text');
        const waitStatus = (text) =>
            page.waitForFunction((t) => document.querySelector('.status-text').textContent.includes(t), text);
        async function start(mode, size) {
            await page.locator('#' + mode).click();
            await page.locator('#size-' + size).click();
            if (mode === 'computer') await page.locator('#hard').click();
            await page.locator('.play-button').click();
            await page.locator('.game-container').waitFor({ state: 'visible' });
            await page.waitForFunction(
                (n) => document.querySelectorAll('#cell-container .cell').length === n,
                size * size
            );
        }
        await page.locator('#human').click();
        await page.locator('#player1Name').fill('Alice');
        await page.locator('#player2Name').fill('Bob');
        await start('human', 3);
        const first = (await status.innerText()).includes('(X)') ? 'X' : 'O';
        const second = first === 'X' ? 'O' : 'X';
        const moves = [
            [0, first],
            [3, second],
            [1, first],
            [4, second],
            [2, first]
        ];
        for (let i = 0; i < moves.length; i++) {
            const [index, symbol] = moves[i];
            await waitStatus('(' + symbol + ')');
            await cells.nth(index).click();
            await page.waitForFunction(
                ({ index, symbol }) => document.querySelectorAll('#cell-container .cell')[index].textContent === symbol,
                { index, symbol }
            );
        }
        await waitStatus('gewinnt!');
        assert.match(await status.innerText(), first === 'X' ? /Alice gewinnt!/ : /Bob gewinnt!/);
        assert.deepEqual(
            await page.locator('.cell.winner').evaluateAll((cells) => cells.map((c) => Number(c.dataset.index))),
            [0, 1, 2]
        );
        console.log('PASS: local 3x3 match and victory');

        const inGameTutorial = page.locator('.game-container .tutorial-button');
        await inGameTutorial.focus();
        await page.keyboard.press('Enter');
        await tutorial.waitFor({ state: 'visible' });
        assert.equal(await activeClass(), 'tutorial-next');
        await page.keyboard.press('Tab'); // Schließen
        await page.keyboard.press('Space');
        await tutorial.waitFor({ state: 'hidden' });
        assert.equal(await inGameTutorial.evaluate((el) => document.activeElement === el), true);
        console.log('PASS: tutorial restores the in-game opener');

        await page.locator('.restart-button').click();
        assert.equal(await cells.nth(0).textContent(), '');
        await page.locator('.help-button').click();
        const legend = page.getByRole('dialog', { name: 'Feldtypen-Legende' });
        await legend.waitFor({ state: 'visible' });
        assert.ok(
            await legend.evaluate((dialog) => dialog.matches(':modal') && dialog.contains(document.activeElement))
        );
        await page.keyboard.press('Escape');
        await page.locator('.legend-container').waitFor({ state: 'hidden' });
        assert.equal(await activeClass(), 'help-button');
        console.log('PASS: restart, modal legend and keyboard focus return');

        // Trigger both clicks in the same event-loop turn, before the move resolves.
        const newRoundStatus = await page.evaluate(() => {
            document.querySelector('#cell-container .cell').click();
            document.querySelector('.restart-button').click();
            return document.querySelector('.status-text').textContent;
        });
        assert.match(newRoundStatus, /ist am Zug/);
        await page.evaluate(() => new Promise((resolve) => setTimeout(resolve, 400)));
        assert.equal(await status.innerText(), newRoundStatus);
        assert.ok((await cells.allTextContents()).every((value) => value === ''));
        console.log('PASS: pending move cannot change the restarted round');

        const expectBoardFocus = async (index) => {
            assert.equal(await page.evaluate(() => document.activeElement?.dataset.index), String(index));
            assert.equal(await page.locator('#cell-container button[tabindex="0"]').count(), 1);
        };
        await expectBoardFocus(0); // Restart transfers focus to an actionable cell.
        await page.keyboard.press('ArrowDown');
        await page.keyboard.press('ArrowRight');
        await expectBoardFocus(4);
        assert.equal(await cells.nth(4).getAttribute('aria-label'), 'Zeile 2, Spalte 2, leer');
        assert.equal(await cells.nth(4).evaluate((el) => getComputedStyle(el).outlineStyle), 'solid');
        await page.keyboard.press('Tab');
        assert.equal(await page.evaluate(() => document.activeElement?.className), 'restart-button');
        await page.keyboard.press('Shift+Tab');
        await expectBoardFocus(4);
        const firstKeySymbol = newRoundStatus.includes('(X)') ? 'X' : 'O';
        const secondKeySymbol = firstKeySymbol === 'X' ? 'O' : 'X';
        await page.keyboard.press('Enter');
        assert.equal(await cells.nth(4).textContent(), firstKeySymbol);
        assert.equal(await cells.nth(4).getAttribute('aria-label'), 'Zeile 2, Spalte 2, ' + firstKeySymbol);
        await waitStatus('(' + secondKeySymbol + ')');
        await page.keyboard.press('ArrowLeft');
        await page.keyboard.press('Space');
        assert.equal(await cells.nth(3).textContent(), secondKeySymbol);
        await waitStatus('(' + firstKeySymbol + ')');
        await page.keyboard.press('ArrowRight');
        await page.keyboard.press('Enter');
        assert.equal(await cells.nth(4).textContent(), firstKeySymbol, 'Cannot overwrite an occupied field');
        console.log('PASS: real keyboard navigation, activation, screen-reader labels and Tab exit');

        for (const size of [5, 7]) {
            await page.locator('.menu-button').click();
            await start('human', size);
            assert.equal(await cells.count(), size * size);
            await expectBoardFocus(0);
            for (let col = 0; col < size; col++) await page.keyboard.press('ArrowRight');
            await expectBoardFocus(size - 1); // No wrapping across the right edge.
            for (let row = 0; row < size; row++) await page.keyboard.press('ArrowDown');
            await expectBoardFocus(size * size - 1);

            console.log('PASS: ' + size + 'x' + size + ' board');
        }

        await page.locator('.menu-button').click();
        assert.equal(await page.locator('.mode-button.active').getAttribute('id'), 'computer');
        for (const selector of ['.difficulty-container', '.symbol-container', '#ai-memory-bar'])
            assert.ok(await page.locator(selector).isVisible(), selector + ' visible after leaving a duel');
        assert.ok(await page.locator('#playerNamesContainer').isHidden());
        await page.locator('.play-button').click();
        assert.equal(await page.locator('#scores-text').innerText(), 'Spieler: 0 | Computer: 0 | Unentschieden: 0');
        assert.equal(await cells.count(), 9);
        console.log('PASS: default computer game immediately after leaving a duel');

        await page.locator('.menu-button').click();
        await start('computer', 3);
        await waitStatus('Dein Zug');
        const before = await cells.allTextContents();
        const pos = before.indexOf('');
        assert.ok(pos >= 0);
        const oldO = before.filter((v) => v === 'O').length;
        await cells.nth(pos).click();
        await page.waitForFunction(
            (index) => document.querySelectorAll('#cell-container .cell')[index].textContent === 'X',
            pos
        );
        await page.waitForFunction(
            (n) =>
                [...document.querySelectorAll('#cell-container .cell')].filter((cell) => cell.textContent === 'O')
                    .length > n,
            oldO
        );
        console.log('PASS: hard-mode computer response');
        await require('./browser/worker-probe.cjs')(page);
        assert.deepEqual(errors, [], 'Uncaught JavaScript errors');
        console.log('PASS: no uncaught JavaScript errors during smoke tests');
        await require('./browser/preferences.cjs')(browser, page.url());
        await require('./browser/full-matches.cjs')(browser);
        if (name === 'chromium') await require('./browser/visual.cjs')(browser);
        await require('./browser/mobile-smoke.cjs')(browser, 'http://127.0.0.1:' + server.address().port + '/');
        await require('./browser/field-animations.cjs')(browser, 'http://127.0.0.1:' + server.address().port + '/');
        await require('./browser/special-menu.cjs')(browser, 'http://127.0.0.1:' + server.address().port + '/');
    } finally {
        if (browser) await browser.close();
    }
}

async function main() {
    const requested = process.argv[2] ?? 'chromium';
    const names = requested === 'all' ? Object.keys(engines) : [requested];
    if (names.some((name) => !Object.hasOwn(engines, name))) throw new Error('Unbekannter Browser: ' + requested);
    await new Promise((resolve) => server.listen(0, '127.0.0.1', resolve));
    try {
        for (const name of names) await testBrowser(name);
    } finally {
        server.close();
    }
}
main().catch((error) => {
    console.error(error);
    process.exitCode = 1;
});
