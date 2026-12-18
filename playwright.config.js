'use strict';

// UI end-to-end tests for the apply service (cica-apply-web), using @playwright/test.
// The Cucumber suite under behaviours/ remains the exhaustive routing check; this suite covers UI
// components, integration points and submission. See behaviours/docs/ui-test-coverage-checklist.md.
//
// Environment variables:
//   UI_BASE_URL          service under test (default: dev)
//   IGNORE_HTTPS_ERRORS  "true" to skip TLS validation (e.g. behind a re-signing corporate firewall)
//   UI_WORKERS           parallel workers (default 2, to limit load on shared environments)
//   UI_RETRIES           retries per failed test (default 1; 0 to see failures straight away)
//   TEMPLATE_VERSION     template version shown in the report (default, or "latest": the
//                        package.json version; informational only)
//   TEST_EMAIL_ADDRESS, TEST_TELEPHONE_NUMBER  contact details entered in journeys (default: GOV.UK
//                        Notify simulated recipients). Defaults live in ui-tests/support/test-data.js
//   (in CI UI_BASE_URL is required, and the github and json reporters are added)
//   DEBUG_PORT           expose the test browser over the Chrome DevTools Protocol on this port, so
//                        the Playwright MCP (--cdp-endpoint) or behaviours/tests/utils/inspect-browser.js
//                        can attach to a running test. Forces 1 worker.
// DEBUG_PORT and IGNORE_HTTPS_ERRORS are local only: the run fails in CI if either is set
// (behaviours/tests/utils/ci-guard.js). For stepping through tests use Playwright's own tools:
// --ui, --debug, --headed and the trace viewer.

const {defineConfig, devices} = require('@playwright/test');
const {assertNoDebugOptionsInCi, isCi} = require('./behaviours/tests/utils/ci-guard');
const {UI_BASE_URL} = require('./ui-tests/support/test-data');

assertNoDebugOptionsInCi();

// In CI the target must be explicit: don't fall back to the dev default in test-data.js
if (isCi() && !process.env.UI_BASE_URL) {
    throw new Error('UI_BASE_URL must be set when running in CI.');
}

const debugPort = process.env.DEBUG_PORT;
if (debugPort) {
    // eslint-disable-next-line no-console
    console.log(`Chromium DevTools available on http://localhost:${debugPort}`);
}

module.exports = defineConfig({
    testDir: './ui-tests',
    // *.e2e.js rather than *.spec.js so Jest (npm test) doesn't pick these up
    testMatch: '**/*.e2e.js',
    // Logs the entry point, template version and test contact details once per run
    globalSetup: require.resolve('./ui-tests/support/global-setup'),
    // A full journey is long; individual actions still use the shorter actionTimeout below
    timeout: 10 * 60 * 1000,
    expect: {timeout: 10 * 1000},
    fullyParallel: true,
    forbidOnly: !!process.env.CI,
    // One retry everywhere: dev runs over the VPN, where a dropped connection
    // (net::ERR_NETWORK_CHANGED) would otherwise fail a long journey. A test that passes on retry is
    // reported as "flaky". UI_RETRIES=0 turns retries off, e.g. while debugging a failure.
    retries: process.env.UI_RETRIES !== undefined ? Number(process.env.UI_RETRIES) : 1,
    // Only one browser can listen on the debug port, so a debug run uses a single worker
    workers: debugPort ? 1 : Number(process.env.UI_WORKERS) || 2,
    outputDir: './ui-tests/reports/results',
    // In CI also annotate failures on the run and write a JSON file the job summary reads counts from
    reporter: [
        ['list'],
        ['html', {outputFolder: './ui-tests/reports/html', open: 'never'}],
        ...(isCi() ? [['github'], ['json', {outputFile: './ui-tests/reports/results.json'}]] : [])
    ],
    use: {
        baseURL: UI_BASE_URL,
        ignoreHTTPSErrors: process.env.IGNORE_HTTPS_ERRORS === 'true',
        launchOptions: {
            args: debugPort ? [`--remote-debugging-port=${debugPort}`] : []
        },
        actionTimeout: 15 * 1000,
        navigationTimeout: 30 * 1000,
        trace: 'retain-on-failure',
        screenshot: 'only-on-failure'
    },
    projects: [{name: 'chromium', use: {...devices['Desktop Chrome']}}]
});
