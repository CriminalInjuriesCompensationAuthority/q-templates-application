'use strict';

// Runs once before the suite (playwright.config.js globalSetup), so the run context is logged once
// per run rather than once per worker.
//
// The console only gets fixed labels, never values read from process.env: each label is picked by
// comparing the env-derived value against known constants. The actual values (SHA, URL, version,
// recipients) are in the HTML report annotations (annotations.js) and, in CI, the workflow summary.

const {version: packageVersion} = require('../../package.json');
const {
    UI_BASE_URL,
    TEMPLATE_VERSION,
    TEST_EMAIL_ADDRESS,
    TEST_TELEPHONE_NUMBER,
    DEFAULT_TEST_EMAIL_ADDRESS,
    DEFAULT_TEST_TELEPHONE_NUMBER
} = require('./test-data');

const TEST_DATA_FILE = 'ui-tests/support/test-data.js';
const NOTIFY_TEST_DOCS = 'https://docs.notifications.service.gov.uk/rest-api.html#test';
const OVERRIDDEN = 'custom (set via env, see the HTML report annotations)';

// Environment label from the base URL's hostname. Assumes the service's subdomain convention:
// dev./uat./stag. prefixes, and the bare service domain for production.
const SERVICE_DOMAIN = 'claim-criminal-injuries-compensation.service.justice.gov.uk';
const ENVIRONMENT_PREFIXES = {dev: 'DEV', uat: 'UAT', stag: 'STAG'};

function environmentLabel(baseUrl) {
    let hostname;
    try {
        ({hostname} = new URL(baseUrl));
    } catch {
        return 'UNKNOWN (UI_BASE_URL is not a valid URL)';
    }
    if (hostname === 'localhost' || hostname === '127.0.0.1') {
        return 'LOCAL';
    }
    if (hostname === SERVICE_DOMAIN || hostname === `www.${SERVICE_DOMAIN}`) {
        return 'PROD';
    }
    const matchedPrefix = Object.keys(ENVIRONMENT_PREFIXES).find(
        prefix => hostname === `${prefix}.${SERVICE_DOMAIN}`
    );
    return matchedPrefix
        ? ENVIRONMENT_PREFIXES[matchedPrefix]
        : 'UNKNOWN (custom UI_BASE_URL, see the HTML report annotations)';
}

function notifyDefaultLabel(value, defaultValue) {
    return value === defaultValue
        ? `Notify simulated default ${defaultValue} (${TEST_DATA_FILE}, ${NOTIFY_TEST_DOCS})`
        : OVERRIDDEN;
}

function runContext() {
    return [
        {
            label: 'testsCheckout',
            value:
                process.env.TESTS_SHA || process.env.GITHUB_SHA
                    ? 'CI (commit in the workflow summary)'
                    : 'local'
        },
        {label: 'environment', value: environmentLabel(UI_BASE_URL)},
        {
            label: 'templateVersion',
            value:
                TEMPLATE_VERSION === packageVersion
                    ? `${packageVersion} (package.json)`
                    : OVERRIDDEN
        },
        {
            label: 'emailAddress',
            value: notifyDefaultLabel(TEST_EMAIL_ADDRESS, DEFAULT_TEST_EMAIL_ADDRESS)
        },
        {
            label: 'telephoneNumber',
            value: notifyDefaultLabel(TEST_TELEPHONE_NUMBER, DEFAULT_TEST_TELEPHONE_NUMBER)
        }
    ];
}

module.exports = async function globalSetup() {
    const context = runContext();
    const width = Math.max(...context.map(({label}) => label.length));
    // eslint-disable-next-line no-console
    console.log(
        `UI test run:\n${context
            .map(({label, value}) => `  ${label.padEnd(width)}  ${value}`)
            .join('\n')}\n`
    );
};
