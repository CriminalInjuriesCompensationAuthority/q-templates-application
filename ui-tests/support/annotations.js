'use strict';

// Annotations shown against each test in the Playwright HTML report, so a reader can see which
// environment and test data a journey ran with. Values come from test-data.js: the environment
// variable if set, otherwise the default the tests use.

const {
    UI_BASE_URL,
    TEMPLATE_VERSION,
    TEST_EMAIL_ADDRESS,
    TEST_TELEPHONE_NUMBER
} = require('./test-data');

// Git commit of the checkout the tests run from (TESTS_SHA is set by the ui-tests workflow, GITHUB_SHA by GitHub Actions)
const TESTS_SHA = process.env.TESTS_SHA || process.env.GITHUB_SHA || 'local';
function reportAnnotations() {
    return [
        {type: 'testsSha', description: TESTS_SHA},
        {type: 'entryPoint', description: UI_BASE_URL},
        {type: 'templateVersion', description: TEMPLATE_VERSION},
        {type: 'emailAddress', description: TEST_EMAIL_ADDRESS},
        {type: 'telephoneNumber', description: TEST_TELEPHONE_NUMBER}
    ];
}

module.exports = {reportAnnotations};
