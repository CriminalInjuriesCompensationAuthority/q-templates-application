'use strict';

// Runs once before the suite (playwright.config.js globalSetup), so the environment and test data
// are logged once per run rather than once per worker. Same values as the report annotations.

const {reportAnnotations} = require('./annotations');

module.exports = async function globalSetup() {
    const annotations = reportAnnotations();
    const width = Math.max(...annotations.map(({type}) => type.length));
    // eslint-disable-next-line no-console
    console.log(
        `UI test run:\n${annotations
            .map(({type, description}) => `  ${type.padEnd(width)}  ${description}`)
            .join('\n')}\n`
    );
};
