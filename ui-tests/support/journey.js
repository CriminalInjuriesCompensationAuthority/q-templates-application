'use strict';

// Runs a journey described as data. Each entry is one of:
//   { task }                                     select a task on the task list
//   { section, answers?, postcodeLookup?, expectTaskCompleted? }
//                                                answer the section's questions and continue
// postcodeLookup is { postcode, address }: search by postcode and select the matching address.
// Journey data lives in ui-tests/journeys/data and is also checked offline against the template's
// routes by ui-tests/journeys/journeys.test.js.
//
// Each section and task runs as its own test.step, so reports show progress page by page and a
// failure points at the page that broke.

const {test} = require('@playwright/test');
const {
    expectOnSection,
    answer,
    lookupAddress,
    continues,
    selectTask,
    expectTaskStatus
} = require('./apply');

async function runJourney(page, steps) {
    // eslint-disable-next-line no-restricted-syntax
    for (const step of steps) {
        if (step.task) {
            // eslint-disable-next-line no-await-in-loop
            await test.step(`task: ${step.task}`, async () => {
                await expectOnSection(page, 'p-task-list');
                await selectTask(page, step.task);
            });
        } else {
            // eslint-disable-next-line no-await-in-loop
            await test.step(step.section, async () => {
                await expectOnSection(page, step.section);
                if (step.postcodeLookup) {
                    await lookupAddress(
                        page,
                        step.postcodeLookup.postcode,
                        step.postcodeLookup.address
                    );
                }
                // eslint-disable-next-line no-restricted-syntax
                for (const [questionId, value] of Object.entries(step.answers || {})) {
                    // eslint-disable-next-line no-await-in-loop
                    await answer(page, questionId, value);
                }
                await continues(page);
                if (step.expectTaskCompleted) {
                    await expectOnSection(page, 'p-task-list');
                    await expectTaskStatus(page, step.expectTaskCompleted, 'Completed');
                }
            });
        }
    }
}

module.exports = {runJourney};
