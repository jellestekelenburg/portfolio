import assert from 'node:assert/strict';
import { mkdir } from 'node:fs/promises';
import { createRequire } from 'node:module';

const require = createRequire(process.env.PORTFOLIO_BROWSER_PACKAGE || import.meta.url);
const { chromium, webkit, devices } = require('playwright');
const baseUrl = process.env.PORTFOLIO_URL || 'http://127.0.0.1:8000';
const screenshotDir = process.env.PORTFOLIO_SCREENSHOTS || 'artifacts';
await mkdir(screenshotDir, { recursive: true });

async function assertVisibleEditorialContent(page) {
    await page.locator('h1').waitFor();
    assert.equal(await page.locator('main').count(), 1);
    assert.equal(await page.locator('h1').count(), 1);
    const reveal = await page.locator('[data-editorial-reveal]').evaluateAll(elements => elements.map(element => ({
        opacity: getComputedStyle(element).opacity,
        transform: getComputedStyle(element).transform,
    })));
    assert.ok(reveal.length >= 8);
    assert.ok(reveal.every(item => item.opacity === '1' && item.transform === 'none'), 'Server content must be visible even when the JS bundle never mounts');
    assert.equal(await page.locator('.principle-fallback [data-principle-step]').count(), 5);
    assert.ok(await page.locator('.source-primary').first().evaluate(element => {
        const surface = element.querySelector('.button-pixel-bolt__bg-mid');
        return getComputedStyle(surface).backgroundColor === 'rgb(198, 255, 51)' && surface.getBoundingClientRect().height > 30;
    }), 'The dynamically imported component stylesheet must be present in initial HTML');
    assert.ok(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth));
}

const html = await (await fetch(baseUrl)).text();
assert.match(html, /<main[\s>]/);
assert.match(html, /<h1[\s>]/);
for (const [name, engine, viewport, options] of [
    ['desktop', chromium, { width: 1440, height: 1000 }, {}],
    ['mobile', webkit, { width: 320, height: 780 }, { ...devices['iPhone SE'], viewport: { width: 320, height: 780 } }],
]) {
    const browser = await engine.launch({ headless: true });
    try {
        for (const mode of ['nojs', 'blocked']) {
            const page = await browser.newPage({ ...options, viewport, javaScriptEnabled: mode !== 'nojs' });
            if (mode === 'blocked') await page.route('**/build/assets/*.js', route => route.abort());
            await page.goto(baseUrl);
            assert.equal(await page.locator('html').getAttribute('data-portfolio-enhanced'), null);
            await assertVisibleEditorialContent(page);
            await page.screenshot({ path: `${screenshotDir}/ssr-${mode}-${name}.png` });
            if (name === 'mobile') {
                await page.getByRole('link', { name: 'Open menu' }).click();
                await page.getByRole('link', { name: 'Work', exact: true }).waitFor();
                await page.getByRole('link', { name: 'Close menu' }).click();
                await page.locator('#main-navigation').waitFor({ state: 'hidden' });
            } else {
                assert.ok(await page.getByRole('link', { name: 'Work', exact: true }).isVisible());
            }
            await page.getByRole('link', { name: 'Explore project' }).click();
            await page.waitForURL('**/projects/nuvio');
            await page.getByRole('heading', { level: 1, name: /Nuvio/ }).waitFor();
            assert.equal(await page.locator('[data-nuvio-step]').count(), 3);
            await page.getByRole('link', { name: 'Back to work', exact: true }).first().click();
            await page.waitForURL('**/#work');
            await assertVisibleEditorialContent(page);
            await page.close();
        }

        // Delay the entry module until server text is definitely painted.
        // On hydration the visible hero must never return to opacity zero.
        const delayed = await browser.newPage({ ...options, viewport });
        const errors = [];
        delayed.on('pageerror', error => errors.push(error.message));
        delayed.on('console', message => {
            if (/hydration|mismatch/i.test(message.text())) errors.push(message.text());
        });
        let release;
        const gate = new Promise(resolve => { release = resolve; });
        await delayed.route('**/build/assets/app-*.js', async route => {
            await gate;
            await route.continue();
        });
        await delayed.goto(baseUrl, { waitUntil: 'commit' });
        await delayed.waitForFunction(() => {
            const surface = document.querySelector('.source-primary .button-pixel-bolt__bg-mid');
            return surface && surface.getBoundingClientRect().height > 30;
        });
        await assertVisibleEditorialContent(delayed);
        release();
        await delayed.waitForFunction(() => document.documentElement.dataset.portfolioEnhanced === 'true');
        assert.equal(await delayed.locator('.hero-lede').evaluate(element => getComputedStyle(element).opacity), '1');
        assert.ok(await delayed.locator('.hero-line > span').evaluateAll(elements => elements.every(element => getComputedStyle(element).opacity === '1')));
        assert.deepEqual(errors, []);
        await delayed.close();
        console.log(`SSR ${name}: no JS, failed bundle, delayed hydration passed`);
    } finally {
        await browser.close();
    }
}
