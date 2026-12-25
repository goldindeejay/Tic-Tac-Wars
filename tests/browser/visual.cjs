/* global Image, window, innerWidth */
const assert = require('node:assert/strict');
const fs = require('node:fs/promises');
const path = require('node:path');
const { pathToFileURL } = require('node:url');
const root = path.resolve(__dirname, '../..');

// Compare a blurred sample of actual rendered pixels. Glyph antialiasing and emoji
// vary across Linux installations, so avoid exact single-pixel comparisons.
async function compare(page, name, update) {
    const file = path.join(root, 'docs/screenshots', name + '.png');
    const actual = await page.screenshot({ animations: 'disabled', fullPage: true });
    if (update) return fs.writeFile(file, actual);
    const expected = await fs.readFile(file);
    const difference = await page.evaluate(
        async (images) => {
            const pixels = await Promise.all(
                images.map(async (source) => {
                    const image = new Image();
                    image.src = 'data:image/png;base64,' + source;
                    await image.decode();
                    const canvas = document.createElement('canvas');
                    canvas.width = 48;
                    canvas.height = 64;
                    const ctx = canvas.getContext('2d');
                    ctx.imageSmoothingQuality = 'high';
                    ctx.drawImage(image, 0, 0, 48, 64);
                    return ctx.getImageData(0, 0, 48, 64).data;
                })
            );
            return pixels[0].reduce((sum, value, i) => sum + Math.abs(value - pixels[1][i]), 0) / pixels[0].length;
        },
        [actual, expected].map((image) => image.toString('base64'))
    );
    assert.ok(difference < 6, name + ' image difference ' + difference.toFixed(2) + ' exceeds tolerance');
}

async function visual(browser, update = false) {
    for (const [name, width, height] of [
        ['desktop', 1366, 960],
        ['mobile', 360, 800]
    ]) {
        const page = await browser.newPage({ timezoneId: 'UTC', viewport: { width, height }, reducedMotion: 'reduce' });
        try {
            await page.addInitScript(() => {
                let seed = 51;
                Math.random = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
            });
            await page.goto(pathToFileURL(path.join(root, 'index.html')).href + '?lang=en');
            await page.locator('.tutorial-close').click();
            const click = (selector) => page.evaluate((s) => document.querySelector(s).click(), selector);
            await click('#human');
            await click('#size-5');
            await click('#special-fields-toggle');
            await click('[data-preset=chaos]');
            await click('.play-button');
            await page.clock.install({ time: new Date('2026-01-01T10:00:00Z') });
            await page.clock.pauseAt(new Date('2026-01-01T10:00:10Z'));
            for (let turn = 0; turn < 6; turn++) {
                await page.evaluate(() =>
                    Array.from(document.querySelectorAll('.cell'))
                        .find((c) => !c.className.includes('-field') && !c.textContent)
                        ?.click()
                );
                await page.clock.runFor(650);
            }
            await page.evaluate(() => {
                window.scrollTo(0, 0);
                document.activeElement.blur();
            });
            assert.ok(
                await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth),
                'No horizontal overflow'
            );
            await page.mouse.move(0, 0);
            await compare(page, name, update);
            await click('.help-button');
            await page.clock.runFor(800);
            if (name === 'mobile') await compare(page, 'legend', update);
        } finally {
            await page.close();
        }
    }
    console.log('PASS: visual checks for desktop, phone and legend');
}
module.exports = visual;
if (require.main === module) {
    require('playwright')
        .chromium.launch()
        .then(async (browser) => {
            try {
                await visual(browser, process.argv[2] === '--update');
            } finally {
                await browser.close();
            }
        });
}
