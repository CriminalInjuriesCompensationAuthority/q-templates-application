'use strict';

// UI end-to-end tests for the apply service (cica-apply-web), using @playwright/test.
// The Cucumber suite under behaviours/ remains the exhaustive routing check; this suite covers UI
// components, integration points and submission. See behaviours/docs/ui-test-coverage-checklist.md.
//
// Environment variables:
//   UI_BASE_URL          service under test (default: dev)
//   IGNORE_HTTPS_ERRORS  "true" to skip TLS validation (e.g. behind a re-signing corporate firewall)
//   UI_WORKERS           parallel workers (default 2, to limit load on shared environments)

const {defineConfig, devices} = require('@playwright/test');

module.exports = defineConfig({
    testDir: './ui-tests',
    // *.e2e.js rather than *.spec.js so Jest (npm test) doesn't pick these up
    testMatch: '**/*.e2e.js',
    // A full journey is long; individual actions still use the shorter actionTimeout below
    timeout: 10 * 60 * 1000,
    expect: {timeout: 10 * 1000},
    fullyParallel: true,
    forbidOnly: !!process.env.CI,
    retries: process.env.CI ? 1 : 0,
    workers: Number(process.env.UI_WORKERS) || 2,
    outputDir: './ui-tests/reports/results',
    reporter: [['list'], ['html', {outputFolder: './ui-tests/reports/html', open: 'never'}]],
    use: {
        baseURL:
            process.env.UI_BASE_URL ||
            'https://dev.claim-criminal-injuries-compensation.service.justice.gov.uk',
        ignoreHTTPSErrors: process.env.IGNORE_HTTPS_ERRORS === 'true',
        actionTimeout: 15 * 1000,
        navigationTimeout: 30 * 1000,
        trace: 'retain-on-failure',
        screenshot: 'only-on-failure'
    },
    projects: [{name: 'chromium', use: {...devices['Desktop Chrome']}}]
});
