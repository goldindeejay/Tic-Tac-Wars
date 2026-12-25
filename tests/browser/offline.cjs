const assert = require('node:assert/strict');

module.exports = async function testOffline(browser, url) {
    const page = await browser.newPage({ reducedMotion: 'reduce' });
    const errors = [];
    page.on('pageerror', (error) => errors.push(error.message));
    page.setDefaultTimeout(10000);
    try {
        await page.goto(url + '?lang=en');
        await page.waitForFunction(() => navigator.serviceWorker.controller);
        assert.ok(
            await page.evaluate(() => navigator.serviceWorker.controller.scriptURL.endsWith('/Tic-Tac-Wars/sw.js'))
        );
        await page.context().setOffline(true);
        await page.goto(url + 'index.html?lang=es');
        assert.equal(await page.locator('html').getAttribute('lang'), 'es');
        await page.locator('.tutorial-close').click();
        const fullscreen = page.locator('#fullscreen');
        if (await fullscreen.isVisible()) {
            await fullscreen.click();
            await page.waitForFunction(() => !!document.fullscreenElement);
            await fullscreen.click();
            await page.waitForFunction(() => !document.fullscreenElement);
        }
        await page.locator('#human').click();
        await page.locator('.play-button').click();
        await page.locator('.cell').first().click();
        assert.match(await page.locator('.cell').first().textContent(), /X|O/);
        const range = await page.evaluate(async () => {
            const result = await fetch('assets/audio/lagoon.mp3', { headers: { Range: 'bytes=30-79' } });
            return [result.status, (await result.arrayBuffer()).byteLength];
        });
        assert.deepEqual(range, [206, 50]);
        await page.goto(url);
        await page.locator('.tutorial-close').waitFor();
        assert.deepEqual(errors, []);
        console.log('PASS: offline Pages subpath, localized reload, full screen, gameplay and audio ranges');
    } finally {
        await page.close();
    }
};
