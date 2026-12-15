'use strict';

// J1: an adult applying for themselves, unauthenticated, email contact, through to submission.
//
// Covers: start/landing page/questionnaire creation, radios, information pages, text inputs,
// conditional reveal (email), full dates, police force autocomplete, checkbox injury picker,
// textareas, task list statuses, check your answers, declaration, submission and case reference.

const {test} = require('@playwright/test');
const {startApplication, expectSubmittedWithCaseReference} = require('../support/apply');
const {runJourney} = require('../support/journey');
const {reportAnnotations} = require('../support/annotations');
const journey = require('./data/applicant-adult-email');

test('adult applicant (myself, email) submits an application and gets a case reference', {
    annotation: reportAnnotations()
}, async ({page}, testInfo) => {
    await test.step('start a new application', async () => {
        await startApplication(page);
    });

    await runJourney(page, journey);

    await test.step('p--confirmation shows a case reference', async () => {
        await expectSubmittedWithCaseReference(page, testInfo);
    });
});
