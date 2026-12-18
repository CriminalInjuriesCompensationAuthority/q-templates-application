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

function reportAnnotations() {
    return [
        {type: 'entryPoint', description: UI_BASE_URL},
        {type: 'templateVersion', description: TEMPLATE_VERSION},
        {type: 'emailAddress', description: TEST_EMAIL_ADDRESS},
        {type: 'telephoneNumber', description: TEST_TELEPHONE_NUMBER}
    ];
}

module.exports = {reportAnnotations};
