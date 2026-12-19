const assert = require('node:assert/strict');

module.exports = async function testSpecialMenu(browser, url) {
    for (const [width, height] of [
        [320, 720],
        [390, 844],
        [720, 900],
        [1280, 900]
    ]) {
        const mobile = width < 720;
        const page = await browser.newPage({
            viewport: { width, height },
            hasTouch: mobile,
            isMobile: mobile && browser.browserType().name() !== 'firefox'
        });
        page.setDefaultTimeout(7500);
        const errors = [];
        page.on('pageerror', (error) => errors.push(error.message));
        await page.route('https://cdn.jsdelivr.net/**', (route) => route.abort());
        try {
            await page.goto(url);
            const el = (selector) => page.locator(selector);
            const activate = (locator) => (mobile ? locator.tap() : locator.click());
            await activate(el('.tutorial-close'));
            const panel = el('#special-field-options');
            const global = page.getByRole('checkbox', { name: 'Spezialfelder im Spiel verwenden' });
            const master = page.getByRole('checkbox', { name: 'Alle acht Feldtypen' });
            const diagonals = page.getByRole('checkbox', { name: 'Diagonalfelder', exact: true });
            const comeback = page.getByRole('checkbox', { name: 'Comeback-Mechanismus' });
            const preset = (name) => el('[data-preset="' + name + '"]');
            const summary = el('#special-fields-summary');
            assert.ok(!(await panel.isVisible()));

            if (mobile) await activate(el('label:has(#special-fields-toggle) .toggle-label'));
            else {
                await global.focus();
                await page.keyboard.press('Space');
                await page.keyboard.press('Tab');
                assert.ok(await master.evaluate((e) => e === document.activeElement));
                assert.equal(
                    await master.evaluate((e) => getComputedStyle(e.nextElementSibling).outlineStyle),
                    'solid'
                );
            }
            assert.ok(await panel.isVisible());
            assert.equal(await el('.special-fields-container .switch').count(), 11);
            const layout = await el('.special-fields-container').evaluate((root) => {
                const controls = [...root.querySelectorAll('.special-field-option')].map((label) => {
                    const { width, height, left, right } = label.querySelector('.switch').getBoundingClientRect();
                    const text = label.querySelector('.toggle-label').getBoundingClientRect();
                    const icon = label.querySelector('.special-field-icon')?.getBoundingClientRect();
                    const name = label.querySelector('.special-field-name')?.getBoundingClientRect();
                    return {
                        width,
                        height,
                        left,
                        right,
                        labelHeight: label.getBoundingClientRect().height,
                        separated: text.left >= right && (!icon || icon.right <= name.left)
                    };
                });
                const cards = [...root.querySelectorAll('.special-field-grid .special-field-card')].map(
                    (e) => e.getBoundingClientRect().left
                );
                return { controls, columns: new Set(cards).size, pageWidth: document.documentElement.scrollWidth };
            });
            assert.ok(
                layout.controls.every(
                    (c) =>
                        c.width === 60 &&
                        c.height === 34 &&
                        c.labelHeight >= 44 &&
                        c.left >= 0 &&
                        c.right <= width &&
                        c.separated
                ),
                'Uniform switches, usable labels and no overlap'
            );
            assert.equal(layout.columns, mobile ? 1 : 2);
            assert.equal(layout.pageWidth, width, 'No horizontal overflow');
            assert.match(await diagonals.getAttribute('aria-describedby'), /diagonal-fields-toggle-description/);
            assert.match(await el('#cross-fields-toggle-description').innerText(), /abprallen/);

            await activate(el('label:has(#diagonal-fields-toggle) .toggle-label'));
            assert.ok(await diagonals.isChecked());
            assert.ok(await master.evaluate((e) => e.indeterminate));
            assert.equal(await summary.innerText(), '1 von 8 Feldtypen aktiv');
            assert.equal(await preset('classic').getAttribute('aria-pressed'), 'false');

            await activate(el('label:has(#master-special-toggle) .toggle-label'));
            assert.ok(await master.isChecked());
            assert.equal(await summary.innerText(), '8 von 8 Feldtypen aktiv');
            assert.ok(!(await comeback.isChecked()), 'Master does not enable the separate optional rule');
            assert.equal(await preset('chaos').getAttribute('aria-pressed'), 'false');

            await activate(preset('chaos'));
            assert.ok(await comeback.isChecked());
            assert.equal(await preset('chaos').getAttribute('aria-pressed'), 'true');
            await activate(el('label:has(#master-special-toggle) .toggle-label'));
            assert.ok(await comeback.isChecked(), 'Turning off all field types does not switch off Comeback');
            assert.equal(await summary.innerText(), '0 von 8 Feldtypen aktiv');
            await activate(preset('tactic'));
            assert.equal(await preset('tactic').getAttribute('aria-pressed'), 'true');
            assert.ok(!(await comeback.isChecked()));
            assert.ok(await master.evaluate((e) => e.indeterminate));
            assert.equal(await summary.innerText(), '4 von 8 Feldtypen aktiv');

            await activate(el('label:has(#special-fields-toggle) .toggle-label'));
            assert.ok(!(await panel.isVisible()));
            await activate(el('label:has(#special-fields-toggle) .toggle-label'));
            assert.equal(await summary.innerText(), '4 von 8 Feldtypen aktiv', 'Temporary collapse preserves choices');

            if (width === 390) {
                await activate(el('#human'));
                await activate(el('#size-7'));
                await activate(el('.play-button'));
                for (const name of ['shield', 'swap', 'wild', 'shift'])
                    assert.ok(await el('#cell-container .' + name + '-field').count());
                for (const name of ['bomb', 'cross', 'diagonal', 'mirror'])
                    assert.equal(await el('#cell-container .' + name + '-field').count(), 0);
                assert.equal(await el('#cell-container .corner-field').count(), 4);
                await activate(el('.menu-button'));
                assert.ok(!(await panel.isVisible()));
                await activate(el('label:has(#special-fields-toggle) .toggle-label'));
                assert.equal(await summary.innerText(), '0 von 8 Feldtypen aktiv');
                assert.ok(!(await master.isChecked()));
                assert.ok(!(await master.evaluate((e) => e.indeterminate)));
                assert.equal(await preset('classic').getAttribute('aria-pressed'), 'true');
            }

            assert.deepEqual(errors, []);
        } finally {
            await page.close();
        }
    }
    console.log(
        'PASS: responsive special-field settings, 60px switches, keyboard, presets, master states, and game setup'
    );
};
