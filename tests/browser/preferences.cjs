/* global AudioContext */
const assert = require('node:assert/strict');

module.exports = async function testPreferences(browser, url) {
    const page = await browser.newPage({ reducedMotion: 'reduce' });
    const errors = [];
    page.on('pageerror', (error) => errors.push(error.message));
    page.setDefaultTimeout(7500);
    const el = (selector) => page.locator(selector);
    try {
        await page.addInitScript(() => {
            Math.random = () => 0.1;
            localStorage.setItem('tictacwars_audio_prefs_v1', '{"volume":"invalid"}');
            const prototype = (globalThis.AudioContext || globalThis.webkitAudioContext).prototype;
            const create = prototype.createOscillator;
            globalThis.notes = 0;
            prototype.createOscillator = function () {
                globalThis.notes++;
                return create.call(this);
            };
        });
        await page.goto(url);
        await el('.tutorial-close').click();
        await el('#language').selectOption('en');
        await page.waitForURL(/lang=en/);
        assert.equal(await el('html').getAttribute('lang'), 'en');
        assert.equal(await el('#tutorial-title').textContent(), 'Welcome to Tic-Tac-Wars!');
        await el('.tutorial-next').click();
        assert.match(await el('#tutorial-progress').innerText(), /Step 2 of 13/);
        await el('.tutorial-close').click();
        assert.match(await el('#bomb-fields-toggle-description').textContent(), /75%/);
        assert.match(await el('#blitz-mode-btn').textContent(), /OFF/);
        await page.goto(url);
        assert.equal(await el('html').getAttribute('lang'), 'en');
        await el('.tutorial-close').click();
        const music = el('#music-toggle');
        const mute = el('#audio-control-bar button').first();
        const notes = () => page.evaluate(() => globalThis.notes);
        assert.equal(await music.getAttribute('aria-pressed'), 'false');
        assert.equal(await notes(), 0);
        await music.click();
        assert.equal(await music.getAttribute('aria-pressed'), 'true');
        assert.ok((await notes()) > 0);
        await mute.click();
        const muted = await notes();
        await page.waitForTimeout(350);
        assert.equal(await notes(), muted);
        await mute.click();
        assert.ok((await notes()) > muted);
        await music.click();
        assert.equal(await music.getAttribute('aria-pressed'), 'false');
        if (browser.browserType().name() === 'chromium') {
            for (const title of ['lagoon', 'neon']) {
                const seconds = await page.evaluate(async (track) => {
                    const context = new AudioContext();
                    try {
                        const response = await fetch('assets/audio/' + track + '.mp3');
                        return (await context.decodeAudioData(await response.arrayBuffer())).duration;
                    } finally {
                        await context.close();
                    }
                }, title);
                assert.ok(Math.abs(seconds - 24) < 0.2);
            }
        }
        await el('#music-track').selectOption('neon');
        await el('#remember-settings').check();
        await el('#human').click();
        await el('#player1Name').fill('Spieler {1}');
        await el('.play-button').click();
        assert.match(await el('#scores-text').innerText(), /Spieler \{1\}.*Draws/);
        assert.match(await el('.cell').first().getAttribute('aria-label'), /Row 1, Column 1, empty/);
        await el('.cell').first().click();
        await page.waitForFunction(() => document.querySelector('.status-text').textContent.includes('Player 2'));
        assert.match(await el('#move-log-list').innerText(), /Row 1, column 1/);
        await el('.help-button').click();
        await el('#demo-type').selectOption('swap');
        assert.match(await el('.ricochet-demo-result').textContent(), /trade places/);
        assert.doesNotMatch(await page.evaluate(() => localStorage.getItem('tictacwars_match_v1')), /Spieler/);
        await page.reload();
        await el('.tutorial-close').click();
        assert.equal(await el('#human').getAttribute('aria-pressed'), 'true');
        assert.equal(await el('#player1Name').inputValue(), '');
        assert.ok(await el('#remember-settings').isChecked());
        await el('#remember-settings').uncheck();
        assert.equal(await page.evaluate(() => localStorage.getItem('tictacwars_match_v1')), null);
        for (const [language, title, turn, move] of [
            ['tr', 'Tic-Tac-Wars’a hoş geldin!', /Sıra Oyuncu 1/, /Satır 1, sütun 1/],
            ['es', '¡Te damos la bienvenida a Tic-Tac-Wars!', /Turno de Jugador 1/, /Fila 1, columna 1/]
        ]) {
            await page.goto(url + '?lang=' + language);
            assert.equal(await el('#tutorial-title').textContent(), title);
            await el('.tutorial-close').click();
            await el('#human').click();
            await el('.play-button').click();
            assert.match(await el('.status-text').textContent(), turn);
            await el('.cell').first().click();
            assert.match(await el('#move-log-list').textContent(), move);
        }
        assert.deepEqual(errors, []);
        console.log('PASS: four languages, tutorial, live game, log, legend and opt-in music');
    } finally {
        await page.close();
    }
};
