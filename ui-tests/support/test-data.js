'use strict';

// Test data shared by the UI journeys and the offline journey validation (no Playwright dependency).

// GOV.UK Notify simulated recipients: accepted by Notify but never delivered.
// https://docs.notifications.service.gov.uk/rest-api.html#test
const TEST_EMAIL_ADDRESS =
    process.env.TEST_EMAIL_ADDRESS || 'simulate-delivered@notifications.service.gov.uk';
const TEST_TELEPHONE_NUMBER = process.env.TEST_TELEPHONE_NUMBER || '07700900000';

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
    TEST_EMAIL_ADDRESS,
    TEST_TELEPHONE_NUMBER,
    dateDaysAgo,
    monthYearMonthsAgo,
    dayInMonthMonthsAgo,
    dateOfBirthForAge
};
