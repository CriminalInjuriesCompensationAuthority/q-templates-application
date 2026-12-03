'use strict';

// Helpers for driving the apply service. Section and question ids come from the template
// (dist/template.json), so journeys read the same way as the Cucumber feature files.

const {expect} = require('@playwright/test');
const templates = require('../../behaviours/tests/features/utils/templates');

const {sections} = templates['sexual-assault']('ui-tests');

// Section ids map to URL slugs: "p-foo" -> "foo", "p--foo" -> "info-foo"
function sectionSlug(sectionId) {
    if (sectionId.startsWith('p--')) {
        return sectionId.replace(/^p--/, 'info-');
    }
    return sectionId.replace(/^p-/, '');
}

function escapeRegExp(value) {
    return value.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}

async function expectOnSection(page, sectionId) {
    await expect(page).toHaveURL(
        new RegExp(`/apply/${escapeRegExp(sectionSlug(sectionId))}(\\?|$)`)
    );
}

async function acceptCookies(page) {
    const accept = page.getByRole('button', {name: 'Accept all cookies'});
    if (await accept.isVisible()) {
        await accept.click();
    }
}

// start-or-resume -> landing page -> /apply/start (creates the questionnaire) -> first section
async function startApplication(page) {
    await page.goto('/apply/start-or-resume');
    await acceptCookies(page);
    await page.getByLabel('Start a new application').check();
    await page.getByRole('button', {name: 'Continue'}).click();
    await expect(page).toHaveURL(/\/apply\/landing-page/);
    await page.getByRole('button', {name: 'Continue'}).click();
}

async function answerPoliceForce(page, questionId, forceId) {
    const force = sections['p--which-police-force-is-investigating-the-crime'].schema.properties[
        questionId
    ].oneOf.find(option => option.const === Number(forceId));
    if (!force) {
        throw new Error(`Unknown police force id "${forceId}"`);
    }
    const input = page.locator(`#${questionId}`);
    await input.fill(force.title.substring(1));
    await page.getByRole('option', {name: force.title}).click();
}

async function answerDate(page, questionId, value) {
    // "DD MM YYYY", or "MM YYYY" for month/year-only questions
    const parts = value.split(' ');
    const [day, month, year] = parts.length === 3 ? parts : [undefined, ...parts];
    const dayInput = page.locator(`#${questionId}\\[day\\]`);
    if (day !== undefined && (await dayInput.isVisible())) {
        await dayInput.fill(day);
    }
    await page.locator(`#${questionId}\\[month\\]`).fill(month);
    await page.locator(`#${questionId}\\[year\\]`).fill(year);
}

// Answers a question by id: dates, the police force autocomplete, text inputs and textareas are
// filled; radios and checkboxes are checked by value (stable across label wording changes).
async function answer(page, questionId, value) {
    if (questionId === 'q-police-force-id') {
        await answerPoliceForce(page, questionId, value);
        return;
    }
    if (/^(\d{2} )?\d{2} \d{4}$/.test(value)) {
        await answerDate(page, questionId, value);
        return;
    }
    // Wait for the question to render before deciding how to answer it: count() doesn't wait, so
    // checking it straight after a navigation can race the page load.
    const field = page
        .locator(`[name="${questionId}"], [name="${questionId}[]"], #${questionId}`)
        .first();
    await field.waitFor({state: 'attached'});
    const type = await field.evaluate(el => el.type || el.tagName.toLowerCase());
    if (type === 'radio' || type === 'checkbox') {
        await page
            .locator(
                `input[name="${questionId}"][value="${value}"], input[name="${questionId}[]"][value="${value}"]`
            )
            .check();
        return;
    }
    await page.locator(`#${questionId}`).fill(value);
}

// Postcode lookup (cica-apply-web src/modules/postcode-lookup): search, pick an address, and check
// the address fields were filled. Calls /address-finder/postcode on the service.
async function lookupAddress(page, postcode, address) {
    await page.locator('#address-search-input').fill(postcode);
    await page.getByRole('button', {name: 'Find address'}).click();
    const results = page.locator('#address-search-results-dropdown');
    await expect(results.locator('option', {hasText: address})).toHaveCount(1);
    await results.selectOption({label: address});
    // Selecting an address fills the manual fields; the postcode field is the last to be set
    const postcodeField = page.locator('main input[id$="-postcode"]').first();
    await expect(postcodeField).not.toHaveValue('');
}

async function continues(page) {
    await page
        .locator('main')
        .getByRole('button', {name: /^(continue|agree and submit)$/i})
        .click();
}

async function selectTask(page, taskId) {
    await page
        .locator('.govuk-task-list__item', {has: page.locator(`.${taskId}`)})
        .getByRole('link')
        .click();
}

async function expectTaskStatus(page, taskId, status) {
    await expect(page.locator(`.${taskId}`)).toHaveText(status);
}

// The confirmation page shows "Your reference number is <strong>NN\NNNNNN</strong>", or falls back
// to a "delay getting your reference number" message if the reference isn't available yet.
async function expectSubmittedWithCaseReference(page, testInfo) {
    await expectOnSection(page, 'p--confirmation');
    const main = page.locator('main');
    await expect(main).not.toContainText(
        "We're experiencing a delay getting your reference number"
    );
    const reference = main.locator('p', {hasText: 'Your reference number is'}).locator('strong');
    await expect(reference).toHaveText(/^\s*\d{2}\\\d{6}\s*$/);
    testInfo.annotations.push({
        type: 'case-reference',
        description: (await reference.textContent()).trim()
    });
}

module.exports = {
    sectionSlug,
    expectSubmittedWithCaseReference,
    expectOnSection,
    acceptCookies,
    startApplication,
    answer,
    lookupAddress,
    continues,
    selectTask,
    expectTaskStatus
};
