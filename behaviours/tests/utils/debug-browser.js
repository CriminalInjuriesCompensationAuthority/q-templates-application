'use strict';

// Starts a standalone Chromium exposed over CDP so an agent (e.g. the Playwright MCP server started
// with --cdp-endpoint http://localhost:9222) can explore the service outside a test run.
//
// External docs: {@link https://chromedevtools.github.io/devtools-protocol/#:~:text=See%20Getting%20Started}
// Usage: node behaviours/tests/utils/debug-browser.js [port] [startUrl]
// Defaults: port 9222, startUrl https://dev.claim-criminal-injuries-compensation.service.justice.gov.uk/apply/start-or-resume
// Runs headless by default, matching Playwright and cucumber.json. Set HEADLESS=false to show the
// window (on WSL this needs WSLg). Press Ctrl+C to close.
//
// Local use only: anything connected to the port has full control of the browser.

const {chromium} = require('@playwright/test');
const {isCi} = require('./ci-guard');

async function main() {
    if (isCi()) {
        throw new Error('debug-browser.js is for local use only and will not run in CI.');
    }
    const port = process.argv[2] || '9222';
    const startUrl =
        process.argv[3] ||
        'https://dev.claim-criminal-injuries-compensation.service.justice.gov.uk/apply/start-or-resume';
    const args = [`--remote-debugging-port=${port}`];
    // Matches the opt-in used by the test suite for networks that re-sign TLS (e.g. a corporate firewall).
    if (process.env.IGNORE_HTTPS_ERRORS === 'true') {
        args.push('--ignore-certificate-errors');
    }
    // Anything other than an explicit 'false' (including typos) stays headless.
    const headless = process.env.HEADLESS !== 'false';
    const browser = await chromium.launch({headless, args});
    try {
        const context = await browser.newContext({
            ignoreHTTPSErrors: process.env.IGNORE_HTTPS_ERRORS === 'true'
        });
        const page = await context.newPage();
        await page.goto(startUrl);
        console.log(`Debug browser ready on http://localhost:${port} at ${page.url()}`);
    } catch (error) {
        try {
            await browser.close();
        } catch (closeError) {
            console.error(`Failed to close debug browser: ${closeError.message}`);
        }
        throw error;
    }

    const close = async () => {
        await browser.close();
        process.exit(0);
    };
    process.on('SIGINT', close);
    process.on('SIGTERM', close);
    await new Promise(() => {});
}

if (require.main === module) {
    main().catch(err => {
        console.error(err.message);
        process.exitCode = 1;
    });
}

module.exports = {main};
