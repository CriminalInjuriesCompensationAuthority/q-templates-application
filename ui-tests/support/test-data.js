'use strict';

// Test data shared by the UI journeys and the offline journey validation (no Playwright dependency).

// Service under test (playwright.config.js baseURL)
const UI_BASE_URL =
    process.env.UI_BASE_URL ||
    'https://dev.claim-criminal-injuries-compensation.service.justice.gov.uk';

// Template version the run is reported against: TEMPLATE_VERSION if set to a specific version,
// otherwise (unset or "latest") this repo's package.json version. Informational only: the
// environment serves its own deployed template, so this doesn't change which template is tested.
const {version: packageVersion} = require('../../package.json');

const TEMPLATE_VERSION =
    process.env.TEMPLATE_VERSION && process.env.TEMPLATE_VERSION !== 'latest'
        ? process.env.TEMPLATE_VERSION
        : packageVersion;

// GOV.UK Notify simulated recipients: accepted by Notify but never delivered.
// https://docs.notifications.service.gov.uk/rest-api.html#test
const DEFAULT_TEST_EMAIL_ADDRESS = 'simulate-delivered@notifications.service.gov.uk';
const DEFAULT_TEST_TELEPHONE_NUMBER = '07700900000';
const TEST_EMAIL_ADDRESS = process.env.TEST_EMAIL_ADDRESS || DEFAULT_TEST_EMAIL_ADDRESS;
const TEST_TELEPHONE_NUMBER = process.env.TEST_TELEPHONE_NUMBER || DEFAULT_TEST_TELEPHONE_NUMBER;

function pad(value) {
    return String(value).padStart(2, '0');
}

// Relative dates keep journeys on the same route as time passes (time limits, ages).
// "DD MM YYYY", `daysAgo` days before today
function dateDaysAgo(daysAgo) {
    const date = new Date();
    date.setUTCDate(date.getUTCDate() - daysAgo);
    return `${pad(date.getUTCDate())} ${pad(date.getUTCMonth() + 1)} ${date.getUTCFullYear()}`;
}

// "MM YYYY", `monthsAgo` months before today, for month/year-only questions
function monthYearMonthsAgo(monthsAgo) {
    const date = new Date();
    date.setUTCDate(1);
    date.setUTCMonth(date.getUTCMonth() - monthsAgo);
    return `${pad(date.getUTCMonth() + 1)} ${date.getUTCFullYear()}`;
}

// "DD MM YYYY" for a given day of the month `monthsAgo` months before today. Pairs with
// monthYearMonthsAgo, which the service stores as the 1st of that month.
function dayInMonthMonthsAgo(monthsAgo, day) {
    const date = new Date();
    date.setUTCDate(1);
    date.setUTCMonth(date.getUTCMonth() - monthsAgo);
    return `${pad(day)} ${pad(date.getUTCMonth() + 1)} ${date.getUTCFullYear()}`;
}

// "DD MM YYYY" date of birth for someone who is `years` old (a few days past their birthday)
function dateOfBirthForAge(years) {
    const date = new Date();
    date.setUTCDate(date.getUTCDate() - 7);
    date.setUTCFullYear(date.getUTCFullYear() - years);
    return `${pad(date.getUTCDate())} ${pad(date.getUTCMonth() + 1)} ${date.getUTCFullYear()}`;
}

module.exports = {
    UI_BASE_URL,
    TEMPLATE_VERSION,
    TEST_EMAIL_ADDRESS,
    TEST_TELEPHONE_NUMBER,
    DEFAULT_TEST_EMAIL_ADDRESS,
    DEFAULT_TEST_TELEPHONE_NUMBER,
    dateDaysAgo,
    monthYearMonthsAgo,
    dayInMonthMonthsAgo,
    dateOfBirthForAge
};
