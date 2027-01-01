import assert from 'node:assert/strict';
import { mkdir } from 'node:fs/promises';
import { createRequire } from 'node:module';

const require = createRequire(process.env.PORTFOLIO_BROWSER_PACKAGE || import.meta.url);
const { chromium, webkit, devices } = require('playwright');
const baseUrl = process.env.PORTFOLIO_URL || 'http://127.0.0.1:8000';
const screenshotDir = process.env.PORTFOLIO_SCREENSHOTS || 'artifacts';
await mkdir(screenshotDir, { recursive: true });

async function verifyHomeBorders(page) {
    const borders = await page.evaluate(() => {
        const get = selector => document.querySelector(selector);
        const hasBorder = (el, edge) => parseFloat(getComputedStyle(el)[`border${edge}Width`]) >= 1;
        const fullBleed = el => {
            const rect = el.getBoundingClientRect();
            return Math.abs(rect.left) < 2 && Math.abs(rect.right - innerWidth) < 2;
        };
        const frame = el => ['Top', 'Right', 'Bottom', 'Left'].every(edge => hasBorder(el, edge));
        const learning = get('.learning-list');
        const books = get('.reading-rows');
        const lastBook = books.lastElementChild.getBoundingClientRect();
        const learningBox = learning.getBoundingClientRect();
        const list = get('.principle-list-frame');
        const fallback = [...document.querySelectorAll('[data-principle-step]')];
        return {
            learning: frame(learning),
            readingRowsJoin: Math.abs(books.getBoundingClientRect().right - learningBox.right) <= 1.5 &&
                Math.abs(lastBook.bottom - learningBox.bottom) <= 1.5 &&
                [...books.children].every(row => Math.abs(row.getBoundingClientRect().right - learningBox.right) <= 1.5),
            project: frame(get('.work-feature')),
            toolkit: fullBleed(get('.tool-line').parentElement) && hasBorder(get('.tool-line').parentElement, 'Bottom'),
            footer: fullBleed(get('footer')) && hasBorder(get('footer'), 'Top'),
            principles: list
                ? hasBorder(list, 'Left') && hasBorder(list, 'Right') && hasBorder(list.firstElementChild, 'Top') && hasBorder(list.lastElementChild, 'Bottom') &&
                    Math.abs(list.firstElementChild.getBoundingClientRect().top - list.getBoundingClientRect().top) < 1.5 &&
                    Math.abs(list.lastElementChild.getBoundingClientRect().bottom - list.getBoundingClientRect().bottom) < 1.5
                : fallback.length === 5 && fallback.every(step => fullBleed(step) && hasBorder(step, 'Top')) && hasBorder(fallback.at(-1), 'Bottom'),
        };
    });
    for (const [part, valid] of Object.entries(borders)) {
        assert.ok(valid, `${part}: rules must either connect to side edges or reach the viewport`);
    }
}

async function verifyMenuBorders(page) {
    assert.ok(await page.locator('#main-navigation a').evaluateAll(anchors => anchors.every(anchor => {
        const rect = anchor.getBoundingClientRect();
        return Math.abs(rect.left) < 2 && Math.abs(rect.right - innerWidth) < 2 &&
            parseFloat(getComputedStyle(anchor).borderBottomWidth) >= 1;
    })), 'Mobile menu row rules must reach both viewport edges');
}

async function verifyNuvioBorders(page) {
    const borders = await page.evaluate(() => {
        const takeaway = document.querySelector('.nuvio-takeaway');
        const bounds = takeaway.getBoundingClientRect();
        return {
            takeaway: Math.abs(bounds.left) < 2 && Math.abs(bounds.right - innerWidth) < 2 &&
                parseFloat(getComputedStyle(takeaway).borderTopWidth) >= 1,
            journey: [...document.querySelectorAll('[data-nuvio-step]')].every(step => {
                const style = getComputedStyle(step);
                return parseFloat(style.borderTopWidth) === 0 && parseFloat(style.borderBottomWidth) === 0;
            }),
        };
    });
    assert.ok(borders.takeaway && borders.journey, 'Nuvio uses a full-width chapter divider without short rules across its scroll journey');
}

async function verifyProfileIdentity(page) {
    const script = page.locator('head script[type="application/ld+json"]');
    await script.waitFor({ state: 'attached' });
    assert.equal(await script.count(), 1, 'Home has exactly one structured-data script');
    const data = JSON.parse(await script.textContent());
    const [website, profile] = data['@graph'];
    assert.equal(website.url, 'https://jellestek.com/');
    assert.equal(profile.mainEntity.name, 'Jelle Stekelenburg');
    assert.equal(profile.mainEntity['@type'], 'Person');
    assert.equal(profile.isPartOf['@id'], website['@id']);
    assert.deepEqual(profile.mainEntity.sameAs, [
        'https://github.com/jellestekelenburg',
        'https://www.linkedin.com/in/jelle-stekelenburg/',
    ]);
}

