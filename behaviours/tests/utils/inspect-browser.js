'use strict';

// Connects to a running test browser (started with DEBUG_PORT set) and reports what each open
// page is showing: URL, title, an accessibility snapshot of the page, and a screenshot.
//
// Usage: node behaviours/tests/utils/inspect-browser.js [port] [outputDir]
// Defaults: port 9222, outputDir /tmp/inspect-browser
//
// The connection is read-only in practice: it doesn't navigate or click, and disconnecting
// leaves the test browser running.

const fs = require('fs');
const path = require('path');
const {chromium} = require('@playwright/test');
const {isCi} = require('./ci-guard');

async function main() {
    if (isCi()) {
        throw new Error('inspect-browser.js is for local use only and will not run in CI.');
    }
    const port = process.argv[2] || '9222';
    const outputDir = process.argv[3] || '/tmp/inspect-browser';
    fs.mkdirSync(outputDir, {recursive: true});

    const browser = await chromium.connectOverCDP(`http://localhost:${port}`);
    try {
        const pages = browser.contexts().flatMap(context => context.pages());
        if (pages.length === 0) {
            console.log('No open pages.');
            return;
        }
        // eslint-disable-next-line no-restricted-syntax
        for (const [index, page] of pages.entries()) {
            const screenshotPath = path.join(outputDir, `page-${index}.png`);
            // eslint-disable-next-line no-await-in-loop
            const title = await page.title();
            // eslint-disable-next-line no-await-in-loop
            const snapshot = await page.locator('body').ariaSnapshot();
            // eslint-disable-next-line no-await-in-loop
            await page.screenshot({path: screenshotPath, fullPage: true});

            console.log(`\n=== Page ${index} ===`);
            console.log(`URL:        ${page.url()}`);
            console.log(`Title:      ${title}`);
            console.log(`Screenshot: ${screenshotPath}`);
            console.log('Accessibility snapshot:');
            console.log(snapshot);
        }
    } finally {
        // Only disconnect; closing would end the browser the tests are using.
        await browser.close();
    }
}

main().catch(err => {
    console.error(err.message);
    process.exitCode = 1;
});
