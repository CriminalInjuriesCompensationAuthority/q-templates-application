'use strict';

// J2: a solicitor applying for a child aged 12 or over, unauthenticated, through to submission.
//
// Covers what J1 doesn't: rep and main applicant (authority) pages, partial month/year dates,
// postcode lookup for the rep's organisation address, several conditional reveals, the
// download-your-answers page and the rep declaration.

const {test} = require('@playwright/test');
const {startApplication, expectSubmittedWithCaseReference} = require('../support/apply');
const {runJourney} = require('../support/journey');
const {reportAnnotations} = require('../support/annotations');
const journey = require('./data/rep-solicitor-child');

test('solicitor applying for a child (12 and over) submits an application and gets a case reference', {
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