const browser = await chromium.launch({ headless: true });
try {
    for (const viewport of [{ width: 1440, height: 1000 }, { width: 390, height: 844 }]) {
        const page = await browser.newPage({ viewport, reducedMotion: 'reduce' });
        const errors = [];
        page.on('pageerror', (error) => errors.push(error.message));
        page.on('response', (response) => {
            if (response.status() >= 400 && response.url().startsWith(baseUrl)) {
                errors.push(`${response.status()} ${response.url()}`);
            }
        });
        const response = await page.goto(baseUrl);
        assert.equal(response.status(), 200);
        await page.getByRole('heading', { name: 'Build for the moments that matter.' }).waitFor();
        await verifyProfileIdentity(page);
        await page.evaluate(() => document.fonts.ready);
        assert.ok(await page.locator('.scroll-words span[aria-hidden]').evaluateAll((words) => words.every((word) => getComputedStyle(word).opacity === '1')), 'Reduced motion must show the entire approach text');
        for (const heading of await page.locator('.hero-heading, .display-title').all()) {
            assert.equal(await heading.locator('.pixel-sign').count(), 1, 'Each display heading has one pixel period');
            const visibleText = await heading.evaluate((element) => {
                const copy = element.cloneNode(true);
                copy.querySelectorAll('.sr-only, .pixel-sign').forEach((node) => node.remove());
                return copy.textContent.trim();
            });
            assert.ok(!visibleText.endsWith('.'), 'Do not render a normal and a pixel period');
        }
        for (const button of await page.locator('.source-primary').all()) {
            assert.equal(await button.locator('.button-pixel-bolt__pixel').count(), 25);
            assert.equal(await button.locator('.button-pixel-bolt__bg-mid').evaluate((element) => getComputedStyle(element).borderRadius), '0px');
            assert.equal(await button.evaluate((element) => getComputedStyle(element).borderRadius), '0px');
        }
        const grain = page.locator('.grain-overlay');
        assert.equal(await grain.count(), 1);
        assert.equal(await grain.getAttribute('aria-hidden'), 'true');
        const texture = await grain.evaluate(async (element) => {
            const style = getComputedStyle(element);
            const image = new Image();
            image.src = '/img/grain-still.gif';
            await image.decode();
            const rect = element.getBoundingClientRect();
            return {
                fixed: style.position === 'fixed',
                transparent: style.pointerEvents === 'none',
                opacity: style.opacity,
                loaded: style.backgroundImage.includes('grain-still.gif') && image.naturalWidth > 0,
                fits: rect.width === window.innerWidth && rect.height === window.innerHeight,
            };
        });
        assert.deepEqual(texture, { fixed: true, transparent: true, opacity: '0.03', loaded: true, fits: true });
        const layout = await page.evaluate(() => ({
            width: document.documentElement.scrollWidth,
            viewport: window.innerWidth,
            fontsLoaded: document.fonts.check('400 24px DM Sans') && document.fonts.check('400 16px DM Sans'),
        }));
        assert.ok(layout.width <= layout.viewport, `Horizontal overflow at ${viewport.width}px`);
        assert.ok(layout.fontsLoaded, 'Local typefaces did not load');
        assert.equal(await page.locator('header .site-identity img').getAttribute('src'), '/img/branding/logo-inverse.svg');
        await page.waitForFunction(() => { const logo = document.querySelector('header .site-identity img'); return logo?.complete && logo.naturalWidth > 0; });
        assert.equal(await page.locator('header .site-identity').innerText(), 'Jelle Stekelenburg');
        assert.equal(await page.getByRole('link', { name: 'Back to top', exact: false }).count(), 0);
        assert.deepEqual(await page.locator('#main-navigation a').evaluateAll((anchors) => anchors.map((anchor) => anchor.getAttribute('href'))), ['#approach', '#work', '#principles', '#learning', '#contact']);
        assert.equal(await page.locator('#main-navigation [aria-current="location"]').count(), 0, 'No false current chapter on the hero');
        assert.ok(await page.evaluate(() => {
            const work = document.querySelector('#work');
            const principles = document.querySelector('.principles-section');
            return Boolean(work.compareDocumentPosition(principles) & Node.DOCUMENT_POSITION_FOLLOWING);
        }), 'Show work before principles');
        assert.equal(await page.getByRole('link', {name: 'View source', exact: true}).getAttribute('href'), 'https://github.com/jellestekelenburg/portfolio');

        assert.ok(await page.locator('.editorial-motif .is-path').evaluateAll((pixels) => pixels.every((pixel) => getComputedStyle(pixel).animationName === 'none')), 'Reduced motion must stop editorial animation');
        assert.ok(!(await page.locator('.engineering-site').evaluate((element) => getComputedStyle(element).cursor)).includes('cursor.svg'), 'Reduced motion retains native cursor');
        assert.equal(await page.locator('.portfolio-cursor').count(), 0, 'Reduced motion must not mount an animated reticle');
        const readingMotif = await page.locator('.editorial-motif--reading').boundingBox();
        assert.ok(readingMotif.width >= (viewport.width > 900 ? 220 : 170), 'Reading motif scales with the editorial layout');
        assert.ok(readingMotif.x >= 0 && readingMotif.x + readingMotif.width <= viewport.width, 'Reading motif fits the viewport');
        const bookMotif=page.locator('.editorial-motif--reading');
        assert.equal(await bookMotif.getAttribute('data-motif'),'open-book');
        assert.ok(await bookMotif.locator('.is-outline').count()>40);
        assert.ok(await bookMotif.locator('.is-path').count()>40);


        await page.getByRole('heading', { name: 'The Scout Mindset' }).waitFor();
        await page.getByRole('heading', { name: 'Steve Jobs' }).waitFor();
        await verifyHomeBorders(page);
        const preview = page.locator('.work-image img');
        await preview.scrollIntoViewIfNeeded();
        await preview.evaluate((img) => img.decode());
        assert.equal(await preview.getAttribute('src'), '/img/file-manager.webp');
        assert.equal(await page.locator('.work-image .nuvio-scene, .work-image button, .nuvio-preview, .nuvio-explorer').count(), 0, 'Homepage has only a still product image');
        assert.equal(await page.getByRole('link', { name: 'Explore project' }).getAttribute('href'), '/projects/nuvio');
        assert.equal(await page.getByRole('link', { name: 'Source code' }).getAttribute('href'), 'https://github.com/jellestekelenburg/Nuvio');
        assert.equal(await page.getByRole('link', { name: 'Live demo' }).getAttribute('href'), 'https://nuvio-production-4iz7fa.laravel.cloud/');
        assert.equal(await page.getByRole('link', { name: 'Live demo' }).getAttribute('target'), '_blank');
        await page.locator('.work-feature').screenshot({ path: `${screenshotDir}/portfolio-work-${viewport.width}.png` });
        await page.evaluate(() => window.scrollTo({ top: 0, behavior: 'instant' }));
        await page.screenshot({ path: `${screenshotDir}/portfolio-${viewport.width}.png`, fullPage: true });
        assert.equal(await page.getByText('How far can a change reach?', { exact: true }).count(), 0, 'Unrelated blast-radius widget must not be present');
        const principleNames = ['Secure by design.', 'Scale without tangling.', 'Built to outlast change.', 'Function over cleverness.', 'Readable by humans and AI.'];
        const visualLabels = ['01 / Trust boundary', '02 / Independent capacity', '03 / Stable contract', '04 / Behavior first', '05 / Shared context'];
        assert.equal(await page.locator('.principle-fallback [data-principle-step]').count(), 5, 'Reduced motion exposes all five principles without clicks');
        for (const [index, title] of principleNames.entries()) {
            const step = page.locator(`[data-principle-step="${index}"]`);
            assert.equal(await step.getByRole('heading', {name:title}).count(),1);
            const figure = step.locator(`.architecture-visual[data-state="${index}"]`);
            await figure.scrollIntoViewIfNeeded();
            assert.ok(await figure.locator('.architecture-description').isVisible());
            assert.equal(await figure.locator(`.principle-model[data-model="${index}"]`).count(), 1);
            assert.ok(await figure.locator('.model-layer').count() >= 3, 'A layered model represents each principle');
            assert.ok((await figure.locator('.architecture-legend').textContent()).includes(visualLabels[index]), 'Every principle has a distinct explanatory scene');
            assert.equal(await figure.locator('.principle-model.is-flowing').count(), 0, 'Reduced motion must not animate the model');
            assert.ok(await figure.locator('.model-motion').evaluateAll(layers => layers.every(layer => getComputedStyle(layer).animationName === 'none')));
        }
        if (viewport.width < 621) {
            const menu = page.getByRole('button', { name: 'Open menu' });
            await menu.click();
            await verifyMenuBorders(page);
            await page.getByRole('link', { name: 'Learning', exact: true }).focus();
            await page.keyboard.press('Escape');
            assert.ok(await menu.evaluate((element) => element === document.activeElement));
            assert.equal(await menu.getAttribute('aria-expanded'), 'false');
            await menu.click();
            assert.ok(await page.getByRole('link', { name: 'Contact', exact: true }).isVisible());
        }
        // Navigate to Work, Principles, then Learning in their actual document order.
        for (const [name, hash] of [['Work','#work'],['Principles','#principles']]) {
            if (viewport.width < 760 && await page.getByRole('button',{name:'Open menu'}).count()) {
                await page.getByRole('button',{name:'Open menu'}).click();
            }
            await page.getByRole('link',{name,exact:true}).click();
            await page.waitForFunction(hash=>document.querySelector('#main-navigation [aria-current="location"]')?.getAttribute('href')===hash,hash);
            assert.ok(page.url().endsWith(hash));
            await page.waitForFunction(hash=>{
            const top=document.querySelector(hash).getBoundingClientRect().top;
            const bottom=document.querySelector('.site-header').getBoundingClientRect().bottom;
            return top>=bottom-2 && top<=bottom+18;
        },hash);
        }
        if (viewport.width < 760 && await page.getByRole('button',{name:'Open menu'}).count()) {
            await page.getByRole('button',{name:'Open menu'}).click();
        }
        await page.getByRole('link', { name: 'Learning', exact: true }).click();
        assert.ok(page.url().endsWith('#learning'));
        await page.waitForFunction(() => {
            const header = document.querySelector('.site-header').getBoundingClientRect();
            const heading = document.querySelector('#learning h2').getBoundingClientRect();
            return heading.top >= header.bottom - 1 && heading.bottom <= window.innerHeight;
        });
        await page.waitForFunction(() => document.querySelector('#main-navigation [aria-current="location"]')?.getAttribute('href') === '#learning');
        assert.equal(await page.locator('#main-navigation [aria-current="location"]').count(), 1);
        await page.evaluate(() => window.scrollTo({top: document.documentElement.scrollHeight, behavior:'instant'}));
        await page.waitForFunction(() => document.querySelector('#main-navigation [aria-current="location"]')?.getAttribute('href') === '#contact');
        await page.evaluate(() => window.scrollTo({top: 0, behavior:'instant'}));
        await page.waitForFunction(() => !document.querySelector('#main-navigation [aria-current="location"]'));
        assert.deepEqual(errors, []);
        await page.close();
        console.log(`Portfolio ${viewport.width}px: passed`);
    }
    const motionPage = await browser.newPage({ viewport: { width: 1440, height: 1000 }, reducedMotion: 'no-preference' });
    const animationErrors = [];
    motionPage.on('pageerror', (error) => animationErrors.push(error.message));
    await motionPage.goto(baseUrl);
    await motionPage.getByRole('heading', { name: 'Build for the moments that matter.' }).waitFor();
    await motionPage.waitForFunction(() => { const canvas = document.querySelector('.systems-field--hero'); return canvas && canvas.width > 1 && canvas.height > 1; });
    await motionPage.waitForFunction(() => { const canvas = document.querySelector('.systems-field--hero'); const data = canvas.getContext('2d').getImageData(0, 0, canvas.width, canvas.height).data; return data.some((value, i) => i % 4 === 3 && value > 0); });
    const before = await motionPage.locator('.systems-field--hero').evaluate((canvas) => canvas.toDataURL());
    await motionPage.waitForFunction((previous) => document.querySelector('.systems-field--hero').toDataURL() !== previous, before);
    assert.equal(await motionPage.getByRole('button', {name:/pause|resume.*motion|resume flow/i}).count(), 0, 'No manual motion controls');
    await motionPage.waitForFunction(() => [...document.querySelectorAll('.hero-line > span, .hero-lede, .hero-content > div')].every((element) => getComputedStyle(element).opacity === '1'));
    await motionPage.screenshot({ path: `${screenshotDir}/portfolio-motion-hero.png` });
    assert.ok(await motionPage.locator('.site-header').evaluate((header) => getComputedStyle(header).backdropFilter.includes('blur')), 'Header uses a translucent blur when supported');
    assert.ok((await motionPage.locator('.engineering-site').evaluate((element) => getComputedStyle(element).cursor)).includes('cursor.svg'), 'Fine pointer has the native custom cursor asset');
    assert.equal(await motionPage.locator('.hero-lede').evaluate((element) => getComputedStyle(element).cursor), 'text');
    assert.ok((await motionPage.locator('.site-nav a').first().evaluate((element) => getComputedStyle(element).cursor)).includes('cursor-link.svg'), 'Links retain distinct pointer affordance');
    await motionPage.locator('.site-nav a').first().hover();
    await motionPage.locator('.portfolio-cursor.is-visible.is-interactive .portfolio-cursor__corners').waitFor();
    await motionPage.waitForFunction(() => Number(getComputedStyle(document.querySelector('.portfolio-cursor')).opacity) > 0.9);
    assert.equal(await motionPage.locator('.portfolio-cursor').evaluate((element) => getComputedStyle(element).pointerEvents), 'none');
    await motionPage.locator('.hero-lede').hover();
    await motionPage.waitForFunction(() => !document.querySelector('.portfolio-cursor').classList.contains('is-visible'));
    await motionPage.mouse.move(900, 200);
    await motionPage.locator('.portfolio-cursor.is-visible .portfolio-cursor__corners').waitFor();
    await motionPage.waitForFunction(() => Number(getComputedStyle(document.querySelector('.portfolio-cursor')).opacity) > 0.9);
    await motionPage.screenshot({ path: `${screenshotDir}/portfolio-cursor.png` });


    const primaryButton = motionPage.getByRole('link', { name: 'Explore my approach' });
    const pixelCount = await primaryButton.locator('.button-pixel-bolt__pixel').count();
    assert.equal(pixelCount, 25, 'Original pixel-bolt animation must remain intact');
    const offPixels = () => primaryButton.locator('.button-pixel-bolt__pixel').evaluateAll((pixels) => pixels.filter((pixel) => Number(getComputedStyle(pixel).opacity) === 0).length);
    assert.equal(await offPixels(), 1);
    await primaryButton.hover();
    await motionPage.waitForFunction(() => { const pixels = document.querySelectorAll('.hero-content .button-pixel-bolt__pixel'); return [...pixels].filter((pixel) => Number(getComputedStyle(pixel).opacity) === 0).length === 14; });
    await motionPage.screenshot({ path: `${screenshotDir}/portfolio-pixel-button-hover.png` });
    await motionPage.mouse.move(2, 2);
    await motionPage.waitForFunction(() => [...document.querySelectorAll('.hero-content .button-pixel-bolt__pixel')].filter((pixel) => Number(getComputedStyle(pixel).opacity) === 0).length === 1);

    await motionPage.locator('.scroll-words').evaluate((element) => {
        const top = element.getBoundingClientRect().top + window.scrollY;
        window.scrollTo({ top: top - window.innerHeight * 0.9, behavior: 'instant' });
    });
    await motionPage.waitForFunction(() => {
        const opacity = [...document.querySelectorAll('.scroll-words span[aria-hidden]')].map((word) => Number(getComputedStyle(word).opacity));
        return opacity.length > 10 && Math.min(...opacity) >= 0.52 - 0.001 && Math.min(...opacity) < 0.85;
    });
    await motionPage.locator('.scroll-words').evaluate((element) => {
        const bottom = element.getBoundingClientRect().bottom + window.scrollY;
        window.scrollTo({ top: bottom - window.innerHeight * 0.3, behavior: 'instant' });
    });
    await motionPage.waitForFunction(() => [...document.querySelectorAll('.scroll-words span[aria-hidden]')].every((word) => Number(getComputedStyle(word).opacity) >= 0.999));
    await motionPage.screenshot({ path: `${screenshotDir}/portfolio-approach-readable.png` });

    for (const variant of ['systems', 'reading']) {
        const motif = motionPage.locator(`.editorial-motif--${variant}`);
        await motif.scrollIntoViewIfNeeded();
        await motif.evaluate((element) => element.scrollIntoView({ block: 'center', behavior: 'instant' }));
        await motionPage.waitForFunction((variant) => document.querySelector(`.editorial-motif--${variant}`).classList.contains('is-running'), variant);
        const firstOpacity = await motif.locator('.is-path').first().evaluate((pixel) => getComputedStyle(pixel).opacity);
        await motionPage.waitForFunction(({ variant, firstOpacity }) => getComputedStyle(document.querySelector(`.editorial-motif--${variant} .is-path`)).opacity !== firstOpacity, {variant, firstOpacity});
        await motionPage.screenshot({ path: `${screenshotDir}/portfolio-motif-${variant}.png` });
    }
    // No global toggle: offscreen artwork stops on its own.
    await motionPage.locator('#home').evaluate(el=>el.scrollIntoView({block:'start',behavior:'instant'}));
    await motionPage.waitForFunction(()=>!document.querySelector('.editorial-motif--reading').classList.contains('is-running'));
    assert.ok(await motionPage.locator('.editorial-motif--reading .is-path').evaluateAll(pixels=>pixels.every(pixel=>getComputedStyle(pixel).animationPlayState==='paused')));
    const preview = motionPage.locator('.work-image img');
    await preview.scrollIntoViewIfNeeded();
    await preview.evaluate((img) => img.decode());
    assert.equal(await motionPage.locator('.work-image button, .work-image .nuvio-scene').count(), 0);
    await motionPage.locator('.work-feature').screenshot({path: `${screenshotDir}/portfolio-nuvio-cover.png`});

    const contactButton = motionPage.getByRole('link', { name: 'Say hello' });
    await contactButton.evaluate((element) => element.scrollIntoView({ block: 'center', behavior: 'instant' }));
    await motionPage.waitForFunction(() => {
        const heading = document.querySelector('.contact-layout h2');
        return heading && getComputedStyle(heading).opacity === '1';
    });
    await contactButton.evaluate((element) => element.scrollIntoView({ block: 'center', behavior: 'instant' }));
    await contactButton.hover();
    try {
        await motionPage.waitForFunction(() => [...document.querySelectorAll('.contact-layout .button-pixel-bolt__pixel')].filter((pixel) => Number(getComputedStyle(pixel).opacity) === 0).length === 14, undefined, { timeout: 5000 });
    } catch (error) {
        console.log('Contact CTA diagnostic', await contactButton.evaluate((element) => ({ hovered: element.matches(':hover'), bounds: element.getBoundingClientRect().toJSON(), offPixels: [...element.querySelectorAll('.button-pixel-bolt__pixel')].filter((pixel) => Number(getComputedStyle(pixel).opacity) === 0).length, scrollY: window.scrollY, viewport: window.innerHeight })));
        await motionPage.screenshot({ path: `${screenshotDir}/portfolio-contact-button-failure.png` });
        throw error;
    }
    await motionPage.screenshot({ path: `${screenshotDir}/portfolio-contact-button-hover.png` });

    const scrollPrinciple = async (target,index) => {
        await target.locator('.principle-stage').evaluate((stage,index)=>{
            const rect=stage.getBoundingClientRect();
            const header=document.querySelector('.site-header').getBoundingClientRect().bottom;
            const sticky=stage.querySelector('.principle-sticky').getBoundingClientRect();
            window.scrollTo({top:window.scrollY+rect.top-header+(rect.height-sticky.height)*((index+0.5)/5),behavior:'instant'});
        },index);
        await target.waitForFunction(index=>{
            const panel=document.querySelector(`#principle-panel-${index}`);
            return document.querySelector('.principle-stage')?.dataset.active===String(index) &&
                document.querySelector('#main-navigation [aria-current="location"]')?.getAttribute('href')==='#principles' &&
                document.querySelectorAll('.principle-panel').length===1 && panel && getComputedStyle(panel).opacity==='1' && document.querySelectorAll('.principle-model').length===1 && document.querySelector(`.principle-model[data-model="${index}"]`);
        },index);
    };
    async function verifyWorkFromFooter(target,touch=false) {
        for (let attempt=0;attempt<2;attempt++) {
            // The second attempt starts with #work still in the URL, as happens
            // when a reader scrolls down and chooses the same chapter again.
            await target.evaluate(()=>window.scrollTo({top:document.documentElement.scrollHeight,behavior:'instant'}));
            await target.waitForFunction(()=>document.querySelector('#main-navigation [aria-current="location"]')?.getAttribute('href')==='#contact');
            if (touch) await target.getByRole('button',{name:'Open menu'}).tap();
            const link=target.getByRole('link',{name:'Work',exact:true});
            if (touch) await link.tap(); else await link.click();
            await target.waitForFunction(()=>{
                const work=document.querySelector('#work').getBoundingClientRect();
                const header=document.querySelector('.site-header').getBoundingClientRect();
                const marker=document.querySelector('#main-navigation [aria-current="location"]');
                return location.hash==='#work' && marker?.getAttribute('href')==='#work' &&
                    Math.abs(work.top-header.bottom)<3;
            });
            // Verify it remains at the destination after any old sticky
            // accordion transitions have had time to settle.
            await target.waitForTimeout(500);
            assert.ok(await target.evaluate(()=>Math.abs(document.querySelector('#work').getBoundingClientRect().top-document.querySelector('.site-header').getBoundingClientRect().bottom)<3));
            assert.equal(await target.locator('#main-navigation [aria-current="location"]').getAttribute('href'),'#work');
        }
    }
    await verifyWorkFromFooter(motionPage);
    await motionPage.waitForFunction(()=>document.querySelector('.principle-stage--scroll'));
    for (const index of [0,1,2,3,4,3,2,1,0]) {
        await scrollPrinciple(motionPage,index);
        assert.equal(await motionPage.locator(`#principle-button-${index}`).getAttribute('aria-expanded'),'true');
        assert.equal(await motionPage.locator('#main-navigation [aria-current="location"]').getAttribute('href'),'#principles');
        assert.ok(await motionPage.locator('.principle-sticky').evaluate(el=>Math.abs(el.getBoundingClientRect().top-document.querySelector('.site-header').getBoundingClientRect().bottom)<2));
        assert.ok(await motionPage.locator('.principle-list').evaluate(el=>!['auto','scroll'].includes(getComputedStyle(el).overflowY) && el.scrollHeight<=el.clientHeight+2),'No nested scroll trap');
    }
    await scrollPrinciple(motionPage,2);
    const activeModel = motionPage.locator('.principle-model[data-model="2"]');
    await activeModel.locator('.model-motion').first().waitFor();
    await motionPage.waitForFunction(() => document.querySelectorAll('.principle-model').length === 1 && document.querySelector('.principle-model[data-model="2"]').classList.contains('is-flowing'));
    const position = await activeModel.locator('[data-layer="cloud-storage"]').evaluate(layer => layer.getBoundingClientRect().y);
    await motionPage.waitForFunction(y => Math.abs(document.querySelector('.principle-model[data-model="2"] [data-layer="cloud-storage"]').getBoundingClientRect().y-y)>2, position);
    await motionPage.locator('#home').evaluate(el=>el.scrollIntoView({block:'start',behavior:'instant'}));
    await motionPage.waitForFunction(()=>!document.querySelector('.principle-model')?.classList.contains('is-flowing'));
    await scrollPrinciple(motionPage,2);
    await motionPage.waitForFunction(()=>document.querySelector('.principle-model[data-model="2"]').classList.contains('is-flowing'));
    await motionPage.screenshot({ path: `${screenshotDir}/portfolio-motion-principles.png` });
    for (const [index, title] of ['Secure by design.', 'Scale without tangling.', 'Built to outlast change.', 'Function over cleverness.', 'Readable by humans and AI.'].entries()) {
        await motionPage.getByRole('button', { name: title }).click();
        try {
            await motionPage.locator(`.architecture-visual[data-state="${index}"]`).waitFor({timeout:5000});
        } catch (error) {
            console.log('Principle click diagnostic', index, await motionPage.evaluate(() => ({
                scrollY, active:document.querySelector('.principle-stage')?.dataset.active,
                stage:document.querySelector('.principle-stage')?.getBoundingClientRect().toJSON(),
                sticky:document.querySelector('.principle-sticky')?.getBoundingClientRect().toJSON(),
            })));
            await motionPage.screenshot({path:`${screenshotDir}/portfolio-principle-click-failure.png`});
            throw error;
        }
        await motionPage.waitForFunction((index) => {
            const panel = document.querySelector(`#principle-panel-${index}`);
            return panel && document.querySelectorAll('.principle-panel').length === 1 && getComputedStyle(panel).opacity === '1' && document.querySelectorAll('.principle-model').length === 1 && document.querySelector(`.principle-model[data-model="${index}"]`);
        }, index);
        const actions = [
            ['permitted-barrier','policy-center-post',0.10,0.55],
            ['new-capacity','platform',0.10,0.60],
            ['cloud-storage','storage-foundation',0.20,0.79],
            ['test-actual-complete','test-expected',0.20,0.75],
            ['aligned-sheet','desk',0.10,0.60],
        ];
        const [action,foundation,early,late]=actions[index];
        const behavior=await motionPage.locator(`.principle-model[data-model="${index}"]`).evaluate((model,{action,foundation,early,late})=>{
            const moving=model.querySelector(`[data-layer="${action}"]`),fixed=model.querySelector(`[data-layer="${foundation}"]`);
            const animation=moving?.getAnimations()[0];
            if(!animation||!fixed) return null;
            const elapsed=animation.currentTime;
            const duration=Number(animation.effect.getTiming().duration);
            animation.pause();
            const sample=phase=>{animation.currentTime=duration*phase;const style=getComputedStyle(moving);return {transform:style.transform,opacity:Number(style.opacity),fixed:getComputedStyle(fixed).transform};};
            const before=sample(early),after=sample(late);
            animation.currentTime=elapsed;
            animation.play();
            return {before,after};
        },{action,foundation,early,late});
        assert.ok(behavior && (behavior.before.transform!==behavior.after.transform || behavior.before.opacity!==behavior.after.opacity), `Meaningful transition: ${action}`);
        assert.equal(behavior.before.fixed,behavior.after.fixed,'Stable foundation does not shift');
        if ([1,2,3].includes(index)) assert.ok(behavior.after.opacity>behavior.before.opacity, 'The new capacity, replacement or verified result emerges after its initiating condition');
        if(index===0) {
            const secure=motionPage.locator('.principle-model[data-model="0"]');
            const painterOrder=await secure.evaluate(model=>[...model.querySelectorAll('.model-layer')].map(layer=>layer.dataset.layer));
            const depthOrdered=['policy-far-post','permitted-barrier','policy-center-post','denied-barrier','policy-near-post'];
            assert.deepEqual(painterOrder.filter(name=>depthOrdered.includes(name)),depthOrdered,'Guide posts occlude the nearer ends of each beam in world depth order');
            const frames=await secure.evaluate(model=>{
                const names=['permitted-request','denied-request','permitted-barrier','permitted-route','denied-decision','data-received'];
                const layers=Object.fromEntries(names.map(name=>[name,model.querySelector(`[data-layer="${name}"]`)]));
                const animations=Object.values(layers).map(layer=>layer.getAnimations()[0]);
                const times=animations.map(a=>a.currentTime);
                animations.forEach(a=>a.pause());
                const sample=phase=>{animations.forEach(a=>a.currentTime=Number(a.effect.getTiming().duration)*phase);return Object.fromEntries(names.map(name=>{const style=getComputedStyle(layers[name]);return [name,{transform:style.transform,opacity:Number(style.opacity)}];}));};
                const result=[sample(.10),sample(.28),sample(.48),sample(.82)];
                animations.forEach((a,i)=>{a.currentTime=times[i];a.play();});
                return result;
            });
            assert.equal(frames[0]['permitted-route'].opacity,0,'Default deny: no path to data before decision');
            assert.equal(frames[1]['permitted-route'].opacity,0,'Request stops at policy before gate opens');
            assert.equal(frames[1]['permitted-request'].transform,frames[2]['permitted-request'].transform,'Request waits until the permitted gate opens');
            assert.notEqual(frames[1]['permitted-barrier'].transform,frames[2]['permitted-barrier'].transform,'Policy opens the permitted gate');
            assert.equal(frames[1]['denied-request'].transform,frames[3]['denied-request'].transform,'Denied request never moves past boundary');
            assert.equal(frames[2]['data-received'].opacity,0,'Data not received until request arrives');
            assert.equal(frames[3]['data-received'].opacity,1,'Data receives only the permitted request');
            assert.equal(await secure.locator('[data-layer="denied-barrier"]').evaluate(el=>el.getAnimations().length),0,'Denied barrier stays shut');
            // Preserve visual acceptance evidence, not just CSS property assertions.
            for(const [phase,label] of [[.10,'opening'],[.46,'decision'],[.61,'passing'],[.82,'result']]){
                await secure.evaluate((model,phase)=>{
                    const animations=model.getAnimations({subtree:true});
                    animations.forEach(animation=>{animation.pause();animation.currentTime=Number(animation.effect.getTiming().duration)*phase;});
                },phase);
                await secure.screenshot({path:`${screenshotDir}/portfolio-secure-${label}.png`});
            }
            await secure.evaluate(model=>model.getAnimations({subtree:true}).forEach(animation=>animation.play()));
        }

        if(index===1) {
            const scaling=motionPage.locator('.principle-model[data-model="1"]');
            const frames=await scaling.evaluate(model=>{
                const server=model.querySelector('[data-layer="new-capacity"]'),route=model.querySelector('[data-layer="capacity-traffic"]'),led=model.querySelector('[data-layer="router-capacity-led"]'),incoming=model.querySelector('[data-layer="incoming-traffic"] path'),existing=model.querySelector('[data-layer="traffic"] path');
                const animations=[server.getAnimations()[0],route.getAnimations()[0],led.getAnimations()[0],incoming.getAnimations().find(a=>a.animationName.includes('demand-density'))];
                const times=animations.map(a=>a.currentTime);
                animations.forEach(a=>a.pause());
                const sample=phase=>{animations.forEach(a=>a.currentTime=Number(a.effect.getTiming().duration)*phase);const rect=server.getBoundingClientRect();return {server:{x:rect.x,y:rect.y,opacity:Number(getComputedStyle(server).opacity)},route:Number(getComputedStyle(route).opacity),led:Number(getComputedStyle(led).opacity),density:getComputedStyle(incoming).strokeDasharray};};
                const result=[sample(.10),sample(.28),sample(.54),sample(.72)];
                const a=model.querySelector('[data-layer="server-a"]').getBoundingClientRect(),b=model.querySelector('[data-layer="server-b"]').getBoundingClientRect(),c=server.getBoundingClientRect();
                const row=[a,b,c].map(r=>({left:r.left,right:r.right,top:r.top,height:r.height}));
                const existingRunning=existing.getAnimations().some(a=>a.playState==='running');
                animations.forEach((a,i)=>{a.currentTime=times[i];a.play();});
                return {result,row,existingRunning};
            });
            const [idle,more,landed,connected]=frames.result;
            assert.notEqual(idle.density,more.density,'Demand rises before capacity connects');
            assert.ok(Math.abs(more.server.x-connected.server.x)<1 && more.server.y<connected.server.y-5,'New rack descends vertically into a separate slot');
            assert.equal(landed.route,0,'No traffic sent to an unconnected rack');
            assert.equal(connected.route,1,'Traffic routes after rack is seated');
            assert.ok(frames.result.every(frame=>frame.led===frame.route),'Third router LED stays in sync with actual capacity readiness');
            assert.equal(await scaling.locator('[data-layer="traffic"] path').count(),3,'Shared output trunk and both existing server routes carry traffic');
            const lidOpaque=await scaling.evaluate(model=>{
                const fill=model.querySelector('[data-layer="router"] path:nth-child(3)').getAttribute('fill');
                const id=fill.match(/^url\(#(.+)\)$/)?.[1];
                const stops=id?document.getElementById(id)?.querySelectorAll('stop'):[];
                return stops?.length===2 && [...stops].every(stop=>Number(stop.getAttribute('stop-opacity')??1)===1);
            });
            assert.ok(lidOpaque,'Opaque router lid masks the rear cable instead of revealing ghost strokes');
            assert.ok(frames.existingRunning,'Existing server traffic continues while capacity changes');
            assert.ok(frames.row.every(r=>Math.abs(r.top-frames.row[0].top)<1 && Math.abs(r.height-frames.row[0].height)<1),'Three rack silhouettes share one visual row');
            assert.ok(frames.row[0].right<frames.row[1].left && frames.row[1].right<frames.row[2].left,'No server obscures another');
            for(const [phase,label] of [[.10,'two-racks'],[.28,'new-capacity'],[.54,'landed'],[.72,'three-racks']]){
                await scaling.evaluate((model,phase)=>{
                    model.getAnimations({subtree:true}).forEach(animation=>{animation.pause();animation.currentTime=Number(animation.effect.getTiming().duration)*phase;});
                },phase);
                await scaling.screenshot({path:`${screenshotDir}/portfolio-scalable-${label}.png`});
            }
            await scaling.evaluate(model=>model.getAnimations({subtree:true}).forEach(animation=>animation.play()));
        }
        if(index===2) {
            const timeless=motionPage.locator('.principle-model[data-model="2"]');
            const frames=await timeless.evaluate(model=>{
                const names=['local-storage','cloud-storage','storage-connection','upload-success'];
                const layers=Object.fromEntries(names.map(name=>[name,model.querySelector(`[data-layer="${name}"]`)]));
                const animations=Object.values(layers).map(layer=>layer.getAnimations()[0]);
                const times=animations.map(a=>a.currentTime);
                animations.forEach(a=>a.pause());
                const fixed=model.querySelector('[data-layer="upload-screen"]');
                const sample=phase=> {
                    animations.forEach(a=>a.currentTime=Number(a.effect.getTiming().duration)*phase);
                    return {
                        screen: fixed.getBoundingClientRect().toJSON(),
                        states:Object.fromEntries(names.map(name=>{
                            const style=getComputedStyle(layers[name]);
                            return [name,{opacity:Number(style.opacity),transform:style.transform}];
                        })),
                    };
                };
                const result=[sample(.10),sample(.43),sample(.50),sample(.64),sample(.70),sample(.79)];
                animations.forEach((a,i)=>{a.currentTime=times[i];a.play();});
                return result;
            });
            assert.ok(frames.every(frame=>JSON.stringify(frame.screen)===JSON.stringify(frames[0].screen)),'Existing upload interface does not move or change');
            const [local,removed,arriving,seated,connected,complete]=frames.map(frame=>frame.states);
            assert.equal(local['local-storage'].opacity,1);
            assert.equal(local['cloud-storage'].opacity,0);
            assert.equal(local['upload-success'].opacity,1,'Local upload works before storage changes');
            assert.equal(removed['local-storage'].opacity,0,'Old drive is removed before cloud appears');
            assert.equal(arriving['local-storage'].opacity,0);
            assert.equal(arriving['storage-connection'].opacity,0,'Connection is not live during the swap');
            assert.equal(seated['storage-connection'].opacity,0,'New backend must be seated before reconnecting');
            assert.equal(connected['storage-connection'].opacity,1);
            assert.equal(connected['upload-success'].opacity,0,'Do not claim success before the connection returns');
            assert.equal(complete['cloud-storage'].opacity,1);
            assert.equal(complete['upload-success'].opacity,1,'Same successful result on the new implementation');
            assert.ok(frames.every(frame=>frame.states['local-storage'].opacity===0 || frame.states['cloud-storage'].opacity===0),'Implementations never overlap');
            for(const [phase,label] of [[.10,'local'],[.43,'disconnected'],[.50,'cloud-arrival'],[.64,'cloud-seated'],[.79,'cloud-success']]){
                await timeless.evaluate((model,phase)=>{
                    model.getAnimations({subtree:true}).forEach(animation=>{animation.pause();animation.currentTime=Number(animation.effect.getTiming().duration)*phase;});
                },phase);
                await timeless.screenshot({path:`${screenshotDir}/portfolio-timeless-${label}.png`});
            }
            await timeless.evaluate(model=>model.getAnimations({subtree:true}).forEach(animation=>animation.play()));
        }

        if(index===3) {
            const functionality=motionPage.locator('.principle-model[data-model="3"]');
            const frames=await functionality.evaluate(model=>{
                const names=['test-actual-first-two','test-actual-third','test-actual-empty','test-actual-partial','test-actual-complete'];
                const layers=Object.fromEntries(names.map(name=>[name,model.querySelector(`[data-layer="${name}"]`)]));
                const animations=Object.values(layers).map(layer=>layer.getAnimations()[0]);
                const times=animations.map(a=>a.currentTime);
                animations.forEach(a=>a.pause());
                const expected=model.querySelector('[data-layer="test-expected"]');
                const sample=phase=>{
                    animations.forEach(a=>a.currentTime=Number(a.effect.getTiming().duration)*phase);
                    return {
                        expected:expected.textContent.trim(),
                        expectedBounds:expected.getBoundingClientRect().toJSON(),
                        states:Object.fromEntries(names.map(name=>{
                            const style=getComputedStyle(layers[name]);
                            return [name,{opacity:Number(style.opacity),transform:style.transform}];
                        })),
                        visibleResults:names.slice(2).filter(name=>Number(getComputedStyle(layers[name]).opacity)>.5).map(name=>layers[name].textContent.trim()),
                    };
                };
                const result=[sample(.06),sample(.20),sample(.35),sample(.50),sample(.60),sample(.77),sample(.97)];
                animations.forEach((a,i)=>{a.currentTime=times[i];a.play();});
                return result;
            });
            assert.ok(frames.every(frame=>frame.expected==='EXPECTED 3' && JSON.stringify(frame.expectedBounds)===JSON.stringify(frames[0].expectedBounds)),'Test expectation remains unchanged throughout');
            const [specifying,arriving,failed,correction,passed,held,reset]=frames;
            assert.deepEqual(specifying.visibleResults,['RESULT 0']);
            assert.equal(specifying.states['test-actual-first-two'].opacity,0,'Expectation precedes implementation');
            assert.deepEqual(arriving.visibleResults,['RESULT 0'],'No result is claimed while files are still moving');
            assert.deepEqual(failed.visibleResults,['RESULT 2']);
            assert.equal(failed.states['test-actual-first-two'].opacity,1);
            assert.equal(failed.states['test-actual-third'].opacity,0,'Third file is visibly missing in failed test');
            assert.deepEqual(correction.visibleResults,['RESULT 2'],'Test still fails while final file descends');
            assert.deepEqual(passed.visibleResults,['RESULT 3']);
            assert.equal(passed.states['test-actual-third'].opacity,1);
            assert.equal(passed.states['test-actual-first-two'].transform,passed.states['test-actual-third'].transform,'All three files are seated before result passes');
            assert.deepEqual(held.visibleResults,['RESULT 3'],'Verified result holds for the reader');
            assert.deepEqual(reset.visibleResults,['RESULT 0']);
            for(const [phase,label] of [[.06,'expected'],[.20,'arrival'],[.35,'failed'],[.50,'correction'],[.77,'passed']]){
                await functionality.evaluate((model,phase)=>{
                    model.getAnimations({subtree:true}).forEach(animation=>{animation.pause();animation.currentTime=Number(animation.effect.getTiming().duration)*phase;});
                },phase);
                await functionality.screenshot({path:`${screenshotDir}/portfolio-functionality-${label}.png`});
            }
            await functionality.evaluate(model=>model.getAnimations({subtree:true}).forEach(animation=>animation.play()));
        }

        await motionPage.screenshot({ path: `${screenshotDir}/portfolio-principle-${index}.png` });
    }
    assert.deepEqual(animationErrors, []);
    await motionPage.close();
    console.log('Motion canvas, offscreen suspension and principle explorer: passed');
    const wide = await browser.newPage({ viewport: { width: 2560, height: 1440 }, reducedMotion: 'no-preference' });
    await wide.goto(baseUrl);
    await wide.locator('.principle-stage--scroll').waitFor();
    await verifyHomeBorders(wide);
    const measures = await wide.evaluate(() => {
        const inner = el => {
            const b = el.getBoundingClientRect(), style = getComputedStyle(el);
            return [b.left + parseFloat(style.paddingLeft), b.right - parseFloat(style.paddingRight)];
        };
        const frame = el => { const b=el.getBoundingClientRect();return [b.left,b.right]; };
        const shells = ['.hero-content','.site-header .shell','.split-intro','.learning-heading','.chapter-heading','.contact-layout','.site-footer','.tool-line'];
        const reference=inner(document.querySelector('.hero-content'));
        const fullBleed=['#home','#approach','#work','#principles','#learning','#contact','.manifesto-surface'];
        const width=document.querySelector('.hero-content').getBoundingClientRect().width;
        return {reference,width,fullBleed:fullBleed.map(selector=>[selector,frame(document.querySelector(selector))]),heroArt:frame(document.querySelector('.hero-art')),contactArt:frame(document.querySelector('.contact-art')),shells:shells.map(selector=>[selector,inner(document.querySelector(selector))]),frames:['.work-feature','.principle-stage','.learning-list'].map(selector=>[selector,frame(document.querySelector(selector))]),overflow:document.documentElement.scrollWidth>innerWidth};
    });
    assert.ok(Math.abs(measures.width-1280)<2 && !measures.overflow,'Foreground uses max-w-7xl');
    for(const [selector,extent] of measures.fullBleed) {
        assert.ok(Math.abs(extent[0])<2 && Math.abs(extent[1]-2560)<2,selector+' must remain full bleed independently of content');
    }
    assert.ok(measures.heroArt[1]>=2560 && measures.contactArt[0]<=0 && measures.contactArt[1]>=2560,'Ambient artwork can extend to the viewport edges');
    await wide.waitForFunction(()=>getComputedStyle(document.querySelector('.hero-lede')).opacity==='1');
    await wide.waitForFunction(()=>getComputedStyle(document.querySelector('.hero-content > div')).opacity==='1');
    await wide.screenshot({path:`${screenshotDir}/portfolio-wide-hero.png`});
    await wide.locator('#approach').evaluate(el=>el.scrollIntoView({block:'start',behavior:'instant'}));
    await wide.waitForFunction(()=>getComputedStyle(document.querySelector('.manifesto-content h2')).opacity==='1');
    await wide.screenshot({path:`${screenshotDir}/portfolio-wide-approach.png`});
    for(const [selector,extent] of [...measures.shells,...measures.frames]) {
        assert.ok(extent.every((value,index)=>Math.abs(value-measures.reference[index])<2), selector+' should use the shared measure');
    }
    await scrollPrinciple(wide,2);
    const wideLayout=await wide.locator('.principle-list').evaluate(el=>({height:el.getBoundingClientRect().height,overflow:el.scrollHeight>el.clientHeight+2}));
    assert.ok(wideLayout.height>=450 && !wideLayout.overflow,'Roomy desktop must give principles sufficient breathing room.');
    await wide.screenshot({path:`${screenshotDir}/portfolio-wide-principles.png`});
    await wide.locator('.learning-list').evaluate(el => {
        const bottom = el.getBoundingClientRect().bottom + scrollY;
        scrollTo({top: bottom - innerHeight * 0.53, behavior: 'instant'});
    });
    await wide.screenshot({path:`${screenshotDir}/portfolio-wide-reading-borders.png`});
    await wide.goto(baseUrl+'/projects/nuvio');
    await wide.locator('article > header h1').waitFor();
    await verifyNuvioBorders(wide);
    const projectMeasures=await wide.evaluate(()=>{
        const header=document.querySelector('article > header.shell'),style=getComputedStyle(header),r=header.getBoundingClientRect();
        const figure=document.querySelector('article > figure'),f=figure.getBoundingClientRect(),image=figure.querySelector('img').getBoundingClientRect();
        return [r.left+parseFloat(style.paddingLeft),r.right-parseFloat(style.paddingRight),image.left,image.right,f.left,f.right];
    });
    assert.ok(Math.abs(projectMeasures[0]-projectMeasures[2])<2 && Math.abs(projectMeasures[1]-projectMeasures[3])<2,'Nuvio image and text share the measure');
    assert.ok(Math.abs(projectMeasures[4])<2 && Math.abs(projectMeasures[5]-2560)<2,'Nuvio cover background is full bleed');
    assert.ok(await wide.evaluate(()=>document.documentElement.scrollWidth<=innerWidth));
    await wide.screenshot({path:`${screenshotDir}/portfolio-wide-project.png`});
    await wide.close();
    const laptop = await browser.newPage({ viewport: { width: 1280, height: 720 }, reducedMotion: 'no-preference' });
    await laptop.goto(baseUrl);
    await laptop.waitForFunction(()=>document.querySelector('.principle-stage--scroll'));
    await verifyHomeBorders(laptop);
    await verifyWorkFromFooter(laptop);
    for (const index of [0,1,2,3,4,3,2,1,0]) {
        await scrollPrinciple(laptop,index);
        assert.ok(await laptop.locator('.principle-list').evaluate(el=>el.getBoundingClientRect().bottom<=innerHeight+2 && !['auto','scroll'].includes(getComputedStyle(el).overflowY)));
        assert.ok(await laptop.locator(`#principle-panel-${index}`).evaluate(el=>el.getBoundingClientRect().bottom<=innerHeight+2));
        await laptop.screenshot({path:`${screenshotDir}/portfolio-laptop-principle-${index}.png`});
    }
    // Real wheel over the list should move the page rather than an inner scroller.
    await scrollPrinciple(laptop,1);
    const listBox=await laptop.locator('.principle-list').boundingBox();
    await laptop.mouse.move(listBox.x+listBox.width/2,listBox.y+listBox.height/2);
    const previousY=await laptop.evaluate(()=>scrollY);
    await laptop.mouse.wheel(0,120);
    await laptop.waitForFunction(y=>scrollY>y,previousY);
    await laptop.close();
    const short = await browser.newPage({ viewport: { width: 1024, height: 600 }, reducedMotion: 'no-preference' });
    await short.goto(baseUrl);
    await short.locator('.principle-fallback').waitFor();
    assert.equal(await short.locator('.principle-stage--scroll').count(), 0);
    assert.equal(await short.locator('[data-principle-step]').count(),5,'Short viewport must reveal all principles');
    for (const index of [0,1,2,3,4]) {
        const step=short.locator(`[data-principle-step="${index}"]`);
        await step.scrollIntoViewIfNeeded();
        assert.ok(await step.locator('h3').isVisible());
        assert.ok(await step.locator('.architecture-visual').isVisible());
    }
    await short.screenshot({ path: `${screenshotDir}/portfolio-short-viewport.png` });
    await short.close();
    console.log('Laptop scroll and short viewport sequential fallback: passed');
    for (const width of [700,760]) {
        const navPage=await browser.newPage({viewport:{width,height:720},reducedMotion:'reduce'});
        await navPage.goto(baseUrl);
        await navPage.getByRole('heading',{name:'Build for the moments that matter.'}).waitFor();
        if (width<760) {
            await navPage.getByRole('button',{name:'Open menu'}).click();
            assert.ok(await navPage.getByRole('link',{name:'Principles',exact:true}).isVisible());
        } else {
            assert.equal(await navPage.getByRole('button',{name:'Open menu'}).count(),0);
            assert.ok(await navPage.locator('.site-header').evaluate(el=>{
                const identity=el.querySelector('.site-identity').getBoundingClientRect();
                const nav=el.querySelector('nav').getBoundingClientRect();
                return identity.right<=nav.left && nav.right<=innerWidth;
            }));
        }
        assert.ok(await navPage.evaluate(()=>document.documentElement.scrollWidth<=innerWidth));
        await navPage.close();
    }

    const page = await browser.newPage();
    const response = await page.goto(`${baseUrl}/does-not-exist`);
    assert.equal(response.status(), 404);
    await page.getByRole('heading', { name: 'A missing piece.' }).waitFor();
    assert.equal(await page.getByRole('link').count(), 1);
    assert.equal(await page.getByRole('link', { name: 'Back to home' }).getAttribute('href'), '/');
    console.log('404 and safe navigation: passed');

    const keyboard = await browser.newPage({ viewport: { width: 1440, height: 1000 }, reducedMotion: 'no-preference' });
    await keyboard.goto(baseUrl);
    const heroCTA = keyboard.getByRole('link', { name: 'Explore my approach' });
    for (let i = 0; i < 12; i++) {
        await keyboard.keyboard.press('Tab');
        if (await heroCTA.evaluate((element) => element === document.activeElement)) break;
    }
    assert.ok(await heroCTA.evaluate((element) => element.matches(':focus-visible')), 'The original CTA must have visible keyboard focus');
    assert.equal(await heroCTA.evaluate((element) => getComputedStyle(element).outlineWidth), '2px');
    await keyboard.waitForFunction(() => [...document.querySelectorAll('.hero-content .button-pixel-bolt__pixel')].filter((pixel) => Number(getComputedStyle(pixel).opacity) === 0).length === 14);
    await keyboard.close();
    console.log('Keyboard CTA focus and pixel reveal: passed');

    for (const reducedMotion of ['no-preference', 'reduce']) {
        const detail = await browser.newPage({viewport:{width:1440,height:1000},reducedMotion});
        const errors = [];
        const uploadRequests = [];
        detail.on('pageerror', (error) => errors.push(error.message));
        detail.on('request', (request) => {
            if (request.url().includes('/api/uploads/') || /nuvio|file-manager-main|amazonaws\.com/.test(new URL(request.url()).hostname) && !request.url().startsWith(baseUrl)) uploadRequests.push(request.url());
        });
        const response = await detail.goto(`${baseUrl}/projects/nuvio`);
        assert.equal(response.status(), 200);
        await detail.getByRole('heading', {level:1,name:/Nuvio/}).waitFor();
        await verifyNuvioBorders(detail);
        assert.equal(await detail.locator('link[rel="canonical"]').getAttribute('href'), `${baseUrl}/projects/nuvio`);
        assert.equal(await detail.locator('meta[property="og:type"]').getAttribute('content'), 'article');
        assert.equal(await detail.locator('meta[name="robots"]').getAttribute('content'), 'index, follow');
        assert.equal(await detail.getByRole('link', {name:'Live demo'}).getAttribute('href'), 'https://nuvio-production-4iz7fa.laravel.cloud/');
        assert.equal(await detail.locator('#main-navigation [aria-current="location"]').getAttribute('href'), '/#work');
        assert.ok(await detail.getByRole('heading',{name:/Simplicity is earned/}).isVisible());
        assert.ok(await detail.getByText('Every answer opened up another question.',{exact:false}).isVisible());
        assert.ok(await detail.evaluate(() => document.documentElement.scrollWidth <= innerWidth));
        await detail.waitForFunction(() => {
            const img = document.querySelector('img[alt="Nuvio file management application interface"]');
            return img?.complete && img.naturalWidth > 0;
        });
        if (reducedMotion === 'no-preference') {
            await detail.screenshot({path: `${screenshotDir}/portfolio-nuvio-story-hero.png`});
        }
        const stages = ['batch','multipart','complete'];
        assert.deepEqual(await detail.locator('[data-nuvio-step]').evaluateAll((steps) => steps.map((step) => step.dataset.nuvioStep)), stages);
        assert.equal(await detail.locator('[data-pinned] button').count(), 0, 'No interaction controls in the scroll story');
        if (reducedMotion === 'reduce') {
            assert.equal(await detail.locator('[data-pinned]').getAttribute('data-pinned'),'false');
            assert.equal(await detail.locator('.nuvio-scene').count(),3);
            assert.deepEqual(await detail.locator('.nuvio-scene').evaluateAll(scenes => scenes.map(scene => scene.dataset.progress)), ['1.000','1.000','1.000']);
            await detail.screenshot({path: `${screenshotDir}/portfolio-nuvio-reduced.png`,fullPage:true});
        } else {
            await detail.waitForFunction(() => document.querySelector('[data-pinned]')?.dataset.pinned === 'true');
            assert.equal(await detail.locator('[data-nuvio-layer]').count(),3,'Three persistent layers allow a continuous crossfade');
            for (const stage of stages) {
                const step = detail.locator(`[data-nuvio-step="${stage}"]`);
                const scene = detail.locator(`.nuvio-scene[data-scene="${stage}"]`);
                const scrollToFraction = async fraction => step.evaluate((element,fraction) => {
                    const rect=element.getBoundingClientRect();
                    const header=document.querySelector('.site-header').getBoundingClientRect().bottom;
                    const line=header+(innerHeight-header)*0.5;
                    window.scrollTo({top:window.scrollY+rect.top+rect.height*fraction-line,behavior:'instant'});
                },fraction);
                await scrollToFraction(0.03);
                await detail.waitForFunction(stage => document.querySelector(`.nuvio-scene[data-scene="${stage}"]`)?.dataset.progress === '0.000',stage);
                const tile=scene.locator('.nuvio-file, .nuvio-part').first();
                const before=await tile.evaluate(el=>({transform:getComputedStyle(el).transform,left:getComputedStyle(el).left,top:getComputedStyle(el).top}));
                assert.ok(await scene.locator('.nuvio-scene__world').evaluate(el=>getComputedStyle(el).transform.startsWith('matrix3d')));
                await scrollToFraction(0.27);
                try {
                    await detail.waitForFunction(stage => {
                        const value=Number(document.querySelector(`.nuvio-scene[data-scene="${stage}"]`)?.dataset.progress);
                        return value>0.3 && value<0.7;
                    },stage,{timeout:5000});
                } catch (error) {
                    console.log('Nuvio scroll diagnostic', stage, await detail.evaluate(() => ({
                        scroll:scrollY, viewport:innerHeight, header:document.querySelector('.site-header').getBoundingClientRect().bottom,
                        scene:{...document.querySelector('.nuvio-scene')?.dataset},
                        steps:[...document.querySelectorAll('[data-nuvio-step]')].map(e=>[e.dataset.nuvioStep,e.getBoundingClientRect().top,e.getBoundingClientRect().height]),
                        pinned:document.querySelector('[data-pinned]')?.dataset.pinned,
                    })));
                    await detail.screenshot({path: `${screenshotDir}/nuvio-scroll-diagnostic.png`});
                    throw error;
                }
                const midway=await tile.evaluate(el=>({transform:getComputedStyle(el).transform,left:getComputedStyle(el).left,top:getComputedStyle(el).top}));
                assert.notDeepEqual(midway,before,'Actual object moves with scroll progress');
                await detail.screenshot({path: `${screenshotDir}/portfolio-nuvio-story-${stage}-mid.png`});
                await scrollToFraction(0.49);
                await detail.waitForFunction(stage => document.querySelector(`.nuvio-scene[data-scene="${stage}"]`)?.dataset.progress === '1.000',stage);
                const after=await tile.evaluate(el=>({transform:getComputedStyle(el).transform,left:getComputedStyle(el).left,top:getComputedStyle(el).top}));
                assert.notDeepEqual(after,midway);
                await detail.screenshot({path: `${screenshotDir}/portfolio-nuvio-story-${stage}.png`});
                assert.equal(await detail.locator(`[data-nuvio-layer="${stage}"]`).getAttribute('data-layer-opacity'),'1.000');
                // Scrolling back reverses the transformation naturally.
                await scrollToFraction(0.03);
                await detail.waitForFunction(stage => document.querySelector(`.nuvio-scene[data-scene="${stage}"]`)?.dataset.progress === '0.000',stage);
                assert.deepEqual(await tile.evaluate(el=>({transform:getComputedStyle(el).transform,left:getComputedStyle(el).left,top:getComputedStyle(el).top})),before);
            }
            // At each boundary the outgoing and incoming scene must both remain visible.
            for (const [previous,next] of [['batch','multipart'],['multipart','complete'],['batch','multipart']]) {
                await detail.locator(`[data-nuvio-step="${next}"]`).evaluate(element=>{
                    const rect=element.getBoundingClientRect();
                    const header=document.querySelector('.site-header').getBoundingClientRect().bottom;
                    window.scrollTo({top:scrollY+rect.top-(header+(innerHeight-header)*0.5),behavior:'instant'});
                });
                await detail.waitForFunction(([previous,next])=>{
                    const opacity=stage=>Number(getComputedStyle(document.querySelector(`[data-nuvio-layer="${stage}"]`)).opacity);
                    return opacity(previous)>0.3 && opacity(previous)<0.7 && opacity(next)>0.3 && opacity(next)<0.7 && Math.abs(opacity(previous)+opacity(next)-1)<0.02;
                },[previous,next]);
                await detail.screenshot({path:`${screenshotDir}/portfolio-nuvio-crossfade-${next}.png`});
            }
            await detail.getByRole('heading',{name:/Simplicity is earned/}).scrollIntoViewIfNeeded();
            assert.ok(await detail.getByRole('heading',{name:/Simplicity is earned/}).isVisible());
        }
        assert.deepEqual(uploadRequests,[]);
        assert.deepEqual(errors,[]);
        await detail.close();
        console.log(`Nuvio story ${reducedMotion}: passed`);
    }

} finally {
    await browser.close();
}

const touchBrowser = await webkit.launch({ headless: true });
try {
    const phone = await touchBrowser.newPage({ ...devices['iPhone SE'], viewport: { width: 320, height: 667 }, reducedMotion: 'no-preference' });
    const touchErrors = [];
    phone.on('pageerror', (error) => touchErrors.push(error.message));
    await phone.goto(baseUrl);
    await phone.evaluate(() => document.fonts.ready);
    assert.ok(await phone.evaluate(() => matchMedia('(hover: none) and (pointer: coarse)').matches));
    const cta = phone.getByRole('link', { name: 'Explore my approach' });
    await cta.waitFor();
    await phone.waitForFunction(() => [...document.querySelectorAll('.hero-line > span, .hero-lede, .hero-content > div')].every((element) => getComputedStyle(element).opacity === '1'));
    const layout = await phone.evaluate(() => ({ width: document.documentElement.scrollWidth, viewport: window.innerWidth, cta: document.querySelector('.hero-content .source-primary').getBoundingClientRect().toJSON() }));
    assert.ok(layout.width <= layout.viewport, '320px touch viewport must not overflow');
    await verifyHomeBorders(phone);
    assert.ok(layout.cta.left >= 0 && layout.cta.right <= layout.viewport && layout.cta.height >= 44, 'The square CTA must fit and be a comfortable touch target');
    const headlineLines = await phone.locator('.hero-line > span').evaluateAll((lines) => lines.map((line) => {
        const text = [...line.childNodes].find((node) => node.nodeType === Node.TEXT_NODE && node.textContent.trim());
        const range = document.createRange();
        range.selectNodeContents(text);
        return [...range.getClientRects()].map((rect) => rect.toJSON());
    }));
    assert.equal(headlineLines.length, 3);
    for (const rects of headlineLines) {
        assert.equal(rects.length, 1, 'The deliberate hero line should not leave an orphan at 320px');
        assert.ok(rects[0].left >= 0 && rects[0].right <= layout.viewport, 'Hero text must stay inside the viewport');
    }
    assert.equal(await cta.locator('.button-pixel-bolt__pixel').count(), 25);
    await phone.screenshot({ path: `${screenshotDir}/portfolio-webkit-touch-320.png` });
    await cta.tap();
    assert.ok(phone.url().endsWith('#approach'), 'Tapping the CTA must navigate without requiring hover');
    await phone.waitForFunction(() => {
        const header = document.querySelector('.site-header').getBoundingClientRect();
        const element = document.querySelector('#approach h2');
        const heading = element.getBoundingClientRect();
        return heading.top >= header.bottom - 1 && heading.bottom <= window.innerHeight && getComputedStyle(element).opacity==='1';
    });
    const menu = phone.getByRole('button', { name: 'Open menu' });
    await menu.tap();
    await verifyMenuBorders(phone);
    assert.equal(await phone.getByRole('button', { name: 'Close menu' }).getAttribute('aria-expanded'), 'true');
    assert.ok(await phone.getByRole('link', { name: 'Contact', exact: true }).isVisible());
    await phone.screenshot({ path: `${screenshotDir}/portfolio-webkit-menu-320.png` });
    await phone.getByRole('link', { name: 'Learning', exact: true }).tap();
    assert.ok(phone.url().endsWith('#learning'));
    assert.equal(await menu.getAttribute('aria-expanded'), 'false');
    await phone.waitForFunction(() => {
        const header = document.querySelector('.site-header').getBoundingClientRect();
        const heading = document.querySelector('#learning h2').getBoundingClientRect();
        return heading.top >= header.bottom - 1 && heading.bottom <= window.innerHeight && getComputedStyle(document.querySelector('#learning h2')).opacity === '1';
    });
    await phone.screenshot({ path: `${screenshotDir}/portfolio-webkit-learning-anchor-320.png` });
    assert.equal(await phone.locator('.reading-row').count(), 7);
    assert.ok(await phone.getByText('Getting closer to the source', { exact: true }).isVisible());
    const bookshelf = await phone.locator('.reading-row h3, .reading-row p, .book-theme').evaluateAll((elements) => elements.map((element) => {
        const range = document.createRange();
        range.selectNodeContents(element);
        return [...range.getClientRects()].map((rect) => rect.toJSON());
    }));
    assert.ok(bookshelf.flat().every((rect) => rect.left >= 0 && rect.right <= 320), 'All book titles, authors, and themes must fit at 320px');
    // Use real viewport positions. Tall element captures can composite
    // fixed navigation/skip controls at unexpected positions in WebKit.
    for (const [index, title] of [[0, 'start'], [4, 'long-author']]) {
        await phone.locator('.reading-row').nth(index).evaluate((row) => {
            const header = document.querySelector('.site-header').getBoundingClientRect();
            const top = row.getBoundingClientRect().top + window.scrollY;
            window.scrollTo({ top: top - header.height - 12, behavior: 'instant' });
        });
        await phone.waitForFunction((index) => {
            const header = document.querySelector('.site-header').getBoundingClientRect();
            const row = document.querySelectorAll('.reading-row')[index].getBoundingClientRect();
            return row.top >= header.bottom && row.top < window.innerHeight;
        }, index);
        assert.ok(await phone.locator('.skip-link').evaluate((element) => element.getBoundingClientRect().bottom < 0));
        await phone.screenshot({ path: `${screenshotDir}/portfolio-webkit-books-${title}-320.png` });
    }
    for (let attempt=0;attempt<2;attempt++) {
        await phone.evaluate(()=>window.scrollTo({top:document.documentElement.scrollHeight,behavior:'instant'}));
        await phone.waitForFunction(()=>document.querySelector('#main-navigation [aria-current="location"]')?.getAttribute('href')==='#contact');
        await phone.getByRole('button',{name:'Open menu'}).tap();
        await phone.getByRole('link',{name:'Work',exact:true}).tap();
        await phone.waitForFunction(()=>location.hash==='#work' &&
            document.querySelector('#main-navigation [aria-current="location"]')?.getAttribute('href')==='#work' &&
            Math.abs(document.querySelector('#work').getBoundingClientRect().top-document.querySelector('.site-header').getBoundingClientRect().bottom)<3);
        await phone.waitForTimeout(500);
        assert.ok(await phone.evaluate(()=>Math.abs(document.querySelector('#work').getBoundingClientRect().top-document.querySelector('.site-header').getBoundingClientRect().bottom)<3));
    }
    const phonePreview = phone.locator('.work-image img');
    await phonePreview.scrollIntoViewIfNeeded();
    await phonePreview.evaluate((img) => img.decode());
    assert.equal(await phone.locator('.work-image button, .work-image .nuvio-scene').count(), 0);
    await phone.screenshot({path: `${screenshotDir}/portfolio-webkit-nuvio-cover-320.png`});
    assert.equal(await phone.locator('[data-principle-step]').count(),5,'Touch readers see all five principles without selecting them');
    for (const index of [0,1,2,3,4]) {
        const step=phone.locator(`[data-principle-step="${index}"]`);
        const figure=step.locator('.architecture-visual');
        await figure.scrollIntoViewIfNeeded();
        await figure.locator('.principle-model.is-flowing').waitFor();
        await phone.waitForFunction(index => document.querySelector(`[data-principle-step="${index}"] .model-motion`)?.getAnimations({subtree:true}).some(animation => animation.playState === 'running'), index);
        await phone.screenshot({path:`${screenshotDir}/portfolio-webkit-principle-${index}-320.png`});
    }
    assert.equal(await phone.locator('#main-navigation [aria-current="location"]').getAttribute('href'),'#principles');
    const demoLink = phone.getByRole('link', { name: 'Live demo' });
    assert.equal(await demoLink.getAttribute('href'), 'https://nuvio-production-4iz7fa.laravel.cloud/');
    const demoBounds = await demoLink.boundingBox();
    assert.ok(demoBounds.x >= 0 && demoBounds.x + demoBounds.width <= 320);
    await phone.getByRole('link', { name: 'Say hello' }).scrollIntoViewIfNeeded();
    await phone.waitForFunction(() => document.querySelectorAll('.principle-model.is-flowing').length === 0);
    await phone.waitForFunction(() => getComputedStyle(document.querySelector('.contact-layout h2')).opacity === '1');
    assert.equal(await phone.getByRole('link', { name: 'Say hello' }).getAttribute('href'), 'mailto:jellemaarten02@gmail.com');
    const contactText = await phone.locator('.contact-layout h2, .contact-layout p, .site-footer a').evaluateAll((elements) => elements.flatMap((element) => {
        const range = document.createRange();
        range.selectNodeContents(element);
        return [...range.getClientRects()].map((rect) => rect.toJSON());
    }));
    assert.ok(contactText.every((rect) => rect.left >= 0 && rect.right <= 320), 'Contact and footer must fit 320px');
    assert.equal(await phone.locator('footer').getByRole('link', { name: 'GitHub' }).getAttribute('href'), 'https://github.com/jellestekelenburg');
    assert.equal(await phone.locator('footer').getByRole('link', { name: 'LinkedIn' }).getAttribute('href'), 'https://www.linkedin.com/in/jelle-stekelenburg/');
    await phone.locator('#contact').evaluate((section) => section.scrollIntoView({ block: 'start', behavior: 'instant' }));
    await phone.waitForFunction(() => getComputedStyle(document.querySelector('.contact-layout h2')).opacity === '1');
    await phone.screenshot({ path: `${screenshotDir}/portfolio-webkit-contact-320.png` });
    await phone.locator('footer').screenshot({ path: `${screenshotDir}/portfolio-webkit-footer-320.png` });
    assert.equal(await phone.getByRole('link', { name: 'Back to top', exact: false }).count(), 0);
    assert.ok(!(await phone.locator('.engineering-site').evaluate((element) => getComputedStyle(element).cursor)).includes('cursor.svg'), 'Touch retains native cursor');
    assert.ok(await phone.locator('.editorial-motif--systems').isVisible());
    assert.ok(await phone.locator('.editorial-motif--reading').isVisible());
    assert.equal(await phone.locator('.portfolio-cursor').count(), 0, 'Touch never mounts the cursor reticle');
    const readingMotif = await phone.locator('.editorial-motif--reading').boundingBox();
    assert.ok(readingMotif.width >= 170 && readingMotif.x >= 0 && readingMotif.x + readingMotif.width <= 320);

    await verifyProfileIdentity(phone);
    await phone.getByRole('link', {name:'Explore project'}).tap();
    await phone.waitForURL('**/projects/nuvio');
    await phone.getByRole('heading', {level:1, name:/Nuvio/}).waitFor();
    // Inertia updates the head separately from the visible page.
    await phone.waitForFunction(url => document.querySelector('link[rel="canonical"]')?.getAttribute('href') === url && document.querySelector('meta[property="og:type"]')?.getAttribute('content') === 'article', `${baseUrl}/projects/nuvio`);
    assert.equal(await phone.locator('link[rel="canonical"]').count(), 1);
    assert.equal(await phone.locator('link[rel="canonical"]').getAttribute('href'), `${baseUrl}/projects/nuvio`);
    assert.equal(await phone.locator('meta[property="og:type"]').getAttribute('content'), 'article');
    assert.equal(await phone.locator('meta[name="robots"]').getAttribute('content'), 'index, follow');
    await phone.locator('head script[type="application/ld+json"]').waitFor({ state: 'detached' });
    await phone.waitForFunction(() => document.querySelector('[data-pinned]')?.dataset.pinned === 'false');
    assert.equal(await phone.locator('.nuvio-scene').count(), 3);
    assert.ok(await phone.evaluate(() => document.documentElement.scrollWidth <= innerWidth));
    assert.equal(await phone.locator('[data-pinned] button').count(),0);
    for (const stage of ['batch','multipart','complete']) {
        const scene = phone.locator(`.nuvio-scene[data-scene="${stage}"]`);
        const scrollToFraction=async fraction=>scene.evaluate((element,fraction)=>{
            const rect=element.getBoundingClientRect();
            window.scrollTo({top:window.scrollY+rect.top-innerHeight*0.82+rect.height*0.8*fraction,behavior:'instant'});
        },fraction);
        await scrollToFraction(0);
        await phone.waitForFunction(stage=>Number(document.querySelector(`.nuvio-scene[data-scene="${stage}"]`).dataset.progress)<0.02,stage);
        await scrollToFraction(0.5);
        await phone.waitForFunction(stage=>{
            const value=Number(document.querySelector(`.nuvio-scene[data-scene="${stage}"]`).dataset.progress);
            return value>0.3 && value<0.7;
        },stage);
        await scrollToFraction(1.05);
        await phone.waitForFunction(stage=>document.querySelector(`.nuvio-scene[data-scene="${stage}"]`).dataset.progress==='1.000',stage);
        assert.equal(await scene.evaluate((element) => getComputedStyle(element).perspective), '900px');
        await phone.screenshot({path: `${screenshotDir}/portfolio-webkit-nuvio-${stage}-320.png`});
        await scrollToFraction(0);
        await phone.waitForFunction(stage=>Number(document.querySelector(`.nuvio-scene[data-scene="${stage}"]`).dataset.progress)<0.02,stage);
    }
    await phone.getByRole('link', {name:'Back to work', exact:true}).last().tap();
    await phone.waitForURL('**/#work');
    await phone.getByRole('link', {name:'Explore project'}).waitFor();
    await phone.waitForFunction(url => document.querySelector('link[rel="canonical"]')?.getAttribute('href') === url && document.querySelector('meta[property="og:type"]')?.getAttribute('content') === 'website', baseUrl.replace(/\/$/, ''));
    assert.equal(await phone.locator('link[rel="canonical"]').count(), 1);
    await phone.waitForFunction(() => document.querySelector('#main-navigation [aria-current="location"]')?.getAttribute('href') === '#work');
    await verifyProfileIdentity(phone);
    assert.deepEqual(touchErrors, []);
    await phone.close();
    console.log('320px WebKit normal-motion touch CTA: passed');
} finally {
    await touchBrowser.close();
}
